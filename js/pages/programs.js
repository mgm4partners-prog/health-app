/* FitFuel — Training: training programs (browse, detail, active program tracking).
 *
 * Routes: /programs, /programs/:id
 * Active program is stored under the 'activeProgram' key:
 *   {programId, startDate, completed: {'w1d1': iso, ...}}
 * Session keys are 1-based: week number + day index within the week.
 */
(function () {
  'use strict';
  const FF = window.FF;
  const U = FF.utils;
  const esc = U.esc;

  const LEVEL_KIND = { beginner: 'success', intermediate: 'warn', advanced: 'danger' };
  const GOAL_ICONS = { strength: '🏋️', hypertrophy: '💪', muscle: '💪', 'fat loss': '🔥', fat_loss: '🔥', weight_loss: '🔥', endurance: '🏃', general: '⭐', fitness: '⭐', athletic: '⚡', mobility: '🧘' };

  function T() { return FF.training; }

  function safeDecode(s) {
    try { return decodeURIComponent(s || ''); } catch (e) { return s || ''; }
  }

  function programs() {
    return (FF.data && Array.isArray(FF.data.programs)) ? FF.data.programs : [];
  }

  function programById(id) {
    if (FF.data && FF.data.programById) {
      const p = FF.data.programById(id);
      if (p) return p;
    }
    return programs().find(function (p) { return p.id === id; }) || null;
  }

  function badge(text, kind) {
    return FF.ui && FF.ui.badge ? FF.ui.badge(text, kind) : '<span class="badge badge-' + esc(kind || 'info') + '">' + esc(text) + '</span>';
  }

  function goalIcon(goal) {
    return GOAL_ICONS[String(goal || '').toLowerCase()] || '🎯';
  }

  function getActive() {
    const ap = FF.store.get('activeProgram', null);
    if (!ap || !ap.programId) return null;
    ap.completed = ap.completed || {};
    return ap;
  }

  function weeksOf(p) { return Math.max(1, parseInt(p.weeks, 10) || 1); }
  function daysOf(p) { return Array.isArray(p.days) ? p.days : []; }
  function totalSessions(p) { return weeksOf(p) * daysOf(p).length; }
  function sessionKey(week, dayIdx) { return 'w' + week + 'd' + (dayIdx + 1); }

  /** All sessions in order: [{key, week, dayIdx, day}] */
  function sessionsOf(p) {
    const out = [];
    for (let w = 1; w <= weeksOf(p); w++) {
      daysOf(p).forEach(function (day, i) { out.push({ key: sessionKey(w, i), week: w, dayIdx: i, day: day }); });
    }
    return out;
  }

  /** Planned calendar date of a session, spreading days evenly across each week. */
  function plannedDate(ap, p, week, dayIdx) {
    const perWeek = Math.max(1, daysOf(p).length);
    const offset = (week - 1) * 7 + Math.floor(dayIdx * 7 / perWeek);
    return U.addDays(ap.startDate || U.today(), offset);
  }

  function progressOf(ap, p) {
    const sessions = sessionsOf(p);
    const done = sessions.filter(function (s) { return ap && ap.completed[s.key]; }).length;
    return { done: done, total: sessions.length, pct: sessions.length ? Math.round(100 * done / sessions.length) : 0 };
  }

  /** The session to do today: planned for today & not done, else the first not done. */
  function nextSession(ap, p) {
    const sessions = sessionsOf(p);
    const pending = sessions.filter(function (s) { return !ap.completed[s.key]; });
    if (!pending.length) return null;
    const today = U.today();
    const planned = pending.find(function (s) { return plannedDate(ap, p, s.week, s.dayIdx) === today; });
    const s = planned || pending[0];
    return Object.assign({ isToday: !!planned, date: plannedDate(ap, p, s.week, s.dayIdx) }, s);
  }

  function completedToday(ap) {
    const today = U.today();
    return Object.keys(ap.completed || {}).filter(function (k) { return ap.completed[k] === today; });
  }

  function sessionSummary(day) {
    const exs = (day && day.exercises) || [];
    const sets = U.sum(exs, function (e) { return parseInt(e.sets, 10) || 0; });
    return U.pluralize(exs.length, 'exercise') + ' · ' + U.pluralize(sets, 'set');
  }

  function estMinutes(day) {
    // ~40s per set + rest; default 90s rest when unspecified.
    let sec = 0;
    ((day && day.exercises) || []).forEach(function (e) {
      const sets = parseInt(e.sets, 10) || 3;
      const restSec = parseRest(e.rest) || 90;
      sec += sets * 40 + Math.max(0, sets - 1) * restSec + 60;
    });
    return Math.max(10, Math.round(sec / 60 / 5) * 5);
  }

  function parseRest(r) {
    if (!r) return 0;
    if (typeof r === 'number') return r;
    const m = String(r).match(/(\d+)\s*(m|min)?/i);
    if (!m) return 0;
    return m[2] ? parseInt(m[1], 10) * 60 : parseInt(m[1], 10);
  }

  function fmtRest(r) {
    if (!r) return '–';
    if (typeof r === 'number') return r >= 60 && r % 60 === 0 ? (r / 60) + ' min' : r + 's';
    return String(r);
  }

  /** Start (or resume) a workout for a program session. */
  function startSession(p, s) {
    const col = FF.store.collection('workouts');
    const existing = col.where(function (w) { return w.inProgress && w.programId === p.id && w.programDay === s.key; })[0];
    if (existing) {
      FF.ui.toast('Resuming your in-progress session', 'info');
      FF.router.navigate('/workouts/' + existing.id);
      return;
    }
    if (!T()) { FF.ui.toast('Workout logger unavailable', 'error'); return; }
    const w = T().createWorkout({
      name: p.name + ' — ' + ((s.day && s.day.name) || 'Day ' + (s.dayIdx + 1)),
      exercises: ((s.day && s.day.exercises) || []).map(function (e) {
        return { exerciseId: e.exerciseId, sets: e.sets, reps: e.reps, rest: e.rest };
      }),
      programId: p.id,
      programDay: s.key
    });
    FF.router.navigate('/workouts/' + w.id);
  }

  function startProgram(p) {
    const cur = getActive();
    const go = function () {
      FF.store.set('activeProgram', { programId: p.id, startDate: U.today(), completed: {} });
      FF.ui.toast('Started “' + p.name + '” — let’s go!', 'success');
      FF.router.refresh();
    };
    if (cur && cur.programId !== p.id) {
      const curP = programById(cur.programId);
      FF.ui.confirm('You are currently following “' + (curP ? curP.name : 'another program') + '”. Switch to “' + p.name + '”? Progress on the current program will be reset.',
        { title: 'Switch program', okLabel: 'Switch' }).then(function (ok) { if (ok) go(); });
    } else if (cur && cur.programId === p.id) {
      FF.ui.confirm('Restart “' + p.name + '” from week 1? Completed sessions will be cleared.', { title: 'Restart program', okLabel: 'Restart', danger: true })
        .then(function (ok) { if (ok) go(); });
    } else {
      go();
    }
  }

  /* ------------------------------------------------------------------ *
   * /programs — browse
   * ------------------------------------------------------------------ */

  const browseState = { q: '', level: '', goal: '', days: '' };

  function programCard(p, ap) {
    const isActive = ap && ap.programId === p.id;
    const prog = isActive ? progressOf(ap, p) : null;
    const desc = String(p.description || '');
    return '<article class="card pg-card' + (isActive ? ' is-active' : '') + '">' +
      '<a class="pg-card-link" href="#/programs/' + encodeURIComponent(p.id) + '">' +
      '<div class="pg-card-top">' +
      '<span class="pg-card-icon" aria-hidden="true">' + goalIcon(p.goal) + '</span>' +
      (isActive ? badge('Active', 'success') : (p.level ? badge(U.capitalize(p.level), LEVEL_KIND[p.level] || 'info') : '')) +
      '</div>' +
      '<h3 class="pg-card-name">' + esc(p.name) + '</h3>' +
      '<p class="small muted pg-card-desc">' + esc(desc.length > 140 ? desc.slice(0, 137) + '…' : desc) + '</p>' +
      '<div class="pg-card-facts">' +
      '<span>📅 ' + esc(p.daysPerWeek || daysOf(p).length) + ' days/wk</span>' +
      '<span>⏳ ' + U.pluralize(weeksOf(p), 'week') + '</span>' +
      (p.goal ? '<span>' + goalIcon(p.goal) + ' ' + esc(U.titleCase(p.goal)) + '</span>' : '') +
      '</div>' +
      (prog ? '<div class="pg-card-progress">' + FF.ui.progress(prog.done, prog.total, { label: prog.done + '/' + prog.total + ' sessions', showValue: false }) + '</div>' : '') +
      '</a></article>';
  }

  function renderBrowse(container) {
    const all = programs();
    const ap = getActive();
    const activeP = ap ? programById(ap.programId) : null;

    if (!all.length) {
      container.innerHTML = FF.ui.pageHeader('Programs', '', '') +
        FF.ui.empty('📘', 'No programs available', 'Program data could not be loaded.');
      return null;
    }

    const levels = U.unique(all.map(function (p) { return p.level; }).filter(Boolean));
    const goals = U.unique(all.map(function (p) { return p.goal; }).filter(Boolean)).sort();
    const dayCounts = U.unique(all.map(function (p) { return p.daysPerWeek; }).filter(Boolean)).sort(function (a, b) { return a - b; });

    let activeHtml = '';
    if (ap && activeP) {
      const prog = progressOf(ap, activeP);
      const next = nextSession(ap, activeP);
      const doneToday = completedToday(ap);
      activeHtml = '<div class="card pg-active">' +
        '<div class="card-body">' +
        '<div class="pg-active-head">' +
        '<div><span class="small muted">Current program</span><h3 class="card-title">' + esc(activeP.name) + '</h3>' +
        '<span class="small muted">Started ' + esc(U.fmtDate(ap.startDate, 'full')) + '</span></div>' +
        '<div class="pg-active-ring">' + FF.ui.ring(prog.done, prog.total || 1, { size: 84, stroke: 8, label: prog.pct + '%', sub: 'done' }) + '</div>' +
        '</div>' +
        (next
          ? '<div class="pg-next">' +
            '<div><span class="small muted">' + (doneToday.length ? 'Done today ✓ · Next up' : next.isToday ? 'Today’s session' : 'Next up') + '</span>' +
            '<div class="pg-next-name">Week ' + next.week + ' · ' + esc((next.day && next.day.name) || 'Day ' + (next.dayIdx + 1)) + '</div>' +
            '<span class="small muted">' + esc(sessionSummary(next.day)) + ' · ~' + estMinutes(next.day) + ' min</span></div>' +
            '<div class="row gap-2"><a class="btn btn-ghost btn-sm" href="#/programs/' + encodeURIComponent(activeP.id) + '">Details</a>' +
            '<button class="btn btn-primary btn-sm" data-action="start-next">▶ Start session</button></div></div>'
          : '<div class="pg-next"><strong>🎉 Program complete!</strong><a class="btn btn-sm" href="#/programs/' + encodeURIComponent(activeP.id) + '">View</a></div>') +
        '</div></div>';
    } else if (ap && !activeP) {
      activeHtml = '<div class="card pg-active"><div class="card-body row gap-2 wrap">' +
        '<span class="muted">Your active program is no longer available.</span><span class="spacer"></span>' +
        '<button class="btn btn-sm" data-action="clear-active">Clear</button></div></div>';
    }

    function chips(key, values, labelFn) {
      return '<div class="chips">' +
        '<button type="button" class="chip' + (!browseState[key] ? ' active' : '') + '" data-filter="' + key + '" data-value="">All</button>' +
        values.map(function (v) {
          return '<button type="button" class="chip' + (String(browseState[key]) === String(v) ? ' active' : '') + '" data-filter="' + key + '" data-value="' + esc(v) + '">' + esc(labelFn(v)) + '</button>';
        }).join('') + '</div>';
    }

    container.innerHTML =
      '<div class="pg-page">' +
      FF.ui.pageHeader('Programs', 'Structured multi-week plans — follow one and track every session', '') +
      activeHtml +
      '<div class="card pg-filters"><div class="card-body stack">' +
      '<input class="input search" type="search" data-role="search" placeholder="Search programs…" value="' + esc(browseState.q) + '">' +
      '<div class="pg-filter-rows" data-role="chips">' +
      '<div class="pg-filter-row"><span class="small muted">Level</span>' + chips('level', levels, U.capitalize) + '</div>' +
      '<div class="pg-filter-row"><span class="small muted">Goal</span>' + chips('goal', goals, U.titleCase) + '</div>' +
      '<div class="pg-filter-row"><span class="small muted">Days / week</span>' + chips('days', dayCounts, function (d) { return d + ' days'; }) + '</div>' +
      '</div></div></div>' +
      '<div data-role="grid"></div>' +
      '</div>';

    const gridEl = U.qs('[data-role="grid"]', container);

    function renderGrid() {
      const list = all.filter(function (p) {
        if (browseState.level && p.level !== browseState.level) return false;
        if (browseState.goal && p.goal !== browseState.goal) return false;
        if (browseState.days && String(p.daysPerWeek) !== String(browseState.days)) return false;
        if (browseState.q && !U.fuzzyMatch([p.name, p.description, p.goal, p.level].join(' '), browseState.q)) return false;
        return true;
      });
      gridEl.innerHTML = list.length
        ? '<div class="small muted mb-2">' + U.pluralize(list.length, 'program') + '</div><div class="grid grid-3 pg-grid">' + list.map(function (p) { return programCard(p, ap); }).join('') + '</div>'
        : FF.ui.empty('🔍', 'No programs match', 'Try a different filter.', '<button class="btn" data-action="reset">Reset filters</button>');
    }

    function renderChips() {
      U.qsa('[data-filter]', container).forEach(function (el) {
        el.classList.toggle('active', String(browseState[el.getAttribute('data-filter')]) === el.getAttribute('data-value'));
      });
    }

    renderGrid();

    const unbind = [];
    const search = U.debounce(renderGrid, 150);
    unbind.push(U.on(container, 'input', '[data-role="search"]', function (e, el) { browseState.q = el.value; search(); }));
    unbind.push(U.on(container, 'click', '[data-filter]', function (e, el) {
      const key = el.getAttribute('data-filter');
      const val = el.getAttribute('data-value');
      browseState[key] = String(browseState[key]) === val ? '' : val;
      renderChips();
      renderGrid();
    }));
    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      if (action === 'reset') {
        Object.assign(browseState, { q: '', level: '', goal: '', days: '' });
        FF.router.refresh();
      } else if (action === 'start-next' && ap && activeP) {
        const next = nextSession(ap, activeP);
        if (next) startSession(activeP, next);
      } else if (action === 'clear-active') {
        FF.store.remove('activeProgram');
        FF.router.refresh();
      }
    }));
    return function () { unbind.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------ *
   * /programs/:id — detail
   * ------------------------------------------------------------------ */

  const detailWeek = {}; // programId → selected week tab

  function renderDetail(container, params) {
    const p = programById(safeDecode(params && params.id));
    if (!p) {
      container.innerHTML = '<div class="pg-page"><div class="small pg-crumbs"><a href="#/programs">← Programs</a></div>' +
        FF.ui.empty('🤷', 'Program not found', 'This program does not exist.', '<a class="btn btn-primary" href="#/programs">Browse programs</a>') + '</div>';
      return null;
    }
    const unbind = [];

    function render() {
      const ap = getActive();
      const isActive = !!(ap && ap.programId === p.id);
      const prog = isActive ? progressOf(ap, p) : null;
      const next = isActive ? nextSession(ap, p) : null;
      const days = daysOf(p);
      const allExIds = U.unique([].concat.apply([], days.map(function (d) { return (d.exercises || []).map(function (e) { return e.exerciseId; }); })));
      const muscles = U.unique(allExIds.map(function (id) { const e = T().exById(id); return e ? e.muscle : null; }).filter(Boolean));

      // Default selected week: the week of the next session, else 1.
      if (!detailWeek[p.id]) detailWeek[p.id] = next ? next.week : 1;
      const week = U.clamp(detailWeek[p.id], 1, weeksOf(p));

      const actions = isActive
        ? '<button class="btn btn-ghost" data-action="stop">Stop program</button><button class="btn" data-action="restart">Restart</button>'
        : '<button class="btn btn-primary" data-action="start-program">▶ Start program</button>';

      const facts = '<div class="grid grid-4 pg-facts">' +
        FF.ui.stat('Duration', U.pluralize(weeksOf(p), 'week'), null, '⏳') +
        FF.ui.stat('Frequency', (p.daysPerWeek || days.length) + ' days/wk', null, '📅') +
        FF.ui.stat('Sessions', String(totalSessions(p)), 'total', '🗓') +
        FF.ui.stat('Level', esc(U.capitalize(p.level || '–')), p.goal ? esc(U.titleCase(p.goal)) : '', '📶') +
        '</div>';

      let statusHtml = '';
      if (isActive) {
        const todayKeys = completedToday(ap);
        statusHtml = '<div class="card pg-status"><div class="card-body">' +
          '<div class="pg-status-row">' +
          '<div class="pg-status-progress">' +
          '<div class="row"><strong>Your progress</strong><span class="spacer"></span><span class="small muted">' + prog.done + ' / ' + prog.total + ' sessions · ' + prog.pct + '%</span></div>' +
          FF.ui.progress(prog.done, prog.total || 1, { color: 'var(--success)' }) +
          '<span class="small muted">Started ' + esc(U.fmtDate(ap.startDate, 'full')) + ' · week ' +
          U.clamp(Math.floor(U.daysBetween(ap.startDate, U.today()) / 7) + 1, 1, weeksOf(p)) + ' of ' + weeksOf(p) + ' by calendar</span>' +
          '</div></div>' +
          (next
            ? '<div class="pg-today">' +
              '<div class="pg-today-head">' +
              '<div><span class="small muted">' + (todayKeys.length ? 'Completed a session today ✓ — next up' : next.isToday ? 'Today’s scheduled session' : 'Next session') + '</span>' +
              '<h3 class="pg-today-name">Week ' + next.week + ' · ' + esc((next.day && next.day.name) || 'Day ' + (next.dayIdx + 1)) + '</h3>' +
              '<span class="small muted">Planned ' + esc(U.relativeDate(next.date)) + ' · ' + esc(sessionSummary(next.day)) + ' · ~' + estMinutes(next.day) + ' min</span></div>' +
              '<button class="btn btn-primary" data-action="start-session" data-key="' + esc(next.key) + '">▶ Start session</button>' +
              '</div>' +
              '<ul class="pg-today-list">' + ((next.day && next.day.exercises) || []).map(function (e) {
                return '<li><span>' + esc(T().exName(e.exerciseId)) + '</span><span class="muted small">' + esc(e.sets) + ' × ' + esc(e.reps) + '</span></li>';
              }).join('') + '</ul></div>'
            : '<div class="pg-today pg-complete"><div class="pg-complete-emoji">🏆</div><h3>Program complete!</h3>' +
              '<p class="muted">Amazing consistency. Restart to run it again, or pick a new challenge.</p>' +
              '<div class="row gap-2"><button class="btn" data-action="restart">Run it again</button><a class="btn btn-primary" href="#/programs">Find next program</a></div></div>') +
          '</div></div>';
      }

      const weekTabs = '<div class="pg-weeks" role="tablist">' + Array.from({ length: weeksOf(p) }, function (_, i) {
        const w = i + 1;
        const doneN = isActive ? days.filter(function (d, di) { return ap.completed[sessionKey(w, di)]; }).length : 0;
        const full = isActive && days.length && doneN === days.length;
        return '<button type="button" class="pg-week-tab' + (w === week ? ' active' : '') + (full ? ' is-done' : '') + '" data-week="' + w + '" role="tab" aria-selected="' + (w === week) + '">' +
          'W' + w + (isActive && doneN ? '<span class="pg-week-dot">' + (full ? '✓' : doneN) + '</span>' : '') + '</button>';
      }).join('') + '</div>';

      const dayCards = days.length ? days.map(function (day, di) {
        const key = sessionKey(week, di);
        const doneOn = isActive ? ap.completed[key] : null;
        const isNext = next && next.key === key;
        const planned = isActive ? plannedDate(ap, p, week, di) : null;
        return '<div class="card pg-day' + (doneOn ? ' is-done' : '') + (isNext ? ' is-next' : '') + '" data-key="' + esc(key) + '" data-di="' + di + '">' +
          '<div class="pg-day-head">' +
          '<div><span class="small muted">Day ' + (di + 1) + (planned ? ' · ' + esc(U.fmtDate(planned, 'medium')) : '') + '</span>' +
          '<h4 class="pg-day-name">' + esc(day.name || 'Day ' + (di + 1)) + '</h4>' +
          (day.focus ? '<div class="small pg-day-focus">' + esc(day.focus) + '</div>' : '') +
          '<span class="small muted">' + esc(sessionSummary(day)) + ' · ~' + estMinutes(day) + ' min</span></div>' +
          (isActive
            ? '<label class="pg-day-check" title="Mark complete"><input type="checkbox" data-action="toggle-day"' + (doneOn ? ' checked' : '') + '><span>' + (doneOn ? 'Done ' + esc(U.fmtDate(doneOn, 'short')) : 'Mark done') + '</span></label>'
            : '') +
          '</div>' +
          '<table class="pg-day-table"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Rest</th></tr></thead><tbody>' +
          (day.exercises || []).map(function (e) {
            const info = T().exById(e.exerciseId);
            return '<tr><td>' + (info
              ? '<a href="#/exercises/' + encodeURIComponent(e.exerciseId) + '">' + esc(info.name) + '</a>'
              : '<span class="muted">Unknown exercise</span>') + '</td>' +
              '<td>' + esc(e.sets) + '</td><td>' + esc(e.reps) + '</td><td class="muted">' + esc(fmtRest(e.rest)) + '</td></tr>';
          }).join('') + '</tbody></table>' +
          (isActive
            ? '<div class="pg-day-foot"><button class="btn btn-sm ' + (isNext ? 'btn-primary' : 'btn-ghost') + '" data-action="start-session" data-key="' + esc(key) + '">' + (doneOn ? 'Repeat session' : '▶ Start session') + '</button></div>'
            : '') +
          '</div>';
      }).join('') : '<p class="muted">This program has no training days defined.</p>';

      container.innerHTML =
        '<div class="pg-page pg-detail">' +
        '<div class="small pg-crumbs"><a href="#/programs">← Programs</a></div>' +
        '<div class="card pg-hero"><div class="card-body">' +
        '<div class="pg-hero-icon" aria-hidden="true">' + goalIcon(p.goal) + '</div>' +
        '<div class="pg-hero-text">' +
        '<div class="row gap-2 wrap">' + (p.level ? badge(U.capitalize(p.level), LEVEL_KIND[p.level] || 'info') : '') +
        (isActive ? badge('Active', 'success') : '') + '</div>' +
        '<h1 class="pg-hero-title">' + esc(p.name) + '</h1>' +
        '<p class="muted">' + esc(p.description || '') + '</p>' +
        (muscles.length ? '<div class="chips">' + muscles.map(function (m) { return '<span class="chip">' + esc(U.titleCase(m)) + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="pg-hero-actions">' + actions + '</div>' +
        '</div></div>' +
        facts + statusHtml +
        '<div class="card pg-schedule"><div class="card-header"><h3 class="card-title">Schedule</h3>' +
        '<span class="small muted">' + (isActive ? 'Tick sessions off as you go' : 'Same weekly structure for ' + U.pluralize(weeksOf(p), 'week')) + '</span></div>' +
        '<div class="card-body">' + weekTabs + '<div class="pg-days">' + dayCards + '</div></div></div>' +
        '</div>';
    }

    function setCompleted(key, done) {
      FF.store.update('activeProgram', function (cur) {
        const next = Object.assign({}, cur);
        next.completed = Object.assign({}, cur.completed || {});
        if (done) next.completed[key] = U.today(); else delete next.completed[key];
        return next;
      }, getActive());
    }

    unbind.push(U.on(container, 'click', '[data-week]', function (e, el) {
      detailWeek[p.id] = parseInt(el.getAttribute('data-week'), 10) || 1;
      render();
    }));

    unbind.push(U.on(container, 'change', '[data-action="toggle-day"]', function (e, el) {
      const card = el.closest('[data-key]');
      if (!card) return;
      const key = card.getAttribute('data-key');
      setCompleted(key, el.checked);
      const ap = getActive();
      const prog = progressOf(ap, p);
      if (el.checked && prog.done === prog.total) {
        FF.ui.toast('🏆 Program complete! Fantastic work.', 'success');
        if (T()) T().beep({ freq: 1046, times: 3 });
      } else if (el.checked) {
        FF.ui.toast('Session marked complete', 'success');
      }
      render();
    }));

    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      if (action === 'toggle-day') return; // handled on change
      if (action === 'start-program' || action === 'restart') {
        startProgram(p);
      } else if (action === 'stop') {
        FF.ui.confirm('Stop following “' + p.name + '”? Your progress will be cleared (logged workouts stay in your history).',
          { title: 'Stop program', okLabel: 'Stop', danger: true }).then(function (ok) {
          if (!ok) return;
          FF.store.remove('activeProgram');
          FF.ui.toast('Program stopped', 'info');
          render();
        });
      } else if (action === 'start-session') {
        const key = el.getAttribute('data-key');
        const s = sessionsOf(p).find(function (x) { return x.key === key; });
        if (s) startSession(p, s);
      }
    }));

    render();
    return function () { unbind.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------ *
   * Route registration
   * ------------------------------------------------------------------ */

  FF.router.register('/programs', {
    title: 'Programs',
    nav: true,
    icon: '📘',
    order: 12,
    group: 'Training',
    render: renderBrowse
  });

  FF.router.register('/programs/:id', {
    title: function (params) {
      const p = params ? programById(safeDecode(params.id)) : null;
      return p ? p.name : 'Program';
    },
    nav: false,
    group: 'Training',
    render: renderDetail
  });
})();
