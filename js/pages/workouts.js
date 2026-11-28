/* FitFuel — Training: workout history, live workout logger and templates.
 *
 * Routes: /workouts, /workouts/new, /workouts/:id, /templates
 *
 * Also exposes FF.training — small shared helpers (units, exercise history,
 * workout creation, exercise picker, beep) used at render time by the other
 * training pages (exercises.js, programs.js, timer.js).
 */
(function () {
  'use strict';
  const FF = window.FF;
  const U = FF.utils;
  const esc = U.esc;

  const workoutsCol = FF.store.collection('workouts');
  const templatesCol = FF.store.collection('templates');

  /* ------------------------------------------------------------------ *
   * Shared helpers
   * ------------------------------------------------------------------ */

  const KG_PER_LB = 0.45359237;

  function units() {
    try {
      const p = FF.calc && FF.calc.profile ? FF.calc.profile() : FF.store.get('profile', {});
      return (p && p.units) === 'imperial' ? 'imperial' : 'metric';
    } catch (e) {
      return 'metric';
    }
  }

  function unitLabel() {
    return units() === 'imperial' ? 'lb' : 'kg';
  }

  /** kg → number in the user's display unit (rounded for inputs). */
  function toDisplay(kg) {
    if (kg == null || kg === '' || isNaN(kg)) return '';
    const n = Number(kg);
    if (units() === 'imperial') {
      const lb = FF.calc && FF.calc.kgToLb ? FF.calc.kgToLb(n) : n / KG_PER_LB;
      return U.round(lb, 1);
    }
    return U.round(n, 2);
  }

  /** Number typed by the user (display unit) → kg. */
  function fromDisplay(v) {
    if (v === '' || v == null || isNaN(v)) return 0;
    const n = Number(v);
    if (units() === 'imperial') return FF.calc && FF.calc.lbToKg ? FF.calc.lbToKg(n) : n * KG_PER_LB;
    return n;
  }

  /** Format a weight (kg) honoring profile units. */
  function fmtW(kg) {
    if (kg == null || isNaN(kg)) return '–';
    if (FF.calc && FF.calc.fmtWeight) {
      try { return FF.calc.fmtWeight(Number(kg), units()); } catch (e) { /* fall through */ }
    }
    return U.fmtNum(toDisplay(kg), units() === 'imperial' ? 1 : 1) + ' ' + unitLabel();
  }

  /** Format a training volume (kg·reps) as a whole number in display units. */
  function fmtVol(kg) {
    return U.fmtNum(Math.round(Number(toDisplay(kg || 0)) || 0)) + ' ' + unitLabel();
  }

  /** Estimated one-rep max in kg. */
  function e1rm(weight, reps) {
    const w = Number(weight) || 0;
    const r = Number(reps) || 0;
    if (w <= 0 || r <= 0) return 0;
    if (FF.calc && FF.calc.oneRepMax) {
      const v = Number(FF.calc.oneRepMax(w, r));
      if (!isNaN(v)) return v;
    }
    return r === 1 ? w : w * (1 + r / 30); // Epley fallback
  }

  function exById(id) {
    try {
      return (FF.data && FF.data.exerciseById && FF.data.exerciseById(id)) || null;
    } catch (e) {
      return null;
    }
  }

  function exName(id) {
    const ex = exById(id);
    return ex ? ex.name : 'Unknown exercise';
  }

  function allExercises() {
    return (FF.data && Array.isArray(FF.data.exercises)) ? FF.data.exercises : [];
  }

  function settings() {
    const s = FF.store.get('settings', {}) || {};
    return {
      weekStart: s.weekStart === 0 ? 0 : 1,
      restSeconds: Number(s.restSeconds) > 0 ? Number(s.restSeconds) : 90
    };
  }

  function favorites() {
    const f = FF.store.get('favorites', {}) || {};
    return {
      exercises: Array.isArray(f.exercises) ? f.exercises : [],
      foods: Array.isArray(f.foods) ? f.foods : [],
      recipes: Array.isArray(f.recipes) ? f.recipes : []
    };
  }

  function isFavorite(exId) {
    return favorites().exercises.indexOf(exId) !== -1;
  }

  /** Toggle an exercise favorite; returns the new state. */
  function toggleFavorite(exId) {
    let now = false;
    FF.store.update('favorites', function (cur) {
      const f = Object.assign({ exercises: [], foods: [], recipes: [] }, cur || {});
      const list = Array.isArray(f.exercises) ? f.exercises.slice() : [];
      const i = list.indexOf(exId);
      if (i === -1) { list.push(exId); now = true; } else { list.splice(i, 1); }
      f.exercises = list;
      return f;
    }, {});
    return now;
  }

  /** Parse a target reps value (number or "8-12" / "10 each") → integer. */
  function parseReps(r, fallback) {
    if (typeof r === 'number' && r > 0) return Math.round(r);
    const m = String(r == null ? '' : r).match(/\d+/);
    return m ? parseInt(m[0], 10) : (fallback == null ? 10 : fallback);
  }

  function setIsDone(s) {
    return s && s.done !== false && (Number(s.reps) || 0) > 0;
  }

  function doneSets(ex) {
    return ((ex && ex.sets) || []).filter(setIsDone);
  }

  function workoutVolume(w) {
    let v = 0;
    ((w && w.exercises) || []).forEach(function (ex) {
      doneSets(ex).forEach(function (s) { v += (Number(s.reps) || 0) * (Number(s.weight) || 0); });
    });
    return v;
  }

  function workoutSetCount(w) {
    return U.sum((w && w.exercises) || [], function (ex) { return doneSets(ex).length; });
  }

  function finishedWorkouts() {
    return workoutsCol.all().filter(function (w) { return w && !w.inProgress; });
  }

  function sortWorkoutsDesc(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.createdAt || '') < String(a.createdAt || '') ? -1 : 1;
    });
  }

  /** History entries for an exercise, newest first: [{workout, date, sets}] (done sets only). */
  function exerciseHistory(exerciseId, excludeWorkoutId) {
    const out = [];
    sortWorkoutsDesc(finishedWorkouts()).forEach(function (w) {
      if (w.id === excludeWorkoutId) return;
      (w.exercises || []).forEach(function (ex) {
        if (ex.exerciseId !== exerciseId) return;
        const sets = doneSets(ex);
        if (sets.length) out.push({ workout: w, date: w.date, sets: sets });
      });
    });
    return out;
  }

  /** Best set by estimated 1RM: {weight, reps, e1rm, date, workoutId} or null. */
  function bestSet(exerciseId, excludeWorkoutId) {
    let best = null;
    exerciseHistory(exerciseId, excludeWorkoutId).forEach(function (h) {
      h.sets.forEach(function (s) {
        const v = e1rm(s.weight, s.reps);
        if (v > 0 && (!best || v > best.e1rm)) {
          best = { weight: Number(s.weight), reps: Number(s.reps), e1rm: v, date: h.date, workoutId: h.workout.id };
        }
      });
    });
    return best;
  }

  function lastPerformance(exerciseId, excludeWorkoutId) {
    const h = exerciseHistory(exerciseId, excludeWorkoutId);
    return h.length ? h[0] : null;
  }

  function fmtSet(s) {
    const reps = Number(s.reps) || 0;
    const w = Number(s.weight) || 0;
    return w > 0 ? fmtW(w) + ' × ' + reps : reps + ' reps';
  }

  /**
   * Create (and persist) an in-progress workout.
   * opts: {name, date, exercises:[{exerciseId, sets:number, reps}], programId, programDay, notes}
   * Weights are prefilled from the last time each exercise was performed.
   */
  function createWorkout(opts) {
    opts = opts || {};
    const exercises = (opts.exercises || []).map(function (spec) {
      const prev = lastPerformance(spec.exerciseId);
      const count = Math.max(1, parseInt(spec.sets, 10) || (prev ? prev.sets.length : 3));
      const targetReps = parseReps(spec.reps, prev && prev.sets[0] ? Number(prev.sets[0].reps) : 10);
      const sets = [];
      for (let i = 0; i < count; i++) {
        const ps = prev ? prev.sets[Math.min(i, prev.sets.length - 1)] : null;
        sets.push({ reps: targetReps, weight: ps ? Number(ps.weight) || 0 : 0, done: false });
      }
      const out = { exerciseId: spec.exerciseId, sets: sets };
      if (spec.rest) out.rest = spec.rest;
      return out;
    });
    const w = {
      date: opts.date || U.today(),
      name: opts.name || defaultWorkoutName(),
      durationMin: 0,
      notes: opts.notes || '',
      exercises: exercises,
      inProgress: true,
      startedAt: Date.now()
    };
    if (opts.programId) w.programId = opts.programId;
    if (opts.programDay) w.programDay = opts.programDay;
    if (opts.templateId) w.templateId = opts.templateId;
    return workoutsCol.add(w);
  }

  function startWorkout(opts) {
    const w = createWorkout(opts);
    FF.router.navigate('/workouts/' + w.id);
    return w;
  }

  function defaultWorkoutName() {
    const h = new Date().getHours();
    const part = h < 5 ? 'Night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 21 ? 'Evening' : 'Night';
    return part + ' Workout';
  }

  /* ---------- Audio ---------- */

  let audioCtx = null;
  /** Play `times` short beeps using WebAudio. Silently ignores unsupported browsers. */
  function beep(opts) {
    opts = opts || {};
    const freq = opts.freq || 880;
    const dur = opts.duration || 0.15;
    const times = opts.times || 1;
    const gap = opts.gap || 0.12;
    const volume = opts.volume == null ? 0.25 : opts.volume;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime + 0.01;
      for (let i = 0; i < times; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = t0 + i * (dur + gap);
        osc.type = opts.type || 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      }
    } catch (e) { /* audio unavailable */ }
  }

  function vibrate(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* ignore */ }
  }

  /* ---------- Exercise picker modal ---------- */

  /**
   * Searchable multi-select exercise picker.
   * opts: {title, multi (default true), exclude:[ids], onPick(ids)}
   */
  function openExercisePicker(opts) {
    opts = opts || {};
    const multi = opts.multi !== false;
    const list = allExercises();
    const favs = favorites().exercises;
    const recentIds = recentExerciseIds(20);
    const selected = [];
    const state = { q: '', muscle: '' };
    const muscles = U.unique(list.map(function (e) { return e.muscle; }).filter(Boolean)).sort();

    function rank(e) {
      if (favs.indexOf(e.id) !== -1) return 0;
      if (recentIds.indexOf(e.id) !== -1) return 1;
      return 2;
    }

    function filtered() {
      return U.sortBy(list.filter(function (e) {
        if (state.muscle === '__fav') { if (favs.indexOf(e.id) === -1) return false; }
        else if (state.muscle && e.muscle !== state.muscle) return false;
        return U.fuzzyMatch([e.name, e.muscle, e.equipment, (e.secondary || []).join(' ')].join(' '), state.q);
      }), function (e) { return rank(e) + ':' + e.name.toLowerCase(); });
    }

    function itemsHtml() {
      if (!list.length) return FF.ui.empty('🏋️', 'No exercises available', 'The exercise library could not be loaded.');
      const items = filtered();
      if (!items.length) return '<div class="wk-pick-none muted small">No exercises match your search.</div>';
      const shown = items.slice(0, 150);
      return shown.map(function (e) {
        const sel = selected.indexOf(e.id) !== -1;
        const excluded = (opts.exclude || []).indexOf(e.id) !== -1;
        const tag = favs.indexOf(e.id) !== -1 ? '<span class="wk-pick-tag">★</span>'
          : recentIds.indexOf(e.id) !== -1 ? '<span class="wk-pick-tag muted">recent</span>' : '';
        return '<button type="button" class="wk-pick-item' + (sel ? ' is-selected' : '') + '" data-pick="' + esc(e.id) + '">' +
          '<span class="wk-pick-check" aria-hidden="true">' + (sel ? '✓' : '') + '</span>' +
          '<span class="wk-pick-text"><span class="wk-pick-name">' + esc(e.name) + ' ' + tag + '</span>' +
          '<span class="small muted">' + esc(U.titleCase(e.muscle || '')) + ' · ' + esc(U.titleCase(e.equipment || '')) +
          (excluded ? ' · already added' : '') + '</span></span></button>';
      }).join('') + (items.length > shown.length
        ? '<div class="wk-pick-none muted small">Showing ' + shown.length + ' of ' + items.length + ' — refine your search.</div>' : '');
    }

    function chipsHtml() {
      const chips = [{ v: '', l: 'All' }, { v: '__fav', l: '★ Favorites' }].concat(muscles.map(function (m) {
        return { v: m, l: U.titleCase(m) };
      }));
      return chips.map(function (c) {
        return '<button type="button" class="chip' + (state.muscle === c.v ? ' active' : '') + '" data-muscle="' + esc(c.v) + '">' + esc(c.l) + '</button>';
      }).join('');
    }

    const body =
      '<div class="wk-picker">' +
      '<input class="input search wk-pick-search" type="search" placeholder="Search exercises…" autocomplete="off" aria-label="Search exercises">' +
      '<div class="chips wk-pick-chips">' + chipsHtml() + '</div>' +
      '<div class="wk-pick-list" role="listbox">' + itemsHtml() + '</div>' +
      '</div>';

    let modalEl = null;
    function refreshList() {
      if (!modalEl) return;
      U.qs('.wk-pick-list', modalEl).innerHTML = itemsHtml();
      U.qs('.wk-pick-chips', modalEl).innerHTML = chipsHtml();
      updateAddLabel();
    }
    function updateAddLabel() {
      if (!modalEl || !multi) return;
      const btns = U.qsa('.btn-primary', modalEl);
      const btn = btns[btns.length - 1];
      if (btn) btn.textContent = selected.length ? 'Add ' + U.pluralize(selected.length, 'exercise') : 'Add';
    }

    const m = FF.ui.modal({
      title: opts.title || 'Add exercises',
      size: 'md',
      body: body,
      actions: multi ? [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Add', kind: 'primary', onClick: function () {
            if (!selected.length) { FF.ui.toast('Select at least one exercise', 'warn'); return false; }
            opts.onPick && opts.onPick(selected.slice());
          }
        }
      ] : [{ label: 'Cancel', kind: 'ghost' }],
      onOpen: function (el) {
        modalEl = el;
        const search = U.qs('.wk-pick-search', el);
        if (search) {
          search.addEventListener('input', U.debounce(function () { state.q = search.value; refreshList(); }, 120));
          setTimeout(function () { search.focus(); }, 30);
        }
        U.on(el, 'click', '[data-muscle]', function (e, btn) {
          state.muscle = btn.getAttribute('data-muscle');
          refreshList();
        });
        U.on(el, 'click', '[data-pick]', function (e, btn) {
          const id = btn.getAttribute('data-pick');
          if (!multi) {
            opts.onPick && opts.onPick([id]);
            m && m.close();
            return;
          }
          const i = selected.indexOf(id);
          if (i === -1) selected.push(id); else selected.splice(i, 1);
          btn.classList.toggle('is-selected', i === -1);
          const chk = U.qs('.wk-pick-check', btn);
          if (chk) chk.textContent = i === -1 ? '✓' : '';
          updateAddLabel();
        });
      }
    });
    return m;
  }

  /** Exercise ids from recent workouts, most recent first. */
  function recentExerciseIds(limit) {
    const ids = [];
    sortWorkoutsDesc(finishedWorkouts()).some(function (w) {
      (w.exercises || []).forEach(function (ex) {
        if (ids.indexOf(ex.exerciseId) === -1) ids.push(ex.exerciseId);
      });
      return ids.length >= limit;
    });
    return ids.slice(0, limit);
  }

  FF.training = {
    units: units,
    unitLabel: unitLabel,
    toDisplay: toDisplay,
    fromDisplay: fromDisplay,
    fmtW: fmtW,
    fmtVol: fmtVol,
    fmtSet: fmtSet,
    e1rm: e1rm,
    exById: exById,
    exName: exName,
    allExercises: allExercises,
    settings: settings,
    favorites: favorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    parseReps: parseReps,
    doneSets: doneSets,
    workoutVolume: workoutVolume,
    workoutSetCount: workoutSetCount,
    finishedWorkouts: finishedWorkouts,
    sortWorkoutsDesc: sortWorkoutsDesc,
    exerciseHistory: exerciseHistory,
    bestSet: bestSet,
    lastPerformance: lastPerformance,
    createWorkout: createWorkout,
    startWorkout: startWorkout,
    openExercisePicker: openExercisePicker,
    beep: beep,
    vibrate: vibrate
  };

  /* ------------------------------------------------------------------ *
   * Small view helpers
   * ------------------------------------------------------------------ */

  function badge(text, kind) {
    return FF.ui && FF.ui.badge ? FF.ui.badge(text, kind) : '<span class="badge badge-' + esc(kind || 'info') + '">' + esc(text) + '</span>';
  }

  function chartColor(name, fallback) {
    const c = FF.charts && FF.charts.colors;
    return (c && c[name]) || fallback;
  }

  function weekLabel(weekIso, weekStart) {
    const thisWeek = U.startOfWeek(U.today(), weekStart);
    if (weekIso === thisWeek) return 'This week';
    if (weekIso === U.addDays(thisWeek, -7)) return 'Last week';
    return 'Week of ' + U.fmtDate(weekIso, 'full');
  }

  function programName(id) {
    const p = id && FF.data && FF.data.programById ? FF.data.programById(id) : null;
    return p ? p.name : '';
  }

  /** Count of personal-record sets flagged during logging. */
  function prCount(w) {
    let n = 0;
    (w.exercises || []).forEach(function (ex) {
      (ex.sets || []).forEach(function (s) { if (s.pr && setIsDone(s)) n++; });
    });
    return n;
  }

  /* ------------------------------------------------------------------ *
   * /workouts — history
   * ------------------------------------------------------------------ */

  const historyState = { q: '', period: 'all', muscle: '', limit: 25 };

  function streaks(list, weekStart) {
    const days = new Set(list.map(function (w) { return w.date; }));
    // Day streak: consecutive days ending today (or yesterday).
    let day = U.today();
    if (!days.has(day)) day = U.addDays(day, -1);
    let dayStreak = 0;
    while (days.has(day)) { dayStreak++; day = U.addDays(day, -1); }
    // Week streak: consecutive weeks with ≥1 workout, current week may still be pending.
    const weeks = new Set(list.map(function (w) { return U.startOfWeek(w.date, weekStart); }));
    let wk = U.startOfWeek(U.today(), weekStart);
    if (!weeks.has(wk)) wk = U.addDays(wk, -7);
    let weekStreak = 0;
    while (weeks.has(wk)) { weekStreak++; wk = U.addDays(wk, -7); }
    return { day: dayStreak, week: weekStreak };
  }

  function filterHistory(list) {
    const s = historyState;
    let minDate = null;
    if (s.period === '30') minDate = U.addDays(U.today(), -29);
    else if (s.period === '90') minDate = U.addDays(U.today(), -89);
    else if (s.period === 'year') minDate = U.today().slice(0, 4) + '-01-01';
    return list.filter(function (w) {
      if (minDate && w.date < minDate) return false;
      if (s.muscle) {
        const hit = (w.exercises || []).some(function (ex) {
          const info = exById(ex.exerciseId);
          return info && (info.muscle === s.muscle || (info.secondary || []).indexOf(s.muscle) !== -1);
        });
        if (!hit) return false;
      }
      if (s.q) {
        const text = [w.name, w.notes].concat((w.exercises || []).map(function (ex) { return exName(ex.exerciseId); })).join(' ');
        if (!U.fuzzyMatch(text, s.q)) return false;
      }
      return true;
    });
  }

  function historyItem(w) {
    const exNames = (w.exercises || []).map(function (ex) { return exName(ex.exerciseId); });
    const shownNames = exNames.slice(0, 4).join(', ') + (exNames.length > 4 ? ' +' + (exNames.length - 4) + ' more' : '');
    const d = U.parseDate(w.date);
    const prs = prCount(w);
    const prog = programName(w.programId);
    return '<div class="wk-item" data-id="' + esc(w.id) + '">' +
      '<a class="wk-item-main" href="#/workouts/' + encodeURIComponent(w.id) + '">' +
      '<div class="wk-item-date"><span class="wk-item-dow">' + esc(U.fmtDate(w.date, 'weekday')) + '</span>' +
      '<span class="wk-item-day">' + (isNaN(d) ? '?' : d.getDate()) + '</span></div>' +
      '<div class="wk-item-body">' +
      '<div class="wk-item-name">' + esc(w.name || 'Workout') +
      (prog ? ' <span class="pill wk-item-prog">' + esc(prog) + '</span>' : '') +
      (prs ? ' <span class="badge badge-success">🏆 ' + prs + ' PR' + (prs > 1 ? 's' : '') + '</span>' : '') + '</div>' +
      '<div class="small muted wk-item-ex">' + (shownNames ? esc(shownNames) : 'No exercises') + '</div>' +
      '<div class="wk-item-meta small">' +
      '<span>⏱ ' + (w.durationMin ? esc(w.durationMin) + ' min' : '–') + '</span>' +
      '<span>' + U.pluralize(workoutSetCount(w), 'set') + '</span>' +
      '<span>' + esc(fmtVol(workoutVolume(w))) + '</span>' +
      '<span class="muted">' + esc(U.relativeDate(w.date)) + '</span>' +
      '</div></div></a>' +
      '<div class="wk-item-actions">' +
      '<button class="btn btn-ghost btn-sm btn-icon" data-action="repeat" title="Repeat this workout" aria-label="Repeat workout">↻</button>' +
      '<button class="btn btn-ghost btn-sm btn-icon" data-action="delete" title="Delete workout" aria-label="Delete workout">🗑</button>' +
      '</div></div>';
  }

  function renderHistory(container) {
    const ws = settings().weekStart;
    const all = sortWorkoutsDesc(finishedWorkouts());
    const inProgress = sortWorkoutsDesc(workoutsCol.where(function (w) { return w.inProgress; }));
    const st = streaks(all, ws);
    const thisWeekStart = U.startOfWeek(U.today(), ws);
    const thisWeek = all.filter(function (w) { return w.date >= thisWeekStart; });
    const last30 = all.filter(function (w) { return w.date >= U.addDays(U.today(), -29); });
    const avgDur = Math.round(U.avg(all.filter(function (w) { return w.durationMin > 0; }), function (w) { return w.durationMin; }));
    const muscles = U.unique(allExercises().map(function (e) { return e.muscle; }).filter(Boolean)).sort();
    const templates = templatesCol.all();

    const actions =
      '<button class="btn" data-action="from-template"' + (templates.length ? '' : ' title="Create a template first"') + '>📋 From template</button>' +
      '<button class="btn btn-primary" data-action="start-empty">＋ Start workout</button>';

    const banner = inProgress.map(function (w) {
      const mins = w.startedAt ? Math.max(0, Math.round((Date.now() - w.startedAt) / 60000)) : 0;
      return '<div class="card wk-banner" data-id="' + esc(w.id) + '">' +
        '<span class="wk-live-dot" aria-hidden="true"></span>' +
        '<div class="wk-banner-text"><strong>' + esc(w.name || 'Workout') + '</strong>' +
        '<span class="small muted">In progress · started ' + (mins < 1 ? 'just now' : mins + ' min ago') + ' · ' +
        U.pluralize((w.exercises || []).length, 'exercise') + '</span></div>' +
        '<div class="spacer"></div>' +
        '<button class="btn btn-ghost btn-sm" data-action="discard">Discard</button>' +
        '<a class="btn btn-primary btn-sm" href="#/workouts/' + encodeURIComponent(w.id) + '">Resume</a>' +
        '</div>';
    }).join('');

    const stats =
      '<div class="grid grid-4 wk-stats">' +
      FF.ui.stat('This week', String(thisWeek.length), U.pluralize(thisWeek.length, 'workout'), '📅') +
      FF.ui.stat('Week streak', String(st.week), st.day > 1 ? st.day + '-day streak' : 'consecutive weeks', '🔥') +
      FF.ui.stat('Volume (30d)', fmtVol(U.sum(last30, workoutVolume)), U.pluralize(last30.length, 'workout'), '🏋️') +
      FF.ui.stat('Total workouts', String(all.length), avgDur ? 'avg ' + avgDur + ' min' : 'all time', '⏱') +
      '</div>';

    // Heatmap of training days (count per day).
    const heat = {};
    all.forEach(function (w) { heat[w.date] = (heat[w.date] || 0) + 1; });
    const heatHtml = FF.charts && FF.charts.heatmap ? FF.charts.heatmap(heat, { weeks: 20, color: chartColor('primary') }) : '';

    const filters =
      '<div class="toolbar wk-filters">' +
      '<input class="input search" type="search" data-filter="q" placeholder="Search workouts or exercises…" value="' + esc(historyState.q) + '">' +
      FF.ui.select('period', [
        { value: 'all', label: 'All time' }, { value: '30', label: 'Last 30 days' },
        { value: '90', label: 'Last 90 days' }, { value: 'year', label: 'This year' }
      ], historyState.period, 'data-filter="period"') +
      FF.ui.select('muscle', [{ value: '', label: 'All muscles' }].concat(muscles.map(function (m) {
        return { value: m, label: U.titleCase(m) };
      })), historyState.muscle, 'data-filter="muscle"') +
      '</div>';

    container.innerHTML =
      '<div class="wk-page">' +
      FF.ui.pageHeader('Workouts', all.length ? 'Your training history' : 'Log your first workout to get started', actions) +
      banner + stats +
      '<div class="grid grid-2 wk-top">' +
      FF.ui.card('Weekly volume', all.length
        ? '<canvas class="wk-chart" data-role="volume-chart" height="220"></canvas>'
        : '<p class="muted small">Your weekly training volume will appear here.</p>', '<span class="small muted">last 12 weeks · ' + unitLabel() + '</span>') +
      FF.ui.card('Activity', heatHtml || '<p class="muted small">No activity yet.</p>', '<a class="btn btn-ghost btn-sm" href="#/templates">Templates →</a>') +
      '</div>' +
      '<div class="card wk-history">' +
      '<div class="card-header"><h3 class="card-title">History</h3></div>' +
      '<div class="card-body">' + filters + '<div data-role="list"></div></div></div>' +
      '</div>';

    const listEl = U.qs('[data-role="list"]', container);

    function renderList() {
      if (!all.length) {
        listEl.innerHTML = FF.ui.empty('🏋️', 'No workouts yet', 'Start an empty workout, use a template, or follow a program.',
          '<button class="btn btn-primary" data-action="start-empty">Start your first workout</button> ' +
          '<a class="btn" href="#/programs">Browse programs</a>');
        return;
      }
      const filtered = filterHistory(all);
      if (!filtered.length) {
        listEl.innerHTML = FF.ui.empty('🔍', 'No matching workouts', 'Try a different search or filter.',
          '<button class="btn" data-action="clear-filters">Clear filters</button>');
        return;
      }
      const shown = filtered.slice(0, historyState.limit);
      const groups = U.groupBy(shown, function (w) { return U.startOfWeek(w.date, ws); });
      const weekKeys = Object.keys(groups).sort().reverse();
      let html = '<div class="small muted wk-count">' + U.pluralize(filtered.length, 'workout') + '</div>';
      weekKeys.forEach(function (wk) {
        const items = groups[wk];
        // Week summary covers all filtered workouts of that week (not only those shown).
        const weekAll = filtered.filter(function (w) { return U.startOfWeek(w.date, ws) === wk; });
        html += '<div class="wk-week">' +
          '<div class="wk-week-head"><strong>' + esc(weekLabel(wk, ws)) + '</strong>' +
          '<span class="small muted">' + U.pluralize(weekAll.length, 'workout') + ' · ' +
          esc(fmtVol(U.sum(weekAll, workoutVolume))) + ' · ' + U.sum(weekAll, function (w) { return w.durationMin || 0; }) + ' min</span></div>' +
          items.map(historyItem).join('') + '</div>';
      });
      if (filtered.length > shown.length) {
        html += '<div class="text-center mt-2"><button class="btn" data-action="more">Show more (' + (filtered.length - shown.length) + ' remaining)</button></div>';
      }
      listEl.innerHTML = html;
    }

    function drawChart() {
      const canvas = U.qs('[data-role="volume-chart"]', container);
      if (!canvas || !FF.charts || !FF.charts.bar) return;
      const weeks = [];
      const cur = U.startOfWeek(U.today(), ws);
      for (let i = 11; i >= 0; i--) weeks.push(U.addDays(cur, -7 * i));
      const vol = weeks.map(function (wk) {
        const end = U.addDays(wk, 7);
        return Math.round(Number(toDisplay(U.sum(all.filter(function (w) { return w.date >= wk && w.date < end; }), workoutVolume))) || 0);
      });
      FF.charts.bar(canvas, {
        labels: weeks.map(function (wk) { return U.fmtDate(wk, 'short'); }),
        series: [{ name: 'Volume', data: vol, color: chartColor('primary', '#6366f1') }],
        unit: unitLabel()
      });
    }

    renderList();
    drawChart();

    const unbind = [];
    const refilter = U.debounce(function () { historyState.limit = 25; renderList(); }, 150);
    unbind.push(U.on(container, 'input', '[data-filter="q"]', function (e, el) {
      historyState.q = el.value;
      refilter();
    }));
    unbind.push(U.on(container, 'change', '[data-filter="period"], [data-filter="muscle"]', function (e, el) {
      historyState[el.getAttribute('data-filter')] = el.value;
      historyState.limit = 25;
      renderList();
    }));
    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      const holder = el.closest('[data-id]');
      const id = holder ? holder.getAttribute('data-id') : null;
      switch (action) {
        case 'start-empty':
          FF.router.navigate('/workouts/new');
          break;
        case 'from-template':
          chooseTemplate();
          break;
        case 'more':
          historyState.limit += 25;
          renderList();
          break;
        case 'clear-filters':
          historyState.q = ''; historyState.period = 'all'; historyState.muscle = '';
          FF.router.refresh();
          break;
        case 'repeat': {
          e.preventDefault();
          const src = workoutsCol.get(id);
          if (src) repeatWorkout(src);
          break;
        }
        case 'delete': {
          e.preventDefault();
          const w = workoutsCol.get(id);
          if (!w) return;
          FF.ui.confirm('Delete “' + (w.name || 'Workout') + '” from ' + U.fmtDate(w.date, 'full') + '? This cannot be undone.',
            { title: 'Delete workout', okLabel: 'Delete', danger: true }).then(function (ok) {
            if (!ok) return;
            workoutsCol.remove(id);
            FF.ui.toast('Workout deleted', 'success');
            FF.router.refresh();
          });
          break;
        }
        case 'discard': {
          FF.ui.confirm('Discard this in-progress workout?', { title: 'Discard workout', okLabel: 'Discard', danger: true }).then(function (ok) {
            if (!ok) return;
            workoutsCol.remove(id);
            FF.router.refresh();
          });
          break;
        }
      }
    }));

    return function () { unbind.forEach(function (fn) { fn(); }); };
  }

  /** Start a new in-progress workout copying exercises and set targets from an existing one. */
  function repeatWorkout(src) {
    const w = workoutsCol.add({
      date: U.today(),
      name: src.name || 'Workout',
      durationMin: 0,
      notes: '',
      exercises: (src.exercises || []).map(function (ex) {
        const sets = (ex.sets || []).length ? ex.sets : [{ reps: 10, weight: 0 }];
        return {
          exerciseId: ex.exerciseId,
          sets: sets.map(function (s) { return { reps: Number(s.reps) || 0, weight: Number(s.weight) || 0, done: false }; })
        };
      }),
      programId: src.programId || undefined,
      inProgress: true,
      startedAt: Date.now()
    });
    FF.ui.toast('Started a copy of “' + (src.name || 'Workout') + '”', 'success');
    FF.router.navigate('/workouts/' + w.id);
  }

  /** Modal listing templates; picking one starts a workout from it. */
  function chooseTemplate() {
    const templates = U.sortBy(templatesCol.all(), function (t) { return (t.name || '').toLowerCase(); });
    if (!templates.length) {
      FF.ui.toast('No templates yet — create one first', 'info');
      FF.router.navigate('/templates');
      return;
    }
    const body = '<div class="list wk-tpl-choose">' + templates.map(function (t) {
      const names = (t.exercises || []).map(function (ex) { return exName(ex.exerciseId); });
      return '<button type="button" class="list-item wk-tpl-option" data-tpl="' + esc(t.id) + '">' +
        '<strong>' + esc(t.name || 'Untitled') + '</strong>' +
        '<span class="small muted">' + esc(names.slice(0, 5).join(', ') || 'No exercises') + (names.length > 5 ? '…' : '') + '</span></button>';
    }).join('') + '</div>';
    const m = FF.ui.modal({
      title: 'Start from template',
      size: 'md',
      body: body,
      actions: [{ label: 'Manage templates', kind: 'ghost', onClick: function () { FF.router.navigate('/templates'); } }],
      onOpen: function (el) {
        U.on(el, 'click', '[data-tpl]', function (e, btn) {
          const t = templatesCol.get(btn.getAttribute('data-tpl'));
          m.close();
          if (t) startFromTemplate(t);
        });
      }
    });
  }

  function startFromTemplate(t) {
    startWorkout({ name: t.name, exercises: t.exercises || [], templateId: t.id });
  }

  /* ------------------------------------------------------------------ *
   * /workouts/new and /workouts/:id — live logger
   * ------------------------------------------------------------------ */

  function normalizeWorkout(w) {
    const out = Object.assign({ name: 'Workout', date: U.today(), durationMin: 0, notes: '', exercises: [] }, w);
    out.exercises = (out.exercises || []).map(function (ex) {
      return {
        exerciseId: ex.exerciseId,
        rest: ex.rest,
        sets: (ex.sets || []).map(function (s) {
          return { reps: s.reps == null ? '' : s.reps, weight: s.weight == null ? '' : s.weight, done: !!s.done, pr: !!s.pr };
        })
      };
    });
    return out;
  }

  function renderNewWorkout(container, params, query) {
    query = query || {};
    let w;
    if (query.template) {
      const t = templatesCol.get(query.template);
      w = t ? createWorkout({ name: t.name, exercises: t.exercises || [], templateId: t.id }) : createWorkout({});
      if (!t) FF.ui.toast('Template not found — started an empty workout', 'warn');
    } else if (query.exercise) {
      w = createWorkout({ exercises: [{ exerciseId: query.exercise, sets: 3 }] });
    } else if (query.repeat) {
      const src = workoutsCol.get(query.repeat);
      w = createWorkout({
        name: src ? src.name : undefined,
        exercises: src ? (src.exercises || []).map(function (ex) {
          return { exerciseId: ex.exerciseId, sets: (ex.sets || []).length || 3, reps: ex.sets && ex.sets[0] ? ex.sets[0].reps : 10 };
        }) : []
      });
    } else {
      w = createWorkout({});
    }
    // Swap the URL to the permanent id without triggering a re-render.
    try { history.replaceState(null, '', '#/workouts/' + encodeURIComponent(w.id)); } catch (e) { /* ignore */ }
    return renderLogger(container, w);
  }

  function renderWorkoutRoute(container, params) {
    const w = workoutsCol.get(params.id);
    if (!w) {
      container.innerHTML = FF.ui.empty('🤷', 'Workout not found', 'It may have been deleted.',
        '<a class="btn btn-primary" href="#/workouts">Back to workouts</a>');
      return null;
    }
    return renderLogger(container, w);
  }

  function renderLogger(container, stored) {
    let w = normalizeWorkout(stored);
    const live = !!w.inProgress;
    const restDefault = settings().restSeconds;
    const prToasted = {};        // exerciseId → highest e1RM already celebrated this session
    const histCache = {};        // exerciseId → {prev, best}
    let rest = null;             // {endAt, total}
    let saveTimer = null;
    let removed = false;
    const unbind = [];

    function hist(exId) {
      if (!histCache[exId]) {
        histCache[exId] = { prev: lastPerformance(exId, w.id), best: bestSet(exId, w.id) };
      }
      return histCache[exId];
    }

    /* ---------- persistence ---------- */

    function serialize() {
      const out = Object.assign({}, w);
      out.exercises = w.exercises.map(function (ex) {
        const e = { exerciseId: ex.exerciseId, sets: ex.sets.map(function (s) {
          const o = { reps: s.reps === '' ? 0 : Number(s.reps) || 0, weight: s.weight === '' ? 0 : Number(s.weight) || 0, done: !!s.done };
          if (s.pr) o.pr = true;
          return o;
        }) };
        if (ex.rest) e.rest = ex.rest;
        return e;
      });
      return out;
    }

    function saveNow() {
      clearTimeout(saveTimer);
      saveTimer = null;
      if (removed) return;
      workoutsCol.update(w.id, serialize());
    }

    function saveSoon() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveNow, 400);
    }

    /* ---------- rendering ---------- */

    function elapsedSec() {
      return w.startedAt ? Math.max(0, (Date.now() - w.startedAt) / 1000) : 0;
    }

    function headerHtml() {
      const prog = programName(w.programId);
      return '<div class="card wk-log-head">' +
        '<div class="wk-log-title">' +
        '<input class="input wk-log-name" data-field="name" value="' + esc(w.name) + '" maxlength="80" aria-label="Workout name">' +
        '<div class="row gap-2 wrap wk-log-sub">' +
        '<input type="date" class="input wk-log-date" data-field="date" value="' + esc(w.date) + '" aria-label="Workout date">' +
        (live ? '<span class="wk-live"><span class="wk-live-dot"></span>In progress</span>' : badge('Completed', 'success')) +
        (prog ? '<span class="pill">📘 ' + esc(prog) + (w.programDay ? ' · ' + esc(w.programDay.toUpperCase()) : '') + '</span>' : '') +
        '</div></div>' +
        '<div class="wk-log-clock">' +
        (live
          ? '<div class="wk-elapsed" data-role="elapsed">' + U.fmtDuration(elapsedSec()) + '</div><div class="small muted">elapsed</div>'
          : '<label class="small muted" for="wk-dur">Duration (min)</label><input id="wk-dur" class="input wk-dur" type="number" min="0" step="1" data-field="durationMin" value="' + esc(w.durationMin || '') + '">') +
        '</div>' +
        '<div class="wk-log-actions">' +
        '<button class="btn btn-ghost btn-sm" data-action="save-template" title="Save as template">📋 Save as template</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="discard">' + (live ? 'Discard' : 'Delete') + '</button>' +
        (live
          ? '<button class="btn btn-primary" data-action="finish">✓ Finish</button>'
          : '<button class="btn btn-primary" data-action="done-edit">Done</button>') +
        '</div></div>';
    }

    function summaryHtml() {
      const s = serialize();
      const totalSets = U.sum(w.exercises, function (ex) { return ex.sets.length; });
      const done = workoutSetCount(s);
      const prs = prCount(s);
      return '<div class="wk-sum-item"><span class="wk-sum-val">' + w.exercises.length + '</span><span class="small muted">exercises</span></div>' +
        '<div class="wk-sum-item"><span class="wk-sum-val">' + done + '<span class="muted small">/' + totalSets + '</span></span><span class="small muted">sets done</span></div>' +
        '<div class="wk-sum-item"><span class="wk-sum-val">' + esc(fmtVol(workoutVolume(s))) + '</span><span class="small muted">volume</span></div>' +
        '<div class="wk-sum-item"><span class="wk-sum-val">' + (prs ? '🏆 ' + prs : '–') + '</span><span class="small muted">PRs</span></div>' +
        (totalSets ? '<div class="wk-sum-bar">' + FF.ui.progress(done, totalSets, { color: 'var(--success)' }) + '</div>' : '');
    }

    function setRow(ex, s, si, h) {
      const prevSet = h.prev ? h.prev.sets[si] : null;
      const wPh = prevSet ? toDisplay(prevSet.weight) : '';
      const rPh = prevSet ? prevSet.reps : '';
      const wVal = s.weight === '' || Number(s.weight) === 0 ? '' : toDisplay(s.weight);
      const rVal = s.reps === '' || Number(s.reps) === 0 ? '' : s.reps;
      return '<tr class="wk-set' + (s.done ? ' is-done' : '') + '" data-si="' + si + '">' +
        '<td class="wk-set-num">' + (s.pr && s.done ? '<span title="Personal record">🏆</span>' : si + 1) + '</td>' +
        '<td class="wk-set-prev">' + (prevSet
          ? '<button type="button" class="wk-prev-btn" data-action="use-prev" title="Use previous">' + esc(fmtSet(prevSet)) + '</button>'
          : '<span class="muted">–</span>') + '</td>' +
        '<td><input class="input wk-in" type="number" inputmode="decimal" min="0" step="any" data-set-field="weight" value="' + esc(wVal) + '" placeholder="' + esc(wPh) + '" aria-label="Weight set ' + (si + 1) + '"></td>' +
        '<td><input class="input wk-in" type="number" inputmode="numeric" min="0" step="1" data-set-field="reps" value="' + esc(rVal) + '" placeholder="' + esc(rPh) + '" aria-label="Reps set ' + (si + 1) + '"></td>' +
        '<td class="text-center"><button type="button" class="wk-check' + (s.done ? ' is-on' : '') + '" data-action="toggle-set" aria-pressed="' + s.done + '" aria-label="Mark set done">✓</button></td>' +
        '<td class="text-right"><button type="button" class="btn btn-ghost btn-icon btn-sm wk-set-del" data-action="remove-set" aria-label="Remove set">×</button></td>' +
        '</tr>';
    }

    function exerciseHtml(ex, ei) {
      const info = exById(ex.exerciseId);
      const h = hist(ex.exerciseId);
      const name = info ? info.name : 'Unknown exercise';
      const meta = info ? [U.titleCase(info.muscle || ''), U.titleCase(info.equipment || '')].filter(Boolean).join(' · ') : 'This exercise is no longer in the library';
      const doneN = ex.sets.filter(function (s) { return s.done; }).length;
      const hint = h.prev
        ? '<span>Last: ' + esc(U.relativeDate(h.prev.date)) + ' — ' + esc(h.prev.sets.map(fmtSet).join(', ')) + '</span>'
        : '<span>First time logging this exercise</span>';
      const best = h.best ? '<span>Best: ' + esc(fmtSet(h.best)) + ' · e1RM ' + esc(fmtW(h.best.e1rm)) + '</span>' : '';
      return '<section class="card wk-ex' + (doneN && doneN === ex.sets.length ? ' is-complete' : '') + '" data-ei="' + ei + '">' +
        '<header class="wk-ex-head">' +
        '<div class="wk-ex-title">' +
        (info ? '<a class="wk-ex-name" href="#/exercises/' + encodeURIComponent(ex.exerciseId) + '">' + esc(name) + '</a>' : '<span class="wk-ex-name">' + esc(name) + '</span>') +
        '<span class="small muted">' + esc(meta) + '</span></div>' +
        '<div class="wk-ex-tools">' +
        '<span class="small muted wk-ex-count">' + doneN + '/' + ex.sets.length + '</span>' +
        '<button class="btn btn-ghost btn-icon btn-sm" data-action="move-up" aria-label="Move up"' + (ei === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button class="btn btn-ghost btn-icon btn-sm" data-action="move-down" aria-label="Move down"' + (ei === w.exercises.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button class="btn btn-ghost btn-icon btn-sm" data-action="remove-exercise" aria-label="Remove exercise">✕</button>' +
        '</div></header>' +
        '<div class="wk-ex-hint small muted">' + hint + best + '</div>' +
        '<div class="wk-sets-wrap"><table class="wk-sets">' +
        '<thead><tr><th>Set</th><th>Previous</th><th>' + unitLabel() + '</th><th>Reps</th><th class="text-center">Done</th><th></th></tr></thead>' +
        '<tbody>' + ex.sets.map(function (s, si) { return setRow(ex, s, si, h); }).join('') + '</tbody></table></div>' +
        '<div class="wk-ex-foot">' +
        '<button class="btn btn-ghost btn-sm" data-action="add-set">＋ Add set</button>' +
        (h.prev ? '<button class="btn btn-ghost btn-sm" data-action="fill-prev">Copy last session</button>' : '') +
        '<button class="btn btn-ghost btn-sm" data-action="complete-all">Complete all</button>' +
        '</div></section>';
    }

    function listHtml() {
      if (!w.exercises.length) {
        return FF.ui.empty('➕', 'No exercises yet', 'Add exercises from the library to start logging sets.',
          '<button class="btn btn-primary" data-action="add-exercise">Add exercises</button>');
      }
      return w.exercises.map(exerciseHtml).join('');
    }

    function restHtml() {
      return '<div class="wk-rest" data-role="rest" hidden>' +
        '<div class="wk-rest-track"><div class="wk-rest-fill" data-role="rest-fill"></div></div>' +
        '<div class="wk-rest-row">' +
        '<span class="wk-rest-label">Rest</span>' +
        '<strong class="wk-rest-time" data-role="rest-time">00:00</strong>' +
        '<div class="spacer"></div>' +
        '<button class="btn btn-sm btn-ghost" data-action="rest-minus">−15s</button>' +
        '<button class="btn btn-sm btn-ghost" data-action="rest-plus">+15s</button>' +
        '<button class="btn btn-sm" data-action="rest-skip">Skip</button>' +
        '</div></div>';
    }

    function renderAll() {
      container.innerHTML =
        '<div class="wk-logger">' +
        '<div class="row gap-2 wk-crumbs small"><a href="#/workouts">← Workouts</a></div>' +
        headerHtml() +
        '<div class="card wk-summary" data-role="summary">' + summaryHtml() + '</div>' +
        '<div class="wk-ex-list" data-role="list">' + listHtml() + '</div>' +
        '<button class="btn btn-block wk-add-ex" data-action="add-exercise">＋ Add exercises</button>' +
        '<div class="card wk-notes"><div class="card-body">' +
        '<label class="small muted" for="wk-notes">Notes</label>' +
        '<textarea id="wk-notes" class="input" rows="3" data-field="notes" placeholder="How did it feel? Anything to remember next time?">' + esc(w.notes || '') + '</textarea>' +
        '</div></div>' +
        (live ? '<div class="wk-log-bottom"><button class="btn btn-primary btn-block" data-action="finish">✓ Finish workout</button></div>' : '') +
        restHtml() +
        '</div>';
      updateRest();
    }

    function renderList() {
      const listEl = U.qs('[data-role="list"]', container);
      if (listEl) listEl.innerHTML = listHtml();
      renderSummary();
    }

    function renderExercise(ei) {
      const el = U.qs('.wk-ex[data-ei="' + ei + '"]', container);
      if (!el || !w.exercises[ei]) { renderList(); return; }
      const tmp = document.createElement('div');
      tmp.innerHTML = exerciseHtml(w.exercises[ei], ei);
      el.replaceWith(tmp.firstChild);
      renderSummary();
    }

    function renderSummary() {
      const el = U.qs('[data-role="summary"]', container);
      if (el) el.innerHTML = summaryHtml();
    }

    /* ---------- timers ---------- */

    function startRest(seconds) {
      const secs = Math.max(5, seconds || restDefault);
      rest = { endAt: Date.now() + secs * 1000, total: secs };
      updateRest();
    }

    function updateRest() {
      const el = U.qs('[data-role="rest"]', container);
      if (!el) return;
      if (!rest) { el.hidden = true; return; }
      const left = Math.max(0, (rest.endAt - Date.now()) / 1000);
      el.hidden = false;
      U.qs('[data-role="rest-time"]', el).textContent = U.fmtDuration(Math.ceil(left));
      U.qs('[data-role="rest-fill"]', el).style.width = (100 * left / rest.total).toFixed(1) + '%';
      el.classList.toggle('is-ending', left <= 5);
      if (left <= 0) {
        rest = null;
        el.hidden = true;
        beep({ freq: 880, times: 3 });
        vibrate([200, 100, 200]);
        FF.ui.toast('Rest over — next set!', 'info');
      }
    }

    function tick() {
      if (live) {
        const el = U.qs('[data-role="elapsed"]', container);
        if (el) el.textContent = U.fmtDuration(elapsedSec());
      }
      if (rest) updateRest();
    }

    const ticker = setInterval(tick, 250);

    /* ---------- set logic ---------- */

    function checkPR(ex, s) {
      const h = hist(ex.exerciseId);
      const v = e1rm(s.weight, s.reps);
      if (!v || !h.best) return false; // need a previous record to beat
      const bar = Math.max(h.best.e1rm, prToasted[ex.exerciseId] || 0);
      if (v > bar + 1e-9) {
        prToasted[ex.exerciseId] = v;
        s.pr = true;
        FF.ui.toast('🏆 New PR on ' + exName(ex.exerciseId) + '! Est. 1RM ' + fmtW(v) + ' (was ' + fmtW(h.best.e1rm) + ')', 'success');
        beep({ freq: 1320, times: 2, duration: 0.12 });
        return true;
      }
      return false;
    }

    function toggleSet(ei, si) {
      const ex = w.exercises[ei];
      const s = ex && ex.sets[si];
      if (!s) return;
      if (s.done) {
        s.done = false;
        s.pr = false;
      } else {
        const h = hist(ex.exerciseId);
        const prevSet = h.prev ? h.prev.sets[si] : null;
        // Fill empty inputs from placeholders (previous performance).
        if ((s.reps === '' || Number(s.reps) === 0) && prevSet) s.reps = Number(prevSet.reps) || '';
        if ((s.weight === '' || Number(s.weight) === 0) && prevSet && Number(prevSet.weight) > 0) s.weight = Number(prevSet.weight);
        if (!(Number(s.reps) > 0)) {
          FF.ui.toast('Enter the number of reps first', 'warn');
          const input = U.qs('.wk-ex[data-ei="' + ei + '"] tr[data-si="' + si + '"] [data-set-field="reps"]', container);
          if (input) input.focus();
          return;
        }
        s.done = true;
        checkPR(ex, s);
        if (live) {
          const isLast = ei === w.exercises.length - 1 && ex.sets.every(function (x) { return x.done; });
          if (!isLast) startRest(parseRest(ex.rest) || restDefault);
        }
      }
      saveNow();
      renderExercise(ei);
    }

    function parseRest(r) {
      if (!r) return 0;
      if (typeof r === 'number') return r;
      const m = String(r).match(/(\d+)\s*(m|min)?/i);
      if (!m) return 0;
      return m[2] ? parseInt(m[1], 10) * 60 : parseInt(m[1], 10);
    }

    function addExercises(ids) {
      ids.forEach(function (id) {
        const h = hist(id);
        const prevSets = h.prev ? h.prev.sets : null;
        const n = prevSets ? Math.min(prevSets.length, 8) : 3;
        const sets = [];
        for (let i = 0; i < n; i++) sets.push({ reps: '', weight: '', done: false, pr: false });
        w.exercises.push({ exerciseId: id, sets: sets });
      });
      saveNow();
      renderList();
      FF.ui.toast('Added ' + U.pluralize(ids.length, 'exercise'), 'success');
    }

    /* ---------- finishing ---------- */

    function finish() {
      if (!w.exercises.length) {
        FF.ui.toast('Add at least one exercise before finishing', 'warn');
        return;
      }
      const incomplete = [];
      w.exercises.forEach(function (ex) {
        ex.sets.forEach(function (s) { if (!s.done) incomplete.push(s); });
      });
      const anyDone = w.exercises.some(function (ex) { return ex.sets.some(function (s) { return s.done; }); });
      const step = incomplete.length
        ? (anyDone
          ? FF.ui.confirm('You have ' + U.pluralize(incomplete.length, 'unfinished set') + '. Choose “Remove” to drop them and finish, or cancel to keep logging.',
            { title: 'Finish workout?', okLabel: 'Remove & finish' })
          : FF.ui.confirm('No sets are marked done yet. Mark all sets with reps as completed and finish?',
            { title: 'Finish workout?', okLabel: 'Complete & finish' }).then(function (ok) {
            if (ok) {
              w.exercises.forEach(function (ex) { ex.sets.forEach(function (s) { if (Number(s.reps) > 0) s.done = true; }); });
            }
            return ok;
          }))
        : Promise.resolve(true);

      step.then(function (ok) {
        if (!ok) return;
        // Drop unfinished sets and exercises left empty.
        w.exercises.forEach(function (ex) { ex.sets = ex.sets.filter(function (s) { return s.done; }); });
        w.exercises = w.exercises.filter(function (ex) { return ex.sets.length; });
        if (!w.exercises.length) {
          FF.ui.toast('Nothing to save — log some sets first', 'warn');
          renderList();
          return;
        }
        w.durationMin = Math.max(1, Math.round(elapsedSec() / 60));
        w.inProgress = false;
        w.finishedAt = Date.now();
        saveNow();
        markProgramDay();
        rest = null;
        showFinishSummary();
      });
    }

    function markProgramDay() {
      if (!w.programId || !w.programDay) return;
      const ap = FF.store.get('activeProgram', null);
      if (!ap || ap.programId !== w.programId) return;
      FF.store.update('activeProgram', function (cur) {
        const next = Object.assign({}, cur);
        next.completed = Object.assign({}, cur.completed || {});
        next.completed[w.programDay] = w.date || U.today();
        return next;
      }, ap);
    }

    function showFinishSummary() {
      const s = serialize();
      const prs = prCount(s);
      const body =
        '<div class="wk-finish">' +
        '<div class="wk-finish-emoji">🎉</div>' +
        '<h3>' + esc(w.name) + '</h3>' +
        '<p class="muted">' + esc(U.fmtDate(w.date, 'long')) + '</p>' +
        '<div class="grid grid-2 wk-finish-stats">' +
        FF.ui.stat('Duration', w.durationMin + ' min', null, '⏱') +
        FF.ui.stat('Volume', fmtVol(workoutVolume(s)), null, '🏋️') +
        FF.ui.stat('Sets', String(workoutSetCount(s)), U.pluralize(w.exercises.length, 'exercise'), '✅') +
        FF.ui.stat('Records', String(prs), prs ? 'new personal bests' : 'keep pushing', '🏆') +
        '</div></div>';
      FF.ui.modal({
        title: 'Workout complete',
        size: 'sm',
        body: body,
        actions: [
          { label: 'Save as template', kind: 'ghost', onClick: function () { saveAsTemplate(); } },
          { label: 'Done', kind: 'primary' }
        ],
        onClose: function () { FF.router.navigate('/workouts'); }
      });
      beep({ freq: 660, times: 1, duration: 0.2 });
    }

    function saveAsTemplate() {
      if (!w.exercises.length) { FF.ui.toast('Add exercises first', 'warn'); return; }
      FF.ui.prompt('Template name', { title: 'Save as template', value: w.name, placeholder: 'e.g. Push Day' }).then(function (name) {
        if (name == null) return;
        name = String(name).trim() || w.name || 'Template';
        templatesCol.add({
          name: name,
          exercises: w.exercises.map(function (ex) {
            const repsList = ex.sets.map(function (s) { return Number(s.reps) || 0; }).filter(Boolean);
            return {
              exerciseId: ex.exerciseId,
              sets: Math.max(1, ex.sets.length),
              reps: repsList.length ? repsList[0] : 10
            };
          })
        });
        FF.ui.toast('Template “' + name + '” saved', 'success');
      });
    }

    /* ---------- events ---------- */

    function locate(el) {
      const exEl = el.closest('[data-ei]');
      const setEl = el.closest('[data-si]');
      return {
        ei: exEl ? parseInt(exEl.getAttribute('data-ei'), 10) : -1,
        si: setEl ? parseInt(setEl.getAttribute('data-si'), 10) : -1
      };
    }

    unbind.push(U.on(container, 'input', '[data-set-field]', function (e, el) {
      const loc = locate(el);
      const s = w.exercises[loc.ei] && w.exercises[loc.ei].sets[loc.si];
      if (!s) return;
      const field = el.getAttribute('data-set-field');
      if (field === 'weight') s.weight = el.value === '' ? '' : fromDisplay(el.value);
      else s.reps = el.value === '' ? '' : Math.max(0, Math.round(Number(el.value) || 0));
      saveSoon();
      renderSummary();
    }));

    // Enter in a set input moves to the next input.
    unbind.push(U.on(container, 'keydown', '[data-set-field]', function (e, el) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const inputs = U.qsa('[data-set-field]', container);
      const i = inputs.indexOf(el);
      if (i !== -1 && inputs[i + 1]) inputs[i + 1].focus();
      else el.blur();
    }));

    unbind.push(U.on(container, 'input', '[data-field]', function (e, el) {
      const f = el.getAttribute('data-field');
      if (f === 'durationMin') w.durationMin = Math.max(0, parseInt(el.value, 10) || 0);
      else if (f === 'name') w.name = el.value;
      else if (f === 'notes') w.notes = el.value;
      else if (f === 'date') { if (el.value) w.date = el.value; }
      saveSoon();
    }));

    unbind.push(U.on(container, 'change', '[data-field="name"]', function (e, el) {
      if (!el.value.trim()) { w.name = defaultWorkoutName(); el.value = w.name; }
      saveNow();
    }));

    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      const loc = locate(el);
      const ex = w.exercises[loc.ei];
      switch (action) {
        case 'add-exercise':
          openExercisePicker({
            exclude: w.exercises.map(function (x) { return x.exerciseId; }),
            onPick: addExercises
          });
          break;
        case 'toggle-set':
          toggleSet(loc.ei, loc.si);
          break;
        case 'add-set': {
          if (!ex) return;
          const last = ex.sets[ex.sets.length - 1];
          ex.sets.push({ reps: last ? last.reps : '', weight: last ? last.weight : '', done: false, pr: false });
          saveNow();
          renderExercise(loc.ei);
          break;
        }
        case 'remove-set':
          if (!ex) return;
          ex.sets.splice(loc.si, 1);
          saveNow();
          renderExercise(loc.ei);
          break;
        case 'use-prev': {
          if (!ex) return;
          const h = hist(ex.exerciseId);
          const ps = h.prev && h.prev.sets[loc.si];
          if (!ps) return;
          ex.sets[loc.si].reps = Number(ps.reps) || '';
          ex.sets[loc.si].weight = Number(ps.weight) || '';
          saveNow();
          renderExercise(loc.ei);
          break;
        }
        case 'fill-prev': {
          if (!ex) return;
          const h = hist(ex.exerciseId);
          if (!h.prev) return;
          ex.sets = h.prev.sets.map(function (ps) {
            return { reps: Number(ps.reps) || '', weight: Number(ps.weight) || '', done: false, pr: false };
          });
          saveNow();
          renderExercise(loc.ei);
          break;
        }
        case 'complete-all': {
          if (!ex) return;
          let missing = 0;
          ex.sets.forEach(function (s, si) {
            if (s.done) return;
            const h = hist(ex.exerciseId);
            const ps = h.prev ? h.prev.sets[si] : null;
            if ((s.reps === '' || !Number(s.reps)) && ps) s.reps = Number(ps.reps);
            if ((s.weight === '' || !Number(s.weight)) && ps) s.weight = Number(ps.weight) || '';
            if (Number(s.reps) > 0) { s.done = true; checkPR(ex, s); } else missing++;
          });
          if (missing) FF.ui.toast(U.pluralize(missing, 'set') + ' skipped — no reps entered', 'warn');
          saveNow();
          renderExercise(loc.ei);
          break;
        }
        case 'move-up':
        case 'move-down': {
          const to = action === 'move-up' ? loc.ei - 1 : loc.ei + 1;
          if (!ex || to < 0 || to >= w.exercises.length) return;
          w.exercises.splice(loc.ei, 1);
          w.exercises.splice(to, 0, ex);
          saveNow();
          renderList();
          break;
        }
        case 'remove-exercise': {
          if (!ex) return;
          const hasData = ex.sets.some(function (s) { return s.done; });
          const go = function () {
            w.exercises.splice(loc.ei, 1);
            saveNow();
            renderList();
          };
          if (!hasData) { go(); return; }
          FF.ui.confirm('Remove ' + exName(ex.exerciseId) + ' and its logged sets?', { title: 'Remove exercise', okLabel: 'Remove', danger: true })
            .then(function (ok) { if (ok) go(); });
          break;
        }
        case 'rest-minus':
          if (rest) { rest.endAt -= 15000; updateRest(); }
          break;
        case 'rest-plus':
          if (rest) { rest.endAt += 15000; rest.total += 15; updateRest(); }
          break;
        case 'rest-skip':
          rest = null;
          updateRest();
          break;
        case 'finish':
          saveNow();
          finish();
          break;
        case 'done-edit':
          saveNow();
          FF.ui.toast('Workout saved', 'success');
          FF.router.navigate('/workouts');
          break;
        case 'save-template':
          saveNow();
          saveAsTemplate();
          break;
        case 'discard':
          FF.ui.confirm(live ? 'Discard this workout? Logged sets will be lost.' : 'Delete this workout permanently?',
            { title: live ? 'Discard workout' : 'Delete workout', okLabel: live ? 'Discard' : 'Delete', danger: true }).then(function (ok) {
            if (!ok) return;
            removed = true;
            clearTimeout(saveTimer);
            workoutsCol.remove(w.id);
            FF.ui.toast(live ? 'Workout discarded' : 'Workout deleted', 'success');
            FF.router.navigate('/workouts');
          });
          break;
      }
    }));

    renderAll();

    return function cleanup() {
      clearInterval(ticker);
      unbind.forEach(function (fn) { fn(); });
      if (removed) return;
      if (saveTimer) saveNow();
      // Drop abandoned empty workouts so they don't clutter history.
      const cur = workoutsCol.get(w.id);
      if (cur && cur.inProgress && !(cur.exercises || []).length) workoutsCol.remove(w.id);
    };
  }

  /* ------------------------------------------------------------------ *
   * /templates — CRUD
   * ------------------------------------------------------------------ */

  let tplDraft = null; // template currently being edited (null → list view)

  function renderTemplates(container) {
    const unbind = [];

    function listView() {
      const templates = U.sortBy(templatesCol.all(), function (t) { return (t.name || '').toLowerCase(); });
      const usage = {};
      finishedWorkouts().forEach(function (w) {
        if (w.templateId) usage[w.templateId] = (usage[w.templateId] || 0) + 1;
      });
      const cards = templates.map(function (t) {
        const exs = t.exercises || [];
        const totalSets = U.sum(exs, function (e) { return parseInt(e.sets, 10) || 0; });
        return '<div class="card wk-tpl" data-id="' + esc(t.id) + '">' +
          '<div class="card-body">' +
          '<div class="wk-tpl-head"><h3 class="card-title">' + esc(t.name || 'Untitled') + '</h3>' +
          '<span class="small muted">' + U.pluralize(exs.length, 'exercise') + ' · ' + U.pluralize(totalSets, 'set') + '</span></div>' +
          '<ul class="wk-tpl-ex">' + (exs.length ? exs.slice(0, 6).map(function (e) {
            return '<li><span>' + esc(exName(e.exerciseId)) + '</span><span class="muted small">' + esc(e.sets) + ' × ' + esc(e.reps) + '</span></li>';
          }).join('') + (exs.length > 6 ? '<li class="muted small">+' + (exs.length - 6) + ' more</li>' : '') : '<li class="muted small">No exercises</li>') + '</ul>' +
          (usage[t.id] ? '<div class="small muted">Used ' + U.pluralize(usage[t.id], 'time') + '</div>' : '') +
          '<div class="wk-tpl-actions">' +
          '<button class="btn btn-primary btn-sm" data-action="start">▶ Start</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="edit">Edit</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="duplicate">Duplicate</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="delete">Delete</button>' +
          '</div></div></div>';
      }).join('');

      const hasPrograms = FF.data && Array.isArray(FF.data.programs) && FF.data.programs.length;
      container.innerHTML =
        '<div class="wk-page">' +
        FF.ui.pageHeader('Templates', 'Reusable workouts you can start in one tap',
          (hasPrograms ? '<button class="btn" data-action="import">Import from program</button>' : '') +
          '<button class="btn btn-primary" data-action="new">＋ New template</button>') +
        (templates.length
          ? '<div class="grid grid-3 wk-tpl-grid">' + cards + '</div>'
          : FF.ui.empty('📋', 'No templates yet', 'Create a template, import days from a program, or save any workout as a template.',
            '<button class="btn btn-primary" data-action="new">Create template</button>')) +
        '</div>';
    }

    function editorView() {
      const d = tplDraft;
      const rows = d.exercises.map(function (e, i) {
        return '<div class="wk-tpl-row" data-i="' + i + '">' +
          '<span class="wk-tpl-idx">' + (i + 1) + '</span>' +
          '<span class="wk-tpl-name">' + esc(exName(e.exerciseId)) + '</span>' +
          '<label class="wk-tpl-num"><span class="small muted">Sets</span><input class="input" type="number" min="1" max="20" data-tf="sets" value="' + esc(e.sets) + '"></label>' +
          '<label class="wk-tpl-num"><span class="small muted">Reps</span><input class="input" type="text" maxlength="10" data-tf="reps" value="' + esc(e.reps) + '"></label>' +
          '<div class="wk-tpl-row-tools">' +
          '<button class="btn btn-ghost btn-icon btn-sm" data-action="up" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="btn btn-ghost btn-icon btn-sm" data-action="down" aria-label="Move down"' + (i === d.exercises.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button class="btn btn-ghost btn-icon btn-sm" data-action="remove" aria-label="Remove">✕</button>' +
          '</div></div>';
      }).join('');

      container.innerHTML =
        '<div class="wk-page">' +
        FF.ui.pageHeader(d.id ? 'Edit template' : 'New template', 'Choose exercises and target sets × reps',
          '<button class="btn btn-ghost" data-action="cancel">Cancel</button><button class="btn btn-primary" data-action="save">Save template</button>') +
        '<div class="card"><div class="card-body stack">' +
        FF.ui.field('Name', '<input class="input" data-tf="name" maxlength="60" placeholder="e.g. Upper Body A" value="' + esc(d.name) + '">') +
        '<div class="wk-tpl-rows">' + (rows || '<p class="muted small">No exercises added yet.</p>') + '</div>' +
        '<button class="btn btn-block wk-add-ex" data-action="add">＋ Add exercises</button>' +
        '</div></div></div>';
    }

    function render() {
      if (tplDraft) editorView(); else listView();
    }

    function openEditor(t) {
      tplDraft = t ? JSON.parse(JSON.stringify({ id: t.id, name: t.name || '', exercises: t.exercises || [] }))
        : { id: null, name: '', exercises: [] };
      render();
    }

    function importFromProgram() {
      const programs = FF.data.programs || [];
      const body = FF.ui.field('Program', FF.ui.select('program', programs.map(function (p) {
        return { value: p.id, label: p.name + ' (' + U.pluralize((p.days || []).length, 'day') + ')' };
      }), programs[0] && programs[0].id, 'data-role="prog-select"'), 'Creates one template per training day.');
      FF.ui.modal({
        title: 'Import from program',
        size: 'sm',
        body: body,
        actions: [
          { label: 'Cancel', kind: 'ghost' },
          {
            label: 'Import', kind: 'primary', onClick: function (el) {
              const sel = U.qs('select', el);
              const p = sel && FF.data.programById ? FF.data.programById(sel.value) : null;
              if (!p) { FF.ui.toast('Program not found', 'error'); return false; }
              const created = (p.days || []).map(function (day) {
                return {
                  name: p.name + ' — ' + (day.name || 'Day'),
                  exercises: (day.exercises || []).map(function (e) {
                    return { exerciseId: e.exerciseId, sets: parseInt(e.sets, 10) || 3, reps: e.reps == null ? 10 : e.reps };
                  })
                };
              });
              if (templatesCol.addMany) templatesCol.addMany(created); else created.forEach(function (t) { templatesCol.add(t); });
              FF.ui.toast('Imported ' + U.pluralize(created.length, 'template'), 'success');
              render();
            }
          }
        ]
      });
    }

    unbind.push(U.on(container, 'input', '[data-tf]', function (e, el) {
      if (!tplDraft) return;
      const f = el.getAttribute('data-tf');
      if (f === 'name') { tplDraft.name = el.value; return; }
      const row = el.closest('[data-i]');
      const item = row && tplDraft.exercises[parseInt(row.getAttribute('data-i'), 10)];
      if (!item) return;
      if (f === 'sets') item.sets = U.clamp(parseInt(el.value, 10) || 1, 1, 20);
      if (f === 'reps') item.reps = /^\d+$/.test(el.value.trim()) ? parseInt(el.value, 10) : el.value.trim();
    }));

    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      const card = el.closest('.wk-tpl[data-id]');
      const t = card ? templatesCol.get(card.getAttribute('data-id')) : null;
      const row = el.closest('[data-i]');
      const ri = row ? parseInt(row.getAttribute('data-i'), 10) : -1;
      switch (action) {
        case 'new': openEditor(null); break;
        case 'import': importFromProgram(); break;
        case 'edit': if (t) openEditor(t); break;
        case 'start': if (t) startFromTemplate(t); break;
        case 'duplicate':
          if (!t) return;
          templatesCol.add({ name: (t.name || 'Template') + ' (copy)', exercises: JSON.parse(JSON.stringify(t.exercises || [])) });
          FF.ui.toast('Template duplicated', 'success');
          render();
          break;
        case 'delete':
          if (!t) return;
          FF.ui.confirm('Delete template “' + (t.name || 'Untitled') + '”?', { title: 'Delete template', okLabel: 'Delete', danger: true }).then(function (ok) {
            if (!ok) return;
            templatesCol.remove(t.id);
            FF.ui.toast('Template deleted', 'success');
            render();
          });
          break;
        case 'add':
          openExercisePicker({
            title: 'Add to template',
            exclude: tplDraft.exercises.map(function (x) { return x.exerciseId; }),
            onPick: function (ids) {
              ids.forEach(function (id) { tplDraft.exercises.push({ exerciseId: id, sets: 3, reps: 10 }); });
              render();
            }
          });
          break;
        case 'up':
        case 'down': {
          const to = action === 'up' ? ri - 1 : ri + 1;
          if (ri < 0 || to < 0 || to >= tplDraft.exercises.length) return;
          const item = tplDraft.exercises.splice(ri, 1)[0];
          tplDraft.exercises.splice(to, 0, item);
          render();
          break;
        }
        case 'remove':
          if (ri < 0) return;
          tplDraft.exercises.splice(ri, 1);
          render();
          break;
        case 'cancel':
          tplDraft = null;
          render();
          break;
        case 'save': {
          const name = (tplDraft.name || '').trim();
          if (!name) { FF.ui.toast('Give the template a name', 'warn'); const n = U.qs('[data-tf="name"]', container); if (n) n.focus(); return; }
          if (!tplDraft.exercises.length) { FF.ui.toast('Add at least one exercise', 'warn'); return; }
          const data = { name: name, exercises: tplDraft.exercises };
          if (tplDraft.id && templatesCol.get(tplDraft.id)) templatesCol.update(tplDraft.id, data);
          else templatesCol.add(data);
          FF.ui.toast('Template saved', 'success');
          tplDraft = null;
          render();
          break;
        }
      }
    }));

    render();
    return function () {
      unbind.forEach(function (fn) { fn(); });
    };
  }

  /* ------------------------------------------------------------------ *
   * Route registration
   * ------------------------------------------------------------------ */

  FF.router.register('/workouts', {
    title: 'Workouts',
    nav: true,
    icon: '🏋️',
    order: 10,
    group: 'Training',
    render: renderHistory
  });

  FF.router.register('/workouts/new', {
    title: 'New Workout',
    nav: false,
    group: 'Training',
    render: renderNewWorkout
  });

  FF.router.register('/workouts/:id', {
    title: function (params) {
      const w = params && workoutsCol.get(params.id);
      return w ? (w.name || 'Workout') : 'Workout';
    },
    nav: false,
    group: 'Training',
    render: renderWorkoutRoute
  });

  FF.router.register('/templates', {
    title: 'Templates',
    nav: true,
    icon: '📋',
    order: 13,
    group: 'Training',
    render: function (container) {
      tplDraft = null; // always open on the list view
      return renderTemplates(container);
    }
  });
})();
