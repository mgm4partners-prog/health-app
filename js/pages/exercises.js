/* FitFuel — Training: exercise library and exercise detail.
 *
 * Routes: /exercises, /exercises/:id
 * Uses FF.training helpers (defined in workouts.js) at render time.
 */
(function () {
  'use strict';
  const FF = window.FF;
  const U = FF.utils;
  const esc = U.esc;

  const PER_PAGE = 24;

  const MUSCLE_ICONS = {
    chest: '🫁', back: '🔙', lats: '🔙', 'lower back': '🔙', traps: '🔺', shoulders: '🤷', delts: '🤷',
    biceps: '💪', triceps: '💪', forearms: '✊', arms: '💪', abs: '🧱', core: '🧱', obliques: '🧱',
    quads: '🦵', quadriceps: '🦵', hamstrings: '🦵', glutes: '🍑', calves: '🦶', legs: '🦵',
    adductors: '🦵', abductors: '🦵', 'full body': '🏃', cardio: '❤️', neck: '🧣', hips: '🦴'
  };

  const TYPE_ICONS = { strength: '🏋️', cardio: '❤️', stretch: '🧘', plyometric: '⚡' };
  const LEVEL_KIND = { beginner: 'success', intermediate: 'warn', advanced: 'danger' };

  function T() { return FF.training; }

  function safeDecode(s) {
    try { return decodeURIComponent(s || ''); } catch (e) { return s || ''; }
  }

  function muscleIcon(m) {
    return MUSCLE_ICONS[String(m || '').toLowerCase()] || '🏋️';
  }

  function badge(text, kind) {
    return FF.ui && FF.ui.badge ? FF.ui.badge(text, kind) : '<span class="badge badge-' + esc(kind || 'info') + '">' + esc(text) + '</span>';
  }

  function chartColor(name, fallback) {
    const c = FF.charts && FF.charts.colors;
    return (c && c[name]) || fallback;
  }

  function exercises() {
    return (FF.data && Array.isArray(FF.data.exercises)) ? FF.data.exercises : [];
  }

  /** Map exerciseId → number of finished workouts that include it. */
  function usageCounts() {
    const counts = {};
    T().finishedWorkouts().forEach(function (w) {
      const seen = {};
      (w.exercises || []).forEach(function (ex) {
        if (seen[ex.exerciseId]) return;
        seen[ex.exerciseId] = true;
        if (T().doneSets(ex).length) counts[ex.exerciseId] = (counts[ex.exerciseId] || 0) + 1;
      });
    });
    return counts;
  }

  /* ------------------------------------------------------------------ *
   * /exercises — library
   * ------------------------------------------------------------------ */

  const libState = { q: '', muscle: '', equipment: '', level: '', type: '', favOnly: false, sort: 'name', page: 1 };

  const FACETS = [
    { key: 'muscle', label: 'Muscle' },
    { key: 'equipment', label: 'Equipment' },
    { key: 'level', label: 'Level' },
    { key: 'type', label: 'Type' }
  ];

  function facetValues(key) {
    const order = { level: ['beginner', 'intermediate', 'advanced'], type: ['strength', 'cardio', 'stretch', 'plyometric'] };
    const vals = U.unique(exercises().map(function (e) { return e[key]; }).filter(Boolean));
    if (order[key]) {
      return vals.sort(function (a, b) {
        const ia = order[key].indexOf(a), ib = order[key].indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    }
    return vals.sort();
  }

  function applyFilters(list, favs, counts) {
    const s = libState;
    const out = list.filter(function (e) {
      if (s.favOnly && favs.indexOf(e.id) === -1) return false;
      if (s.muscle && e.muscle !== s.muscle && (e.secondary || []).indexOf(s.muscle) === -1) return false;
      if (s.equipment && e.equipment !== s.equipment) return false;
      if (s.level && e.level !== s.level) return false;
      if (s.type && e.type !== s.type) return false;
      if (s.q) {
        const text = [e.name, e.muscle, e.equipment, e.type, e.level, (e.secondary || []).join(' ')].join(' ');
        if (!U.fuzzyMatch(text, s.q)) return false;
      }
      return true;
    });
    if (s.sort === 'popular') return U.sortBy(out, function (e) { return (counts[e.id] || 0) * 1000 - e.name.charCodeAt(0); }, true);
    if (s.sort === 'muscle') return U.sortBy(out, function (e) { return (e.muscle || '') + '|' + e.name; });
    return U.sortBy(out, function (e) { return String(e.name).toLowerCase(); });
  }

  function exerciseCard(e, favs, counts) {
    const fav = favs.indexOf(e.id) !== -1;
    const n = counts[e.id] || 0;
    return '<article class="card ex-card" data-id="' + esc(e.id) + '">' +
      '<a class="ex-card-link" href="#/exercises/' + encodeURIComponent(e.id) + '">' +
      '<div class="ex-card-icon" aria-hidden="true">' + muscleIcon(e.muscle) + '</div>' +
      '<div class="ex-card-body">' +
      '<h3 class="ex-card-name">' + esc(e.name) + '</h3>' +
      '<div class="small muted">' + esc(U.titleCase(e.muscle || '')) + (e.equipment ? ' · ' + esc(U.titleCase(e.equipment)) : '') + '</div>' +
      '<div class="ex-card-tags">' +
      (e.level ? badge(U.capitalize(e.level), LEVEL_KIND[e.level] || 'info') : '') +
      (e.type ? '<span class="pill">' + (TYPE_ICONS[e.type] || '') + ' ' + esc(U.capitalize(e.type)) + '</span>' : '') +
      (n ? '<span class="pill ex-card-used">✓ ' + n + '×</span>' : '') +
      '</div></div></a>' +
      '<button type="button" class="ex-fav' + (fav ? ' is-on' : '') + '" data-action="fav" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Remove from favorites' : 'Add to favorites') + '" title="Favorite">' + (fav ? '★' : '☆') + '</button>' +
      '</article>';
  }

  function chipRow(facet) {
    const vals = facetValues(facet.key);
    if (!vals.length) return '';
    const cur = libState[facet.key];
    return '<div class="ex-facet">' +
      '<span class="ex-facet-label small muted">' + esc(facet.label) + '</span>' +
      '<div class="chips">' +
      '<button type="button" class="chip' + (!cur ? ' active' : '') + '" data-facet="' + facet.key + '" data-value="">All</button>' +
      vals.map(function (v) {
        return '<button type="button" class="chip' + (cur === v ? ' active' : '') + '" data-facet="' + facet.key + '" data-value="' + esc(v) + '">' +
          (facet.key === 'type' ? (TYPE_ICONS[v] || '') + ' ' : '') + esc(U.titleCase(v)) + '</button>';
      }).join('') + '</div></div>';
  }

  function pagerHtml(page, total) {
    if (total <= 1) return '';
    const pages = [];
    for (let p = 1; p <= total; p++) {
      if (p === 1 || p === total || Math.abs(p - page) <= 1) pages.push(p);
      else if (pages[pages.length - 1] !== '…') pages.push('…');
    }
    return '<nav class="ex-pager" aria-label="Pagination">' +
      '<button class="btn btn-ghost btn-sm" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>← Prev</button>' +
      pages.map(function (p) {
        return p === '…' ? '<span class="muted">…</span>'
          : '<button class="btn btn-sm ' + (p === page ? 'btn-primary' : 'btn-ghost') + '" data-page="' + p + '">' + p + '</button>';
      }).join('') +
      '<button class="btn btn-ghost btn-sm" data-page="' + (page + 1) + '"' + (page >= total ? ' disabled' : '') + '>Next →</button>' +
      '</nav>';
  }

  function renderLibrary(container, params, query) {
    query = query || {};
    // Allow deep links like #/exercises?muscle=chest
    FACETS.forEach(function (f) { if (query[f.key] != null) { libState[f.key] = query[f.key]; libState.page = 1; } });
    if (query.q != null) libState.q = query.q;
    if (query.fav === '1') libState.favOnly = true;

    const all = exercises();
    if (!all.length) {
      container.innerHTML = FF.ui.pageHeader('Exercise Library', '', '') +
        FF.ui.empty('📚', 'Exercise library unavailable', 'No exercise data was loaded.');
      return null;
    }

    container.innerHTML =
      '<div class="ex-page">' +
      FF.ui.pageHeader('Exercise Library', U.pluralize(all.length, 'exercise') + ' with instructions and tips',
        '<a class="btn" href="#/workouts/new">＋ Start workout</a>') +
      '<div class="card ex-filters"><div class="card-body">' +
      '<div class="toolbar">' +
      '<input class="input search ex-search" type="search" data-role="search" placeholder="Search by name, muscle or equipment…" value="' + esc(libState.q) + '" aria-label="Search exercises">' +
      FF.ui.select('sort', [
        { value: 'name', label: 'Sort: A–Z' }, { value: 'muscle', label: 'Sort: Muscle' }, { value: 'popular', label: 'Sort: Most logged' }
      ], libState.sort, 'data-role="sort"') +
      '<button type="button" class="chip ex-fav-chip' + (libState.favOnly ? ' active' : '') + '" data-action="fav-only">★ Favorites</button>' +
      '</div>' +
      '<div data-role="facets">' + FACETS.map(chipRow).join('') + '</div>' +
      '</div></div>' +
      '<div class="ex-result-bar"><span class="small muted" data-role="count"></span><span class="spacer"></span>' +
      '<button class="btn btn-ghost btn-sm" data-action="reset" data-role="reset" hidden>Reset filters</button></div>' +
      '<div data-role="grid"></div>' +
      '</div>';

    const gridEl = U.qs('[data-role="grid"]', container);
    const countEl = U.qs('[data-role="count"]', container);
    const resetEl = U.qs('[data-role="reset"]', container);
    let counts = usageCounts();

    function anyFilter() {
      return !!(libState.q || libState.muscle || libState.equipment || libState.level || libState.type || libState.favOnly);
    }

    function renderGrid(scroll) {
      const favs = T().favorites().exercises;
      const filtered = applyFilters(all, favs, counts);
      const pg = U.paginate(filtered, libState.page, PER_PAGE);
      libState.page = pg.page;
      countEl.textContent = filtered.length === all.length
        ? 'Showing all ' + all.length + ' exercises'
        : U.pluralize(filtered.length, 'exercise') + ' found';
      resetEl.hidden = !anyFilter();
      if (!filtered.length) {
        gridEl.innerHTML = libState.favOnly && !favs.length
          ? FF.ui.empty('☆', 'No favorites yet', 'Tap the star on any exercise to keep it here.', '<button class="btn" data-action="reset">Show all exercises</button>')
          : FF.ui.empty('🔍', 'No exercises match', 'Try removing a filter or searching for something else.', '<button class="btn" data-action="reset">Reset filters</button>');
        return;
      }
      gridEl.innerHTML = '<div class="ex-grid">' + pg.items.map(function (e) { return exerciseCard(e, favs, counts); }).join('') + '</div>' +
        pagerHtml(pg.page, pg.total);
      if (scroll) {
        const top = container.getBoundingClientRect().top + window.pageYOffset - 16;
        if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: 'smooth' });
      }
    }

    function renderFacets() {
      U.qs('[data-role="facets"]', container).innerHTML = FACETS.map(chipRow).join('');
      const favChip = U.qs('[data-action="fav-only"]', container);
      if (favChip) favChip.classList.toggle('active', libState.favOnly);
    }

    renderGrid(false);

    const unbind = [];
    const doSearch = U.debounce(function () { libState.page = 1; renderGrid(false); }, 150);
    unbind.push(U.on(container, 'input', '[data-role="search"]', function (e, el) {
      libState.q = el.value;
      doSearch();
    }));
    unbind.push(U.on(container, 'change', '[data-role="sort"]', function (e, el) {
      libState.sort = el.value;
      libState.page = 1;
      renderGrid(false);
    }));
    unbind.push(U.on(container, 'click', '[data-facet]', function (e, el) {
      const key = el.getAttribute('data-facet');
      const val = el.getAttribute('data-value');
      libState[key] = libState[key] === val ? '' : val;
      libState.page = 1;
      renderFacets();
      renderGrid(false);
    }));
    unbind.push(U.on(container, 'click', '[data-page]', function (e, el) {
      if (el.disabled) return;
      libState.page = parseInt(el.getAttribute('data-page'), 10) || 1;
      renderGrid(true);
    }));
    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const action = el.getAttribute('data-action');
      if (action === 'fav') {
        e.preventDefault();
        e.stopPropagation();
        const card = el.closest('[data-id]');
        if (!card) return;
        const id = card.getAttribute('data-id');
        const on = T().toggleFavorite(id);
        FF.ui.toast(on ? 'Added to favorites' : 'Removed from favorites', on ? 'success' : 'info');
        if (libState.favOnly) renderGrid(false);
        else {
          el.classList.toggle('is-on', on);
          el.textContent = on ? '★' : '☆';
          el.setAttribute('aria-pressed', String(on));
        }
      } else if (action === 'fav-only') {
        libState.favOnly = !libState.favOnly;
        libState.page = 1;
        renderFacets();
        renderGrid(false);
      } else if (action === 'reset') {
        Object.assign(libState, { q: '', muscle: '', equipment: '', level: '', type: '', favOnly: false, page: 1 });
        const s = U.qs('[data-role="search"]', container);
        if (s) s.value = '';
        renderFacets();
        renderGrid(false);
      }
    }));

    // Keep usage counts fresh if workouts change in another tab.
    const unsub = FF.store.subscribe('workouts', function () { counts = usageCounts(); });

    return function () {
      unbind.forEach(function (fn) { fn(); });
      unsub();
    };
  }

  /* ------------------------------------------------------------------ *
   * /exercises/:id — detail
   * ------------------------------------------------------------------ */

  function renderDetail(container, params) {
    const id = params && params.id ? safeDecode(params.id) : '';
    const e = T().exById(id);
    if (!e) {
      container.innerHTML = '<div class="ex-page">' +
        '<div class="small ex-crumbs"><a href="#/exercises">← Exercise library</a></div>' +
        FF.ui.empty('🤷', 'Unknown exercise', 'This exercise is not in the library.', '<a class="btn btn-primary" href="#/exercises">Browse exercises</a>') +
        '</div>';
      return null;
    }

    const unbind = [];

    function render() {
      const history = T().exerciseHistory(e.id);          // newest first
      const best = T().bestSet(e.id);
      const fav = T().isFavorite(e.id);
      const totalSets = U.sum(history, function (h) { return h.sets.length; });
      const totalVolume = U.sum(history, function (h) {
        return U.sum(h.sets, function (s) { return (Number(s.reps) || 0) * (Number(s.weight) || 0); });
      });
      const maxReps = Math.max.apply(null, [0].concat(history.map(function (h) {
        return Math.max.apply(null, h.sets.map(function (s) { return Number(s.reps) || 0; }));
      })));
      const heaviest = Math.max.apply(null, [0].concat(history.map(function (h) {
        return Math.max.apply(null, h.sets.map(function (s) { return Number(s.weight) || 0; }));
      })));
      const inProgress = FF.store.collection('workouts').where(function (w) { return w.inProgress; });
      const prof = FF.calc && FF.calc.profile ? FF.calc.profile() : {};
      const kcal30 = e.met && FF.calc && FF.calc.caloriesBurned ? Math.round(FF.calc.caloriesBurned(e.met, prof.weightKg || 70, 30)) : null;

      const actions =
        '<button class="btn ex-fav-btn' + (fav ? ' is-on' : '') + '" data-action="fav">' + (fav ? '★ Favorited' : '☆ Favorite') + '</button>' +
        (inProgress.length ? '<button class="btn" data-action="add-to-current">＋ Add to current workout</button>' : '') +
        '<button class="btn btn-primary" data-action="start">▶ Start workout</button>';

      const overview =
        '<div class="ex-meta">' +
        metaItem('Primary', U.titleCase(e.muscle || '–')) +
        metaItem('Equipment', U.titleCase(e.equipment || '–')) +
        metaItem('Level', U.capitalize(e.level || '–')) +
        metaItem('Type', U.capitalize(e.type || '–')) +
        (e.met ? metaItem('MET', String(e.met)) : '') +
        (kcal30 ? metaItem('≈ kcal / 30 min', String(kcal30)) : '') +
        '</div>' +
        ((e.secondary || []).length
          ? '<div class="ex-secondary"><span class="small muted">Also works:</span> ' + e.secondary.map(function (m) {
            return '<a class="chip" href="#/exercises?muscle=' + encodeURIComponent(m) + '">' + esc(U.titleCase(m)) + '</a>';
          }).join(' ') + '</div>' : '');

      const instructions = (e.instructions || []).length
        ? '<ol class="ex-steps">' + e.instructions.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>'
        : '<p class="muted small">No instructions available.</p>';
      const tips = (e.tips || []).length
        ? '<ul class="ex-tips">' + e.tips.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>'
        : '<p class="muted small">No tips available.</p>';

      const stats = history.length
        ? '<div class="grid grid-4 ex-stats">' +
          FF.ui.stat('Best set', best ? T().fmtSet(best) : '–', best ? U.fmtDate(best.date, 'full') : '', '🏆') +
          FF.ui.stat('Est. 1RM', best && best.e1rm ? T().fmtW(best.e1rm) : '–', 'estimated max', '📈') +
          FF.ui.stat('Sessions', String(history.length), U.pluralize(totalSets, 'set') + ' total', '🗓') +
          FF.ui.stat('Volume', T().fmtVol(totalVolume), heaviest ? 'heaviest ' + T().fmtW(heaviest) : 'max ' + maxReps + ' reps', '🏋️') +
          '</div>'
        : '';

      const chartCard = history.length >= 2 && best && best.e1rm
        ? FF.ui.card('Estimated 1RM progression', '<canvas class="ex-chart" data-role="e1rm-chart" height="240"></canvas>',
          '<span class="small muted">' + esc(T().unitLabel()) + ' · last ' + Math.min(history.length, 24) + ' sessions</span>')
        : '';

      const historyCard = FF.ui.card('Your history',
        history.length ? historyTable(history.slice(0, 15)) +
          (history.length > 15 ? '<p class="small muted mt-2">Showing the 15 most recent of ' + history.length + ' sessions.</p>' : '')
          : FF.ui.empty('📝', 'Not logged yet', 'Your sets for this exercise will show up here.',
            '<button class="btn btn-primary btn-sm" data-action="start">Log it now</button>'));

      const similar = exercises().filter(function (x) { return x.id !== e.id && x.muscle === e.muscle; }).slice(0, 6);
      const similarCard = similar.length ? FF.ui.card('Similar exercises',
        '<div class="list">' + similar.map(function (x) {
          return '<a class="list-item ex-similar" href="#/exercises/' + encodeURIComponent(x.id) + '">' +
            '<span>' + muscleIcon(x.muscle) + ' ' + esc(x.name) + '</span>' +
            '<span class="small muted">' + esc(U.titleCase(x.equipment || '')) + '</span></a>';
        }).join('') + '</div>') : '';

      container.innerHTML =
        '<div class="ex-page ex-detail">' +
        '<div class="small ex-crumbs"><a href="#/exercises">← Exercise library</a></div>' +
        '<div class="ex-hero card"><div class="card-body">' +
        '<div class="ex-hero-icon" aria-hidden="true">' + muscleIcon(e.muscle) + '</div>' +
        '<div class="ex-hero-text">' +
        '<h1 class="ex-hero-title">' + esc(e.name) + '</h1>' +
        '<div class="ex-card-tags">' +
        (e.level ? badge(U.capitalize(e.level), LEVEL_KIND[e.level] || 'info') : '') +
        (e.type ? '<span class="pill">' + (TYPE_ICONS[e.type] || '') + ' ' + esc(U.capitalize(e.type)) + '</span>' : '') +
        '</div></div>' +
        '<div class="ex-hero-actions">' + actions + '</div>' +
        '</div></div>' +
        stats +
        '<div class="ex-layout">' +
        '<div class="ex-main stack">' +
        chartCard +
        FF.ui.card('How to perform', instructions) +
        FF.ui.card('Tips', tips) +
        historyCard +
        '</div>' +
        '<aside class="ex-side stack">' +
        FF.ui.card('Overview', overview) +
        similarCard +
        '</aside></div></div>';

      drawChart(history);
    }

    function metaItem(label, value) {
      return '<div class="ex-meta-item"><span class="small muted">' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
    }

    function historyTable(rows) {
      return '<div class="ex-table-wrap"><table class="table ex-history">' +
        '<thead><tr><th>Date</th><th>Sets</th><th class="text-right">Top e1RM</th></tr></thead><tbody>' +
        rows.map(function (h) {
          const top = Math.max.apply(null, h.sets.map(function (s) { return T().e1rm(s.weight, s.reps); }));
          const hasPr = h.sets.some(function (s) { return s.pr; });
          return '<tr>' +
            '<td><a href="#/workouts/' + encodeURIComponent(h.workout.id) + '">' + esc(U.fmtDate(h.date, 'medium')) + '</a>' +
            '<div class="small muted">' + esc(h.workout.name || 'Workout') + '</div></td>' +
            '<td class="ex-history-sets">' + h.sets.map(function (s) {
              return '<span class="pill' + (s.pr ? ' ex-pr-pill' : '') + '">' + esc(T().fmtSet(s)) + '</span>';
            }).join(' ') + '</td>' +
            '<td class="text-right">' + (top > 0 ? esc(T().fmtW(top)) : '–') + (hasPr ? ' 🏆' : '') + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
    }

    function drawChart(history) {
      const canvas = U.qs('[data-role="e1rm-chart"]', container);
      if (!canvas || !FF.charts || !FF.charts.line) return;
      // Oldest → newest, one point per session (highest e1RM and heaviest weight).
      const sessions = history.slice(0, 24).reverse();
      const e1 = sessions.map(function (h) {
        return U.round(Number(T().toDisplay(Math.max.apply(null, h.sets.map(function (s) { return T().e1rm(s.weight, s.reps); })))) || 0, 1);
      });
      const top = sessions.map(function (h) {
        return U.round(Number(T().toDisplay(Math.max.apply(null, h.sets.map(function (s) { return Number(s.weight) || 0; })))) || 0, 1);
      });
      const minVal = Math.min.apply(null, top.concat(e1).filter(function (v) { return v > 0; }));
      FF.charts.line(canvas, {
        labels: sessions.map(function (h) { return U.fmtDate(h.date, 'short'); }),
        series: [
          { name: 'Est. 1RM', data: e1, color: chartColor('primary', '#6366f1') },
          { name: 'Top weight', data: top, color: chartColor('protein', '#f59e0b') }
        ],
        min: isFinite(minVal) ? Math.max(0, Math.floor(minVal * 0.9)) : 0,
        unit: T().unitLabel()
      });
    }

    unbind.push(U.on(container, 'click', '[data-action]', function (ev, el) {
      const action = el.getAttribute('data-action');
      if (action === 'fav') {
        const on = T().toggleFavorite(e.id);
        FF.ui.toast(on ? 'Added to favorites' : 'Removed from favorites', on ? 'success' : 'info');
        el.classList.toggle('is-on', on);
        el.textContent = on ? '★ Favorited' : '☆ Favorite';
      } else if (action === 'start') {
        T().startWorkout({ name: e.name, exercises: [{ exerciseId: e.id, sets: 3 }] });
      } else if (action === 'add-to-current') {
        addToCurrentWorkout();
      }
    }));

    function addToCurrentWorkout() {
      const col = FF.store.collection('workouts');
      const current = T().sortWorkoutsDesc(col.where(function (w) { return w.inProgress; }))[0];
      if (!current) { FF.ui.toast('No workout in progress', 'warn'); return; }
      const prev = T().lastPerformance(e.id);
      const n = prev ? Math.min(prev.sets.length, 8) : 3;
      const sets = [];
      for (let i = 0; i < n; i++) {
        const ps = prev ? prev.sets[i] : null;
        sets.push({ reps: ps ? Number(ps.reps) || 0 : 0, weight: ps ? Number(ps.weight) || 0 : 0, done: false });
      }
      col.update(current.id, { exercises: (current.exercises || []).concat([{ exerciseId: e.id, sets: sets }]) });
      FF.ui.toast('Added to “' + (current.name || 'Workout') + '”', 'success');
      FF.router.navigate('/workouts/' + current.id);
    }

    render();
    return function () { unbind.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------ *
   * Route registration
   * ------------------------------------------------------------------ */

  FF.router.register('/exercises', {
    title: 'Exercises',
    nav: true,
    icon: '📚',
    order: 11,
    group: 'Training',
    render: renderLibrary
  });

  FF.router.register('/exercises/:id', {
    title: function (params) {
      const e = params && FF.training ? FF.training.exById(safeDecode(params.id)) : null;
      return e ? e.name : 'Exercise';
    },
    nav: false,
    group: 'Training',
    render: renderDetail
  });
})();
