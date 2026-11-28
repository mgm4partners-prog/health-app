/* FitFuel — Dashboard (home page, '/dashboard')
 * Shows today's nutrition, water, workout, weekly summary, weight trend,
 * activity heatmap, recent activity feed, tip of the day and quick actions.
 */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;

  // completed workouts only (unfinished live sessions carry inProgress:true)
  function finishedWorkouts() {
    return FF.store.collection('workouts').where(function (w) { return w && !w.inProgress; });
  }

  /* ---------- small helpers ---------- */

  function rawProfile() {
    return FF.store.get('profile', null);
  }

  function profile() {
    if (FF.calc && FF.calc.profile) return FF.calc.profile();
    return rawProfile() || { units: 'metric' };
  }

  function units() {
    return profile().units === 'imperial' ? 'imperial' : 'metric';
  }

  function wUnit() {
    return units() === 'imperial' ? 'lb' : 'kg';
  }

  function toDispW(kg) {
    return units() === 'imperial' ? FF.calc.kgToLb(kg) : kg;
  }

  function fromDispW(v) {
    return units() === 'imperial' ? FF.calc.lbToKg(v) : v;
  }

  function fmtW(kg) {
    if (kg == null || isNaN(kg)) return '–';
    return FF.calc.fmtWeight(kg, units());
  }

  function settings() {
    return Object.assign({ theme: 'system', weekStart: 1, restSeconds: 90 }, FF.store.get('settings', {}) || {});
  }

  function exName(id) {
    const ex = FF.data && FF.data.exerciseById ? FF.data.exerciseById(id) : null;
    return ex ? ex.name : U.titleCase(String(id || 'Exercise'));
  }

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { console.warn('[dashboard]', e); return fallback; }
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return 'Good night';
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    if (h < 22) return 'Good evening';
    return 'Good night';
  }

  function dayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / 86400000);
  }

  function workoutVolume(w) {
    if (FF.calc && FF.calc.volume) return safe(function () { return FF.calc.volume(w); }, 0) || 0;
    return U.sum(w.exercises || [], function (ex) {
      return U.sum(ex.sets || [], function (s) { return s.done === false ? 0 : (s.reps || 0) * (s.weight || 0); });
    });
  }

  function setCount(w) {
    return U.sum(w.exercises || [], function (ex) {
      return (ex.sets || []).filter(function (s) { return s.done !== false; }).length;
    });
  }

  function waterLog() {
    return FF.store.get('water', {}) || {};
  }

  function waterTarget() {
    const p = profile();
    if (p.waterTargetMl) return p.waterTargetMl;
    if (FF.calc && FF.calc.waterTarget) return safe(function () { return FF.calc.waterTarget(p); }, 2500) || 2500;
    return 2500;
  }

  function targets() {
    return safe(function () { return FF.calc.macroTargets(profile()); }, null) || { kcal: 2000, protein: 150, carbs: 200, fat: 67 };
  }

  function totals(date) {
    if (FF.calc && FF.calc.dayTotals) return safe(function () { return FF.calc.dayTotals(date); }, null) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const items = FF.store.collection('foodLog').where(function (f) { return f.date === date; });
    return {
      kcal: U.sum(items, function (f) { return f.kcal; }),
      protein: U.sum(items, function (f) { return f.protein; }),
      carbs: U.sum(items, function (f) { return f.carbs; }),
      fat: U.sum(items, function (f) { return f.fat; })
    };
  }

  function color(name, fallback) {
    return (FF.charts && FF.charts.colors && FF.charts.colors[name]) || fallback;
  }

  /* ---------- active program ---------- */

  function programInfo() {
    const ap = FF.store.get('activeProgram', null);
    if (!ap || !ap.programId) return null;
    const program = FF.data && FF.data.programById ? FF.data.programById(ap.programId) : null;
    if (!program || !program.days || !program.days.length) return { ap: ap, program: null };
    const completed = ap.completed || {};
    const total = (program.weeks || 1) * program.days.length;
    let next = null;
    outer:
    for (let w = 1; w <= (program.weeks || 1); w++) {
      for (let d = 1; d <= program.days.length; d++) {
        const key = 'w' + w + 'd' + d;
        if (!completed[key]) { next = { key: key, week: w, day: d, session: program.days[d - 1] }; break outer; }
      }
    }
    return { ap: ap, program: program, next: next, done: Object.keys(completed).length, total: total };
  }

  /* ---------- streaks & feed ---------- */

  function activeDays() {
    const set = {};
    finishedWorkouts().forEach(function (w) { set[w.date] = true; });
    FF.store.collection('foodLog').all().forEach(function (f) { set[f.date] = true; });
    return set;
  }

  function currentStreak() {
    const set = activeDays();
    let d = U.today();
    if (!set[d]) d = U.addDays(d, -1); // today not logged yet doesn't break the streak
    let n = 0;
    while (set[d]) { n++; d = U.addDays(d, -1); }
    return n;
  }

  function recentFeed(limit) {
    const items = [];
    finishedWorkouts().forEach(function (w) {
      const vol = workoutVolume(w);
      items.push({
        date: w.date, ts: w.createdAt || w.date, icon: '🏋️', kind: 'workout',
        title: w.name || 'Workout',
        sub: [w.durationMin ? w.durationMin + ' min' : '', U.pluralize((w.exercises || []).length, 'exercise'),
          vol ? fmtW(vol) + ' volume' : ''].filter(Boolean).join(' · '),
        href: '#/workouts/' + encodeURIComponent(w.id)
      });
    });
    // group food entries by date + meal so the feed isn't flooded
    const groups = U.groupBy(FF.store.collection('foodLog').all(), function (f) { return f.date + '|' + (f.meal || 'snack'); });
    Object.keys(groups).forEach(function (k) {
      const list = groups[k];
      const parts = k.split('|');
      const latest = U.sortBy(list, function (f) { return f.createdAt || ''; }, true)[0];
      items.push({
        date: parts[0], ts: (latest && latest.createdAt) || parts[0], icon: '🍽️', kind: 'food',
        title: 'Logged ' + parts[1],
        sub: Math.round(U.sum(list, function (f) { return f.kcal; })) + ' kcal · ' +
          list.slice(0, 3).map(function (f) { return f.name; }).join(', ') + (list.length > 3 ? '…' : ''),
        href: '#/nutrition'
      });
    });
    FF.store.collection('bodyLog').all().forEach(function (b) {
      if (!b.weightKg) return;
      items.push({
        date: b.date, ts: b.createdAt || b.date, icon: '⚖️', kind: 'weight',
        title: 'Weighed in at ' + fmtW(b.weightKg),
        sub: b.bodyFatPct ? U.fmtNum(b.bodyFatPct, 1) + '% body fat' : (b.note || ''),
        href: '#/progress'
      });
    });
    items.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(a.ts) < String(b.ts) ? 1 : -1;
    });
    return items.slice(0, limit || 8);
  }

  /* ---------- section renderers ---------- */

  function welcomeCard() {
    return '<div class="card db-welcome">' +
      '<div class="db-welcome-art" aria-hidden="true">🥗🏋️</div>' +
      '<div class="db-welcome-body">' +
      '<h2>Welcome to FitFuel!</h2>' +
      '<p class="muted">Set up your profile in under a minute to get personalised calorie, macro and water targets. ' +
      'Everything stays on this device.</p>' +
      '<div class="row gap-2 wrap mt-2">' +
      '<a class="btn btn-primary" href="#/onboarding">Get started →</a>' +
      '<a class="btn btn-ghost" href="#/settings">Load demo data</a>' +
      '</div></div></div>';
  }

  function caloriesCard(t, tot) {
    const remaining = Math.round(t.kcal - tot.kcal);
    const over = remaining < 0;
    const today = U.today();
    const burned = Math.round(U.sum(finishedWorkouts().filter(function (w) { return w.date === today; }), function (w) {
      return safe(function () { return FF.calc.caloriesBurned(5, profile().weightKg || 70, w.durationMin || 0); }, 0);
    }));
    const ring = FF.ui.ring(Math.round(tot.kcal), t.kcal, {
      size: 150, stroke: 14, color: over ? 'var(--danger)' : 'var(--primary)',
      label: U.fmtNum(Math.round(tot.kcal)), sub: 'of ' + U.fmtNum(t.kcal) + ' kcal'
    });
    const body = '<div class="db-cal">' +
      '<div class="db-cal-ring">' + ring + '</div>' +
      '<div class="db-cal-stats">' +
      '<div class="db-kv"><span class="muted small">Target</span><strong>' + U.fmtNum(t.kcal) + '</strong></div>' +
      '<div class="db-kv"><span class="muted small">Eaten</span><strong>' + U.fmtNum(Math.round(tot.kcal)) + '</strong></div>' +
      '<div class="db-kv"><span class="muted small">Burned (est.)</span><strong>' + U.fmtNum(burned) + '</strong></div>' +
      '<div class="db-kv ' + (over ? 'db-over' : 'db-under') + '"><span class="muted small">' + (over ? 'Over by' : 'Remaining') + '</span><strong>' +
      U.fmtNum(Math.abs(remaining)) + '</strong></div>' +
      '</div></div>';
    return FF.ui.card('Calories today', body, '<a class="btn btn-sm btn-ghost" href="#/nutrition">Log food</a>', 'db-card-cal');
  }

  function macrosCard(t, tot) {
    const rows = [
      { key: 'protein', label: 'Protein', c: 'var(--protein)' },
      { key: 'carbs', label: 'Carbs', c: 'var(--carbs)' },
      { key: 'fat', label: 'Fat', c: 'var(--fat)' }
    ].map(function (m) {
      const val = Math.round(tot[m.key] || 0);
      const max = Math.round(t[m.key] || 0);
      return '<div class="db-macro">' +
        '<div class="row"><span class="db-dot" style="background:' + m.c + '"></span><strong>' + m.label + '</strong>' +
        '<span class="spacer"></span><span class="small">' + val + ' / ' + max + ' g</span></div>' +
        FF.ui.progress(val, max || 1, { color: m.c }) +
        '<div class="muted small">' + (val >= max ? 'Target reached 🎉' : (max - val) + ' g to go') + '</div>' +
        '</div>';
    }).join('');
    const kcalSplit = tot.kcal > 0
      ? '<div class="db-split muted small">Split: ' +
        Math.round(tot.protein * 4 / tot.kcal * 100) + '% P · ' +
        Math.round(tot.carbs * 4 / tot.kcal * 100) + '% C · ' +
        Math.round(tot.fat * 9 / tot.kcal * 100) + '% F</div>'
      : '<div class="db-split muted small">No food logged yet today.</div>';
    return FF.ui.card('Macros', '<div class="stack gap-2">' + rows + kcalSplit + '</div>', '', 'db-card-macros');
  }

  function waterCard() {
    const ml = waterLog()[U.today()] || 0;
    const target = waterTarget();
    const glasses = Math.max(1, Math.round(target / 250));
    const filled = Math.floor(ml / 250);
    let cups = '';
    for (let i = 0; i < Math.min(glasses, 16); i++) {
      cups += '<span class="db-glass' + (i < filled ? ' full' : '') + '" title="250 ml"></span>';
    }
    const body = '<div class="db-water">' +
      '<div class="db-water-num"><strong>' + U.fmtNum(ml) + '</strong><span class="muted"> / ' + U.fmtNum(target) + ' ml</span></div>' +
      FF.ui.progress(ml, target, { color: 'var(--water)' }) +
      '<div class="db-glasses">' + cups + '</div>' +
      '<div class="row gap-1 wrap">' +
      '<button class="btn btn-sm" data-water="250">+250 ml</button>' +
      '<button class="btn btn-sm" data-water="500">+500 ml</button>' +
      '<button class="btn btn-sm btn-ghost" data-water="-250" ' + (ml <= 0 ? 'disabled' : '') + '>−250</button>' +
      '</div></div>';
    return FF.ui.card('💧 Water', body, '', 'db-card-water');
  }

  function workoutCard() {
    const today = U.today();
    const todays = finishedWorkouts().filter(function (w) { return w.date === today; });
    let body = '';
    let actions = '';
    if (todays.length) {
      body = todays.map(function (w) {
        const ex = (w.exercises || []).slice(0, 5).map(function (e) {
          return '<li>' + U.esc(exName(e.exerciseId)) + ' <span class="muted small">' + U.pluralize((e.sets || []).length, 'set') + '</span></li>';
        }).join('');
        return '<div class="db-wk-done">' +
          '<div class="row"><span class="badge badge-success">Done</span><strong class="db-wk-name">' + U.esc(w.name || 'Workout') + '</strong></div>' +
          '<div class="muted small mt-1">' + [w.durationMin ? w.durationMin + ' min' : '', U.pluralize(setCount(w), 'set'), fmtW(workoutVolume(w)) + ' volume'].filter(Boolean).join(' · ') + '</div>' +
          '<ul class="db-wk-list">' + ex + ((w.exercises || []).length > 5 ? '<li class="muted small">…and more</li>' : '') + '</ul>' +
          '</div>';
      }).join('');
      actions = '<a class="btn btn-sm btn-ghost" href="#/workouts/new">Another</a>';
    } else {
      const info = programInfo();
      if (info && info.program && info.next) {
        const s = info.next.session || {};
        const list = (s.exercises || []).slice(0, 6).map(function (e) {
          return '<li>' + U.esc(exName(e.exerciseId)) + ' <span class="muted small">' + (e.sets || '?') + ' × ' + U.esc(e.reps || '?') + '</span></li>';
        }).join('');
        body = '<div class="db-wk-next">' +
          '<div class="muted small">' + U.esc(info.program.name) + ' · Week ' + info.next.week + ', Day ' + info.next.day + '</div>' +
          '<strong class="db-wk-name">' + U.esc(s.name || 'Session') + '</strong>' +
          '<ul class="db-wk-list">' + list + '</ul>' +
          FF.ui.progress(info.done, info.total, { label: info.done + ' / ' + info.total + ' sessions', showValue: false }) +
          '</div>';
        actions = '<a class="btn btn-sm btn-primary" href="#/workouts/new?program=' + encodeURIComponent(info.program.id) +
          '&session=' + info.next.key + '">Start session</a>';
      } else if (info && info.program && !info.next) {
        body = '<div class="db-wk-next"><strong>🏆 Program complete!</strong><p class="muted small">You finished ' +
          U.esc(info.program.name) + '. Pick a new program to keep the momentum going.</p></div>';
        actions = '<a class="btn btn-sm btn-ghost" href="#/programs">Programs</a>';
      } else {
        body = FF.ui.empty('🏋️', 'No workout yet today', 'Start a quick session or follow a structured program.',
          '<div class="row gap-1 wrap" style="justify-content:center"><a class="btn btn-sm btn-primary" href="#/workouts/new">Start workout</a>' +
          '<a class="btn btn-sm btn-ghost" href="#/programs">Browse programs</a></div>');
      }
    }
    return FF.ui.card("Today's training", body, actions, 'db-card-workout');
  }

  function weekCard() {
    const s = settings();
    const start = U.startOfWeek(U.today(), s.weekStart);
    const days = [];
    for (let i = 0; i < 7; i++) days.push(U.addDays(start, i));
    const workouts = finishedWorkouts();
    const byDate = U.groupBy(workouts, 'date');
    const info = programInfo();
    const goal = (info && info.program && info.program.daysPerWeek) || 3;
    const count = days.filter(function (d) { return byDate[d]; }).length;
    const weekWorkouts = workouts.filter(function (w) { return w.date >= days[0] && w.date <= days[6]; });
    const minutes = U.sum(weekWorkouts, function (w) { return w.durationMin; });
    const volume = U.sum(weekWorkouts, workoutVolume);
    const today = U.today();
    const dots = days.map(function (d) {
      const cls = byDate[d] ? 'done' : d === today ? 'today' : d > today ? 'future' : '';
      return '<div class="db-day ' + cls + '" title="' + U.fmtDate(d, 'medium') + '">' +
        '<span class="db-day-dot">' + (byDate[d] ? '✓' : '') + '</span>' +
        '<span class="small muted">' + U.fmtDate(d, 'weekday').charAt(0) + '</span></div>';
    }).join('');
    const body = '<div class="db-week">' +
      '<div class="db-week-count"><strong>' + count + '</strong><span class="muted"> / ' + goal + ' workouts</span></div>' +
      '<div class="db-week-days">' + dots + '</div>' +
      '<div class="db-week-stats small muted">' + U.fmtNum(minutes) + ' min · ' + fmtW(volume) + ' lifted · ' +
      U.pluralize(currentStreak(), 'day') + ' streak 🔥</div>' +
      '</div>';
    return FF.ui.card('This week', body, '', 'db-card-week');
  }

  function weightCard() {
    const log = U.sortBy(FF.store.collection('bodyLog').where(function (b) { return b.weightKg > 0; }), 'date');
    if (!log.length) {
      return FF.ui.card('Weight trend', FF.ui.empty('⚖️', 'No weigh-ins yet', 'Track your weight to see your trend.',
        '<button class="btn btn-sm btn-primary" data-action="weight">Add weight</button>'), '', 'db-card-weight');
    }
    const latest = log[log.length - 1];
    const since = U.addDays(U.today(), -30);
    const recent = log.filter(function (b) { return b.date >= since; });
    const first = recent.length ? recent[0] : log[0];
    const diff = latest.weightKg - first.weightKg;
    const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
    const body = '<div class="db-weight">' +
      '<div class="row"><div><div class="db-big">' + fmtW(latest.weightKg) + '</div>' +
      '<div class="muted small">' + U.relativeDate(latest.date) + '</div></div><span class="spacer"></span>' +
      '<div class="text-right"><div class="db-delta ' + (diff < 0 ? 'down' : diff > 0 ? 'up' : '') + '">' + sign +
      U.fmtNum(Math.abs(toDispW(diff)), 1) + ' ' + wUnit() + '</div><div class="muted small">last 30 days</div></div></div>' +
      '<canvas class="db-spark" height="60" data-spark></canvas>' +
      '</div>';
    return FF.ui.card('Weight trend', body, '<a class="btn btn-sm btn-ghost" href="#/progress">Details</a>', 'db-card-weight');
  }

  function heatmapCard() {
    const values = {};
    finishedWorkouts().forEach(function (w) {
      values[w.date] = (values[w.date] || 0) + 1;
    });
    const html = FF.charts && FF.charts.heatmap
      ? safe(function () { return FF.charts.heatmap(values, { weeks: 20, color: color('primary', undefined) }); }, '')
      : '';
    const total = Object.keys(values).filter(function (d) { return d >= U.addDays(U.today(), -140); }).length;
    return FF.ui.card('Activity', '<div class="db-heatmap">' + html + '</div><div class="muted small mt-1">' +
      U.pluralize(total, 'active day') + ' in the last 20 weeks</div>', '', 'db-card-heatmap');
  }

  function feedCard() {
    const feed = recentFeed(8);
    if (!feed.length) {
      return FF.ui.card('Recent activity', FF.ui.empty('📝', 'Nothing logged yet', 'Your workouts, meals and weigh-ins will show up here.'), '', 'db-card-feed');
    }
    const list = feed.map(function (it) {
      return '<a class="list-item db-feed-item" href="' + it.href + '">' +
        '<span class="db-feed-icon db-feed-' + it.kind + '">' + it.icon + '</span>' +
        '<span class="db-feed-text"><strong>' + U.esc(it.title) + '</strong><span class="muted small">' + U.esc(it.sub) + '</span></span>' +
        '<span class="muted small db-feed-date">' + U.relativeDate(it.date) + '</span></a>';
    }).join('');
    return FF.ui.card('Recent activity', '<div class="list db-feed">' + list + '</div>', '', 'db-card-feed');
  }

  function tipCard() {
    const tips = FF.data && Array.isArray(FF.data.tips) ? FF.data.tips : null;
    if (!tips || !tips.length) return '';
    const tip = tips[dayOfYear() % tips.length];
    let title = 'Tip of the day';
    let text = '';
    let cat = '';
    if (typeof tip === 'string') text = tip;
    else if (tip) {
      text = tip.text || tip.body || tip.tip || tip.description || '';
      if (tip.title) title = tip.title;
      cat = tip.category || '';
    }
    if (!text) return '';
    return '<div class="card db-tip"><div class="db-tip-icon" aria-hidden="true">💡</div><div>' +
      '<div class="row gap-1"><strong>' + U.esc(title) + '</strong>' + (cat ? FF.ui.badge(U.titleCase(cat), 'info') : '') + '</div>' +
      '<p class="muted mb-0">' + U.esc(text) + '</p></div></div>';
  }

  function quickActions() {
    return '<div class="db-quick">' +
      '<a class="db-qa" href="#/nutrition"><span>🍎</span>Log food</a>' +
      '<a class="db-qa" href="#/workouts/new"><span>🏋️</span>Start workout</a>' +
      '<button class="db-qa" data-action="weight"><span>⚖️</span>Add weight</button>' +
      '<button class="db-qa" data-action="water"><span>💧</span>Add water</button>' +
      '</div>';
  }

  /* ---------- actions ---------- */

  function addWater(ml) {
    const today = U.today();
    FF.store.update('water', function (w) {
      w = w || {};
      w[today] = Math.max(0, (w[today] || 0) + ml);
      return w;
    }, {});
    if (ml > 0) {
      const now = waterLog()[today] || 0;
      if (now >= waterTarget() && now - ml < waterTarget()) FF.ui.toast('Water goal reached! 💧', 'success');
    }
  }

  function waterModal() {
    const presets = [150, 250, 330, 500, 750, 1000];
    FF.ui.modal({
      title: 'Add water',
      size: 'sm',
      body: '<div class="chips db-water-presets">' + presets.map(function (p) {
        return '<button type="button" class="chip" data-ml="' + p + '">' + p + ' ml</button>';
      }).join('') + '</div>' +
        FF.ui.field('Custom amount (ml)', '<input class="input" type="number" min="1" max="5000" step="10" name="ml" value="250">'),
      onOpen: function (el) {
        U.on(el, 'click', '[data-ml]', function (e, btn) {
          U.qs('[name=ml]', el).value = btn.dataset.ml;
          U.qsa('[data-ml]', el).forEach(function (b) { b.classList.toggle('active', b === btn); });
        });
      },
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Add', kind: 'primary', onClick: function (el) {
            const v = Number(U.qs('[name=ml]', el).value);
            if (!v || v <= 0) { FF.ui.toast('Enter an amount', 'warn'); return false; }
            addWater(v);
            FF.ui.toast('Added ' + v + ' ml', 'success');
          }
        }
      ]
    });
  }

  function weightModal() {
    const today = U.today();
    const log = FF.store.collection('bodyLog');
    const existing = log.where(function (b) { return b.date === today; })[0];
    const last = U.sortBy(log.where(function (b) { return b.weightKg > 0; }), 'date', true)[0];
    const startKg = existing ? existing.weightKg : last ? last.weightKg : profile().weightKg;
    const val = startKg ? U.round(toDispW(startKg), 1) : '';
    FF.ui.modal({
      title: existing ? 'Update today\'s weight' : 'Add weight',
      size: 'sm',
      body: '<form class="stack gap-2" data-weight-form>' +
        FF.ui.field('Date', '<input class="input" type="date" name="date" value="' + today + '" max="' + today + '">') +
        FF.ui.field('Weight (' + wUnit() + ')', '<input class="input" type="number" step="0.1" min="20" max="700" name="weight" value="' + val + '" required autofocus>') +
        FF.ui.field('Body fat % (optional)', '<input class="input" type="number" step="0.1" min="2" max="70" name="bodyFatPct" value="' + (existing && existing.bodyFatPct ? existing.bodyFatPct : '') + '">') +
        '</form>',
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Save', kind: 'primary', onClick: function (el) {
            const data = U.formToObject(U.qs('form', el));
            if (!data.weight || data.weight <= 0) { FF.ui.toast('Enter a valid weight', 'warn'); return false; }
            const kg = U.round(fromDispW(data.weight), 2);
            const date = data.date || today;
            const patch = { date: date, weightKg: kg };
            if (data.bodyFatPct) patch.bodyFatPct = data.bodyFatPct;
            const same = log.where(function (b) { return b.date === date; })[0];
            if (same) log.update(same.id, patch); else log.add(patch);
            // keep profile weight in sync with the most recent weigh-in
            const p = rawProfile();
            const newest = U.sortBy(log.where(function (b) { return b.weightKg > 0; }), 'date', true)[0];
            if (p && newest && newest.date === date) FF.store.set('profile', Object.assign({}, p, { weightKg: kg }));
            FF.ui.toast('Weight saved', 'success');
          }
        }
      ]
    });
  }

  /* ---------- page ---------- */

  function paint(container) {
    const p = rawProfile();
    const t = targets();
    const tot = totals(U.today());
    const name = p && p.name ? ', ' + U.esc(p.name) : '';
    const header = '<div class="db-header">' +
      '<div><h1 class="db-greeting">' + greeting() + name + ' 👋</h1>' +
      '<div class="muted">' + U.fmtDate(U.today(), 'long') + '</div></div>' +
      quickActions() + '</div>';

    container.innerHTML = '<div class="db">' + header +
      (p ? '' : welcomeCard()) +
      '<div class="db-grid db-grid-top">' + caloriesCard(t, tot) + macrosCard(t, tot) + waterCard() + '</div>' +
      '<div class="db-grid db-grid-mid">' + workoutCard() + weekCard() + weightCard() + '</div>' +
      tipCard() +
      '<div class="db-grid db-grid-bottom">' + heatmapCard() + feedCard() + '</div>' +
      '</div>';

    // draw sparkline after DOM insertion
    const canvas = U.qs('[data-spark]', container);
    if (canvas && FF.charts && FF.charts.sparkline) {
      const since = U.addDays(U.today(), -30);
      let log = U.sortBy(FF.store.collection('bodyLog').where(function (b) { return b.weightKg > 0; }), 'date');
      const recent = log.filter(function (b) { return b.date >= since; });
      log = recent.length >= 2 ? recent : log.slice(-10);
      safe(function () {
        FF.charts.sparkline(canvas, log.map(function (b) { return U.round(toDispW(b.weightKg), 1); }), color('primary', '#4f46e5'));
      });
    }
  }

  FF.router.register('/dashboard', {
    title: 'Dashboard',
    nav: true,
    icon: '🏠',
    order: 1,
    group: 'Overview',
    render: function (container) {
      paint(container);
      const unbinds = [];
      unbinds.push(U.on(container, 'click', '[data-water]', function (e, btn) {
        addWater(Number(btn.dataset.water));
      }));
      unbinds.push(U.on(container, 'click', '[data-action]', function (e, btn) {
        if (btn.dataset.action === 'weight') weightModal();
        else if (btn.dataset.action === 'water') waterModal();
      }));
      // repaint when relevant data changes (debounced; ignores unrelated keys)
      const repaint = U.debounce(function () { if (container.isConnected) paint(container); }, 60);
      ['profile', 'workouts', 'foodLog', 'water', 'bodyLog', 'activeProgram', 'settings'].forEach(function (k) {
        unbinds.push(FF.store.subscribe(k, repaint));
      });
      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });
})();
