/* FitFuel — Nutrition: food diary (/nutrition) and trends (/nutrition/trends) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const esc = U.esc;

  const MEALS = [
    { key: 'breakfast', label: 'Breakfast', icon: '🍳' },
    { key: 'lunch', label: 'Lunch', icon: '🥪' },
    { key: 'dinner', label: 'Dinner', icon: '🍝' },
    { key: 'snack', label: 'Snacks', icon: '🍎' }
  ];
  const MEAL_KEYS = MEALS.map(function (m) { return m.key; });

  // Daily reference values for the micronutrient summary.
  const MICROS = [
    { key: 'fiber', label: 'Fiber', unit: 'g', target: 30, kind: 'min' },
    { key: 'sugar', label: 'Sugar', unit: 'g', target: 50, kind: 'max' },
    { key: 'sodium', label: 'Sodium', unit: 'mg', target: 2300, kind: 'max' }
  ];

  const foodLog = FF.store.collection('foodLog');
  const customFoods = FF.store.collection('customFoods');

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

  function macroColors() {
    return {
      kcal: color('primary', '#10b981'),
      protein: color('protein', '#ef4444'),
      carbs: color('carbs', '#f59e0b'),
      fat: color('fat', '#3b82f6')
    };
  }

  function isISO(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(U.parseDate(s).getTime());
  }

  function mealInfo(key) {
    return MEALS.find(function (m) { return m.key === key; }) || MEALS[3];
  }

  function dataFoods() {
    return (FF.data && FF.data.foods) || [];
  }

  function dataRecipes() {
    return (FF.data && FF.data.recipes) || [];
  }

  /** Look up a food in the built-in database or the user's custom foods. */
  function findFood(id) {
    if (!id) return null;
    let f = null;
    if (FF.data && typeof FF.data.foodById === 'function') {
      try { f = FF.data.foodById(id); } catch (e) { f = null; }
    }
    return f || customFoods.get(id) || dataFoods().find(function (x) { return x.id === id; }) || null;
  }

  function findRecipe(id) {
    if (!id) return null;
    let r = null;
    if (FF.data && typeof FF.data.recipeById === 'function') {
      try { r = FF.data.recipeById(id); } catch (e) { r = null; }
    }
    return r || dataRecipes().find(function (x) { return x.id === id; }) || null;
  }

  /** Normalise category lists that may be strings or objects. */
  function normCats(list) {
    return (list || []).map(function (c) {
      if (typeof c === 'string') return { value: c, label: U.titleCase(c) };
      const v = c.id || c.key || c.value || c.name;
      return { value: v, label: c.label || c.name || U.titleCase(v), icon: c.icon || '' };
    }).filter(function (c) { return c.value; });
  }

  function foodCategories() {
    const cats = FF.data && FF.data.foodCategories;
    if (cats && cats.length) return normCats(cats);
    return normCats(U.unique(dataFoods().map(function (f) { return f.category; })).filter(Boolean).sort());
  }

  /** Multiply a food's per-serving values by a number of servings. */
  function scaleFood(food, servings) {
    const s = num(servings);
    return {
      kcal: U.round(num(food.kcal) * s, 0),
      protein: U.round(num(food.protein) * s, 1),
      carbs: U.round(num(food.carbs) * s, 1),
      fat: U.round(num(food.fat) * s, 1),
      fiber: U.round(num(food.fiber) * s, 1),
      sugar: U.round(num(food.sugar) * s, 1),
      sodium: U.round(num(food.sodium) * s, 0)
    };
  }

  function scaleRecipe(recipe, servings) {
    const p = recipe.perServing || {};
    const s = num(servings);
    return {
      kcal: U.round(num(p.kcal) * s, 0),
      protein: U.round(num(p.protein) * s, 1),
      carbs: U.round(num(p.carbs) * s, 1),
      fat: U.round(num(p.fat) * s, 1)
    };
  }

  function totals(entries) {
    return {
      kcal: Math.round(U.sum(entries, function (e) { return e.kcal; })),
      protein: U.round(U.sum(entries, function (e) { return e.protein; }), 1),
      carbs: U.round(U.sum(entries, function (e) { return e.carbs; }), 1),
      fat: U.round(U.sum(entries, function (e) { return e.fat; }), 1)
    };
  }

  /** Fiber / sugar / sodium: stored on entry when known, otherwise derived from the food. */
  function microTotals(entries) {
    const out = { fiber: 0, sugar: 0, sodium: 0, known: 0 };
    entries.forEach(function (e) {
      let src = null;
      if (e.fiber != null || e.sugar != null || e.sodium != null) {
        src = { fiber: num(e.fiber), sugar: num(e.sugar), sodium: num(e.sodium) };
      } else if (e.foodId) {
        const f = findFood(e.foodId);
        if (f) src = scaleFood(f, e.servings || 1);
      }
      if (src) {
        out.fiber += src.fiber;
        out.sugar += src.sugar;
        out.sodium += src.sodium;
        out.known++;
      }
    });
    out.fiber = U.round(out.fiber, 1);
    out.sugar = U.round(out.sugar, 1);
    out.sodium = Math.round(out.sodium);
    return out;
  }

  function targets() {
    try {
      const t = FF.calc.macroTargets(FF.calc.profile());
      if (t && t.kcal) return t;
    } catch (e) { /* fall through */ }
    return { kcal: 2000, protein: 150, carbs: 200, fat: 67 };
  }

  function favorites() {
    const f = FF.store.get('favorites', {}) || {};
    return { exercises: f.exercises || [], foods: f.foods || [], recipes: f.recipes || [] };
  }

  function toggleFavorite(kind, id) {
    let added = false;
    FF.store.update('favorites', function (f) {
      f = f || {};
      const list = (f[kind] || []).slice();
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else { list.push(id); added = true; }
      f[kind] = list;
      return f;
    }, {});
    return added;
  }

  /** Most recently logged distinct foods (by foodId). */
  function recentFoods(limit) {
    const seen = {};
    const out = [];
    U.sortBy(foodLog.all(), function (e) { return e.createdAt || e.date; }, true).forEach(function (e) {
      if (out.length >= limit || !e.foodId || seen[e.foodId]) return;
      seen[e.foodId] = true;
      const f = findFood(e.foodId);
      if (f) out.push(f);
    });
    return out;
  }

  /** Search the food database plus custom foods. */
  function searchFoods(query, category, limit) {
    const max = limit || 40;
    let base = [];
    if (FF.data && typeof FF.data.searchFoods === 'function') {
      try {
        base = FF.data.searchFoods(query || '', { category: category || undefined, limit: max }) || [];
      } catch (e) { base = []; }
    } else {
      base = dataFoods().filter(function (f) {
        return (!category || f.category === category) && U.fuzzyMatch(f.name + ' ' + (f.category || ''), query);
      });
    }
    // Merge custom foods in case the data module's search doesn't include them
    // (FF.data.searchFoods normally does; matches are appended, deduped below).
    const customs = customFoods.all().filter(function (f) {
      return (!category || f.category === category) && U.fuzzyMatch(f.name + ' ' + (f.category || ''), query);
    });
    const seen = {};
    return base.concat(customs).filter(function (f) {
      if (!f || seen[f.id]) return false;
      seen[f.id] = true;
      return true;
    }).slice(0, max);
  }

  function guessMeal() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    if (h < 10.5) return 'breakfast';
    if (h < 14.5) return 'lunch';
    if (h < 17) return 'snack';
    if (h < 21.5) return 'dinner';
    return 'snack';
  }

  function fmtServ(s) {
    return String(U.round(num(s), 2));
  }

  function mealOptions() {
    return MEALS.map(function (m) { return { value: m.key, label: m.icon + ' ' + m.label }; });
  }

  /** Build a foodLog entry from a food or recipe. */
  function makeEntry(kind, item, servings, date, meal) {
    const base = { date: date, meal: meal, name: item.name, servings: U.round(num(servings), 2) };
    if (kind === 'recipe') {
      return Object.assign(base, { recipeId: item.id }, scaleRecipe(item, servings));
    }
    return Object.assign(base, { foodId: item.id }, scaleFood(item, servings));
  }

  /** Convert a meal-plan slot item ({type,id}) into an entry, or null if missing. */
  function entryFromPlanItem(item, date, meal) {
    if (!item) return null;
    if (item.type === 'recipe') {
      const r = findRecipe(item.id);
      return r ? makeEntry('recipe', r, item.servings || 1, date, meal) : null;
    }
    const f = findFood(item.id);
    return f ? makeEntry('food', f, item.servings || 1, date, meal) : null;
  }

  function stripMeta(e) {
    const c = Object.assign({}, e);
    delete c.id;
    delete c.createdAt;
    delete c.updatedAt;
    return c;
  }

  function safeChart(type, canvas, cfg) {
    if (!canvas || !FF.charts || typeof FF.charts[type] !== 'function') return;
    try { FF.charts[type](canvas, cfg); } catch (e) { console.error(e); }
  }

  function entryServingLabel(e) {
    if (e.recipeId) return fmtServ(e.servings) + ' serving' + (num(e.servings) === 1 ? '' : 's');
    if (e.foodId) {
      const f = findFood(e.foodId);
      if (f) return fmtServ(e.servings) + ' × ' + esc(f.serving || (f.grams ? f.grams + ' g' : 'serving'));
      return fmtServ(e.servings) + ' × serving';
    }
    return 'Quick add';
  }

  /** Legend with each macro's share of calories. */
  function splitLegend(t) {
    const mc = macroColors();
    const cals = t.protein * 4 + t.carbs * 4 + t.fat * 9 || 1;
    const item = function (label, kcal, c) {
      return '<div class="nu-legend-item"><span class="nu-dot" style="background:' + c + '"></span>' + label +
        '<strong>' + Math.round(kcal / cals * 100) + '%</strong></div>';
    };
    return '<div class="nu-legend">' + item('Protein', t.protein * 4, mc.protein) + item('Carbs', t.carbs * 4, mc.carbs) + item('Fat', t.fat * 9, mc.fat) + '</div>';
  }

  function macroLine(m) {
    return '<span class="nu-m nu-m-p">P ' + U.fmtNum(m.protein, 0) + 'g</span>' +
      '<span class="nu-m nu-m-c">C ' + U.fmtNum(m.carbs, 0) + 'g</span>' +
      '<span class="nu-m nu-m-f">F ' + U.fmtNum(m.fat, 0) + 'g</span>';
  }

  /* ------------------------------------------------------------------ *
   * Add-food modal (shared by the diary meal sections)
   * ------------------------------------------------------------------ */

  function openAddFood(date, meal, onAdded) {
    const cats = foodCategories();
    const st = { q: '', chip: 'all', sel: null, servings: 1, meal: meal || guessMeal(), added: [] };

    const chips = [
      { key: 'all', label: 'All' },
      { key: 'recent', label: '🕑 Recent' },
      { key: 'fav', label: '⭐ Favorites' },
      { key: 'custom', label: '✏️ My foods' },
      { key: 'recipes', label: '📖 Recipes' }
    ].concat(cats.map(function (c) { return { key: 'cat:' + c.value, label: (c.icon ? c.icon + ' ' : '') + c.label }; }));

    const body =
      '<div class="nu-add">' +
        '<div class="nu-add-top">' +
          '<input class="input search nu-add-q" data-role="q" type="search" placeholder="Search foods or recipes…" autocomplete="off" autofocus>' +
        '</div>' +
        '<div class="chips nu-add-chips" data-role="chips">' + chips.map(function (c) {
          return '<button type="button" class="chip' + (c.key === st.chip ? ' active' : '') + '" data-chip="' + esc(c.key) + '">' + esc(c.label) + '</button>';
        }).join('') + '</div>' +
        '<div class="nu-add-grid">' +
          '<div class="nu-add-results" data-role="results"></div>' +
          '<div class="nu-add-detail" data-role="detail"></div>' +
        '</div>' +
        '<div class="nu-add-log small muted" data-role="log"></div>' +
      '</div>';

    FF.ui.modal({
      title: 'Add food · ' + U.fmtDate(date, 'medium'),
      size: 'lg',
      body: body,
      actions: [{ label: 'Done', kind: 'ghost' }],
      onOpen: function (el) {
        const $ = function (role) { return U.qs('[data-role="' + role + '"]', el); };

        // Collect results for the current chip and query.
        function results() {
          const q = st.q.trim();
          const match = function (it) { return U.fuzzyMatch(it.name + ' ' + (it.category || ''), q); };
          if (st.chip === 'recipes') {
            return dataRecipes().filter(match).slice(0, 60).map(function (r) { return { kind: 'recipe', item: r }; });
          }
          let foods;
          if (st.chip === 'recent') foods = recentFoods(30).filter(match);
          else if (st.chip === 'fav') foods = favorites().foods.map(findFood).filter(Boolean).filter(match);
          else if (st.chip === 'custom') foods = customFoods.all().filter(match);
          else if (st.chip.indexOf('cat:') === 0) foods = searchFoods(q, st.chip.slice(4), 80);
          else foods = searchFoods(q, null, 50);
          let out = foods.map(function (f) { return { kind: 'food', item: f }; });
          // When searching "All", also surface matching recipes.
          if (st.chip === 'all' && q) {
            out = out.concat(dataRecipes().filter(match).slice(0, 8).map(function (r) { return { kind: 'recipe', item: r }; }));
          }
          return out;
        }

        function renderResults() {
          const list = results();
          const favs = favorites();
          const box = $('results');
          if (!list.length) {
            const hint = st.chip === 'recent' ? 'Foods you log will show up here.' :
              st.chip === 'fav' ? 'Tap ☆ on any food to favorite it.' :
              st.chip === 'custom' ? 'Create custom foods on the Foods page.' : 'Try a different search term.';
            box.innerHTML = '<div class="nu-add-empty"><div class="nu-add-empty-icon">🔍</div><div>No matches</div><div class="small muted">' + esc(hint) + '</div></div>';
            return;
          }
          box.innerHTML = list.map(function (r) {
            const it = r.item;
            const isSel = st.sel && st.sel.item.id === it.id && st.sel.kind === r.kind;
            if (r.kind === 'recipe') {
              const p = it.perServing || {};
              const fav = favs.recipes.indexOf(it.id) >= 0;
              return '<div class="nu-res' + (isSel ? ' selected' : '') + '" role="button" tabindex="0" data-pick="recipe" data-id="' + esc(it.id) + '">' +
                '<div class="nu-res-main"><div class="nu-res-name">📖 ' + esc(it.name) + '</div>' +
                '<div class="nu-res-sub small muted">Recipe · 1 serving · P ' + U.fmtNum(p.protein) + ' · C ' + U.fmtNum(p.carbs) + ' · F ' + U.fmtNum(p.fat) + '</div></div>' +
                '<div class="nu-res-kcal">' + U.fmtNum(p.kcal) + '<span class="small muted"> kcal</span></div>' +
                '<button type="button" class="btn-icon nu-star' + (fav ? ' on' : '') + '" data-fav="recipes" data-id="' + esc(it.id) + '" title="Favorite">' + (fav ? '★' : '☆') + '</button>' +
              '</div>';
            }
            const fav = favs.foods.indexOf(it.id) >= 0;
            const custom = String(it.id).indexOf('custom') === 0 || !!customFoods.get(it.id);
            return '<div class="nu-res' + (isSel ? ' selected' : '') + '" role="button" tabindex="0" data-pick="food" data-id="' + esc(it.id) + '">' +
              '<div class="nu-res-main"><div class="nu-res-name">' + esc(it.name) + (custom ? ' <span class="badge badge-info">custom</span>' : '') + '</div>' +
              '<div class="nu-res-sub small muted">' + esc(it.serving || '1 serving') + ' · P ' + U.fmtNum(it.protein, 1) + ' · C ' + U.fmtNum(it.carbs, 1) + ' · F ' + U.fmtNum(it.fat, 1) + '</div></div>' +
              '<div class="nu-res-kcal">' + U.fmtNum(it.kcal) + '<span class="small muted"> kcal</span></div>' +
              '<button type="button" class="btn-icon nu-star' + (fav ? ' on' : '') + '" data-fav="foods" data-id="' + esc(it.id) + '" title="Favorite">' + (fav ? '★' : '☆') + '</button>' +
            '</div>';
          }).join('');
        }

        function preview() {
          if (!st.sel) return null;
          return st.sel.kind === 'recipe' ? scaleRecipe(st.sel.item, st.servings) : scaleFood(st.sel.item, st.servings);
        }

        function previewHtml() {
          const m = preview();
          if (!m) return '';
          const cals = m.protein * 4 + m.carbs * 4 + m.fat * 9 || 1;
          const mc = macroColors();
          return '<div class="nu-prev">' +
            '<div class="nu-prev-kcal"><strong>' + U.fmtNum(m.kcal) + '</strong> kcal</div>' +
            '<div class="nu-prev-macros">' +
              '<div><span class="nu-dot" style="background:' + mc.protein + '"></span>' + U.fmtNum(m.protein, 1) + ' g<small>protein</small></div>' +
              '<div><span class="nu-dot" style="background:' + mc.carbs + '"></span>' + U.fmtNum(m.carbs, 1) + ' g<small>carbs</small></div>' +
              '<div><span class="nu-dot" style="background:' + mc.fat + '"></span>' + U.fmtNum(m.fat, 1) + ' g<small>fat</small></div>' +
            '</div>' +
            '<div class="nu-splitbar">' +
              '<span style="width:' + (m.protein * 400 / cals).toFixed(1) + '%;background:' + mc.protein + '"></span>' +
              '<span style="width:' + (m.carbs * 400 / cals).toFixed(1) + '%;background:' + mc.carbs + '"></span>' +
              '<span style="width:' + (m.fat * 900 / cals).toFixed(1) + '%;background:' + mc.fat + '"></span>' +
            '</div>' +
            (m.fiber != null ? '<div class="small muted">Fiber ' + U.fmtNum(m.fiber, 1) + ' g · Sugar ' + U.fmtNum(m.sugar, 1) + ' g · Sodium ' + U.fmtNum(m.sodium) + ' mg</div>' : '') +
          '</div>';
        }

        function renderDetail() {
          const box = $('detail');
          if (!st.sel) {
            box.innerHTML = '<div class="nu-add-hint"><div class="nu-add-empty-icon">👈</div>Pick a food to choose servings and see its macros.</div>';
            return;
          }
          const it = st.sel.item;
          const unit = st.sel.kind === 'recipe' ? 'serving' : (it.serving || 'serving');
          box.innerHTML =
            '<div class="nu-det">' +
              '<h4 class="nu-det-name">' + esc(it.name) + '</h4>' +
              '<div class="small muted mb-2">' + (st.sel.kind === 'recipe' ? 'Recipe · ' + esc(it.category || '') : esc(U.titleCase(it.category || ''))) + ' · per ' + esc(unit) + '</div>' +
              '<label class="field"><span class="field-label">Servings</span>' +
                '<div class="nu-serv">' +
                  '<button type="button" class="btn btn-sm" data-step="-0.25">−</button>' +
                  '<input class="input" data-role="servings" type="number" min="0.25" max="50" step="0.25" value="' + fmtServ(st.servings) + '">' +
                  '<button type="button" class="btn btn-sm" data-step="0.25">+</button>' +
                '</div>' +
              '</label>' +
              '<div class="chips nu-serv-quick">' + [0.5, 1, 1.5, 2, 3].map(function (v) {
                return '<button type="button" class="chip' + (num(st.servings) === v ? ' active' : '') + '" data-serv="' + v + '">' + v + '×</button>';
              }).join('') + '</div>' +
              '<label class="field"><span class="field-label">Meal</span>' + FF.ui.select('meal', mealOptions(), st.meal, 'data-role="meal"') + '</label>' +
              '<div data-role="preview">' + previewHtml() + '</div>' +
              '<button type="button" class="btn btn-primary btn-block mt-2" data-act="add">Add to ' + esc(mealInfo(st.meal).label) + '</button>' +
            '</div>';
        }

        function updatePreview() {
          const p = $('preview');
          if (p) p.innerHTML = previewHtml();
          U.qsa('[data-serv]', el).forEach(function (b) {
            b.classList.toggle('active', num(b.dataset.serv) === num(st.servings));
          });
        }

        function select(kind, id) {
          const item = kind === 'recipe' ? findRecipe(id) : findFood(id);
          if (!item) {
            FF.ui.toast('That item is no longer available.', 'warn');
            return;
          }
          st.sel = { kind: kind, item: item };
          st.servings = 1;
          renderResults();
          renderDetail();
        }

        function add() {
          if (!st.sel) return;
          const s = num(st.servings);
          if (s <= 0 || s > 50) {
            FF.ui.toast('Servings must be between 0.25 and 50.', 'error');
            return;
          }
          const entry = foodLog.add(makeEntry(st.sel.kind, st.sel.item, s, date, st.meal));
          st.added.push(entry.name + ' (' + mealInfo(st.meal).label + ')');
          $('log').innerHTML = '✓ Added: ' + st.added.map(esc).join(', ');
          FF.ui.toast('Added ' + entry.name + ' · ' + U.fmtNum(entry.kcal) + ' kcal', 'success');
          st.sel = null;
          renderResults();
          renderDetail();
          const q = $('q');
          if (q) { q.select(); q.focus(); }
          if (onAdded) onAdded(entry);
        }

        const runSearch = U.debounce(function () { renderResults(); }, 150);

        U.on(el, 'input', '[data-role="q"]', function (e, input) {
          st.q = input.value;
          // Searching from a category-less chip should search everything.
          if (st.q && (st.chip === 'recent' || st.chip === 'fav')) {
            st.chip = 'all';
            U.qsa('[data-chip]', el).forEach(function (c) { c.classList.toggle('active', c.dataset.chip === 'all'); });
          }
          runSearch();
        });
        U.on(el, 'keydown', '[data-role="q"]', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            const first = U.qs('[data-pick]', el);
            if (first) select(first.dataset.pick, first.dataset.id);
          }
        });
        U.on(el, 'click', '[data-chip]', function (e, chip) {
          st.chip = chip.dataset.chip;
          U.qsa('[data-chip]', el).forEach(function (c) { c.classList.toggle('active', c === chip); });
          renderResults();
        });
        U.on(el, 'click', '.nu-res', function (e, row) {
          const fav = e.target.closest('[data-fav]');
          if (fav) {
            const added = toggleFavorite(fav.dataset.fav, fav.dataset.id);
            FF.ui.toast(added ? 'Added to favorites' : 'Removed from favorites', 'info');
            renderResults();
            return;
          }
          select(row.dataset.pick, row.dataset.id);
        });
        U.on(el, 'keydown', '.nu-res', function (e, row) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(row.dataset.pick, row.dataset.id);
          }
        });
        U.on(el, 'input', '[data-role="servings"]', function (e, input) {
          st.servings = num(input.value);
          updatePreview();
        });
        U.on(el, 'keydown', '[data-role="servings"]', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); add(); }
        });
        U.on(el, 'click', '[data-step]', function (e, btn) {
          st.servings = U.clamp(U.round(num(st.servings) + num(btn.dataset.step), 2), 0.25, 50);
          const input = $('servings');
          if (input) input.value = fmtServ(st.servings);
          updatePreview();
        });
        U.on(el, 'click', '[data-serv]', function (e, btn) {
          st.servings = num(btn.dataset.serv);
          const input = $('servings');
          if (input) input.value = fmtServ(st.servings);
          updatePreview();
        });
        U.on(el, 'change', '[data-role="meal"]', function (e, sel) {
          st.meal = sel.value;
          const btn = U.qs('[data-act="add"]', el);
          if (btn) btn.textContent = 'Add to ' + mealInfo(st.meal).label;
        });
        U.on(el, 'click', '[data-act="add"]', function () { add(); });

        // Start on "Recent" if the user has history, otherwise show everything.
        if (recentFoods(1).length) {
          st.chip = 'recent';
          U.qsa('[data-chip]', el).forEach(function (c) { c.classList.toggle('active', c.dataset.chip === 'recent'); });
        }
        renderResults();
        renderDetail();
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Other diary modals
   * ------------------------------------------------------------------ */

  function openEditEntry(entry) {
    const per = function (k) { return entry.servings > 0 ? num(entry[k]) / entry.servings : num(entry[k]); };
    const hasFood = entry.foodId && findFood(entry.foodId);
    const missing = (entry.foodId && !hasFood) || (entry.recipeId && !findRecipe(entry.recipeId));
    const body =
      '<form class="stack nu-edit">' +
        (missing ? '<div class="nu-note warn small">The original food/recipe is no longer in the database — values are kept from when it was logged.</div>' : '') +
        FF.ui.field('Name', '<input class="input" name="name" maxlength="80" required value="' + esc(entry.name) + '">') +
        '<div class="grid grid-2 gap-2">' +
          FF.ui.field('Servings', '<input class="input" name="servings" type="number" min="0.25" max="50" step="0.25" value="' + fmtServ(entry.servings || 1) + '">') +
          FF.ui.field('Meal', FF.ui.select('meal', mealOptions(), entry.meal)) +
        '</div>' +
        FF.ui.field('Date', '<input class="input" name="date" type="date" value="' + esc(entry.date) + '">') +
        '<div class="nu-edit-prev" data-role="prev"></div>' +
      '</form>';

    function calc(servings) {
      return {
        kcal: Math.round(per('kcal') * servings),
        protein: U.round(per('protein') * servings, 1),
        carbs: U.round(per('carbs') * servings, 1),
        fat: U.round(per('fat') * servings, 1)
      };
    }

    function showPrev(el) {
      const s = num(U.qs('[name="servings"]', el).value);
      const m = calc(s);
      U.qs('[data-role="prev"]', el).innerHTML =
        '<div class="nu-edit-kcal"><strong>' + U.fmtNum(m.kcal) + '</strong> kcal</div><div class="nu-macros">' + macroLine(m) + '</div>';
    }

    FF.ui.modal({
      title: 'Edit entry',
      size: 'sm',
      body: body,
      actions: [
        { label: '🗑 Delete', kind: 'ghost', onClick: function () { foodLog.remove(entry.id); FF.ui.toast('Entry deleted', 'info'); } },
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Save', kind: 'primary', onClick: function (el) {
            const data = U.formToObject(U.qs('form', el));
            const s = num(data.servings);
            if (!data.name) { FF.ui.toast('Name is required.', 'error'); return false; }
            if (s <= 0 || s > 50) { FF.ui.toast('Servings must be between 0.25 and 50.', 'error'); return false; }
            if (!isISO(data.date)) { FF.ui.toast('Pick a valid date.', 'error'); return false; }
            const patch = Object.assign({ name: data.name, servings: U.round(s, 2), meal: data.meal, date: data.date }, calc(s));
            ['fiber', 'sugar', 'sodium'].forEach(function (k) {
              if (entry[k] != null) patch[k] = U.round(per(k) * s, k === 'sodium' ? 0 : 1);
            });
            foodLog.update(entry.id, patch);
            FF.ui.toast('Entry updated', 'success');
          }
        }
      ],
      onOpen: function (el) {
        showPrev(el);
        U.on(el, 'input', '[name="servings"]', function () { showPrev(el); });
      }
    });
  }

  function openQuickAdd(date, meal) {
    const body =
      '<form class="stack">' +
        '<p class="small muted">Log calories without picking a food — handy for restaurant meals or estimates.</p>' +
        FF.ui.field('Description', '<input class="input" name="name" maxlength="80" placeholder="e.g. Office birthday cake" value="Quick add">') +
        '<div class="grid grid-2 gap-2">' +
          FF.ui.field('Calories (kcal)', '<input class="input" name="kcal" type="number" min="1" max="10000" step="1" required autofocus>') +
          FF.ui.field('Meal', FF.ui.select('meal', mealOptions(), meal || guessMeal())) +
        '</div>' +
        '<div class="grid grid-3 gap-2">' +
          FF.ui.field('Protein (g)', '<input class="input" name="protein" type="number" min="0" max="1000" step="0.1" placeholder="0">') +
          FF.ui.field('Carbs (g)', '<input class="input" name="carbs" type="number" min="0" max="1000" step="0.1" placeholder="0">') +
          FF.ui.field('Fat (g)', '<input class="input" name="fat" type="number" min="0" max="1000" step="0.1" placeholder="0">') +
        '</div>' +
        '<div class="small muted" data-role="hint"></div>' +
      '</form>';

    FF.ui.modal({
      title: 'Quick add calories',
      size: 'sm',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Add', kind: 'primary', onClick: function (el) {
            const d = U.formToObject(U.qs('form', el));
            const kcal = num(d.kcal);
            if (kcal <= 0 || kcal > 10000) { FF.ui.toast('Enter calories between 1 and 10,000.', 'error'); return false; }
            const p = num(d.protein), c = num(d.carbs), f = num(d.fat);
            if (p < 0 || c < 0 || f < 0) { FF.ui.toast('Macros cannot be negative.', 'error'); return false; }
            foodLog.add({
              date: date, meal: MEAL_KEYS.indexOf(d.meal) >= 0 ? d.meal : 'snack', name: d.name || 'Quick add',
              servings: 1, kcal: Math.round(kcal), protein: U.round(p, 1), carbs: U.round(c, 1), fat: U.round(f, 1)
            });
            FF.ui.toast('Logged ' + U.fmtNum(kcal) + ' kcal', 'success');
          }
        }
      ],
      onOpen: function (el) {
        // Hint when macros don't add up to the calories entered.
        U.on(el, 'input', 'input[type="number"]', function () {
          const d = U.formToObject(U.qs('form', el));
          const fromMacros = num(d.protein) * 4 + num(d.carbs) * 4 + num(d.fat) * 9;
          const hint = U.qs('[data-role="hint"]', el);
          if (fromMacros > 0 && num(d.kcal) > 0 && Math.abs(fromMacros - num(d.kcal)) / num(d.kcal) > 0.2) {
            hint.textContent = 'Heads up: these macros add up to ~' + Math.round(fromMacros) + ' kcal.';
          } else {
            hint.textContent = '';
          }
        });
      }
    });
  }

  function openCopyMeals(date) {
    let source = U.addDays(date, -1);

    function sourceHtml() {
      const entries = foodLog.where(function (e) { return e.date === source; });
      if (!entries.length) {
        return '<div class="nu-note small">Nothing was logged on ' + esc(U.fmtDate(source, 'medium')) + '.</div>';
      }
      const byMeal = U.groupBy(entries, 'meal');
      return '<div class="list nu-copy-list">' + MEALS.map(function (m) {
        const list = byMeal[m.key] || [];
        if (!list.length) return '';
        const t = totals(list);
        return '<label class="list-item nu-copy-item">' +
          '<input type="checkbox" name="meal_' + m.key + '" checked>' +
          '<span class="nu-copy-icon">' + m.icon + '</span>' +
          '<span class="nu-copy-main"><strong>' + m.label + '</strong><span class="small muted">' +
            list.map(function (e) { return esc(e.name); }).join(', ') + '</span></span>' +
          '<span class="nu-copy-kcal">' + U.fmtNum(t.kcal) + ' kcal</span>' +
        '</label>';
      }).join('') + '</div>';
    }

    const body =
      '<form class="stack">' +
        FF.ui.field('Copy from', '<input class="input" type="date" name="source" value="' + source + '" max="' + U.today() + '">') +
        '<div data-role="src">' + sourceHtml() + '</div>' +
        '<p class="small muted">Entries are added to ' + esc(U.fmtDate(date, 'long')) + ' in the same meals.</p>' +
      '</form>';

    FF.ui.modal({
      title: 'Copy meals',
      size: 'md',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Copy', kind: 'primary', onClick: function (el) {
            if (source === date) { FF.ui.toast('Pick a different day to copy from.', 'warn'); return false; }
            const chosen = MEAL_KEYS.filter(function (k) {
              const cb = U.qs('[name="meal_' + k + '"]', el);
              return cb && cb.checked;
            });
            const entries = foodLog.where(function (e) { return e.date === source && chosen.indexOf(e.meal) >= 0; });
            if (!entries.length) { FF.ui.toast('Nothing selected to copy.', 'warn'); return false; }
            foodLog.addMany(entries.map(function (e) { return Object.assign(stripMeta(e), { date: date }); }));
            FF.ui.toast('Copied ' + U.pluralize(entries.length, 'entry', 'entries'), 'success');
          }
        }
      ],
      onOpen: function (el) {
        U.on(el, 'change', '[name="source"]', function (e, input) {
          if (!isISO(input.value)) return;
          source = input.value;
          U.qs('[data-role="src"]', el).innerHTML = sourceHtml();
        });
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * /nutrition — food diary
   * ------------------------------------------------------------------ */

  function renderDiary(container, params, query) {
    let date = isISO(query && query.date) ? query.date : U.today();
    let undo = null; // { entries:[...], timer }
    const unbind = [];

    function goTo(iso) {
      if (!isISO(iso)) return;
      date = iso;
      if (FF.router.setQuery) FF.router.setQuery({ date: iso === U.today() ? '' : iso }, { silent: true });
      draw();
    }

    function plannedFor(iso) {
      const plans = FF.store.get('mealPlans', {}) || {};
      const day = plans[iso];
      if (!day) return [];
      const out = [];
      MEAL_KEYS.forEach(function (m) {
        (day[m] || []).forEach(function (it) { out.push({ meal: m, item: it }); });
      });
      return out;
    }

    function mealSection(m, entries) {
      const t = totals(entries);
      const rows = entries.length ? entries.map(function (e) {
        const missing = (e.foodId && !findFood(e.foodId)) || (e.recipeId && !findRecipe(e.recipeId));
        const link = e.recipeId && !missing ? '<a href="#/recipes/' + encodeURIComponent(e.recipeId) + '">' + esc(e.name) + '</a>' : esc(e.name);
        return '<li class="nu-entry" data-id="' + esc(e.id) + '">' +
          '<div class="nu-entry-main">' +
            '<div class="nu-entry-name">' + link + (missing ? ' <span class="badge badge-warn" title="Source item no longer available">archived</span>' : '') + '</div>' +
            '<div class="nu-entry-sub small muted">' + entryServingLabel(e) + ' · ' + macroLine(e) + '</div>' +
          '</div>' +
          '<div class="nu-entry-kcal">' + U.fmtNum(e.kcal) + '<span class="small muted"> kcal</span></div>' +
          '<div class="nu-entry-actions">' +
            '<button class="btn-icon" data-act="edit" data-id="' + esc(e.id) + '" title="Edit servings / move">✏️</button>' +
            '<select class="input nu-move" data-act="move" data-id="' + esc(e.id) + '" title="Move to meal" aria-label="Move to meal">' +
              '<option value="">↔</option>' + MEALS.filter(function (x) { return x.key !== m.key; }).map(function (x) {
                return '<option value="' + x.key + '">' + x.icon + ' ' + x.label + '</option>';
              }).join('') +
            '</select>' +
            '<button class="btn-icon" data-act="delete" data-id="' + esc(e.id) + '" title="Delete">🗑️</button>' +
          '</div>' +
        '</li>';
      }).join('') : '<li class="nu-entry-empty small muted">Nothing logged yet. <button class="btn btn-ghost btn-sm" data-act="add" data-meal="' + m.key + '">+ Add food</button></li>';

      return '<section class="card nu-meal nu-meal-' + m.key + '">' +
        '<div class="card-header nu-meal-head">' +
          '<h2 class="card-title"><span class="nu-meal-icon">' + m.icon + '</span>' + m.label + '</h2>' +
          '<span class="nu-meal-kcal">' + (entries.length ? U.fmtNum(t.kcal) + ' kcal' : '') + '</span>' +
          '<div class="spacer"></div>' +
          '<button class="btn btn-sm btn-ghost" data-act="quick" data-meal="' + m.key + '" title="Quick add calories">⚡</button>' +
          '<button class="btn btn-sm btn-primary" data-act="add" data-meal="' + m.key + '">+ Add</button>' +
        '</div>' +
        '<ul class="nu-entries">' + rows + '</ul>' +
        (entries.length ? '<div class="nu-meal-foot small muted">' + macroLine(t) + '</div>' : '') +
      '</section>';
    }

    function summaryHtml(t, tg, micros, count) {
      const mc = macroColors();
      const remaining = tg.kcal - t.kcal;
      const over = remaining < 0;
      const macroBar = function (key, label) {
        return '<div class="nu-macro-row">' + FF.ui.progress(t[key], tg[key], { color: mc[key], label: label, showValue: true, unit: 'g' }) + '</div>';
      };
      const microRows = MICROS.map(function (mi) {
        const v = micros[mi.key];
        const pct = mi.target ? v / mi.target : 0;
        let state = 'ok';
        if (mi.kind === 'max' && pct > 1) state = 'bad';
        else if (mi.kind === 'max' && pct > 0.8) state = 'warn';
        else if (mi.kind === 'min' && pct >= 1) state = 'good';
        return '<div class="nu-micro nu-micro-' + state + '">' +
          '<div class="nu-micro-head"><span>' + mi.label + '</span><span class="small">' + U.fmtNum(v, mi.unit === 'mg' ? 0 : 1) + ' / ' + U.fmtNum(mi.target) + ' ' + mi.unit + '</span></div>' +
          '<div class="nu-micro-bar"><span style="width:' + U.clamp(pct * 100, 0, 100).toFixed(1) + '%"></span></div>' +
          '<div class="small muted">' + (mi.kind === 'min' ? 'Aim for at least ' : 'Keep under ') + U.fmtNum(mi.target) + ' ' + mi.unit + '</div>' +
        '</div>';
      }).join('');

      return '<section class="card nu-summary">' +
          '<div class="card-header"><h2 class="card-title">Daily totals</h2><span class="small muted">' + U.pluralize(count, 'entry', 'entries') + '</span></div>' +
          '<div class="card-body">' +
            '<div class="nu-ring-wrap">' +
              FF.ui.ring(t.kcal, tg.kcal, { size: 150, stroke: 14, color: over ? 'var(--danger)' : 'var(--primary)', label: U.fmtNum(t.kcal), sub: 'of ' + U.fmtNum(tg.kcal) + ' kcal' }) +
              '<div class="nu-ring-side">' +
                '<div class="nu-remain ' + (over ? 'over' : '') + '"><span class="nu-remain-num">' + U.fmtNum(Math.abs(remaining)) + '</span><span class="small muted">kcal ' + (over ? 'over' : 'remaining') + '</span></div>' +
                '<div class="small muted nu-eq">' + U.fmtNum(tg.kcal) + ' goal − ' + U.fmtNum(t.kcal) + ' food</div>' +
              '</div>' +
            '</div>' +
            '<div class="nu-macros-bars">' + macroBar('protein', 'Protein') + macroBar('carbs', 'Carbs') + macroBar('fat', 'Fat') + '</div>' +
          '</div>' +
        '</section>' +
        '<section class="card nu-donut-card">' +
          '<div class="card-header"><h2 class="card-title">Macro split</h2></div>' +
          '<div class="card-body">' +
            (t.kcal > 0 ? '<canvas class="nu-donut" data-chart="donut" height="190"></canvas>' + splitLegend(t) :
              '<div class="small muted text-center nu-donut-empty">Log food to see your macro split.</div>') +
          '</div>' +
        '</section>' +
        '<section class="card nu-micros-card">' +
          '<div class="card-header"><h2 class="card-title">Micronutrients</h2></div>' +
          '<div class="card-body">' + microRows +
            (count && micros.known < count ? '<div class="small muted mt-1">Based on ' + micros.known + ' of ' + count + ' entries with detailed data.</div>' : '') +
          '</div>' +
        '</section>';
    }

    function draw() {
      const entries = foodLog.where(function (e) { return e.date === date; });
      const byMeal = U.groupBy(entries, function (e) { return MEAL_KEYS.indexOf(e.meal) >= 0 ? e.meal : 'snack'; });
      const t = totals(entries);
      const tg = targets();
      const micros = microTotals(entries);
      const isToday = date === U.today();
      const planned = plannedFor(date);
      const yesterdayCount = foodLog.count(function (e) { return e.date === U.addDays(date, -1); });

      const actions =
        '<a class="btn btn-ghost" href="#/nutrition/trends">📈 Trends</a>' +
        '<button class="btn" data-act="copy"' + (yesterdayCount ? '' : ' title="Copy from another day"') + '>📋 Copy meals</button>' +
        '<button class="btn" data-act="quick">⚡ Quick add</button>' +
        '<button class="btn btn-primary" data-act="add" data-meal="' + guessMeal() + '">+ Add food</button>';

      container.innerHTML =
        FF.ui.pageHeader('Food Diary', esc(U.relativeDate(date)) + ' · ' + esc(U.fmtDate(date, 'long')), actions) +
        '<div class="nu-datebar card">' +
          '<button class="btn btn-icon" data-act="prev" title="Previous day" aria-label="Previous day">‹</button>' +
          '<div class="nu-datebar-mid">' +
            '<div class="nu-datebar-title">' + esc(U.relativeDate(date)) + '</div>' +
            '<input class="input nu-date-input" type="date" data-act="pick" value="' + date + '" aria-label="Pick date">' +
          '</div>' +
          '<button class="btn btn-icon" data-act="next" title="Next day" aria-label="Next day">›</button>' +
          (isToday ? '' : '<button class="btn btn-sm" data-act="today">Today</button>') +
        '</div>' +
        (undo ? '<div class="nu-undo"><span>Deleted ' + esc(undo.entries.length === 1 ? undo.entries[0].name : U.pluralize(undo.entries.length, 'entry', 'entries')) + '.</span><button class="btn btn-sm" data-act="undo">Undo</button></div>' : '') +
        (planned.length && !entries.length ?
          '<div class="nu-plan-banner"><span>🗓️ You have ' + U.pluralize(planned.length, 'item') + ' planned for this day.</span>' +
          '<div class="spacer"></div><a class="btn btn-sm btn-ghost" href="#/meal-plan">View plan</a>' +
          '<button class="btn btn-sm btn-primary" data-act="logplan">Log planned meals</button></div>' : '') +
        '<div class="nu-layout">' +
          '<div class="nu-main">' +
            MEALS.map(function (m) { return mealSection(m, byMeal[m.key] || []); }).join('') +
            (entries.length ? '<div class="nu-day-actions"><button class="btn btn-ghost btn-sm" data-act="clearday">Clear this day</button></div>' : '') +
          '</div>' +
          '<aside class="nu-side">' + summaryHtml(t, tg, micros, entries.length) + '</aside>' +
        '</div>';

      if (t.kcal > 0) {
        const mc = macroColors();
        safeChart('donut', U.qs('[data-chart="donut"]', container), {
          segments: [
            { label: 'Protein', value: U.round(t.protein * 4, 0), color: mc.protein },
            { label: 'Carbs', value: U.round(t.carbs * 4, 0), color: mc.carbs },
            { label: 'Fat', value: U.round(t.fat * 9, 0), color: mc.fat }
          ],
          center: U.fmtNum(t.kcal),
          sub: 'kcal'
        });
      }
    }

    function deleteEntries(list) {
      if (!list.length) return;
      if (undo && undo.timer) clearTimeout(undo.timer);
      list.forEach(function (e) { foodLog.remove(e.id); });
      undo = { entries: list, timer: setTimeout(function () { undo = null; draw(); }, 8000) };
      draw();
    }

    unbind.push(U.on(container, 'click', '[data-act]', function (e, btn) {
      const act = btn.dataset.act;
      if (btn.tagName === 'SELECT' || btn.tagName === 'INPUT') return;
      switch (act) {
        case 'prev': goTo(U.addDays(date, -1)); break;
        case 'next': goTo(U.addDays(date, 1)); break;
        case 'today': goTo(U.today()); break;
        case 'add': openAddFood(date, btn.dataset.meal); break;
        case 'quick': openQuickAdd(date, btn.dataset.meal); break;
        case 'copy': openCopyMeals(date); break;
        case 'edit': {
          const entry = foodLog.get(btn.dataset.id);
          if (entry) openEditEntry(entry);
          break;
        }
        case 'delete': {
          const entry = foodLog.get(btn.dataset.id);
          if (entry) deleteEntries([entry]);
          break;
        }
        case 'undo': {
          if (!undo) break;
          clearTimeout(undo.timer);
          const restore = undo.entries;
          undo = null;
          foodLog.addMany(restore); // ids preserved
          FF.ui.toast('Restored', 'success');
          break;
        }
        case 'clearday': {
          FF.ui.confirm('Remove all entries for ' + U.fmtDate(date, 'long') + '?', { title: 'Clear day', okLabel: 'Clear', danger: true }).then(function (ok) {
            if (ok) deleteEntries(foodLog.where(function (x) { return x.date === date; }));
          });
          break;
        }
        case 'logplan': {
          const items = plannedFor(date).map(function (p) { return entryFromPlanItem(p.item, date, p.meal); });
          const valid = items.filter(Boolean);
          if (!valid.length) { FF.ui.toast('Planned items are no longer available.', 'warn'); break; }
          foodLog.addMany(valid);
          FF.ui.toast('Logged ' + U.pluralize(valid.length, 'planned item') + (valid.length < items.length ? ' (' + (items.length - valid.length) + ' missing skipped)' : ''), 'success');
          break;
        }
      }
    }));

    unbind.push(U.on(container, 'change', '[data-act="move"]', function (e, sel) {
      const meal = sel.value;
      if (!meal) return;
      const entry = foodLog.update(sel.dataset.id, { meal: meal });
      if (entry) FF.ui.toast('Moved ' + entry.name + ' to ' + mealInfo(meal).label, 'success');
    }));

    unbind.push(U.on(container, 'change', '[data-act="pick"]', function (e, input) {
      if (isISO(input.value)) goTo(input.value);
    }));

    // Keyboard shortcuts: ← / → change day when not typing.
    function onKey(e) {
      if (document.body.classList.contains('modal-open')) return;
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key === 'ArrowLeft') goTo(U.addDays(date, -1));
      else if (e.key === 'ArrowRight') goTo(U.addDays(date, 1));
    }
    document.addEventListener('keydown', onKey);

    // Re-render whenever data used by the page changes (also from other tabs).
    const unsubs = [
      foodLog.subscribe(function () { draw(); }),
      FF.store.subscribe('profile', function () { draw(); }),
      FF.store.subscribe('customFoods', function () { draw(); })
    ];

    draw();

    return function cleanup() {
      unbind.forEach(function (fn) { fn(); });
      unsubs.forEach(function (fn) { fn(); });
      document.removeEventListener('keydown', onKey);
      if (undo && undo.timer) clearTimeout(undo.timer);
    };
  }

  /* ------------------------------------------------------------------ *
   * /nutrition/trends — calorie & macro history
   * ------------------------------------------------------------------ */

  function renderTrends(container, params, query) {
    const RANGES = [7, 30, 90];
    const range = RANGES.indexOf(Number(query && query.range)) >= 0 ? Number(query.range) : 30;
    const unbind = [];

    function draw() {
      const tg = targets();
      const mc = macroColors();
      const days = U.lastNDays(range);
      const first = days[0];
      const all = foodLog.where(function (e) { return e.date >= first && e.date <= days[days.length - 1]; });
      const byDate = U.groupBy(all, 'date');
      const daily = days.map(function (d) {
        const t = totals(byDate[d] || []);
        t.date = d;
        t.count = (byDate[d] || []).length;
        return t;
      });
      const logged = daily.filter(function (d) { return d.count > 0; });

      const tabs = FF.ui.tabs(RANGES.map(function (r) { return { key: String(r), label: r + ' days' }; }), String(range));
      const header = FF.ui.pageHeader('Nutrition Trends', 'Your intake over the last ' + range + ' days',
        '<a class="btn btn-ghost" href="#/nutrition">← Food diary</a>');

      if (!logged.length) {
        container.innerHTML = header + '<div class="nu-trend-tabs">' + tabs + '</div>' +
          FF.ui.empty('📊', 'No food logged in this period', 'Log meals in your food diary and your trends will appear here.',
            '<a class="btn btn-primary" href="#/nutrition">Open food diary</a>');
        return;
      }

      const avg = {
        kcal: Math.round(U.avg(logged, function (d) { return d.kcal; })),
        protein: U.round(U.avg(logged, function (d) { return d.protein; }), 1),
        carbs: U.round(U.avg(logged, function (d) { return d.carbs; }), 1),
        fat: U.round(U.avg(logged, function (d) { return d.fat; }), 1)
      };
      // Adherence: logged days within ±10% of the calorie target.
      const onTarget = logged.filter(function (d) { return Math.abs(d.kcal - tg.kcal) <= tg.kcal * 0.1; }).length;
      const adherence = Math.round(onTarget / logged.length * 100);
      const proteinHit = Math.round(logged.filter(function (d) { return d.protein >= tg.protein * 0.9; }).length / logged.length * 100);
      const under = logged.filter(function (d) { return d.kcal < tg.kcal * 0.9; }).length;
      const overDays = logged.filter(function (d) { return d.kcal > tg.kcal * 1.1; }).length;

      // Current logging streak (today or yesterday counts as active).
      let streak = 0;
      const loggedSet = {};
      foodLog.all().forEach(function (e) { loggedSet[e.date] = true; });
      let cursor = loggedSet[U.today()] ? U.today() : U.addDays(U.today(), -1);
      while (loggedSet[cursor]) { streak++; cursor = U.addDays(cursor, -1); }

      const best = U.sortBy(logged, function (d) { return Math.abs(d.kcal - tg.kcal); })[0];
      const highest = U.sortBy(logged, 'kcal', true)[0];

      // Average calories by meal.
      const mealAvg = MEALS.map(function (m) {
        const kcal = U.sum(all.filter(function (e) { return e.meal === m.key; }), function (e) { return e.kcal; }) / logged.length;
        return { meal: m, kcal: Math.round(kcal) };
      });
      const mealMax = Math.max.apply(null, mealAvg.map(function (x) { return x.kcal; }).concat([1]));

      // Average by weekday.
      const wd = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        const ds = logged.filter(function (d) { return U.parseDate(d.date).getDay() === i; });
        return ds.length ? Math.round(U.avg(ds, function (d) { return d.kcal; })) : 0;
      });

      // Top foods by number of times logged.
      const groups = U.groupBy(all, function (e) { return (e.name || '').toLowerCase(); });
      const top = U.sortBy(Object.keys(groups).map(function (k) {
        const list = groups[k];
        return { name: list[0].name, count: list.length, kcal: U.sum(list, function (e) { return e.kcal; }), protein: U.sum(list, function (e) { return e.protein; }) };
      }), 'count', true).slice(0, 8);

      const labels = days.map(function (d) { return range <= 7 ? U.fmtDate(d, 'weekday') : U.fmtDate(d, 'short'); });

      container.innerHTML = header +
        '<div class="nu-trend-tabs">' + tabs + '</div>' +
        '<div class="grid grid-4 gap-2 nu-trend-stats">' +
          FF.ui.stat('Avg calories', U.fmtNum(avg.kcal), 'target ' + U.fmtNum(tg.kcal) + ' kcal', '🔥') +
          FF.ui.stat('Adherence', adherence + '%', onTarget + ' of ' + logged.length + ' days within ±10%', '🎯') +
          FF.ui.stat('Days logged', logged.length + ' / ' + range, streak ? streak + '-day streak' : 'no active streak', '📅') +
          FF.ui.stat('Protein goal', proteinHit + '%', 'avg ' + U.fmtNum(avg.protein) + ' g of ' + U.fmtNum(tg.protein) + ' g', '💪') +
        '</div>' +
        '<div class="nu-trend-grid">' +
          FF.ui.card('Calories per day', '<canvas class="nu-chart" data-chart="kcal" height="240"></canvas>' +
            '<div class="nu-trend-foot small muted">' +
              '<span>🟢 On target: ' + onTarget + '</span><span>🔵 Under: ' + under + '</span><span>🔴 Over: ' + overDays + '</span>' +
            '</div>', '', 'nu-trend-wide') +
          FF.ui.card('Macros (grams per day)', '<canvas class="nu-chart" data-chart="macros" height="240"></canvas>', '', 'nu-trend-wide') +
          FF.ui.card('Average macro split', '<canvas class="nu-donut" data-chart="split" height="200"></canvas>' + splitLegend(avg) +
            '<div class="nu-avg-table">' +
              ['protein', 'carbs', 'fat'].map(function (k) {
                return '<div class="nu-avg-row"><span class="nu-dot" style="background:' + mc[k] + '"></span>' + U.capitalize(k) +
                  '<span class="spacer"></span><strong>' + U.fmtNum(avg[k]) + ' g</strong><span class="small muted">/ ' + U.fmtNum(tg[k]) + ' g</span></div>';
              }).join('') +
            '</div>') +
          FF.ui.card('Calories by meal', '<div class="nu-mealbars">' + mealAvg.map(function (x) {
              return '<div class="nu-mealbar"><span class="nu-mealbar-label">' + x.meal.icon + ' ' + x.meal.label + '</span>' +
                '<span class="nu-mealbar-track"><span style="width:' + (x.kcal / mealMax * 100).toFixed(1) + '%"></span></span>' +
                '<span class="nu-mealbar-val">' + U.fmtNum(x.kcal) + '</span></div>';
            }).join('') + '<div class="small muted mt-2">Average kcal per logged day</div></div>') +
          FF.ui.card('By weekday', '<canvas class="nu-chart nu-chart-sm" data-chart="weekday" height="180"></canvas>') +
          FF.ui.card('Highlights', '<ul class="list nu-highlights">' +
              '<li class="list-item"><span>🎯 Closest to target</span><span class="spacer"></span><a href="#/nutrition?date=' + best.date + '">' + esc(U.fmtDate(best.date, 'medium')) + '</a><strong>' + U.fmtNum(best.kcal) + '</strong></li>' +
              '<li class="list-item"><span>📈 Highest intake</span><span class="spacer"></span><a href="#/nutrition?date=' + highest.date + '">' + esc(U.fmtDate(highest.date, 'medium')) + '</a><strong>' + U.fmtNum(highest.kcal) + '</strong></li>' +
              '<li class="list-item"><span>🥩 Avg protein / kg</span><span class="spacer"></span><strong>' + proteinPerKg(avg.protein) + '</strong></li>' +
              '<li class="list-item"><span>🧾 Entries logged</span><span class="spacer"></span><strong>' + U.fmtNum(all.length) + '</strong></li>' +
            '</ul>') +
          FF.ui.card('Most logged foods', top.length ? '<table class="table nu-top-table"><thead><tr><th>Food</th><th class="text-right">Times</th><th class="text-right">kcal total</th><th class="text-right hide-mobile">Protein</th></tr></thead><tbody>' +
              top.map(function (f) {
                return '<tr><td>' + esc(f.name) + '</td><td class="text-right">' + f.count + '</td><td class="text-right">' + U.fmtNum(f.kcal) + '</td><td class="text-right hide-mobile">' + U.fmtNum(f.protein) + ' g</td></tr>';
              }).join('') + '</tbody></table>' : '<p class="muted">No foods yet.</p>', '', 'nu-trend-wide') +
        '</div>';

      safeChart('bar', U.qs('[data-chart="kcal"]', container), {
        labels: labels,
        series: [{ name: 'Calories', data: daily.map(function (d) { return d.kcal; }), color: mc.kcal }],
        goal: tg.kcal,
        unit: 'kcal'
      });
      safeChart('line', U.qs('[data-chart="macros"]', container), {
        labels: labels,
        series: [
          { name: 'Protein', data: daily.map(function (d) { return d.protein; }), color: mc.protein },
          { name: 'Carbs', data: daily.map(function (d) { return d.carbs; }), color: mc.carbs },
          { name: 'Fat', data: daily.map(function (d) { return d.fat; }), color: mc.fat }
        ],
        min: 0,
        unit: 'g'
      });
      safeChart('donut', U.qs('[data-chart="split"]', container), {
        segments: [
          { label: 'Protein', value: Math.round(avg.protein * 4), color: mc.protein },
          { label: 'Carbs', value: Math.round(avg.carbs * 4), color: mc.carbs },
          { label: 'Fat', value: Math.round(avg.fat * 9), color: mc.fat }
        ],
        center: U.fmtNum(avg.kcal),
        sub: 'avg kcal'
      });
      // Weekday chart starts on the user's preferred week start.
      const ws = ((FF.store.get('settings', {}) || {}).weekStart === 0) ? 0 : 1;
      const order = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return (i + ws) % 7; });
      safeChart('bar', U.qs('[data-chart="weekday"]', container), {
        labels: order.map(function (i) { return U.DAYS[i]; }),
        series: [{ name: 'Avg kcal', data: order.map(function (i) { return wd[i]; }), color: color('secondary', mc.fat) }],
        goal: tg.kcal,
        unit: 'kcal'
      });
    }

    function proteinPerKg(avgProtein) {
      try {
        const kg = FF.calc.profile().weightKg;
        return kg ? U.fmtNum(avgProtein / kg, 2) + ' g/kg' : '–';
      } catch (e) { return '–'; }
    }

    unbind.push(U.on(container, 'click', '[data-tab]', function (e, tab) {
      FF.router.navigate('/nutrition/trends?range=' + tab.dataset.tab, { replace: true });
    }));
    const unsub = foodLog.subscribe(function () { draw(); });
    draw();

    return function cleanup() {
      unbind.forEach(function (fn) { fn(); });
      unsub();
    };
  }

  /* ------------------------------------------------------------------ *
   * Routes
   * ------------------------------------------------------------------ */

  FF.router.register('/nutrition', {
    title: 'Food Diary',
    nav: true,
    icon: '🥗',
    order: 10,
    group: 'Nutrition',
    render: renderDiary
  });

  FF.router.register('/nutrition/trends', {
    title: 'Nutrition Trends',
    nav: true,
    icon: '📊',
    order: 11,
    group: 'Nutrition',
    render: renderTrends
  });

  // Expose a few helpers for other nutrition pages (optional use).
  FF.nutrition = Object.assign(FF.nutrition || {}, {
    MEALS: MEALS,
    openAddFood: openAddFood,
    makeEntry: makeEntry,
    entryFromPlanItem: entryFromPlanItem
  });
})();
