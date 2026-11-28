/* FitFuel — Goals & Achievements
 *   '/goals'        CRUD for the 'goals' collection with auto-computed progress
 *   '/achievements' badges computed from all stored data
 *
 * Goal records follow the contract shape {id, title, type, target, start, current, unit, deadline?, done}
 * plus optional extras used by this page: metric, exerciseId, startDate, archived, completedAt.
 * Weight/strength targets are stored in kg (unit:'kg') and converted for display.
 */
(function () {
  'use strict';
  window.FF = window.FF || {};
  FF.data = FF.data || {};

  const U = FF.utils;

  // completed workouts only (unfinished live sessions carry inProgress:true)
  function finishedWorkouts() {
    return FF.store.collection('workouts').where(function (w) { return w && !w.inProgress; });
  }

  const TYPES = [
    { value: 'weight', label: 'Body weight', icon: '⚖️' },
    { value: 'workouts', label: 'Workouts', icon: '🏋️' },
    { value: 'strength', label: 'Strength', icon: '💪' },
    { value: 'nutrition', label: 'Nutrition', icon: '🥗' },
    { value: 'custom', label: 'Custom', icon: '🎯' }
  ];
  const WORKOUT_METRICS = [
    { value: 'month', label: 'Workouts this month' },
    { value: 'week', label: 'Workouts this week' },
    { value: 'total', label: 'Workouts since start date' }
  ];
  const STRENGTH_METRICS = [
    { value: 'e1rm', label: 'Estimated 1RM' },
    { value: 'weight', label: 'Heaviest set weight' }
  ];
  const NUTRITION_METRICS = [
    { value: 'logDays', label: 'Days with food logged', unit: 'days' },
    { value: 'proteinDays', label: 'Days hitting protein target', unit: 'days' },
    { value: 'kcalDays', label: 'Days within ±10% of calorie target', unit: 'days' },
    { value: 'waterDays', label: 'Days hitting water target', unit: 'days' }
  ];

  const ui = { filter: 'active', achCat: 'all' };

  /* ---------- shared helpers ---------- */

  function profile() {
    if (FF.calc && FF.calc.profile) return FF.calc.profile();
    return FF.store.get('profile', null) || { units: 'metric' };
  }
  function imperial() { return profile().units === 'imperial'; }
  function wUnit() { return imperial() ? 'lb' : 'kg'; }
  function toDispW(kg) { return imperial() ? FF.calc.kgToLb(kg) : kg; }
  function fromDispW(v) { return imperial() ? FF.calc.lbToKg(v) : v; }
  function fmtW(kg) { return kg == null || isNaN(kg) ? '–' : FF.calc.fmtWeight(kg, profile().units); }
  function settings() { return Object.assign({ weekStart: 1 }, FF.store.get('settings', {}) || {}); }
  function safe(fn, fb) { try { return fn(); } catch (e) { console.warn('[goals]', e); return fb; } }
  function oneRM(w, r) { return FF.calc && FF.calc.oneRepMax ? FF.calc.oneRepMax(w, r) : (r === 1 ? w : w * (1 + r / 30)); }

  function exName(id) {
    const ex = FF.data.exerciseById ? FF.data.exerciseById(id) : null;
    return ex ? ex.name : U.titleCase(String(id || ''));
  }

  function typeInfo(type) {
    return TYPES.find(function (t) { return t.value === type; }) || TYPES[4];
  }

  function isWeightUnit(g) {
    return g.type === 'weight' || g.type === 'strength';
  }

  function goalsColl() { return FF.store.collection('goals'); }

  /* ---------- auto-progress ---------- */

  function latestWeight() {
    const log = U.sortBy(FF.store.collection('bodyLog').where(function (b) { return b.weightKg > 0; }), 'date');
    return log.length ? log[log.length - 1].weightKg : (FF.store.get('profile', null) || {}).weightKg || null;
  }

  function bestLift(exerciseId, metric, sinceIso) {
    let best = 0;
    finishedWorkouts().forEach(function (w) {
      if (sinceIso && w.date < sinceIso) return;
      (w.exercises || []).forEach(function (ex) {
        if (ex.exerciseId !== exerciseId) return;
        (ex.sets || []).forEach(function (s) {
          if (s.done === false || !s.weight || !s.reps) return;
          const v = metric === 'weight' ? Number(s.weight) : oneRM(Number(s.weight), Number(s.reps));
          if (v > best) best = v;
        });
      });
    });
    return best;
  }

  function dailyTargets() {
    return safe(function () { return FF.calc.macroTargets(profile()); }, { kcal: 2000, protein: 140 });
  }

  function nutritionCount(metric, sinceIso) {
    const t = dailyTargets();
    if (metric === 'waterDays') {
      const water = FF.store.get('water', {}) || {};
      const target = profile().waterTargetMl || safe(function () { return FF.calc.waterTarget(profile()); }, 2500);
      return Object.keys(water).filter(function (d) { return d >= sinceIso && d <= U.today() && water[d] >= target; }).length;
    }
    const byDate = U.groupBy(FF.store.collection('foodLog').where(function (f) { return f.date >= sinceIso && f.date <= U.today(); }), 'date');
    return Object.keys(byDate).filter(function (d) {
      const items = byDate[d];
      if (metric === 'logDays') return true;
      if (metric === 'proteinDays') return U.sum(items, function (f) { return f.protein; }) >= t.protein * 0.95;
      if (metric === 'kcalDays') {
        const k = U.sum(items, function (f) { return f.kcal; });
        return Math.abs(k - t.kcal) <= t.kcal * 0.1;
      }
      return false;
    }).length;
  }

  function workoutCount(metric, sinceIso) {
    const today = U.today();
    let from;
    if (metric === 'week') from = U.startOfWeek(today, settings().weekStart);
    else if (metric === 'month') from = today.slice(0, 8) + '01';
    else from = sinceIso || '0000';
    return finishedWorkouts().filter(function (w) { return w.date >= from && w.date <= today; }).length;
  }

  function goalStart(g) {
    return g.startDate || (g.createdAt ? U.toISODate(new Date(g.createdAt)) : U.today());
  }

  // returns the live current value (in storage units) for a goal
  function computeCurrent(g) {
    switch (g.type) {
      case 'weight': {
        const w = latestWeight();
        return w == null ? g.current : w;
      }
      case 'workouts':
        return workoutCount(g.metric || 'month', goalStart(g));
      case 'strength':
        return g.exerciseId ? bestLift(g.exerciseId, g.metric || 'e1rm') : (g.current || 0);
      case 'nutrition':
        return nutritionCount(g.metric || 'logDays', goalStart(g));
      default:
        return Number(g.current) || 0;
    }
  }

  function progressPct(g, current) {
    const start = Number(g.start) || 0;
    const target = Number(g.target) || 0;
    if (target === start) return current === target ? 100 : 0;
    const pct = (current - start) / (target - start) * 100;
    return U.clamp(pct, 0, 100);
  }

  function fmtValue(g, v) {
    if (v == null || isNaN(v)) return '–';
    if (isWeightUnit(g)) return U.fmtNum(U.round(toDispW(v), 1), 1);
    return U.fmtNum(U.round(v, 1), Number.isInteger(U.round(v, 1)) ? 0 : 1);
  }

  function dispUnit(g) {
    if (isWeightUnit(g)) return wUnit();
    if (g.type === 'workouts') return 'workouts';
    if (g.type === 'nutrition') return 'days';
    return g.unit || '';
  }

  function deadlineInfo(g, pct) {
    if (!g.deadline) return null;
    const left = U.daysBetween(U.today(), g.deadline);
    let label, kind;
    if (g.done) { label = 'Deadline ' + U.fmtDate(g.deadline, 'full'); kind = 'info'; }
    else if (left < 0) { label = 'Overdue by ' + U.pluralize(-left, 'day'); kind = 'danger'; }
    else if (left === 0) { label = 'Due today'; kind = 'warn'; }
    else { label = U.pluralize(left, 'day') + ' left'; kind = left <= 7 ? 'warn' : 'info'; }
    // pace check: compare actual progress with elapsed time fraction
    let pace = null;
    const start = goalStart(g);
    const span = U.daysBetween(start, g.deadline);
    if (!g.done && span > 0 && left >= 0) {
      const expected = U.clamp(U.daysBetween(start, U.today()) / span * 100, 0, 100);
      pace = pct >= expected - 5 ? 'on' : 'behind';
    }
    return { left: left, label: label, kind: kind, pace: pace };
  }

  // keep stored 'current' fields fresh so other pages see recent values
  function syncCurrents() {
    const coll = goalsColl();
    let changed = false;
    const list = coll.all().map(function (g) {
      if (g.done || g.archived || g.type === 'custom') return g;
      const cur = computeCurrent(g);
      if (cur != null && U.round(cur, 2) !== U.round(g.current, 2)) { changed = true; return Object.assign({}, g, { current: U.round(cur, 2) }); }
      return g;
    });
    if (changed) FF.store.set('goals', list);
  }

  /* ---------- goal form ---------- */

  function exerciseOptions(selected) {
    const ids = {};
    finishedWorkouts().forEach(function (w) { (w.exercises || []).forEach(function (e) { if (e.exerciseId) ids[e.exerciseId] = (ids[e.exerciseId] || 0) + 1; }); });
    let list = Object.keys(ids).map(function (id) { return { value: id, label: exName(id), n: ids[id] }; });
    list = U.sortBy(list, 'n', true);
    if (Array.isArray(FF.data.exercises)) {
      FF.data.exercises.forEach(function (ex) {
        if (!ids[ex.id] && (ex.type === 'strength' || !ex.type)) list.push({ value: ex.id, label: ex.name });
      });
    }
    if (selected && !list.some(function (o) { return o.value === selected; })) list.unshift({ value: selected, label: exName(selected) });
    return list.map(function (o) {
      return '<option value="' + U.esc(o.value) + '"' + (o.value === selected ? ' selected' : '') + '>' + U.esc(o.label) + (o.n ? ' (' + o.n + ')' : '') + '</option>';
    }).join('');
  }

  function opts(list, selected) {
    return list.map(function (o) {
      return '<option value="' + o.value + '"' + (o.value === selected ? ' selected' : '') + '>' + U.esc(o.label) + '</option>';
    }).join('');
  }

  function goalModal(existing, preset) {
    const g = Object.assign({ type: 'weight', metric: '', title: '', target: '', deadline: '', unit: '', current: 0 }, preset || {}, existing || {});
    const weightTarget = g.type === 'weight' && g.target ? U.round(toDispW(g.target), 1) : '';
    const strengthTarget = g.type === 'strength' && g.target ? U.round(toDispW(g.target), 1) : '';
    const body = '<form class="gl-form stack gap-2" novalidate>' +
      FF.ui.field('Goal type', '<select class="input" name="type">' + opts(TYPES.map(function (t) { return { value: t.value, label: t.icon + ' ' + t.label }; }), g.type) + '</select>') +
      FF.ui.field('Title', '<input class="input" name="title" maxlength="80" placeholder="Auto-generated if left blank" value="' + U.esc(g.title) + '">') +
      // weight
      '<div data-for="weight">' + FF.ui.field('Target weight (' + wUnit() + ')', '<input class="input" type="number" step="0.1" min="20" max="700" name="weightTarget" value="' + weightTarget + '">',
        latestWeight() ? 'Current: ' + fmtW(latestWeight()) : 'Log a weigh-in on the Progress page to track this automatically.') + '</div>' +
      // workouts
      '<div data-for="workouts" class="grid grid-2 gap-2">' +
      FF.ui.field('Count', '<select class="input" name="workoutMetric">' + opts(WORKOUT_METRICS, g.type === 'workouts' ? g.metric : 'month') + '</select>') +
      FF.ui.field('Target workouts', '<input class="input" type="number" min="1" max="1000" step="1" name="workoutTarget" value="' + (g.type === 'workouts' ? g.target : 12) + '">') +
      '</div>' +
      // strength
      '<div data-for="strength" class="stack gap-2">' +
      FF.ui.field('Exercise', '<select class="input" name="exerciseId">' + exerciseOptions(g.exerciseId) + '</select>') +
      '<div class="grid grid-2 gap-2">' +
      FF.ui.field('Measure', '<select class="input" name="strengthMetric">' + opts(STRENGTH_METRICS, g.type === 'strength' ? g.metric : 'e1rm') + '</select>') +
      FF.ui.field('Target (' + wUnit() + ')', '<input class="input" type="number" step="0.5" min="1" max="1500" name="strengthTarget" value="' + strengthTarget + '">') +
      '</div></div>' +
      // nutrition
      '<div data-for="nutrition" class="grid grid-2 gap-2">' +
      FF.ui.field('Track', '<select class="input" name="nutritionMetric">' + opts(NUTRITION_METRICS, g.type === 'nutrition' ? g.metric : 'logDays') + '</select>') +
      FF.ui.field('Target days', '<input class="input" type="number" min="1" max="1000" step="1" name="nutritionTarget" value="' + (g.type === 'nutrition' ? g.target : 30) + '">') +
      '</div>' +
      // custom
      '<div data-for="custom" class="grid grid-3 gap-2">' +
      FF.ui.field('Current', '<input class="input" type="number" step="any" name="customCurrent" value="' + (g.type === 'custom' ? (g.current || 0) : 0) + '">') +
      FF.ui.field('Target', '<input class="input" type="number" step="any" name="customTarget" value="' + (g.type === 'custom' ? g.target : '') + '">') +
      FF.ui.field('Unit', '<input class="input" name="customUnit" maxlength="20" placeholder="km, pages…" value="' + U.esc(g.type === 'custom' ? (g.unit || '') : '') + '">') +
      '</div>' +
      '<div class="grid grid-2 gap-2">' +
      FF.ui.field('Start date', '<input class="input" type="date" name="startDate" value="' + (existing ? goalStart(g) : U.today()) + '">', 'Counting starts here') +
      FF.ui.field('Deadline (optional)', '<input class="input" type="date" name="deadline" value="' + (g.deadline || '') + '">') +
      '</div>' +
      '</form>';

    FF.ui.modal({
      title: existing ? 'Edit goal' : 'New goal',
      size: 'md',
      body: body,
      onOpen: function (el) {
        const form = U.qs('form', el);
        const toggle = function () {
          const type = form.elements.type.value;
          U.qsa('[data-for]', form).forEach(function (s) { s.style.display = s.dataset.for === type ? '' : 'none'; });
        };
        toggle();
        form.elements.type.addEventListener('change', toggle);
      },
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: existing ? 'Save' : 'Create goal', kind: 'primary', onClick: function (el) {
            const d = U.formToObject(U.qs('form', el));
            const rec = buildGoal(d, existing);
            if (typeof rec === 'string') { FF.ui.toast(rec, 'warn'); return false; }
            if (existing) goalsColl().update(existing.id, rec);
            else goalsColl().add(rec);
            FF.ui.toast(existing ? 'Goal updated' : 'Goal created 🎯', 'success');
          }
        }
      ]
    });
  }

  // validates form data and returns a goal record or an error string
  function buildGoal(d, existing) {
    const rec = { type: d.type, deadline: d.deadline || null, startDate: d.startDate || U.today(), done: existing ? !!existing.done : false };
    if (rec.deadline && rec.deadline < rec.startDate) return 'Deadline must be after the start date.';
    let autoTitle = '';
    if (d.type === 'weight') {
      if (!d.weightTarget || d.weightTarget < 20) return 'Enter a target weight.';
      const cur = latestWeight();
      rec.target = U.round(fromDispW(d.weightTarget), 2);
      rec.start = existing && existing.type === 'weight' ? existing.start : (cur || rec.target);
      rec.current = cur || rec.start;
      rec.unit = 'kg';
      autoTitle = (rec.target < rec.start ? 'Reach ' : rec.target > rec.start ? 'Gain to ' : 'Maintain ') + fmtW(rec.target);
    } else if (d.type === 'workouts') {
      if (!d.workoutTarget || d.workoutTarget < 1) return 'Enter a target number of workouts.';
      rec.metric = d.workoutMetric || 'month';
      rec.target = Math.round(d.workoutTarget);
      rec.start = 0;
      rec.unit = 'workouts';
      rec.current = workoutCount(rec.metric, rec.startDate);
      autoTitle = rec.target + ' ' + (WORKOUT_METRICS.find(function (m) { return m.value === rec.metric; }) || {}).label.toLowerCase();
    } else if (d.type === 'strength') {
      if (!d.exerciseId) return 'Choose an exercise.';
      if (!d.strengthTarget || d.strengthTarget <= 0) return 'Enter a target weight.';
      rec.exerciseId = d.exerciseId;
      rec.metric = d.strengthMetric || 'e1rm';
      rec.target = U.round(fromDispW(d.strengthTarget), 2);
      rec.current = U.round(bestLift(rec.exerciseId, rec.metric), 2);
      rec.start = existing && existing.type === 'strength' && existing.exerciseId === rec.exerciseId ? existing.start : rec.current;
      rec.unit = 'kg';
      autoTitle = exName(rec.exerciseId) + ' ' + fmtW(rec.target) + (rec.metric === 'e1rm' ? ' e1RM' : '');
    } else if (d.type === 'nutrition') {
      if (!d.nutritionTarget || d.nutritionTarget < 1) return 'Enter a target number of days.';
      rec.metric = d.nutritionMetric || 'logDays';
      rec.target = Math.round(d.nutritionTarget);
      rec.start = 0;
      rec.unit = 'days';
      rec.current = nutritionCount(rec.metric, rec.startDate);
      autoTitle = (NUTRITION_METRICS.find(function (m) { return m.value === rec.metric; }) || {}).label + ': ' + rec.target;
    } else {
      if (d.customTarget == null || d.customTarget === '') return 'Enter a target value.';
      if (!d.title) return 'Give your custom goal a title.';
      rec.target = d.customTarget;
      rec.current = d.customCurrent || 0;
      rec.start = existing && existing.type === 'custom' ? existing.start : (d.customCurrent || 0);
      rec.unit = d.customUnit || '';
    }
    rec.title = d.title || autoTitle;
    return rec;
  }

  /* ---------- goals page ---------- */

  function goalCard(g) {
    const t = typeInfo(g.type);
    const cur = g.done ? (g.current != null ? g.current : computeCurrent(g)) : computeCurrent(g);
    const pct = progressPct(g, cur);
    const dl = deadlineInfo(g, pct);
    const reached = pct >= 100;
    const metricLabel = g.type === 'workouts' ? (WORKOUT_METRICS.find(function (m) { return m.value === g.metric; }) || {}).label
      : g.type === 'nutrition' ? (NUTRITION_METRICS.find(function (m) { return m.value === g.metric; }) || {}).label
        : g.type === 'strength' ? exName(g.exerciseId) + ' · ' + ((STRENGTH_METRICS.find(function (m) { return m.value === g.metric; }) || {}).label || '')
          : g.type === 'weight' ? 'Started at ' + fmtW(g.start) : '';
    const badges = [];
    if (g.done) badges.push(FF.ui.badge('Completed' + (g.completedAt ? ' ' + U.fmtDate(g.completedAt.slice(0, 10), 'short') : ''), 'success'));
    if (g.archived) badges.push(FF.ui.badge('Archived', ''));
    if (dl) badges.push(FF.ui.badge(dl.label, dl.kind));
    if (dl && dl.pace === 'behind') badges.push(FF.ui.badge('Behind pace', 'warn'));
    if (dl && dl.pace === 'on' && !reached) badges.push(FF.ui.badge('On track', 'success'));

    const custom = g.type === 'custom' && !g.done && !g.archived
      ? '<div class="gl-custom row gap-1"><button class="btn btn-sm btn-ghost" data-step="-1" data-id="' + U.esc(g.id) + '">−1</button>' +
        '<button class="btn btn-sm btn-ghost" data-step="1" data-id="' + U.esc(g.id) + '">+1</button>' +
        '<button class="btn btn-sm btn-ghost" data-set="' + U.esc(g.id) + '">Set value</button></div>'
      : '';
    const actions = [];
    if (!g.done && !g.archived) {
      actions.push('<button class="btn btn-sm ' + (reached ? 'btn-primary' : 'btn-ghost') + '" data-complete="' + U.esc(g.id) + '">' + (reached ? '🎉 Mark complete' : '✓ Complete') + '</button>');
    }
    if (g.done && !g.archived) actions.push('<button class="btn btn-sm btn-ghost" data-reopen="' + U.esc(g.id) + '">Reopen</button>');
    actions.push('<button class="btn btn-sm btn-ghost" data-archive="' + U.esc(g.id) + '">' + (g.archived ? 'Unarchive' : 'Archive') + '</button>');
    actions.push('<button class="btn btn-icon btn-sm btn-ghost" data-edit="' + U.esc(g.id) + '" title="Edit" aria-label="Edit goal">✏️</button>');
    actions.push('<button class="btn btn-icon btn-sm btn-ghost" data-del="' + U.esc(g.id) + '" title="Delete" aria-label="Delete goal">🗑️</button>');

    return '<div class="card gl-card' + (g.done ? ' gl-done' : '') + (reached && !g.done ? ' gl-reached' : '') + '">' +
      '<div class="gl-card-head"><span class="gl-icon">' + t.icon + '</span><div class="gl-head-text">' +
      '<strong class="gl-title">' + U.esc(g.title || t.label) + '</strong>' +
      '<span class="muted small">' + U.esc(metricLabel || t.label) + '</span></div>' +
      '<div class="gl-pct">' + Math.round(pct) + '%</div></div>' +
      FF.ui.progress(pct, 100, { color: g.done || reached ? 'var(--success)' : 'var(--primary)' }) +
      '<div class="gl-values"><span><strong>' + fmtValue(g, cur) + '</strong> / ' + fmtValue(g, g.target) + ' ' + U.esc(dispUnit(g)) + '</span>' +
      (isWeightUnit(g) && !g.done && !reached ? '<span class="muted small">' + U.fmtNum(Math.abs(toDispW(g.target - cur)), 1) + ' ' + wUnit() + ' to go</span>' : '') + '</div>' +
      (badges.length ? '<div class="gl-badges">' + badges.join('') + '</div>' : '') +
      custom +
      '<div class="gl-actions">' + actions.join('') + '</div>' +
      '</div>';
  }

  const SUGGESTIONS = [
    { label: '12 workouts this month', preset: { type: 'workouts', metric: 'month', target: 12 } },
    { label: '3 workouts this week', preset: { type: 'workouts', metric: 'week', target: 3 } },
    { label: 'Log food 30 days', preset: { type: 'nutrition', metric: 'logDays', target: 30 } },
    { label: 'Hit protein 20 days', preset: { type: 'nutrition', metric: 'proteinDays', target: 20 } },
    { label: 'Reach a target weight', preset: { type: 'weight' } },
    { label: 'Hit a strength PR', preset: { type: 'strength', metric: 'e1rm' } }
  ];

  function paintGoals(container) {
    const all = goalsColl().all();
    const active = all.filter(function (g) { return !g.done && !g.archived; });
    const completed = all.filter(function (g) { return g.done && !g.archived; });
    const archived = all.filter(function (g) { return g.archived; });
    const lists = { active: active, completed: completed, archived: archived };
    const list = U.sortBy(lists[ui.filter] || active, function (g) { return g.deadline || '9999'; });
    const tabs = '<div class="tabs gl-tabs">' + [['active', 'Active', active.length], ['completed', 'Completed', completed.length], ['archived', 'Archived', archived.length]].map(function (t) {
      return '<button class="tab' + (ui.filter === t[0] ? ' active' : '') + '" data-filter="' + t[0] + '">' + t[1] + ' <span class="pill">' + t[2] + '</span></button>';
    }).join('') + '</div>';
    const reachedCount = active.filter(function (g) { return progressPct(g, computeCurrent(g)) >= 100; }).length;
    const avgPct = active.length ? Math.round(U.avg(active, function (g) { return progressPct(g, computeCurrent(g)); })) : 0;
    const dueSoon = active.filter(function (g) { return g.deadline && U.daysBetween(U.today(), g.deadline) <= 7 && U.daysBetween(U.today(), g.deadline) >= 0; }).length;

    let body;
    if (!all.length) {
      body = FF.ui.empty('🎯', 'No goals yet', 'Goals keep you focused. Progress is tracked automatically from your workouts, food log and weigh-ins.',
        '<button class="btn btn-primary" data-new>Create your first goal</button>') +
        '<div class="gl-suggest"><div class="muted small mb-1">Quick start:</div><div class="chips">' + SUGGESTIONS.map(function (s, i) {
          return '<button class="chip" data-suggest="' + i + '">' + U.esc(s.label) + '</button>';
        }).join('') + '</div></div>';
    } else if (!list.length) {
      body = FF.ui.empty(ui.filter === 'completed' ? '🏁' : '🗄️', 'Nothing here', ui.filter === 'completed' ? 'Completed goals will appear here.' : 'Archived goals will appear here.');
    } else {
      body = '<div class="gl-grid">' + list.map(goalCard).join('') + '</div>';
    }

    container.innerHTML = '<div class="gl">' +
      FF.ui.pageHeader('Goals', 'Set targets and track them automatically',
        '<a class="btn btn-ghost" href="#/achievements">🏅 Achievements</a><button class="btn btn-primary" data-new>＋ New goal</button>') +
      (all.length ? '<div class="grid grid-4 gap-2 gl-stats">' +
        FF.ui.stat('Active', String(active.length), dueSoon ? dueSoon + ' due this week' : 'in progress', '🎯') +
        FF.ui.stat('Avg. progress', avgPct + '%', 'across active goals', '📊') +
        FF.ui.stat('Ready to complete', String(reachedCount), 'target reached', '✅') +
        FF.ui.stat('Completed', String(completed.length + archived.filter(function (g) { return g.done; }).length), 'all time', '🏁') +
        '</div>' : '') +
      (all.length ? tabs : '') + body + '</div>';
  }

  /* ---------- achievements ---------- */

  function longestRun(sortedDates, stepDays) {
    let best = 0, run = 0, prev = null;
    sortedDates.forEach(function (d) {
      if (prev && U.daysBetween(prev, d) === stepDays) run++;
      else if (prev !== d) run = 1;
      prev = d;
      if (run > best) best = run;
    });
    return best;
  }

  function findBest(perName, pattern) {
    let best = 0;
    Object.keys(perName).forEach(function (n) { if (pattern.test(n) && perName[n] > best) best = perName[n]; });
    return best;
  }

  // aggregate statistics used by achievement tests
  function computeStats() {
    const workouts = finishedWorkouts();
    const food = FF.store.collection('foodLog').all();
    const body = U.sortBy(FF.store.collection('bodyLog').all(), 'date');
    const water = FF.store.get('water', {}) || {};
    const goals = goalsColl().all();
    const p = FF.store.get('profile', null);
    const prof = profile();
    const t = dailyTargets();
    const ws = settings().weekStart;
    const waterTarget = prof.waterTargetMl || safe(function () { return FF.calc.waterTarget(prof); }, 2500) || 2500;

    let totalVolume = 0, totalSets = 0, totalReps = 0, heaviest = 0, bestE1 = 0, maxSessionVol = 0, weekend = 0, maxExercisesInSession = 0;
    const exIds = {}, e1ByName = {};
    workouts.forEach(function (w) {
      let vol = 0;
      const day = U.parseDate(w.date).getDay();
      if (day === 0 || day === 6) weekend++;
      maxExercisesInSession = Math.max(maxExercisesInSession, (w.exercises || []).length);
      (w.exercises || []).forEach(function (ex) {
        exIds[ex.exerciseId] = true;
        const name = exName(ex.exerciseId).toLowerCase();
        (ex.sets || []).forEach(function (s) {
          if (s.done === false) return;
          const wt = Number(s.weight) || 0, r = Number(s.reps) || 0;
          if (!r) return;
          totalSets++;
          totalReps += r;
          vol += wt * r;
          if (wt > heaviest) heaviest = wt;
          if (wt) {
            const e1 = oneRM(wt, r);
            if (e1 > bestE1) bestE1 = e1;
            if (!e1ByName[name] || e1 > e1ByName[name]) e1ByName[name] = e1;
          }
        });
      });
      totalVolume += vol;
      if (vol > maxSessionVol) maxSessionVol = vol;
    });
    const wDates = U.unique(workouts.map(function (w) { return w.date; })).sort();
    const weekCounts = U.groupBy(workouts, function (w) { return U.startOfWeek(w.date, ws); });
    const weeks3 = Object.keys(weekCounts).filter(function (k) { return weekCounts[k].length >= 3; }).sort();

    const foodByDate = U.groupBy(food, 'date');
    const fDates = Object.keys(foodByDate).sort();
    let proteinDays = 0, kcalDays = 0, fullDays = 0;
    fDates.forEach(function (d) {
      const items = foodByDate[d];
      if (U.sum(items, function (f) { return f.protein; }) >= t.protein * 0.95) proteinDays++;
      const k = U.sum(items, function (f) { return f.kcal; });
      if (Math.abs(k - t.kcal) <= t.kcal * 0.1) kcalDays++;
      const meals = U.unique(items.map(function (f) { return f.meal; }));
      if (['breakfast', 'lunch', 'dinner'].every(function (m) { return meals.indexOf(m) !== -1; })) fullDays++;
    });
    const wtDates = Object.keys(water).filter(function (d) { return water[d] >= waterTarget; }).sort();
    const weighIns = body.filter(function (b) { return b.weightKg > 0; });
    const firstW = weighIns.length ? weighIns[0].weightKg : 0;
    const lastW = weighIns.length ? weighIns[weighIns.length - 1].weightKg : 0;
    const ap = FF.store.get('activeProgram', null);
    const favs = FF.store.get('favorites', {}) || {};
    const allDates = U.unique(wDates.concat(fDates)).sort();

    return {
      hasProfile: !!p,
      bodyweightKg: lastW || prof.weightKg || 0,
      workouts: workouts.length,
      workoutDays: wDates.length,
      workoutStreak: longestRun(wDates, 1),
      weeks3Streak: longestRun(weeks3, 7),
      maxWeekWorkouts: Math.max.apply(null, [0].concat(Object.keys(weekCounts).map(function (k) { return weekCounts[k].length; }))),
      totalVolumeKg: totalVolume,
      maxSessionVolumeKg: maxSessionVol,
      totalSets: totalSets,
      totalReps: totalReps,
      totalMinutes: U.sum(workouts, function (w) { return w.durationMin; }),
      longestWorkoutMin: Math.max.apply(null, [0].concat(workouts.map(function (w) { return Number(w.durationMin) || 0; }))),
      heaviestSetKg: heaviest,
      bestE1rmKg: bestE1,
      benchE1rmKg: findBest(e1ByName, /bench press/),
      squatE1rmKg: findBest(e1ByName, /squat/),
      deadliftE1rmKg: findBest(e1ByName, /deadlift/),
      uniqueExercises: Object.keys(exIds).filter(Boolean).length,
      maxExercisesInSession: maxExercisesInSession,
      weekendWorkouts: weekend,
      foodEntries: food.length,
      foodDays: fDates.length,
      foodStreak: longestRun(fDates, 1),
      fullDays: fullDays,
      proteinDays: proteinDays,
      kcalDays: kcalDays,
      recipesLogged: U.unique(food.filter(function (f) { return f.recipeId; }).map(function (f) { return f.recipeId; })).length,
      customFoods: FF.store.collection('customFoods').count(),
      mealPlanDays: Object.keys(FF.store.get('mealPlans', {}) || {}).length,
      waterDays: wtDates.length,
      waterStreak: longestRun(wtDates, 1),
      maxWaterMl: Math.max.apply(null, [0].concat(Object.keys(water).map(function (d) { return water[d] || 0; }))),
      weighIns: weighIns.length,
      weightLostKg: firstW && lastW ? Math.max(0, firstW - lastW) : 0,
      weightGainedKg: firstW && lastW ? Math.max(0, lastW - firstW) : 0,
      bodyFatEntries: body.filter(function (b) { return b.bodyFatPct > 0; }).length,
      measurementEntries: body.filter(function (b) { return b.waistCm || b.chestCm || b.hipsCm || b.armCm || b.thighCm; }).length,
      goalsCreated: goals.length,
      goalsCompleted: goals.filter(function (g) { return g.done; }).length,
      programStarted: !!(ap && ap.programId),
      programSessions: ap && ap.completed ? Object.keys(ap.completed).length : 0,
      templates: FF.store.collection('templates').count(),
      favorites: (favs.exercises || []).length + (favs.foods || []).length + (favs.recipes || []).length,
      activeDays: allDates.length,
      activeStreak: longestRun(allDates, 1)
    };
  }

  // threshold achievement factory: unlocks when stats[key] >= n
  function th(id, name, icon, cat, description, key, n) {
    return {
      id: id, name: name, icon: icon, category: cat, description: description,
      test: function (s) { return (s[key] || 0) >= n; },
      progress: function (s) { return [Math.min(s[key] || 0, n), n]; }
    };
  }

  if (!Array.isArray(FF.data.achievements) || !FF.data.achievements.length) {
    FF.data.achievements = [
      // getting started
      { id: 'profile', name: 'Fresh Start', icon: '🌱', category: 'Getting started', description: 'Complete your profile setup.', test: function (s) { return s.hasProfile; } },
      th('first-workout', 'First Rep', '🏋️', 'Getting started', 'Log your first workout.', 'workouts', 1),
      th('first-food', 'First Bite', '🍎', 'Getting started', 'Log your first food entry.', 'foodEntries', 1),
      th('first-weigh', 'On the Scale', '⚖️', 'Getting started', 'Record your first weigh-in.', 'weighIns', 1),
      th('first-goal', 'Goal Setter', '🎯', 'Getting started', 'Create your first goal.', 'goalsCreated', 1),
      { id: 'program', name: 'Planned Ahead', icon: '🗓️', category: 'Getting started', description: 'Start a training program.', test: function (s) { return s.programStarted; } },
      th('template', 'Blueprint', '📐', 'Getting started', 'Save a workout template.', 'templates', 1),
      // training volume
      th('workouts-10', 'Getting Serious', '💪', 'Training', 'Complete 10 workouts.', 'workouts', 10),
      th('workouts-25', 'Regular', '🔁', 'Training', 'Complete 25 workouts.', 'workouts', 25),
      th('workouts-50', 'Dedicated', '🏅', 'Training', 'Complete 50 workouts.', 'workouts', 50),
      th('workouts-100', 'Centurion', '💯', 'Training', 'Complete 100 workouts.', 'workouts', 100),
      th('workouts-250', 'Iron Veteran', '🛡️', 'Training', 'Complete 250 workouts.', 'workouts', 250),
      th('volume-10t', '10 Tonnes', '📦', 'Training', 'Lift 10,000 kg of total volume.', 'totalVolumeKg', 10000),
      th('volume-100t', '100 Tonnes', '🚛', 'Training', 'Lift 100,000 kg of total volume.', 'totalVolumeKg', 100000),
      th('volume-500t', 'Mountain Mover', '⛰️', 'Training', 'Lift 500,000 kg of total volume.', 'totalVolumeKg', 500000),
      th('session-10t', 'Big Session', '🔥', 'Training', 'Move 10,000 kg in a single workout.', 'maxSessionVolumeKg', 10000),
      th('reps-1000', 'Rep Machine', '⚙️', 'Training', 'Perform 1,000 total reps.', 'totalReps', 1000),
      th('reps-10000', 'Rep Legend', '🌀', 'Training', 'Perform 10,000 total reps.', 'totalReps', 10000),
      th('minutes-1000', 'Time Invested', '⏱️', 'Training', 'Train for 1,000 minutes in total.', 'totalMinutes', 1000),
      th('marathon', 'Marathon Session', '🕰️', 'Training', 'Complete a workout lasting 90+ minutes.', 'longestWorkoutMin', 90),
      th('variety-15', 'Explorer', '🧭', 'Training', 'Train 15 different exercises.', 'uniqueExercises', 15),
      th('variety-40', 'Encyclopedia', '📚', 'Training', 'Train 40 different exercises.', 'uniqueExercises', 40),
      th('weekend', 'Weekend Warrior', '🏖️', 'Training', 'Complete 10 weekend workouts.', 'weekendWorkouts', 10),
      // consistency
      th('streak-3', 'Hat Trick', '🎩', 'Consistency', 'Work out 3 days in a row.', 'workoutStreak', 3),
      th('streak-7', 'Unstoppable', '🚂', 'Consistency', 'Work out 7 days in a row.', 'workoutStreak', 7),
      th('week-5', 'Five-a-Week', '🖐️', 'Consistency', 'Log 5 workouts in a single week.', 'maxWeekWorkouts', 5),
      th('weeks3-4', 'Habit Formed', '📆', 'Consistency', '3+ workouts per week, 4 weeks in a row.', 'weeks3Streak', 4),
      th('weeks3-12', 'Quarter Strong', '🗓️', 'Consistency', '3+ workouts per week, 12 weeks in a row.', 'weeks3Streak', 12),
      th('active-30', 'Month of Momentum', '🌙', 'Consistency', 'Be active (train or log food) on 30 days.', 'activeDays', 30),
      th('active-streak-14', 'Fortnight Focus', '🔗', 'Consistency', 'Be active 14 days in a row.', 'activeStreak', 14),
      th('program-12', 'Program Devotee', '📋', 'Consistency', 'Complete 12 program sessions.', 'programSessions', 12),
      // strength
      th('heavy-100', 'Triple Digits', '🏋️‍♂️', 'Strength', 'Lift 100 kg in a single set.', 'heaviestSetKg', 100),
      th('heavy-140', 'Heavy Hitter', '🦍', 'Strength', 'Lift 140 kg in a single set.', 'heaviestSetKg', 140),
      th('heavy-180', 'Plate Crusher', '🪨', 'Strength', 'Lift 180 kg in a single set.', 'heaviestSetKg', 180),
      { id: 'bw-bench', name: 'Bodyweight Bench', icon: '🛋️', category: 'Strength', description: 'Estimated bench press 1RM of at least your bodyweight.',
        test: function (s) { return s.bodyweightKg > 0 && s.benchE1rmKg >= s.bodyweightKg; },
        progress: function (s) { return s.bodyweightKg ? [Math.min(s.benchE1rmKg, s.bodyweightKg), s.bodyweightKg] : [0, 1]; } },
      { id: 'bw-squat', name: 'Squat 1.5×', icon: '🦵', category: 'Strength', description: 'Estimated squat 1RM of 1.5× bodyweight.',
        test: function (s) { return s.bodyweightKg > 0 && s.squatE1rmKg >= s.bodyweightKg * 1.5; },
        progress: function (s) { return s.bodyweightKg ? [Math.min(s.squatE1rmKg, s.bodyweightKg * 1.5), s.bodyweightKg * 1.5] : [0, 1]; } },
      { id: 'bw-deadlift', name: 'Double Bodyweight Pull', icon: '🏗️', category: 'Strength', description: 'Estimated deadlift 1RM of 2× bodyweight.',
        test: function (s) { return s.bodyweightKg > 0 && s.deadliftE1rmKg >= s.bodyweightKg * 2; },
        progress: function (s) { return s.bodyweightKg ? [Math.min(s.deadliftE1rmKg, s.bodyweightKg * 2), s.bodyweightKg * 2] : [0, 1]; } },
      // nutrition
      th('food-7', 'Week of Tracking', '📒', 'Nutrition', 'Log food on 7 different days.', 'foodDays', 7),
      th('food-30', 'Mindful Eater', '🧠', 'Nutrition', 'Log food on 30 different days.', 'foodDays', 30),
      th('food-100', 'Nutrition Nerd', '🤓', 'Nutrition', 'Log food on 100 different days.', 'foodDays', 100),
      th('food-streak-14', 'Log Streak', '✍️', 'Nutrition', 'Log food 14 days in a row.', 'foodStreak', 14),
      th('full-days-7', 'Three Square Meals', '🍽️', 'Nutrition', 'Log breakfast, lunch and dinner on 7 days.', 'fullDays', 7),
      th('protein-10', 'Protein Pro', '🥩', 'Nutrition', 'Hit your protein target on 10 days.', 'proteinDays', 10),
      th('protein-50', 'Protein Royalty', '👑', 'Nutrition', 'Hit your protein target on 50 days.', 'proteinDays', 50),
      th('kcal-10', 'Bullseye', '🎯', 'Nutrition', 'Land within 10% of your calorie target on 10 days.', 'kcalDays', 10),
      th('recipes-5', 'Home Chef', '👨‍🍳', 'Nutrition', 'Log 5 different recipes.', 'recipesLogged', 5),
      th('custom-food', 'Food Scientist', '🧪', 'Nutrition', 'Create a custom food.', 'customFoods', 1),
      th('meal-plan', 'Meal Prepper', '🥡', 'Nutrition', 'Plan meals for 7 days.', 'mealPlanDays', 7),
      // hydration
      th('water-1', 'Hydrated', '💧', 'Hydration', 'Hit your water target for a day.', 'waterDays', 1),
      th('water-7', 'Well Watered', '🚰', 'Hydration', 'Hit your water target 7 days in a row.', 'waterStreak', 7),
      th('water-30', 'Aqua Master', '🌊', 'Hydration', 'Hit your water target on 30 days.', 'waterDays', 30),
      th('water-4l', 'Camel Mode', '🐫', 'Hydration', 'Drink 4 litres in a single day.', 'maxWaterMl', 4000),
      // body
      th('weigh-10', 'Data Driven', '📈', 'Body', 'Record 10 weigh-ins.', 'weighIns', 10),
      th('weigh-50', 'Scale Regular', '📉', 'Body', 'Record 50 weigh-ins.', 'weighIns', 50),
      th('lost-2', 'First Milestone', '🪶', 'Body', 'Lose 2 kg from your first weigh-in.', 'weightLostKg', 2),
      th('lost-5', 'Lighter Load', '🎈', 'Body', 'Lose 5 kg from your first weigh-in.', 'weightLostKg', 5),
      th('lost-10', 'Transformation', '🦋', 'Body', 'Lose 10 kg from your first weigh-in.', 'weightLostKg', 10),
      th('gained-3', 'Growing Strong', '🌳', 'Body', 'Gain 3 kg from your first weigh-in.', 'weightGainedKg', 3),
      th('measure-5', 'Tape Measure', '📏', 'Body', 'Log body measurements 5 times.', 'measurementEntries', 5),
      th('bodyfat-3', 'Composition Check', '🔬', 'Body', 'Log body fat % 3 times.', 'bodyFatEntries', 3),
      // goals
      th('goal-done-1', 'Goal Getter', '🏁', 'Goals', 'Complete a goal.', 'goalsCompleted', 1),
      th('goal-done-5', 'Achiever', '🌟', 'Goals', 'Complete 5 goals.', 'goalsCompleted', 5),
      th('favorites-5', 'Curator', '⭐', 'Goals', 'Save 5 favourites.', 'favorites', 5)
    ];
  }

  function evaluateAchievements() {
    const stats = computeStats();
    const list = FF.data.achievements || [];
    const seen = FF.store.get('achievementsUnlocked', {}) || {};
    const fresh = [];
    const results = list.map(function (a) {
      const ok = !!safe(function () { return typeof a.test === 'function' ? a.test(stats) : false; }, false);
      const prog = typeof a.progress === 'function' ? safe(function () { return a.progress(stats); }, null) : null;
      if (ok && !seen[a.id]) { seen[a.id] = new Date().toISOString(); fresh.push(a); }
      return { a: a, unlocked: ok, progress: prog, at: seen[a.id] || null };
    });
    if (fresh.length) FF.store.set('achievementsUnlocked', seen);
    return { results: results, fresh: fresh, stats: stats };
  }

  function paintAchievements(container, announce) {
    const ev = evaluateAchievements();
    const results = ev.results;
    const unlocked = results.filter(function (r) { return r.unlocked; });
    const cats = U.unique(results.map(function (r) { return r.a.category || 'General'; }));
    const shown = results.filter(function (r) { return ui.achCat === 'all' || (r.a.category || 'General') === ui.achCat || (ui.achCat === 'unlocked' && r.unlocked) || (ui.achCat === 'locked' && !r.unlocked); });
    // sort: unlocked first (most recent), then locked by closest to completion
    shown.sort(function (x, y) {
      if (x.unlocked !== y.unlocked) return x.unlocked ? -1 : 1;
      if (x.unlocked) return String(y.at || '') < String(x.at || '') ? -1 : 1;
      const px = x.progress ? x.progress[0] / (x.progress[1] || 1) : 0;
      const py = y.progress ? y.progress[0] / (y.progress[1] || 1) : 0;
      return py - px;
    });
    const pct = results.length ? Math.round(unlocked.length / results.length * 100) : 0;
    const chips = '<div class="chips ac-filter">' +
      [['all', 'All'], ['unlocked', 'Unlocked'], ['locked', 'Locked']].concat(cats.map(function (c) { return [c, c]; })).map(function (c) {
        return '<button class="chip' + (ui.achCat === c[0] ? ' active' : '') + '" data-cat="' + U.esc(c[0]) + '">' + U.esc(c[1]) + '</button>';
      }).join('') + '</div>';
    const grid = shown.length ? '<div class="ac-grid">' + shown.map(function (r) {
      const a = r.a;
      const prog = !r.unlocked && r.progress && r.progress[1] > 0
        ? '<div class="ac-prog">' + FF.ui.progress(r.progress[0], r.progress[1], {}) + '<span class="muted small">' +
          U.fmtNum(Math.floor(r.progress[0])) + ' / ' + U.fmtNum(Math.round(r.progress[1])) + '</span></div>'
        : '';
      return '<div class="ac-badge ' + (r.unlocked ? 'unlocked' : 'locked') + '" title="' + U.esc(a.description || '') + '">' +
        '<div class="ac-icon">' + (r.unlocked ? U.esc(a.icon || '🏅') : '🔒') + '</div>' +
        '<div class="ac-name">' + U.esc(a.name) + '</div>' +
        '<div class="ac-desc muted small">' + U.esc(a.description || '') + '</div>' +
        (r.unlocked ? '<div class="ac-date small">' + (r.at ? 'Unlocked ' + U.relativeDate(r.at.slice(0, 10)) : 'Unlocked') + '</div>' : prog) +
        '</div>';
    }).join('') + '</div>' : FF.ui.empty('🏅', 'Nothing to show', 'No achievements match this filter.');

    container.innerHTML = '<div class="ac">' +
      FF.ui.pageHeader('Achievements', 'Badges earned from your training, nutrition and consistency', '<a class="btn btn-ghost" href="#/goals">🎯 Goals</a>') +
      '<div class="card ac-summary"><div class="ac-summary-ring">' +
      FF.ui.ring(unlocked.length, results.length || 1, { size: 110, stroke: 10, color: 'var(--warn)', label: unlocked.length + '/' + results.length, sub: 'unlocked' }) +
      '</div><div class="ac-summary-text"><h2>' + pct + '% complete</h2>' +
      '<p class="muted">' + (unlocked.length ? 'Latest: ' + U.esc((U.sortBy(unlocked, function (r) { return r.at || ''; }, true)[0].a || {}).name || '') : 'Log a workout or meal to unlock your first badge!') + '</p>' +
      '<div class="ac-mini small muted">' + U.pluralize(ev.stats.workouts, 'workout') + ' · ' + U.pluralize(ev.stats.foodDays, 'day') + ' of food logged · ' + U.pluralize(ev.stats.weighIns, 'weigh-in') + '</div>' +
      '</div></div>' + chips + grid + '</div>';

    if (announce && ev.fresh.length) {
      if (ev.fresh.length === 1) FF.ui.toast('Achievement unlocked: ' + ev.fresh[0].icon + ' ' + ev.fresh[0].name, 'success');
      else FF.ui.toast(ev.fresh.length + ' new achievements unlocked! 🏅', 'success');
    }
  }

  /* ---------- routes ---------- */

  FF.router.register('/goals', {
    title: 'Goals',
    nav: true,
    icon: '🎯',
    order: 52,
    group: 'Progress',
    render: function (container) {
      syncCurrents();
      paintGoals(container);
      const coll = goalsColl();
      const unbinds = [];
      const on = function (sel, fn) { unbinds.push(U.on(container, 'click', sel, fn)); };
      on('[data-new]', function () { goalModal(null); });
      on('[data-suggest]', function (e, btn) {
        const s = SUGGESTIONS[Number(btn.dataset.suggest)];
        if (s) goalModal(null, s.preset);
      });
      on('[data-filter]', function (e, btn) { ui.filter = btn.dataset.filter; paintGoals(container); });
      on('[data-edit]', function (e, btn) { const g = coll.get(btn.dataset.edit); if (g) goalModal(g); });
      on('[data-complete]', function (e, btn) {
        const g = coll.get(btn.dataset.complete);
        if (!g) return;
        coll.update(g.id, { done: true, completedAt: new Date().toISOString(), current: U.round(computeCurrent(g), 2) });
        FF.ui.toast('Goal completed! 🎉', 'success');
      });
      on('[data-reopen]', function (e, btn) { coll.update(btn.dataset.reopen, { done: false, completedAt: null }); });
      on('[data-archive]', function (e, btn) {
        const g = coll.get(btn.dataset.archive);
        if (g) coll.update(g.id, { archived: !g.archived });
      });
      on('[data-del]', function (e, btn) {
        const g = coll.get(btn.dataset.del);
        if (!g) return;
        FF.ui.confirm('Delete goal "' + (g.title || 'Untitled') + '"?', { title: 'Delete goal', okLabel: 'Delete', danger: true }).then(function (ok) {
          if (ok) { coll.remove(g.id); FF.ui.toast('Goal deleted', 'success'); }
        });
      });
      on('[data-step]', function (e, btn) {
        const g = coll.get(btn.dataset.id);
        if (g) coll.update(g.id, { current: U.round((Number(g.current) || 0) + Number(btn.dataset.step), 2) });
      });
      on('[data-set]', function (e, btn) {
        const g = coll.get(btn.dataset.set);
        if (!g) return;
        FF.ui.prompt('New value' + (g.unit ? ' (' + g.unit + ')' : ''), { title: g.title, value: String(g.current || 0), type: 'number' }).then(function (v) {
          if (v == null || v === '' || isNaN(Number(v))) return;
          coll.update(g.id, { current: Number(v) });
        });
      });
      const repaint = U.debounce(function () { if (container.isConnected) paintGoals(container); }, 60);
      ['goals', 'workouts', 'bodyLog', 'foodLog', 'water', 'profile'].forEach(function (k) { unbinds.push(FF.store.subscribe(k, repaint)); });
      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });

  FF.router.register('/achievements', {
    title: 'Achievements',
    nav: true,
    icon: '🏅',
    order: 53,
    group: 'Progress',
    render: function (container) {
      paintAchievements(container, true);
      const unbinds = [];
      unbinds.push(U.on(container, 'click', '[data-cat]', function (e, btn) {
        ui.achCat = btn.dataset.cat;
        paintAchievements(container, false);
      }));
      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });

  // expose stats for other modules (e.g. a dashboard badge count)
  FF.data.achievementStats = computeStats;
})();
