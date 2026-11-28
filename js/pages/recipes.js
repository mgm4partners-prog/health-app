/* FitFuel — Recipes: browser (/recipes) and detail (/recipes/:id) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const esc = U.esc;
  const foodLog = FF.store.collection('foodLog');

  const MEALS = [
    { value: 'breakfast', label: '🍳 Breakfast' },
    { value: 'lunch', label: '🥪 Lunch' },
    { value: 'dinner', label: '🍝 Dinner' },
    { value: 'snack', label: '🍎 Snacks' }
  ];

  const SORTS = [
    { value: 'name', label: 'Name (A–Z)' },
    { value: 'kcal-asc', label: 'Calories ↑' },
    { value: 'kcal-desc', label: 'Calories ↓' },
    { value: 'protein', label: 'Most protein' },
    { value: 'time', label: 'Quickest' }
  ];

  // Emoji per recipe category (falls back to a generic plate).
  const CAT_ICONS = {
    breakfast: '🥞', lunch: '🥗', dinner: '🍲', snack: '🥜', snacks: '🥜', dessert: '🍰', desserts: '🍰',
    smoothie: '🥤', smoothies: '🥤', drink: '🥤', drinks: '🥤', salad: '🥗', salads: '🥗', soup: '🍜', soups: '🍜',
    bowl: '🥙', bowls: '🥙', main: '🍛', mains: '🍛', side: '🥦', sides: '🥦', vegan: '🌱', vegetarian: '🌱', 'high-protein': '💪'
  };

  // Browser filters and step progress persist for the session.
  const state = { q: '', category: '', tag: '', favOnly: false, sort: 'name', maxKcal: 0 };
  const stepProgress = {}; // recipeId -> {stepIndex: true}
  const servingChoice = {}; // recipeId -> servings selected

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */

  function num(v) {
    const n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function color(key, fallback) {
    const c = FF.charts && FF.charts.colors;
    return (c && c[key]) || fallback;
  }

  function recipes() {
    return (FF.data && FF.data.recipes) || [];
  }

  function findRecipe(id) {
    let r = null;
    if (FF.data && typeof FF.data.recipeById === 'function') {
      try { r = FF.data.recipeById(id); } catch (e) { r = null; }
    }
    return r || recipes().find(function (x) { return x.id === id; }) || null;
  }

  function findFood(id) {
    if (!id) return null;
    let f = null;
    if (FF.data && typeof FF.data.foodById === 'function') {
      try { f = FF.data.foodById(id); } catch (e) { f = null; }
    }
    return f || FF.store.collection('customFoods').get(id) || null;
  }

  function categories() {
    const c = FF.data && FF.data.recipeCategories;
    if (c && c.length) {
      return c.map(function (x) {
        if (typeof x === 'string') return { value: x, label: U.titleCase(x) };
        const v = x.id || x.key || x.value || x.name;
        return { value: v, label: x.label || x.name || U.titleCase(v), icon: x.icon };
      });
    }
    return U.unique(recipes().map(function (r) { return r.category; })).filter(Boolean).sort().map(function (v) {
      return { value: v, label: U.titleCase(v) };
    });
  }

  function catIcon(cat) {
    const found = categories().find(function (c) { return c.value === cat; });
    if (found && found.icon) return found.icon;
    return CAT_ICONS[String(cat || '').toLowerCase()] || '🍽️';
  }

  function totalTime(r) {
    return num(r.prepMin) + num(r.cookMin);
  }

  function favIds() {
    const f = FF.store.get('favorites', {}) || {};
    return f.recipes || [];
  }

  function toggleFav(id) {
    let added = false;
    FF.store.update('favorites', function (f) {
      f = f || {};
      const list = (f.recipes || []).slice();
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else { list.push(id); added = true; }
      f.recipes = list;
      return f;
    }, {});
    return added;
  }

  function guessMeal(r) {
    const cat = String((r && r.category) || '').toLowerCase();
    if (/breakfast/.test(cat)) return 'breakfast';
    if (/snack|dessert|smoothie|drink/.test(cat)) return 'snack';
    const h = new Date().getHours();
    if (h < 11) return 'breakfast';
    if (h < 15) return 'lunch';
    if (h < 17) return 'snack';
    return 'dinner';
  }

  function safeChart(type, canvas, cfg) {
    if (!canvas || !FF.charts || typeof FF.charts[type] !== 'function') return;
    try { FF.charts[type](canvas, cfg); } catch (e) { console.error(e); }
  }

  function fmtMin(m) {
    m = Math.round(num(m));
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  }

  /* ---- ingredient quantity scaling ---- */

  const UNICODE_FRACTIONS = { '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅛': 0.125 };

  /** Parse a leading quantity ("1 1/2", "0.5", "½", "2-3") from a string. */
  function parseQty(str) {
    const s = String(str == null ? '' : str).trim();
    const m = s.match(/^(\d+(?:[.,]\d+)?)?\s*(?:(\d+)\/(\d+)|([½⅓⅔¼¾⅛]))?(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?/);
    if (!m || (!m[1] && !m[2] && !m[4])) return null;
    let qty = m[1] ? parseFloat(m[1].replace(',', '.')) : 0;
    if (m[2] && m[3] && Number(m[3])) {
      // "1/2" with no whole part, or "1 1/2"
      qty += Number(m[2]) / Number(m[3]);
    }
    if (m[4]) qty += UNICODE_FRACTIONS[m[4]];
    const hi = m[5] ? parseFloat(m[5].replace(',', '.')) : null;
    return { qty: qty, hi: hi, rest: s.slice(m[0].length).trim() };
  }

  /** Nicely format scaled quantities (fractions for small kitchen amounts). */
  function fmtQty(q) {
    if (q <= 0) return '0';
    if (q >= 20) return String(Math.round(q));
    const whole = Math.floor(q);
    const frac = q - whole;
    const fracs = [[0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
    let best = fracs[0];
    fracs.forEach(function (f) { if (Math.abs(frac - f[0]) < Math.abs(frac - best[0])) best = f; });
    if (Math.abs(frac - best[0]) < 0.04) {
      const w = best[0] === 1 ? whole + 1 : whole;
      return (w ? w : '') + best[1] || '0';
    }
    return String(U.round(q, 1));
  }

  /** Scale one ingredient to a factor and return display html. */
  function ingredientHtml(ing, factor) {
    const text = String(ing.text || '');
    const fromText = parseQty(text);
    let qtyHtml = '';
    let rest = text;
    if (fromText) {
      qtyHtml = fmtQty(fromText.qty * factor) + (fromText.hi != null ? '–' + fmtQty(fromText.hi * factor) : '');
      rest = fromText.rest;
    } else if (typeof ing.amount === 'number' && ing.amount > 0) {
      qtyHtml = fmtQty(ing.amount * factor);
    } else if (ing.amount) {
      const pa = parseQty(ing.amount);
      qtyHtml = pa ? fmtQty(pa.qty * factor) + (pa.rest ? ' ' + esc(pa.rest) : '') : esc(ing.amount);
    }
    if (!rest && ing.foodId) {
      const f = findFood(ing.foodId);
      rest = f ? f.name : '';
    }
    return '<span class="rc-qty">' + qtyHtml + '</span> <span class="rc-ing-text">' + esc(rest || text) + '</span>';
  }

  /* ------------------------------------------------------------------ *
   * Log-to-diary & add-to-plan modals
   * ------------------------------------------------------------------ */

  function openLogModal(recipe, servings) {
    const p = recipe.perServing || {};
    const body =
      '<form class="stack rc-log-form">' +
        '<div class="grid grid-2 gap-2">' +
          FF.ui.field('Date', '<input class="input" type="date" name="date" value="' + U.today() + '" required>') +
          FF.ui.field('Meal', FF.ui.select('meal', MEALS, guessMeal(recipe))) +
        '</div>' +
        FF.ui.field('Servings eaten', '<input class="input" type="number" name="servings" min="0.25" max="20" step="0.25" value="' + U.round(servings || 1, 2) + '" autofocus>') +
        '<div class="rc-log-prev" data-role="prev"></div>' +
      '</form>';

    function preview(el) {
      const s = num(U.qs('[name="servings"]', el).value);
      U.qs('[data-role="prev"]', el).innerHTML =
        '<div class="rc-log-kcal"><strong>' + U.fmtNum(num(p.kcal) * s) + '</strong> kcal</div>' +
        '<div class="small muted">P ' + U.fmtNum(num(p.protein) * s, 1) + ' g · C ' + U.fmtNum(num(p.carbs) * s, 1) + ' g · F ' + U.fmtNum(num(p.fat) * s, 1) + ' g</div>';
    }

    FF.ui.modal({
      title: 'Log "' + recipe.name + '"',
      size: 'sm',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Log to diary', kind: 'primary', onClick: function (el) {
            const d = U.formToObject(U.qs('form', el));
            const s = num(d.servings);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) { FF.ui.toast('Pick a valid date.', 'error'); return false; }
            if (s <= 0 || s > 20) { FF.ui.toast('Servings must be between 0.25 and 20.', 'error'); return false; }
            foodLog.add({
              date: d.date, meal: d.meal, recipeId: recipe.id, name: recipe.name, servings: U.round(s, 2),
              kcal: Math.round(num(p.kcal) * s), protein: U.round(num(p.protein) * s, 1),
              carbs: U.round(num(p.carbs) * s, 1), fat: U.round(num(p.fat) * s, 1)
            });
            FF.ui.toast('Logged ' + recipe.name + ' to ' + U.relativeDate(d.date).toLowerCase(), 'success');
          }
        }
      ],
      onOpen: function (el) {
        preview(el);
        U.on(el, 'input', '[name="servings"]', function () { preview(el); });
      }
    });
  }

  function openPlanModal(recipe) {
    const body =
      '<form class="stack">' +
        '<div class="grid grid-2 gap-2">' +
          FF.ui.field('Day', '<input class="input" type="date" name="date" value="' + U.today() + '" required>') +
          FF.ui.field('Meal', FF.ui.select('meal', MEALS, guessMeal(recipe))) +
        '</div>' +
        '<p class="small muted">Adds one serving to your weekly meal plan.</p>' +
      '</form>';
    FF.ui.modal({
      title: 'Add to meal plan',
      size: 'sm',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Add to plan', kind: 'primary', onClick: function (el) {
            const d = U.formToObject(U.qs('form', el));
            if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) { FF.ui.toast('Pick a valid date.', 'error'); return false; }
            FF.store.update('mealPlans', function (plans) {
              plans = plans || {};
              const day = plans[d.date] || { breakfast: [], lunch: [], dinner: [], snack: [] };
              day[d.meal] = (day[d.meal] || []).concat([{ type: 'recipe', id: recipe.id }]);
              plans[d.date] = day;
              return plans;
            }, {});
            FF.ui.toast('Added to plan for ' + U.fmtDate(d.date, 'medium'), 'success');
          }
        }
      ]
    });
  }

  /* ------------------------------------------------------------------ *
   * /recipes — browser
   * ------------------------------------------------------------------ */

  function topTags(limit) {
    const counts = {};
    recipes().forEach(function (r) {
      (r.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    return U.sortBy(Object.keys(counts), function (t) { return counts[t]; }, true).slice(0, limit);
  }

  function filtered() {
    const favs = favIds();
    let list = recipes().filter(function (r) {
      if (state.category && r.category !== state.category) return false;
      if (state.tag && (r.tags || []).indexOf(state.tag) < 0) return false;
      if (state.favOnly && favs.indexOf(r.id) < 0) return false;
      if (state.maxKcal && num((r.perServing || {}).kcal) > state.maxKcal) return false;
      const hay = r.name + ' ' + (r.category || '') + ' ' + (r.tags || []).join(' ') + ' ' +
        (r.ingredients || []).map(function (i) { return i.text || ''; }).join(' ');
      return U.fuzzyMatch(hay, state.q);
    });
    switch (state.sort) {
      case 'kcal-asc': list = U.sortBy(list, function (r) { return num((r.perServing || {}).kcal); }); break;
      case 'kcal-desc': list = U.sortBy(list, function (r) { return num((r.perServing || {}).kcal); }, true); break;
      case 'protein': list = U.sortBy(list, function (r) { return num((r.perServing || {}).protein); }, true); break;
      case 'time': list = U.sortBy(list, totalTime); break;
      default: list = U.sortBy(list, function (r) { return String(r.name).toLowerCase(); });
    }
    return list;
  }

  function cardHtml(r, favs) {
    const p = r.perServing || {};
    const fav = favs.indexOf(r.id) >= 0;
    return '<article class="card rc-card" data-open="' + esc(r.id) + '" tabindex="0" role="link" aria-label="' + esc(r.name) + '">' +
      '<div class="rc-card-hero rc-cat-' + esc(U.slug(r.category)) + '"><span class="rc-card-emoji">' + catIcon(r.category) + '</span>' +
        '<button class="btn-icon rc-fav' + (fav ? ' on' : '') + '" data-fav="' + esc(r.id) + '" title="Favorite" aria-label="Toggle favorite">' + (fav ? '★' : '☆') + '</button>' +
        '<span class="rc-card-time">⏱ ' + fmtMin(totalTime(r)) + '</span>' +
      '</div>' +
      '<div class="rc-card-body">' +
        '<div class="small muted">' + esc(U.titleCase(r.category || '')) + '</div>' +
        '<h3 class="rc-card-title">' + esc(r.name) + '</h3>' +
        '<div class="rc-card-macros">' +
          '<span class="rc-kcal"><strong>' + U.fmtNum(p.kcal) + '</strong> kcal</span>' +
          '<span class="rc-mac rc-mac-p">P ' + U.fmtNum(p.protein) + 'g</span>' +
          '<span class="rc-mac rc-mac-c">C ' + U.fmtNum(p.carbs) + 'g</span>' +
          '<span class="rc-mac rc-mac-f">F ' + U.fmtNum(p.fat) + 'g</span>' +
        '</div>' +
        ((r.tags || []).length ? '<div class="rc-card-tags">' + r.tags.slice(0, 3).map(function (t) { return '<span class="pill">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function renderList(container) {
    const unbind = [];

    function gridHtml() {
      const list = filtered();
      const favs = favIds();
      if (!list.length) {
        return FF.ui.empty(state.favOnly ? '⭐' : '🍳', state.favOnly && !state.q ? 'No favorite recipes yet' : 'No recipes found',
          state.favOnly && !state.q ? 'Tap ☆ on a recipe to save it here.' : 'Try a different search or clear the filters.',
          '<button class="btn" data-act="reset">Clear filters</button>');
      }
      return '<div class="small muted mb-2">' + U.pluralize(list.length, 'recipe') + '</div>' +
        '<div class="rc-grid">' + list.map(function (r) { return cardHtml(r, favs); }).join('') + '</div>';
    }

    function drawGrid() {
      const box = U.qs('[data-role="grid"]', container);
      if (box) box.innerHTML = gridHtml();
    }

    function draw() {
      const cats = categories();
      const tags = topTags(14);
      const favCount = favIds().length;
      container.innerHTML =
        FF.ui.pageHeader('Recipes', U.pluralize(recipes().length, 'healthy recipe') + ' with macros per serving',
          '<a class="btn btn-ghost" href="#/meal-plan">🗓️ Meal planner</a>') +
        '<div class="toolbar rc-toolbar">' +
          '<input class="input search" type="search" data-role="q" placeholder="Search recipes or ingredients…" value="' + esc(state.q) + '" aria-label="Search recipes">' +
          FF.ui.select('sort', SORTS, state.sort, 'data-role="sort" aria-label="Sort"') +
          FF.ui.select('maxKcal', [
            { value: 0, label: 'Any calories' }, { value: 300, label: '≤ 300 kcal' }, { value: 500, label: '≤ 500 kcal' }, { value: 700, label: '≤ 700 kcal' }
          ], state.maxKcal, 'data-role="maxKcal" aria-label="Calorie limit"') +
          '<button class="btn' + (state.favOnly ? ' btn-primary' : '') + '" data-act="favonly">⭐ Favorites' + (favCount ? ' (' + favCount + ')' : '') + '</button>' +
        '</div>' +
        '<div class="chips rc-cats">' +
          '<button class="chip' + (!state.category ? ' active' : '') + '" data-cat="">All</button>' +
          cats.map(function (c) {
            return '<button class="chip' + (state.category === c.value ? ' active' : '') + '" data-cat="' + esc(c.value) + '">' + catIcon(c.value) + ' ' + esc(c.label) + '</button>';
          }).join('') +
        '</div>' +
        (tags.length ? '<div class="chips rc-tags">' + tags.map(function (t) {
          return '<button class="chip chip-sm' + (state.tag === t ? ' active' : '') + '" data-tag="' + esc(t) + '">#' + esc(t) + '</button>';
        }).join('') + '</div>' : '') +
        '<div data-role="grid">' + gridHtml() + '</div>';
    }

    const onSearch = U.debounce(function (v) { state.q = v; drawGrid(); }, 150);
    unbind.push(U.on(container, 'input', '[data-role="q"]', function (e, input) { onSearch(input.value); }));
    unbind.push(U.on(container, 'change', '[data-role="sort"]', function (e, s) { state.sort = s.value; drawGrid(); }));
    unbind.push(U.on(container, 'change', '[data-role="maxKcal"]', function (e, s) { state.maxKcal = Number(s.value) || 0; drawGrid(); }));
    unbind.push(U.on(container, 'click', '[data-cat]', function (e, c) { state.category = c.dataset.cat; draw(); }));
    unbind.push(U.on(container, 'click', '[data-tag]', function (e, c) { state.tag = state.tag === c.dataset.tag ? '' : c.dataset.tag; draw(); }));
    unbind.push(U.on(container, 'click', '[data-act]', function (e, b) {
      if (b.dataset.act === 'favonly') { state.favOnly = !state.favOnly; draw(); }
      if (b.dataset.act === 'reset') {
        state.q = ''; state.category = ''; state.tag = ''; state.favOnly = false; state.maxKcal = 0;
        draw();
      }
    }));
    unbind.push(U.on(container, 'click', '[data-open]', function (e, card) {
      const fav = e.target.closest('[data-fav]');
      if (fav) {
        const added = toggleFav(fav.dataset.fav);
        FF.ui.toast(added ? 'Saved to favorites' : 'Removed from favorites', 'info');
        drawGrid();
        return;
      }
      FF.router.navigate('/recipes/' + encodeURIComponent(card.dataset.open));
    }));
    unbind.push(U.on(container, 'keydown', '[data-open]', function (e, card) {
      if (e.key === 'Enter') FF.router.navigate('/recipes/' + encodeURIComponent(card.dataset.open));
    }));

    if (!recipes().length) {
      container.innerHTML = FF.ui.pageHeader('Recipes', '') + FF.ui.empty('📖', 'No recipes available', 'The recipe library could not be loaded.');
      return function () { unbind.forEach(function (fn) { fn(); }); };
    }
    draw();
    return function cleanup() { unbind.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------ *
   * /recipes/:id — detail
   * ------------------------------------------------------------------ */

  function renderDetail(container, params) {
    const id = decodeURIComponent(params.id || '');
    const recipe = findRecipe(id);
    const unbind = [];

    if (!recipe) {
      container.innerHTML = FF.ui.empty('🤷', 'Recipe not found', 'This recipe does not exist or was removed.',
        '<a class="btn btn-primary" href="#/recipes">Browse recipes</a>');
      return null;
    }

    const baseServings = Math.max(1, num(recipe.servings) || 1);
    let servings = servingChoice[recipe.id] || baseServings;
    const done = stepProgress[recipe.id] = stepProgress[recipe.id] || {};
    const pc = color('protein', '#ef4444'), cc = color('carbs', '#f59e0b'), fc = color('fat', '#3b82f6');

    function ingredientsHtml() {
      const factor = servings / baseServings;
      const ings = recipe.ingredients || [];
      if (!ings.length) return '<p class="muted">No ingredient list.</p>';
      return '<ul class="rc-ings">' + ings.map(function (ing, i) {
        const food = ing.foodId ? findFood(ing.foodId) : null;
        return '<li class="rc-ing"><label><input type="checkbox" data-ing="' + i + '"> ' + ingredientHtml(ing, factor) + '</label>' +
          (food ? '<span class="rc-ing-food small muted" title="' + esc(food.name) + ' · ' + U.fmtNum(food.kcal) + ' kcal per ' + esc(food.serving || '') + '">ⓘ</span>' : '') +
        '</li>';
      }).join('') + '</ul>';
    }

    function stepsHtml() {
      const steps = recipe.steps || [];
      if (!steps.length) return '<p class="muted">No steps provided.</p>';
      const doneCount = steps.filter(function (s, i) { return done[i]; }).length;
      return '<div class="rc-steps-progress">' + FF.ui.progress(doneCount, steps.length, { label: doneCount === steps.length ? '🎉 All done — enjoy!' : 'Progress', showValue: true }) + '</div>' +
        '<ol class="rc-steps">' + steps.map(function (s, i) {
          return '<li class="rc-step' + (done[i] ? ' done' : '') + '" data-step="' + i + '" role="checkbox" aria-checked="' + !!done[i] + '" tabindex="0">' +
            '<span class="rc-step-num">' + (done[i] ? '✓' : i + 1) + '</span>' +
            '<span class="rc-step-text">' + esc(s) + '</span>' +
          '</li>';
        }).join('') + '</ol>' +
        (doneCount ? '<button class="btn btn-sm btn-ghost mt-1" data-act="resetsteps">Reset steps</button>' : '');
    }

    function macrosHtml() {
      const p = recipe.perServing || {};
      const tot = function (k, d) { return U.fmtNum(num(p[k]) * servings, d || 0); };
      return '<div class="rc-macro-grid">' +
        '<div class="rc-macro rc-macro-kcal"><span>' + U.fmtNum(p.kcal) + '</span><small>kcal / serving</small></div>' +
        '<div class="rc-macro" style="--c:' + pc + '"><span>' + U.fmtNum(p.protein, 1) + ' g</span><small>protein</small></div>' +
        '<div class="rc-macro" style="--c:' + cc + '"><span>' + U.fmtNum(p.carbs, 1) + ' g</span><small>carbs</small></div>' +
        '<div class="rc-macro" style="--c:' + fc + '"><span>' + U.fmtNum(p.fat, 1) + ' g</span><small>fat</small></div>' +
      '</div>' +
      '<div class="rc-macro-total small muted">For ' + U.pluralize(servings, 'serving') + ': <strong>' + tot('kcal') + ' kcal</strong> · P ' + tot('protein') + ' g · C ' + tot('carbs') + ' g · F ' + tot('fat') + ' g</div>' +
      targetShareHtml(p);
    }

    function targetShareHtml(p) {
      let t;
      try { t = FF.calc.macroTargets(FF.calc.profile()); } catch (e) { t = null; }
      if (!t || !t.kcal) return '';
      return '<div class="rc-share">' +
        FF.ui.progress(num(p.kcal), t.kcal, { label: '% of daily calories', showValue: false }) +
        '<div class="small muted">One serving covers ' + Math.round(num(p.kcal) / t.kcal * 100) + '% of your ' + U.fmtNum(t.kcal) + ' kcal target and ' +
        Math.round(num(p.protein) / (t.protein || 1) * 100) + '% of your protein.</div></div>';
    }

    function similarHtml() {
      const sim = recipes().filter(function (r) { return r.id !== recipe.id && r.category === recipe.category; }).slice(0, 3);
      if (!sim.length) return '';
      const favs = favIds();
      return '<h2 class="rc-section-title">More ' + esc(U.titleCase(recipe.category || 'recipes')) + '</h2>' +
        '<div class="rc-grid rc-grid-sm">' + sim.map(function (r) { return cardHtml(r, favs); }).join('') + '</div>';
    }

    function draw() {
      const fav = favIds().indexOf(recipe.id) >= 0;
      const loggedCount = foodLog.count(function (e) { return e.recipeId === recipe.id; });
      container.innerHTML =
        '<a class="rc-back small" href="#/recipes">← All recipes</a>' +
        '<div class="rc-hero card rc-cat-' + esc(U.slug(recipe.category)) + '">' +
          '<div class="rc-hero-emoji">' + catIcon(recipe.category) + '</div>' +
          '<div class="rc-hero-main">' +
            '<div class="small muted">' + esc(U.titleCase(recipe.category || '')) + '</div>' +
            '<h1 class="rc-title">' + esc(recipe.name) + '</h1>' +
            '<div class="rc-meta">' +
              '<span>🔪 Prep ' + fmtMin(recipe.prepMin) + '</span>' +
              '<span>🔥 Cook ' + fmtMin(recipe.cookMin) + '</span>' +
              '<span>⏱ Total ' + fmtMin(totalTime(recipe)) + '</span>' +
              '<span>🍽 ' + U.pluralize(baseServings, 'serving') + '</span>' +
              (loggedCount ? '<span>📒 Logged ' + U.pluralize(loggedCount, 'time') + '</span>' : '') +
            '</div>' +
            ((recipe.tags || []).length ? '<div class="rc-card-tags">' + recipe.tags.map(function (t) { return '<span class="pill">#' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          '</div>' +
          '<div class="rc-hero-actions">' +
            '<button class="btn btn-primary" data-act="log">📒 Log to diary</button>' +
            '<button class="btn" data-act="plan">🗓️ Add to plan</button>' +
            '<button class="btn' + (fav ? ' rc-fav-on' : '') + '" data-act="fav">' + (fav ? '★ Saved' : '☆ Save') + '</button>' +
            '<button class="btn btn-ghost" data-act="print" title="Print recipe">🖨️</button>' +
          '</div>' +
        '</div>' +
        '<div class="rc-detail-grid">' +
          '<div class="rc-detail-side">' +
            '<section class="card"><div class="card-header"><h2 class="card-title">Nutrition</h2><span class="small muted">per serving</span></div>' +
              '<div class="card-body"><canvas class="rc-donut" data-chart="donut" height="170"></canvas>' +
              '<div data-role="macros">' + macrosHtml() + '</div></div></section>' +
            '<section class="card"><div class="card-header"><h2 class="card-title">Ingredients</h2>' +
              '<div class="rc-serv" role="group" aria-label="Servings">' +
                '<button class="btn btn-sm btn-icon" data-serv="-1" aria-label="Fewer servings">−</button>' +
                '<span class="rc-serv-val" data-role="serv">' + servings + '</span>' +
                '<button class="btn btn-sm btn-icon" data-serv="1" aria-label="More servings">+</button>' +
              '</div></div>' +
              '<div class="card-body"><div class="small muted mb-1" data-role="servnote">' + servNote() + '</div>' +
              '<div data-role="ings">' + ingredientsHtml() + '</div></div></section>' +
          '</div>' +
          '<div class="rc-detail-main">' +
            '<section class="card"><div class="card-header"><h2 class="card-title">Method</h2><span class="small muted">tap a step to check it off</span></div>' +
              '<div class="card-body" data-role="steps">' + stepsHtml() + '</div></section>' +
          '</div>' +
        '</div>' +
        similarHtml();

      const p = recipe.perServing || {};
      safeChart('donut', U.qs('[data-chart="donut"]', container), {
        segments: [
          { label: 'Protein', value: Math.round(num(p.protein) * 4), color: pc },
          { label: 'Carbs', value: Math.round(num(p.carbs) * 4), color: cc },
          { label: 'Fat', value: Math.round(num(p.fat) * 9), color: fc }
        ],
        center: U.fmtNum(p.kcal),
        sub: 'kcal'
      });
    }

    function servNote() {
      return servings === baseServings ? 'Original recipe makes ' + U.pluralize(baseServings, 'serving') + '.' :
        'Scaled ×' + U.round(servings / baseServings, 2) + ' from ' + U.pluralize(baseServings, 'serving') + '.';
    }

    function setServings(n) {
      servings = U.clamp(n, 1, 48);
      servingChoice[recipe.id] = servings;
      U.qs('[data-role="serv"]', container).textContent = servings;
      U.qs('[data-role="servnote"]', container).textContent = servNote();
      U.qs('[data-role="ings"]', container).innerHTML = ingredientsHtml();
      U.qs('[data-role="macros"]', container).innerHTML = macrosHtml();
    }

    function toggleStep(i) {
      if (done[i]) delete done[i]; else done[i] = true;
      U.qs('[data-role="steps"]', container).innerHTML = stepsHtml();
      const steps = recipe.steps || [];
      if (steps.length && Object.keys(done).length === steps.length) FF.ui.toast('All steps done — bon appétit! 🍽️', 'success');
    }

    unbind.push(U.on(container, 'click', '[data-serv]', function (e, b) { setServings(servings + Number(b.dataset.serv)); }));
    unbind.push(U.on(container, 'click', '[data-step]', function (e, li) { toggleStep(Number(li.dataset.step)); }));
    unbind.push(U.on(container, 'keydown', '[data-step]', function (e, li) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleStep(Number(li.dataset.step)); }
    }));
    unbind.push(U.on(container, 'click', '[data-act]', function (e, b) {
      switch (b.dataset.act) {
        case 'log': openLogModal(recipe, 1); break;
        case 'plan': openPlanModal(recipe); break;
        case 'fav': {
          const added = toggleFav(recipe.id);
          FF.ui.toast(added ? 'Saved to favorites' : 'Removed from favorites', 'info');
          b.classList.toggle('rc-fav-on', added);
          b.textContent = added ? '★ Saved' : '☆ Save';
          break;
        }
        case 'print': window.print(); break;
        case 'resetsteps':
          Object.keys(done).forEach(function (k) { delete done[k]; });
          U.qs('[data-role="steps"]', container).innerHTML = stepsHtml();
          break;
      }
    }));
    // Similar-recipe cards.
    unbind.push(U.on(container, 'click', '[data-open]', function (e, card) {
      const fav = e.target.closest('[data-fav]');
      if (fav) {
        toggleFav(fav.dataset.fav);
        draw();
        return;
      }
      FF.router.navigate('/recipes/' + encodeURIComponent(card.dataset.open));
    }));

    draw();
    return function cleanup() { unbind.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------ *
   * Routes
   * ------------------------------------------------------------------ */

  FF.router.register('/recipes', {
    title: 'Recipes',
    nav: true,
    icon: '📖',
    order: 13,
    group: 'Nutrition',
    render: renderList
  });

  FF.router.register('/recipes/:id', {
    title: function (params) {
      const r = findRecipe(decodeURIComponent((params && params.id) || ''));
      return r ? r.name : 'Recipe';
    },
    nav: false,
    group: 'Nutrition',
    render: renderDetail
  });

  FF.recipesUtil = { parseQty: parseQty, fmtQty: fmtQty };
})();
