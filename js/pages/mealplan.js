/* FitFuel — Weekly meal planner (/meal-plan) with auto-generation and shopping list */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const esc = U.esc;
  const foodLog = FF.store.collection('foodLog');

  const MEALS = [
    { key: 'breakfast', label: 'Breakfast', icon: '🍳', share: 0.25 },
    { key: 'lunch', label: 'Lunch', icon: '🥪', share: 0.35 },
    { key: 'dinner', label: 'Dinner', icon: '🍝', share: 0.30 },
    { key: 'snack', label: 'Snacks', icon: '🍎', share: 0.10 }
  ];
  const MEAL_KEYS = MEALS.map(function (m) { return m.key; });

  const shoppingChecked = {}; // weekStart -> {itemKey: true} (session only)

  /* ------------------------------------------------------------------ *
   * Data helpers
   * ------------------------------------------------------------------ */

  function num(v) {
    const n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function color(key, fallback) {
    const c = FF.charts && FF.charts.colors;
    return (c && c[key]) || fallback;
  }

  function isISO(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(U.parseDate(s).getTime());
  }

  function recipes() {
    return (FF.data && FF.data.recipes) || [];
  }

  function foods() {
    const custom = FF.store.collection('customFoods').all();
    return custom.concat((FF.data && FF.data.foods) || []);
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

  function weekStartPref() {
    const s = FF.store.get('settings', {}) || {};
    return s.weekStart === 0 ? 0 : 1;
  }

  function weekDays(start) {
    const out = [];
    for (let i = 0; i < 7; i++) out.push(U.addDays(start, i));
    return out;
  }

  function emptyDay() {
    return { breakfast: [], lunch: [], dinner: [], snack: [] };
  }

  function getPlans() {
    const p = FF.store.get('mealPlans', {});
    return p && typeof p === 'object' ? p : {};
  }

  function getDay(plans, date) {
    const d = plans[date] || {};
    const out = emptyDay();
    MEAL_KEYS.forEach(function (k) { out[k] = Array.isArray(d[k]) ? d[k].slice() : []; });
    return out;
  }

  /** Mutate the plan for one day, pruning empty days. */
  function updateDay(date, fn) {
    FF.store.update('mealPlans', function (plans) {
      plans = plans && typeof plans === 'object' ? plans : {};
      const day = fn(getDay(plans, date)) || emptyDay();
      const hasItems = MEAL_KEYS.some(function (k) { return day[k].length; });
      if (hasItems) plans[date] = day; else delete plans[date];
      return plans;
    }, {});
  }

  /** Resolve a plan item to {name, kcal, protein, carbs, fat, missing}. */
  function resolve(item) {
    if (!item) return null;
    if (item.type === 'recipe') {
      const r = findRecipe(item.id);
      if (!r) return { name: 'Missing recipe', missing: true, kcal: 0, protein: 0, carbs: 0, fat: 0 };
      const p = r.perServing || {};
      return { name: r.name, kcal: num(p.kcal), protein: num(p.protein), carbs: num(p.carbs), fat: num(p.fat), ref: r, link: '#/recipes/' + encodeURIComponent(r.id) };
    }
    const f = findFood(item.id);
    if (!f) return { name: 'Missing food', missing: true, kcal: 0, protein: 0, carbs: 0, fat: 0 };
    return { name: f.name, kcal: num(f.kcal), protein: num(f.protein), carbs: num(f.carbs), fat: num(f.fat), ref: f, serving: f.serving };
  }

  function dayTotals(day) {
    const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, count: 0 };
    MEAL_KEYS.forEach(function (k) {
      day[k].forEach(function (it) {
        const r = resolve(it);
        if (!r) return;
        t.kcal += r.kcal; t.protein += r.protein; t.carbs += r.carbs; t.fat += r.fat; t.count++;
      });
    });
    return t;
  }

  function targets() {
    try {
      const t = FF.calc.macroTargets(FF.calc.profile());
      if (t && t.kcal) return t;
    } catch (e) { /* ignore */ }
    return { kcal: 2000, protein: 150, carbs: 200, fat: 67 };
  }

  /** Which meals a recipe fits, guessed from its category / tags. */
  function recipeMeals(r) {
    const hay = (String(r.category || '') + ' ' + (r.tags || []).join(' ')).toLowerCase();
    const out = [];
    if (/breakfast|brunch|oat|pancake|egg/.test(hay)) out.push('breakfast');
    if (/snack|dessert|smoothie|drink|shake|bar/.test(hay)) out.push('snack');
    if (/lunch|salad|soup|sandwich|wrap|bowl/.test(hay)) out.push('lunch');
    if (/dinner|main|entree|pasta|curry|stew|stir/.test(hay)) out.push('dinner');
    if (!out.length) out.push('lunch', 'dinner');
    return out;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  /* ------------------------------------------------------------------ *
   * Picker modal — add a recipe or food to a slot
   * ------------------------------------------------------------------ */

  function openPicker(date, meal) {
    const st = { tab: 'recipes', q: '', count: 0 };
    const mealLabel = (MEALS.find(function (m) { return m.key === meal; }) || MEALS[0]).label;
    const body =
      '<div class="mp-picker">' +
        '<div class="row gap-2 mp-picker-top">' +
          FF.ui.tabs([{ key: 'recipes', label: '📖 Recipes' }, { key: 'foods', label: '🍎 Foods' }, { key: 'favorites', label: '⭐ Favorites' }], st.tab) +
        '</div>' +
        '<input class="input search mt-2" type="search" data-role="q" placeholder="Search…" autocomplete="off" autofocus>' +
        '<div class="mp-picker-list" data-role="list"></div>' +
        '<div class="small muted mt-1" data-role="added"></div>' +
      '</div>';

    FF.ui.modal({
      title: 'Add to ' + mealLabel + ' · ' + U.fmtDate(date, 'medium'),
      size: 'md',
      body: body,
      actions: [{ label: 'Done', kind: 'ghost' }],
      onOpen: function (el) {
        function items() {
          const q = st.q;
          const suits = function (r) { return recipeMeals(r).indexOf(meal) >= 0; };
          if (st.tab === 'recipes') {
            // Recipes suited to this meal first.
            const list = recipes().filter(function (r) { return U.fuzzyMatch(r.name + ' ' + (r.category || '') + ' ' + (r.tags || []).join(' '), q); });
            return U.sortBy(list, function (r) { return (suits(r) ? 0 : 1) + String(r.name).toLowerCase(); }).slice(0, 80)
              .map(function (r) { return { type: 'recipe', id: r.id }; });
          }
          if (st.tab === 'favorites') {
            const f = FF.store.get('favorites', {}) || {};
            return (f.recipes || []).map(function (id) { return { type: 'recipe', id: id }; })
              .concat((f.foods || []).map(function (id) { return { type: 'food', id: id }; }))
              .filter(function (it) { const r = resolve(it); return r && !r.missing && U.fuzzyMatch(r.name, q); });
          }
          let list;
          if (FF.data && typeof FF.data.searchFoods === 'function' && q) {
            try { list = FF.data.searchFoods(q, { limit: 60 }) || []; } catch (e) { list = []; }
            const custom = FF.store.collection('customFoods').all().filter(function (f) { return U.fuzzyMatch(f.name, q); });
            list = custom.concat(list);
          } else {
            list = foods().filter(function (f) { return U.fuzzyMatch(f.name + ' ' + (f.category || ''), q); }).slice(0, 60);
          }
          const seen = {};
          return list.filter(function (f) { if (seen[f.id]) return false; seen[f.id] = true; return true; })
            .map(function (f) { return { type: 'food', id: f.id }; });
        }

        function draw() {
          const list = items();
          U.qs('[data-role="list"]', el).innerHTML = list.length ? list.map(function (it) {
            const r = resolve(it);
            const sub = it.type === 'recipe' ? (r.ref.category ? U.titleCase(r.ref.category) + ' · ' : '') + '1 serving' : (r.serving || '1 serving');
            return '<button type="button" class="mp-pick" data-type="' + it.type + '" data-id="' + esc(it.id) + '">' +
              '<span class="mp-pick-icon">' + (it.type === 'recipe' ? '📖' : '🍎') + '</span>' +
              '<span class="mp-pick-main"><span class="mp-pick-name">' + esc(r.name) + '</span><span class="small muted">' + esc(sub) +
                ' · P ' + U.fmtNum(r.protein) + ' C ' + U.fmtNum(r.carbs) + ' F ' + U.fmtNum(r.fat) + '</span></span>' +
              '<span class="mp-pick-kcal">' + U.fmtNum(r.kcal) + ' kcal</span>' +
              '<span class="mp-pick-add">+</span>' +
            '</button>';
          }).join('') : '<div class="muted text-center mp-picker-empty">No matches.</div>';
        }

        const search = U.debounce(function () { draw(); }, 150);
        U.on(el, 'input', '[data-role="q"]', function (e, input) { st.q = input.value; search(); });
        U.on(el, 'click', '[data-tab]', function (e, t) {
          st.tab = t.dataset.tab;
          U.qsa('[data-tab]', el).forEach(function (x) { x.classList.toggle('active', x === t); });
          draw();
        });
        U.on(el, 'click', '.mp-pick', function (e, btn) {
          const item = { type: btn.dataset.type, id: btn.dataset.id };
          updateDay(date, function (day) { day[meal].push(item); return day; });
          st.count++;
          const r = resolve(item);
          U.qs('[data-role="added"]', el).textContent = '✓ ' + U.pluralize(st.count, 'item') + ' added (last: ' + r.name + ')';
          btn.classList.add('added');
          setTimeout(function () { btn.classList.remove('added'); }, 600);
        });
        draw();
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Auto-generate plan
   * ------------------------------------------------------------------ */

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Build one day's plan that lands close to the calorie target.
   * Random search over recipe combinations scoring calorie error,
   * protein shortfall and repetition of recently used recipes.
   */
  function generateDay(target, opts, recentIds) {
    const all = recipes().filter(function (r) { return num((r.perServing || {}).kcal) > 0; });
    if (!all.length) return null;
    const pools = {};
    MEAL_KEYS.forEach(function (k) {
      const pool = all.filter(function (r) { return recipeMeals(r).indexOf(k) >= 0; });
      pools[k] = pool.length ? pool : all;
    });
    const meals = opts.snacks ? MEAL_KEYS : ['breakfast', 'lunch', 'dinner'];
    let best = null;
    for (let i = 0; i < 400; i++) {
      const combo = {};
      let kcal = 0, protein = 0, repeat = 0;
      meals.forEach(function (k) {
        const r = pickRandom(pools[k]);
        combo[k] = r;
        kcal += num(r.perServing.kcal);
        protein += num(r.perServing.protein);
        if (recentIds.indexOf(r.id) >= 0) repeat++;
      });
      // Avoid the same recipe twice in a day.
      const ids = meals.map(function (k) { return combo[k].id; });
      if (U.unique(ids).length < ids.length) continue;
      const err = Math.abs(kcal - target.kcal) / target.kcal;
      const proteinShort = Math.max(0, target.protein - protein) / (target.protein || 1);
      const score = err * 3 + proteinShort * (opts.protein ? 1.5 : 0.5) + repeat * (opts.variety ? 0.15 : 0.03);
      if (!best || score < best.score) best = { combo: combo, kcal: kcal, protein: protein, score: score };
    }
    if (!best) return null;
    const day = emptyDay();
    meals.forEach(function (k) { day[k].push({ type: 'recipe', id: best.combo[k].id }); });

    // Top up with snack foods when well under target.
    let kcal = best.kcal;
    if (opts.snacks) {
      const snackFoods = shuffle(foods().filter(function (f) {
        return /snack|fruit|nut|dairy/i.test(f.category || '') && num(f.kcal) > 40 && num(f.kcal) < 400;
      }));
      let guard = 0;
      while (kcal < target.kcal * 0.93 && snackFoods.length && guard < 4) {
        const gap = target.kcal - kcal;
        const fit = snackFoods.find(function (f) { return num(f.kcal) <= gap * 1.1; });
        if (!fit) break;
        day.snack.push({ type: 'food', id: fit.id });
        kcal += num(fit.kcal);
        snackFoods.splice(snackFoods.indexOf(fit), 1);
        guard++;
      }
    }
    return day;
  }

  function openGenerate(days, onDone) {
    const plans = getPlans();
    const emptyCount = days.filter(function (d) { return !dayTotals(getDay(plans, d)).count; }).length;
    const tg = targets();
    const body =
      '<form class="stack mp-gen">' +
        '<p class="small muted">Builds each day from the recipe library, aiming for <strong>' + U.fmtNum(tg.kcal) + ' kcal</strong> and ' + U.fmtNum(tg.protein) + ' g protein.</p>' +
        FF.ui.field('Days to fill', FF.ui.select('scope', [
          { value: 'empty', label: 'Only empty days (' + emptyCount + ')' },
          { value: 'all', label: 'Whole week (replace existing)' },
          { value: 'future', label: 'Today onward (replace existing)' }
        ], emptyCount ? 'empty' : 'all')) +
        FF.ui.field('Calorie target', '<input class="input" type="number" name="kcal" min="1000" max="6000" step="50" value="' + tg.kcal + '">', 'Defaults to your profile target') +
        '<label class="row gap-1"><input type="checkbox" name="snacks" checked> Include snacks to fill gaps</label>' +
        '<label class="row gap-1"><input type="checkbox" name="protein" checked> Prioritise hitting protein</label>' +
        '<label class="row gap-1"><input type="checkbox" name="variety" checked> Maximise variety across the week</label>' +
      '</form>';

    FF.ui.modal({
      title: '✨ Generate meal plan',
      size: 'sm',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Generate', kind: 'primary', onClick: function (el) {
            const o = U.formToObject(U.qs('form', el));
            const kcal = num(o.kcal);
            if (kcal < 1000 || kcal > 6000) { FF.ui.toast('Calorie target should be 1,000–6,000 kcal.', 'error'); return false; }
            if (!recipes().length) { FF.ui.toast('No recipes available to plan with.', 'error'); return false; }
            const current = getPlans();
            const today = U.today();
            const targetDays = days.filter(function (d) {
              if (o.scope === 'empty') return !dayTotals(getDay(current, d)).count;
              if (o.scope === 'future') return d >= today;
              return true;
            });
            if (!targetDays.length) { FF.ui.toast('No days to fill with that option.', 'warn'); return false; }
            const t = Object.assign({}, tg, { kcal: kcal, protein: Math.round(tg.protein * kcal / tg.kcal) });
            const recent = [];
            const generated = {};
            targetDays.forEach(function (d) {
              const day = generateDay(t, o, recent);
              if (!day) return;
              generated[d] = day;
              MEAL_KEYS.forEach(function (k) { day[k].forEach(function (it) { if (it.type === 'recipe') recent.push(it.id); }); });
            });
            FF.store.update('mealPlans', function (plans) {
              return Object.assign(plans || {}, generated);
            }, {});
            FF.ui.toast('Planned ' + U.pluralize(Object.keys(generated).length, 'day'), 'success');
            if (onDone) onDone();
          }
        }
      ]
    });
  }

  /* ------------------------------------------------------------------ *
   * Shopping list
   * ------------------------------------------------------------------ */

  function parseQty(str) {
    if (FF.recipesUtil && FF.recipesUtil.parseQty) return FF.recipesUtil.parseQty(str);
    const m = String(str || '').trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?\s*(.*)$/);
    if (!m) return null;
    let q = parseFloat(m[1].replace(',', '.'));
    if (m[2]) q = q / Number(m[2]);
    return { qty: q, rest: m[3] };
  }

  function fmtQty(q) {
    if (FF.recipesUtil && FF.recipesUtil.fmtQty) return FF.recipesUtil.fmtQty(q);
    return String(U.round(q, q < 10 ? 1 : 0));
  }

  const UNITS = ['g', 'kg', 'ml', 'l', 'tbsp', 'tsp', 'cup', 'cups', 'oz', 'lb', 'clove', 'cloves', 'slice', 'slices', 'can', 'cans', 'pinch', 'handful', 'scoop', 'scoops'];

  /** Split "200 g chicken breast" into {qty:200, unit:'g', name:'chicken breast'}. */
  function splitIngredient(text) {
    const p = parseQty(text);
    if (!p) return { qty: null, unit: '', name: String(text || '').trim() };
    const words = p.rest.split(/\s+/);
    let unit = '';
    if (words.length > 1 && UNITS.indexOf(words[0].toLowerCase().replace(/\.$/, '')) >= 0) unit = words.shift().toLowerCase().replace(/\.$/, '');
    else if (/^\d*(g|kg|ml|l)$/i.test(words[0] || '') && words.length > 1) unit = words.shift().toLowerCase();
    return { qty: p.qty, unit: unit, name: words.join(' ').replace(/^of\s+/i, '').trim() };
  }

  /** Aggregate ingredients for all planned items in the given days. */
  function buildShoppingList(days) {
    const plans = getPlans();
    const items = {};
    const missing = [];
    function add(key, data) {
      const cur = items[key];
      if (cur) {
        if (cur.qty != null && data.qty != null) cur.qty += data.qty; else cur.qty = cur.qty != null ? cur.qty : data.qty;
        cur.count += 1;
        if (data.from && cur.from.indexOf(data.from) < 0) cur.from.push(data.from);
      } else {
        items[key] = Object.assign({ count: 1, from: data.from ? [data.from] : [] }, data);
      }
    }

    days.forEach(function (d) {
      const day = getDay(plans, d);
      MEAL_KEYS.forEach(function (k) {
        day[k].forEach(function (it) {
          if (it.type === 'recipe') {
            const r = findRecipe(it.id);
            if (!r) { missing.push(it.id); return; }
            const factor = 1 / Math.max(1, num(r.servings) || 1); // one serving planned
            (r.ingredients || []).forEach(function (ing) {
              const food = ing.foodId ? findFood(ing.foodId) : null;
              const parts = splitIngredient(ing.text || '');
              let qty = parts.qty;
              if (qty == null && typeof ing.amount === 'number') qty = ing.amount;
              const name = parts.name || (food ? food.name : String(ing.text || 'Ingredient'));
              const unit = parts.unit;
              const key = (ing.foodId || name.toLowerCase()) + '|' + unit;
              add(key, {
                name: food && !parts.name ? food.name : U.capitalize(name),
                unit: unit,
                qty: qty != null ? qty * factor : null,
                category: food ? (food.category || 'other') : 'other',
                from: r.name
              });
            });
          } else {
            const f = findFood(it.id);
            if (!f) { missing.push(it.id); return; }
            add('food:' + f.id, { name: f.name, unit: '×', qty: 1, category: f.category || 'other', serving: f.serving, from: 'planned food' });
          }
        });
      });
    });

    const list = Object.keys(items).map(function (k) { return Object.assign({ key: k }, items[k]); });
    const grouped = U.groupBy(list, 'category');
    Object.keys(grouped).forEach(function (c) {
      grouped[c] = U.sortBy(grouped[c], function (x) { return x.name.toLowerCase(); });
    });
    return { grouped: grouped, total: list.length, missing: missing.length };
  }

  function itemLabel(it) {
    if (it.unit === '×') return it.name + ' — ' + fmtQty(it.qty) + ' × ' + (it.serving || 'serving');
    if (it.qty != null && it.qty > 0) return fmtQty(it.qty) + (it.unit ? ' ' + it.unit : '') + ' ' + it.name;
    return it.name + (it.count > 1 ? ' (×' + it.count + ')' : '');
  }

  function openShoppingList(days, weekKey) {
    const res = buildShoppingList(days);
    const checked = shoppingChecked[weekKey] = shoppingChecked[weekKey] || {};
    const cats = U.sortBy(Object.keys(res.grouped), function (c) { return c === 'other' ? 'zzz' : c; });

    function asText(onlyUnchecked) {
      const lines = ['Shopping list — week of ' + U.fmtDate(days[0], 'full'), ''];
      cats.forEach(function (c) {
        const its = res.grouped[c].filter(function (it) { return !onlyUnchecked || !checked[it.key]; });
        if (!its.length) return;
        lines.push(U.titleCase(c).toUpperCase());
        its.forEach(function (it) { lines.push((checked[it.key] ? '[x] ' : '[ ] ') + itemLabel(it)); });
        lines.push('');
      });
      return lines.join('\n').trim();
    }

    function progressHtml() {
      const done = Object.keys(checked).filter(function (k) { return checked[k]; }).length;
      return FF.ui.progress(done, res.total, { label: done + ' of ' + res.total + ' items', showValue: false });
    }

    const body = !res.total ?
      FF.ui.empty('🛒', 'Nothing to buy', 'Add recipes or foods to this week\'s plan to build a shopping list.') :
      '<div class="mp-shop">' +
        '<div data-role="prog">' + progressHtml() + '</div>' +
        (res.missing ? '<div class="small muted mt-1">' + res.missing + ' planned item(s) are no longer available and were skipped.</div>' : '') +
        cats.map(function (c) {
          return '<div class="mp-shop-group"><h4 class="mp-shop-cat">' + esc(U.titleCase(c)) + ' <span class="muted small">' + res.grouped[c].length + '</span></h4>' +
            '<ul class="mp-shop-list">' + res.grouped[c].map(function (it) {
              return '<li class="mp-shop-item' + (checked[it.key] ? ' done' : '') + '"><label>' +
                '<input type="checkbox" data-key="' + esc(it.key) + '"' + (checked[it.key] ? ' checked' : '') + '>' +
                '<span class="mp-shop-text">' + esc(itemLabel(it)) + '</span></label>' +
                '<span class="mp-shop-from small muted" title="' + esc(it.from.join(', ')) + '">' + esc(it.from.slice(0, 2).join(', ')) + (it.from.length > 2 ? ' +' + (it.from.length - 2) : '') + '</span>' +
              '</li>';
            }).join('') + '</ul></div>';
        }).join('') +
      '</div>';

    FF.ui.modal({
      title: '🛒 Shopping list · ' + U.fmtDate(days[0], 'short') + ' – ' + U.fmtDate(days[6], 'short'),
      size: 'md',
      body: body,
      actions: res.total ? [
        { label: 'Download .txt', kind: 'ghost', onClick: function () { U.downloadFile('shopping-list-' + days[0] + '.txt', asText(false), 'text/plain'); return false; } },
        { label: 'Copy remaining', kind: 'ghost', onClick: function () {
          copyText(asText(true)).then(function (ok) { FF.ui.toast(ok ? 'Copied to clipboard' : 'Copy failed — try download instead', ok ? 'success' : 'error'); });
          return false;
        } },
        { label: 'Close', kind: 'primary' }
      ] : [{ label: 'Close', kind: 'primary' }],
      onOpen: function (el) {
        U.on(el, 'change', '[data-key]', function (e, cb) {
          checked[cb.dataset.key] = cb.checked;
          cb.closest('.mp-shop-item').classList.toggle('done', cb.checked);
          const prog = U.qs('[data-role="prog"]', el);
          if (prog) prog.innerHTML = progressHtml();
        });
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Log planned day to diary
   * ------------------------------------------------------------------ */

  function logDay(date) {
    const day = getDay(getPlans(), date);
    const entries = [];
    let skipped = 0;
    MEAL_KEYS.forEach(function (k) {
      day[k].forEach(function (it) {
        const r = resolve(it);
        if (!r || r.missing) { skipped++; return; }
        const e = { date: date, meal: k, name: r.name, servings: 1, kcal: Math.round(r.kcal), protein: U.round(r.protein, 1), carbs: U.round(r.carbs, 1), fat: U.round(r.fat, 1) };
        if (it.type === 'recipe') e.recipeId = it.id; else {
          e.foodId = it.id;
          e.fiber = num(r.ref.fiber); e.sugar = num(r.ref.sugar); e.sodium = num(r.ref.sodium);
        }
        entries.push(e);
      });
    });
    if (!entries.length) { FF.ui.toast('Nothing planned for that day.', 'warn'); return; }
    const existing = foodLog.count(function (e) { return e.date === date; });
    const go = function () {
      foodLog.addMany(entries);
      FF.ui.toast('Logged ' + U.pluralize(entries.length, 'item') + ' to ' + U.fmtDate(date, 'medium') + (skipped ? ' (' + skipped + ' missing skipped)' : ''), 'success');
    };
    if (existing) {
      FF.ui.confirm(U.fmtDate(date, 'long') + ' already has ' + U.pluralize(existing, 'diary entry', 'diary entries') + '. Add the planned meals anyway?', { title: 'Log planned day', okLabel: 'Add anyway' })
        .then(function (ok) { if (ok) go(); });
    } else {
      go();
    }
  }

  /* ------------------------------------------------------------------ *
   * Page
   * ------------------------------------------------------------------ */

  function render(container, params, query) {
    const ws = weekStartPref();
    let start = U.startOfWeek(isISO(query && query.week) ? query.week : U.today(), ws);
    let focusDay = null; // mobile: index of day shown
    const unbind = [];

    function setWeek(iso) {
      start = U.startOfWeek(iso, ws);
      if (FF.router.setQuery) FF.router.setQuery({ week: start === U.startOfWeek(U.today(), ws) ? '' : start }, { silent: true });
      draw();
    }

    function slotHtml(date, meal, items) {
      return '<div class="mp-slot" data-date="' + date + '" data-meal="' + meal.key + '">' +
        items.map(function (it, i) {
          const r = resolve(it);
          const name = r.link ? '<a href="' + r.link + '">' + esc(r.name) + '</a>' : esc(r.name);
          return '<div class="mp-item' + (r.missing ? ' missing' : '') + (it.type === 'food' ? ' food' : '') + '" draggable="true" data-idx="' + i + '">' +
            '<span class="mp-item-name">' + name + '</span>' +
            '<span class="mp-item-kcal small muted">' + U.fmtNum(r.kcal) + '</span>' +
            '<button class="mp-item-x" data-act="remove" data-idx="' + i + '" title="Remove" aria-label="Remove">×</button>' +
          '</div>';
        }).join('') +
        '<button class="mp-add" data-act="add" title="Add to ' + meal.label + '">+</button>' +
      '</div>';
    }

    function totalsHtml(t, tg) {
      const pct = tg.kcal ? t.kcal / tg.kcal : 0;
      const state = !t.count ? 'empty' : pct < 0.9 ? 'under' : pct > 1.1 ? 'over' : 'ok';
      return '<div class="mp-total mp-total-' + state + '">' +
        '<div class="mp-total-kcal"><strong>' + U.fmtNum(t.kcal) + '</strong><span class="small muted"> / ' + U.fmtNum(tg.kcal) + '</span></div>' +
        '<div class="mp-total-bar"><span style="width:' + U.clamp(pct * 100, 0, 100).toFixed(1) + '%"></span></div>' +
        '<div class="mp-total-macros small"><span class="mp-p">P ' + U.fmtNum(t.protein) + '</span><span class="mp-c">C ' + U.fmtNum(t.carbs) + '</span><span class="mp-f">F ' + U.fmtNum(t.fat) + '</span></div>' +
      '</div>';
    }

    function draw() {
      const plans = getPlans();
      const days = weekDays(start);
      const tg = targets();
      const today = U.today();
      const dayData = days.map(function (d) { const day = getDay(plans, d); return { date: d, day: day, totals: dayTotals(day) }; });
      const planned = dayData.filter(function (x) { return x.totals.count; });
      const weekAvg = planned.length ? Math.round(U.avg(planned, function (x) { return x.totals.kcal; })) : 0;
      const weekProtein = planned.length ? Math.round(U.avg(planned, function (x) { return x.totals.protein; })) : 0;
      if (focusDay == null) focusDay = Math.max(0, days.indexOf(today));

      const header = FF.ui.pageHeader('Meal Planner',
        'Week of ' + esc(U.fmtDate(start, 'full')) + ' · target ' + U.fmtNum(tg.kcal) + ' kcal/day',
        '<button class="btn" data-act="shop">🛒 Shopping list</button>' +
        '<button class="btn" data-act="generate">✨ Generate</button>' +
        '<button class="btn btn-ghost" data-act="copyprev" title="Copy last week\'s plan">⧉ Copy last week</button>' +
        '<button class="btn btn-ghost" data-act="clear">🗑 Clear week</button>');

      container.innerHTML = header +
        '<div class="mp-weekbar card">' +
          '<button class="btn btn-icon" data-act="prevweek" aria-label="Previous week">‹</button>' +
          '<div class="mp-weekbar-mid"><strong>' + esc(U.fmtDate(days[0], 'short')) + ' – ' + esc(U.fmtDate(days[6], 'full')) + '</strong>' +
            '<span class="small muted">' + planned.length + '/7 days planned' + (weekAvg ? ' · avg ' + U.fmtNum(weekAvg) + ' kcal · ' + weekProtein + ' g protein' : '') + '</span></div>' +
          '<button class="btn btn-icon" data-act="nextweek" aria-label="Next week">›</button>' +
          (days.indexOf(today) < 0 ? '<button class="btn btn-sm" data-act="thisweek">This week</button>' : '') +
        '</div>' +
        '<div class="mp-daytabs">' + days.map(function (d, i) {
          return '<button class="mp-daytab' + (i === focusDay ? ' active' : '') + (d === today ? ' today' : '') + '" data-focus="' + i + '">' +
            '<span>' + U.fmtDate(d, 'weekday') + '</span><strong>' + U.parseDate(d).getDate() + '</strong>' +
            (dayData[i].totals.count ? '<i class="mp-dot"></i>' : '') + '</button>';
        }).join('') + '</div>' +
        '<div class="mp-scroll"><div class="mp-grid" style="--focus:' + focusDay + '">' +
          '<div class="mp-corner"></div>' +
          dayData.map(function (x, i) {
            return '<div class="mp-dayhead' + (x.date === today ? ' today' : '') + (i === focusDay ? ' focus' : '') + '" data-col="' + i + '">' +
              '<div class="mp-dayname">' + U.fmtDate(x.date, 'weekday') + ' <span class="muted">' + U.fmtDate(x.date, 'short') + '</span></div>' +
              '<div class="mp-dayactions">' +
                (x.totals.count ? '<button class="btn-icon btn-sm" data-act="logday" data-date="' + x.date + '" title="Log this day to diary">📒</button>' +
                  '<button class="btn-icon btn-sm" data-act="clearday" data-date="' + x.date + '" title="Clear day">🧹</button>' : '') +
              '</div>' +
            '</div>';
          }).join('') +
          MEALS.map(function (m) {
            return '<div class="mp-mealhead"><span>' + m.icon + '</span> ' + m.label + '</div>' +
              dayData.map(function (x, i) {
                return '<div class="mp-cell' + (i === focusDay ? ' focus' : '') + (x.date === today ? ' today' : '') + '" data-col="' + i + '">' +
                  '<div class="mp-cell-label">' + m.icon + ' ' + m.label + '</div>' + slotHtml(x.date, m, x.day[m.key]) + '</div>';
              }).join('');
          }).join('') +
          '<div class="mp-mealhead mp-totalhead">Total</div>' +
          dayData.map(function (x, i) {
            return '<div class="mp-cell mp-cell-total' + (i === focusDay ? ' focus' : '') + '" data-col="' + i + '">' + totalsHtml(x.totals, tg) + '</div>';
          }).join('') +
        '</div></div>' +
        '<div class="mp-legend small muted"><span><i class="mp-sw ok"></i>within ±10% of target</span><span><i class="mp-sw under"></i>under</span><span><i class="mp-sw over"></i>over</span>' +
          '<span class="spacer"></span><span>Tip: drag items between slots to rearrange.</span></div>';
    }

    // Drag & drop between slots.
    let drag = null;
    unbind.push(U.on(container, 'dragstart', '.mp-item', function (e, item) {
      const slot = item.closest('.mp-slot');
      drag = { date: slot.dataset.date, meal: slot.dataset.meal, idx: Number(item.dataset.idx) };
      item.classList.add('dragging');
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'mp'); }
    }));
    unbind.push(U.on(container, 'dragend', '.mp-item', function (e, item) {
      item.classList.remove('dragging');
      U.qsa('.mp-slot.over', container).forEach(function (s) { s.classList.remove('over'); });
    }));
    unbind.push(U.on(container, 'dragover', '.mp-slot', function (e, slot) {
      if (!drag) return;
      e.preventDefault();
      slot.classList.add('over');
    }));
    unbind.push(U.on(container, 'dragleave', '.mp-slot', function (e, slot) { slot.classList.remove('over'); }));
    unbind.push(U.on(container, 'drop', '.mp-slot', function (e, slot) {
      if (!drag) return;
      e.preventDefault();
      const from = drag;
      drag = null;
      const to = { date: slot.dataset.date, meal: slot.dataset.meal };
      if (from.date === to.date && from.meal === to.meal) { draw(); return; }
      let moved = null;
      updateDay(from.date, function (day) { moved = day[from.meal].splice(from.idx, 1)[0]; return day; });
      if (moved) updateDay(to.date, function (day) { day[to.meal].push(moved); return day; });
    }));

    unbind.push(U.on(container, 'click', '[data-focus]', function (e, b) {
      focusDay = Number(b.dataset.focus);
      draw();
    }));

    unbind.push(U.on(container, 'click', '[data-act]', function (e, b) {
      const act = b.dataset.act;
      const days = weekDays(start);
      const slot = b.closest('.mp-slot');
      switch (act) {
        case 'prevweek': setWeek(U.addDays(start, -7)); break;
        case 'nextweek': setWeek(U.addDays(start, 7)); break;
        case 'thisweek': focusDay = null; setWeek(U.today()); break;
        case 'add': openPicker(slot.dataset.date, slot.dataset.meal); break;
        case 'remove': {
          const idx = Number(b.dataset.idx);
          updateDay(slot.dataset.date, function (day) { day[slot.dataset.meal].splice(idx, 1); return day; });
          break;
        }
        case 'logday': logDay(b.dataset.date); break;
        case 'clearday':
          updateDay(b.dataset.date, function () { return emptyDay(); });
          FF.ui.toast('Cleared ' + U.fmtDate(b.dataset.date, 'medium'), 'info');
          break;
        case 'generate': openGenerate(days); break;
        case 'shop': openShoppingList(days, start); break;
        case 'clear':
          FF.ui.confirm('Remove every planned meal for this week?', { title: 'Clear week', okLabel: 'Clear week', danger: true }).then(function (ok) {
            if (!ok) return;
            FF.store.update('mealPlans', function (plans) {
              plans = plans || {};
              days.forEach(function (d) { delete plans[d]; });
              return plans;
            }, {});
            FF.ui.toast('Week cleared', 'info');
          });
          break;
        case 'copyprev': {
          const plans = getPlans();
          const prev = weekDays(U.addDays(start, -7));
          const hasPrev = prev.some(function (d) { return dayTotals(getDay(plans, d)).count; });
          if (!hasPrev) { FF.ui.toast('Last week has no planned meals.', 'warn'); break; }
          const hasCur = days.some(function (d) { return dayTotals(getDay(plans, d)).count; });
          const doCopy = function () {
            FF.store.update('mealPlans', function (p) {
              p = p || {};
              prev.forEach(function (d, i) {
                if (p[d]) p[days[i]] = JSON.parse(JSON.stringify(p[d])); else delete p[days[i]];
              });
              return p;
            }, {});
            FF.ui.toast('Copied last week\'s plan', 'success');
          };
          if (hasCur) {
            FF.ui.confirm('This replaces the current week\'s plan with last week\'s.', { title: 'Copy last week', okLabel: 'Replace' }).then(function (ok) { if (ok) doCopy(); });
          } else doCopy();
          break;
        }
      }
    }));

    const unsubs = [
      FF.store.subscribe('mealPlans', function () { draw(); }),
      FF.store.subscribe('profile', function () { draw(); })
    ];

    draw();

    return function cleanup() {
      unbind.forEach(function (fn) { fn(); });
      unsubs.forEach(function (fn) { fn(); });
    };
  }

  FF.router.register('/meal-plan', {
    title: 'Meal Planner',
    nav: true,
    icon: '🗓️',
    order: 14,
    group: 'Nutrition',
    render: render
  });
})();
