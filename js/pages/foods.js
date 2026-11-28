/* FitFuel — Food database browser (/foods) with custom foods CRUD */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const esc = U.esc;
  const customFoods = FF.store.collection('customFoods');
  const foodLog = FF.store.collection('foodLog');
  const PER_PAGE = 30;

  const SORTS = [
    { value: 'name', label: 'Name (A–Z)' },
    { value: 'kcal-asc', label: 'Calories ↑' },
    { value: 'kcal-desc', label: 'Calories ↓' },
    { value: 'protein-desc', label: 'Protein ↓' },
    { value: 'density', label: 'Protein per 100 kcal' },
    { value: 'carbs-asc', label: 'Carbs ↑' },
    { value: 'fat-asc', label: 'Fat ↑' }
  ];

  const MEALS = [
    { value: 'breakfast', label: '🍳 Breakfast' },
    { value: 'lunch', label: '🥪 Lunch' },
    { value: 'dinner', label: '🍝 Dinner' },
    { value: 'snack', label: '🍎 Snacks' }
  ];

  // Numeric fields for custom foods: [key, label, unit, max, step]
  const NUM_FIELDS = [
    ['grams', 'Serving weight', 'g', 5000, 1],
    ['kcal', 'Calories', 'kcal', 5000, 1],
    ['protein', 'Protein', 'g', 500, 0.1],
    ['carbs', 'Carbohydrates', 'g', 500, 0.1],
    ['fat', 'Fat', 'g', 500, 0.1],
    ['fiber', 'Fiber', 'g', 200, 0.1],
    ['sugar', 'Sugar', 'g', 500, 0.1],
    ['sodium', 'Sodium', 'mg', 20000, 1]
  ];

  // Filter state survives navigation within the session.
  const state = { q: '', category: '', sort: 'name', view: 'all', page: 1 };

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

  function dataFoods() {
    return (FF.data && FF.data.foods) || [];
  }

  function isCustom(id) {
    return !!customFoods.get(id);
  }

  function allFoods() {
    const seen = {};
    return customFoods.all().concat(dataFoods()).filter(function (f) {
      if (!f || !f.id || seen[f.id]) return false;
      seen[f.id] = true;
      return true;
    });
  }

  function findFood(id) {
    let f = null;
    if (FF.data && typeof FF.data.foodById === 'function') {
      try { f = FF.data.foodById(id); } catch (e) { f = null; }
    }
    return customFoods.get(id) || f || dataFoods().find(function (x) { return x.id === id; }) || null;
  }

  function categories() {
    const fromData = FF.data && FF.data.foodCategories;
    let list;
    if (fromData && fromData.length) {
      list = fromData.map(function (c) {
        if (typeof c === 'string') return { value: c, label: U.titleCase(c) };
        const v = c.id || c.key || c.value || c.name;
        return { value: v, label: c.label || c.name || U.titleCase(v) };
      });
    } else {
      list = U.unique(dataFoods().map(function (f) { return f.category; })).filter(Boolean).sort().map(function (c) {
        return { value: c, label: U.titleCase(c) };
      });
    }
    // Include categories only used by custom foods.
    customFoods.all().forEach(function (f) {
      if (f.category && !list.some(function (c) { return c.value === f.category; })) {
        list.push({ value: f.category, label: U.titleCase(f.category) });
      }
    });
    return list;
  }

  function catLabel(value) {
    const c = categories().find(function (x) { return x.value === value; });
    return c ? c.label : U.titleCase(value || 'other');
  }

  function favIds() {
    const f = FF.store.get('favorites', {}) || {};
    return f.foods || [];
  }

  function toggleFav(id) {
    let added = false;
    FF.store.update('favorites', function (f) {
      f = f || {};
      const list = (f.foods || []).slice();
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else { list.push(id); added = true; }
      f.foods = list;
      return f;
    }, {});
    return added;
  }

  function proteinDensity(f) {
    return num(f.kcal) > 0 ? num(f.protein) / num(f.kcal) * 100 : 0;
  }

  function sortFoods(list, sort) {
    switch (sort) {
      case 'kcal-asc': return U.sortBy(list, function (f) { return num(f.kcal); });
      case 'kcal-desc': return U.sortBy(list, function (f) { return num(f.kcal); }, true);
      case 'protein-desc': return U.sortBy(list, function (f) { return num(f.protein); }, true);
      case 'density': return U.sortBy(list, proteinDensity, true);
      case 'carbs-asc': return U.sortBy(list, function (f) { return num(f.carbs); });
      case 'fat-asc': return U.sortBy(list, function (f) { return num(f.fat); });
      default: return U.sortBy(list, function (f) { return String(f.name || '').toLowerCase(); });
    }
  }

  function filtered() {
    const favs = favIds();
    let list;
    if (state.view === 'favorites') list = allFoods().filter(function (f) { return favs.indexOf(f.id) >= 0; });
    else if (state.view === 'custom') list = customFoods.all();
    else list = allFoods();
    return sortFoods(list.filter(function (f) {
      return (!state.category || f.category === state.category) &&
        U.fuzzyMatch((f.name || '') + ' ' + (f.category || ''), state.q);
    }), state.sort);
  }

  /** Scale a food's per-serving values to an arbitrary gram amount. */
  function perGrams(food, grams) {
    const base = num(food.grams) || 100;
    const k = num(grams) / base;
    return {
      kcal: num(food.kcal) * k, protein: num(food.protein) * k, carbs: num(food.carbs) * k, fat: num(food.fat) * k,
      fiber: num(food.fiber) * k, sugar: num(food.sugar) * k, sodium: num(food.sodium) * k
    };
  }

  function guessMeal() {
    const h = new Date().getHours();
    if (h < 11) return 'breakfast';
    if (h < 15) return 'lunch';
    if (h < 17) return 'snack';
    if (h < 22) return 'dinner';
    return 'snack';
  }

  function safeChart(type, canvas, cfg) {
    if (!canvas || !FF.charts || typeof FF.charts[type] !== 'function') return;
    try { FF.charts[type](canvas, cfg); } catch (e) { console.error(e); }
  }

  /* ------------------------------------------------------------------ *
   * Detail modal with per-gram scaler and "log to diary"
   * ------------------------------------------------------------------ */

  function openDetail(id, onChange) {
    const food = findFood(id);
    if (!food) {
      FF.ui.toast('Food not found — it may have been deleted.', 'error');
      return;
    }
    const custom = isCustom(food.id);
    const baseGrams = num(food.grams) || 100;
    const pc = color('protein', '#ef4444'), cc = color('carbs', '#f59e0b'), fc = color('fat', '#3b82f6');

    function table(grams) {
      const v = perGrams(food, grams);
      const kcalFromMacros = v.protein * 4 + v.carbs * 4 + v.fat * 9 || 1;
      const row = function (label, value, unit, cls, pct) {
        return '<tr class="' + (cls || '') + '"><td>' + label + '</td><td class="text-right"><strong>' + U.fmtNum(value, unit === 'kcal' || unit === 'mg' ? 0 : 1) + '</strong> ' + unit + '</td>' +
          '<td class="text-right muted small">' + (pct != null ? Math.round(pct) + '%' : '') + '</td></tr>';
      };
      return '<table class="table fd-nutr-table"><tbody>' +
        row('Calories', v.kcal, 'kcal', 'fd-row-kcal') +
        row('<span class="fd-dot" style="background:' + pc + '"></span>Protein', v.protein, 'g', '', v.protein * 400 / kcalFromMacros) +
        row('<span class="fd-dot" style="background:' + cc + '"></span>Carbohydrates', v.carbs, 'g', '', v.carbs * 400 / kcalFromMacros) +
        row('<span class="fd-indent">of which sugar</span>', v.sugar, 'g', 'fd-sub') +
        row('<span class="fd-indent">fiber</span>', v.fiber, 'g', 'fd-sub') +
        row('<span class="fd-dot" style="background:' + fc + '"></span>Fat', v.fat, 'g', '', v.fat * 900 / kcalFromMacros) +
        row('Sodium', v.sodium, 'mg') +
        '</tbody></table>';
    }

    const fav = favIds().indexOf(food.id) >= 0;
    const body =
      '<div class="fd-detail">' +
        '<div class="fd-detail-head">' +
          '<div><div class="small muted">' + esc(catLabel(food.category)) + (custom ? ' · <span class="badge badge-info">custom</span>' : '') + '</div>' +
          '<div class="small muted">Serving: ' + esc(food.serving || baseGrams + ' g') + ' (' + U.fmtNum(baseGrams) + ' g)</div></div>' +
          '<button class="btn btn-sm fd-fav-btn' + (fav ? ' on' : '') + '" data-act="fav">' + (fav ? '★ Favorite' : '☆ Favorite') + '</button>' +
        '</div>' +
        '<div class="fd-detail-grid">' +
          '<div class="fd-detail-left">' +
            '<canvas class="fd-donut" data-chart="donut" height="170"></canvas>' +
            '<div class="fd-density small muted text-center">' + U.fmtNum(proteinDensity(food), 1) + ' g protein per 100 kcal</div>' +
          '</div>' +
          '<div class="fd-detail-right">' +
            '<div class="fd-scaler">' +
              '<label class="field"><span class="field-label">Amount (grams)</span>' +
                '<input class="input" data-role="grams" type="number" min="1" max="5000" step="1" value="' + baseGrams + '"></label>' +
              '<input type="range" class="fd-range" data-role="range" min="1" max="' + Math.max(500, baseGrams * 4) + '" step="1" value="' + baseGrams + '" aria-label="Amount slider">' +
              '<div class="chips fd-quick">' +
                [0.5, 1, 1.5, 2].map(function (m) { return '<button type="button" class="chip" data-mult="' + m + '">' + m + ' × serving</button>'; }).join('') +
                '<button type="button" class="chip" data-g="100">100 g</button>' +
              '</div>' +
            '</div>' +
            '<div data-role="table">' + table(baseGrams) + '</div>' +
          '</div>' +
        '</div>' +
        '<details class="fd-log">' +
          '<summary>📒 Log to food diary</summary>' +
          '<div class="grid grid-3 gap-2 mt-2">' +
            FF.ui.field('Date', '<input class="input" type="date" data-role="date" value="' + U.today() + '">') +
            FF.ui.field('Meal', FF.ui.select('meal', MEALS, guessMeal(), 'data-role="meal"')) +
            '<div class="field fd-log-btn"><span class="field-label">&nbsp;</span><button type="button" class="btn btn-primary" data-act="log">Log amount</button></div>' +
          '</div>' +
        '</details>' +
      '</div>';

    const actions = [];
    if (custom) {
      actions.push({ label: '🗑 Delete', kind: 'ghost', onClick: function () { deleteCustom(food, onChange); } });
      actions.push({ label: '✏️ Edit', kind: 'ghost', onClick: function () { setTimeout(function () { openCustomForm(food, onChange); }, 0); } });
    } else {
      actions.push({ label: 'Duplicate as custom', kind: 'ghost', onClick: function () {
        const copy = Object.assign({}, food, { name: food.name + ' (custom)' });
        delete copy.id;
        setTimeout(function () { openCustomForm(copy, onChange, true); }, 0);
      } });
    }
    actions.push({ label: 'Close', kind: 'primary' });

    FF.ui.modal({
      title: food.name,
      size: 'md',
      body: body,
      actions: actions,
      onOpen: function (el) {
        const gInput = U.qs('[data-role="grams"]', el);
        const range = U.qs('[data-role="range"]', el);

        function setGrams(g, from) {
          g = U.clamp(Math.round(num(g)), 0, 5000);
          if (from !== 'input') gInput.value = g;
          if (from !== 'range') range.value = Math.min(g, num(range.max));
          U.qs('[data-role="table"]', el).innerHTML = table(g);
        }

        U.on(el, 'input', '[data-role="grams"]', function (e, input) { setGrams(input.value, 'input'); });
        U.on(el, 'input', '[data-role="range"]', function (e, input) { setGrams(input.value, 'range'); });
        U.on(el, 'click', '[data-mult]', function (e, b) { setGrams(baseGrams * num(b.dataset.mult)); });
        U.on(el, 'click', '[data-g]', function (e, b) { setGrams(num(b.dataset.g)); });
        U.on(el, 'click', '[data-act="fav"]', function (e, b) {
          const added = toggleFav(food.id);
          b.classList.toggle('on', added);
          b.textContent = added ? '★ Favorite' : '☆ Favorite';
          if (onChange) onChange();
        });
        U.on(el, 'click', '[data-act="log"]', function () {
          const grams = num(gInput.value);
          const date = U.qs('[data-role="date"]', el).value;
          const meal = U.qs('[data-role="meal"]', el).value;
          if (grams <= 0) { FF.ui.toast('Enter an amount greater than 0 g.', 'error'); return; }
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { FF.ui.toast('Pick a valid date.', 'error'); return; }
          const servings = U.round(grams / baseGrams, 2);
          const v = perGrams(food, grams);
          foodLog.add({
            date: date, meal: meal, foodId: food.id, name: food.name, servings: servings,
            kcal: Math.round(v.kcal), protein: U.round(v.protein, 1), carbs: U.round(v.carbs, 1), fat: U.round(v.fat, 1),
            fiber: U.round(v.fiber, 1), sugar: U.round(v.sugar, 1), sodium: Math.round(v.sodium)
          });
          FF.ui.toast('Logged ' + U.fmtNum(grams) + ' g of ' + food.name + ' (' + Math.round(v.kcal) + ' kcal)', 'success');
        });

        safeChart('donut', U.qs('[data-chart="donut"]', el), {
          segments: [
            { label: 'Protein', value: U.round(num(food.protein) * 4, 0), color: pc },
            { label: 'Carbs', value: U.round(num(food.carbs) * 4, 0), color: cc },
            { label: 'Fat', value: U.round(num(food.fat) * 9, 0), color: fc }
          ],
          center: U.fmtNum(food.kcal),
          sub: 'kcal / serving'
        });
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Custom food form (create / edit) with validation
   * ------------------------------------------------------------------ */

  /** Returns {errors:{field:msg}, warnings:[...], food} */
  function validate(d) {
    const errors = {};
    const warnings = [];
    const name = String(d.name || '').trim();
    if (!name) errors.name = 'Name is required.';
    else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
    else if (name.length > 60) errors.name = 'Keep the name under 60 characters.';

    if (!d.category) errors.category = 'Choose a category.';

    NUM_FIELDS.forEach(function (f) {
      const key = f[0];
      const v = d[key];
      const required = key === 'grams' || key === 'kcal';
      if (v == null || v === '') {
        if (required) errors[key] = f[1] + ' is required.';
        return;
      }
      if (!isFinite(v)) errors[key] = 'Must be a number.';
      else if (v < 0) errors[key] = 'Cannot be negative.';
      else if (v > f[3]) errors[key] = 'Maximum is ' + U.fmtNum(f[3]) + ' ' + f[2] + '.';
      else if (key === 'grams' && v <= 0) errors[key] = 'Must be greater than 0.';
    });

    const p = num(d.protein), c = num(d.carbs), fat = num(d.fat), g = num(d.grams);
    if (!errors.sugar && num(d.sugar) > c + 0.05) errors.sugar = 'Sugar cannot exceed total carbs.';
    if (!errors.fiber && num(d.fiber) > c + 0.05) errors.fiber = 'Fiber cannot exceed total carbs.';
    if (!errors.grams && g > 0 && p + c + fat > g * 1.01) errors.fat = 'Macros add up to more than the serving weight.';

    const fromMacros = p * 4 + c * 4 + fat * 9;
    const kcal = num(d.kcal);
    if (kcal > 0 && fromMacros > 0 && Math.abs(fromMacros - kcal) / kcal > 0.25) {
      warnings.push('Macros imply about ' + Math.round(fromMacros) + ' kcal, but you entered ' + Math.round(kcal) + ' kcal.');
    }
    if (kcal > 0 && fromMacros === 0) warnings.push('No macros entered — diary totals will only include calories.');

    const dupe = allFoods().find(function (f) {
      return f.id !== d.id && String(f.name).toLowerCase() === name.toLowerCase();
    });
    if (dupe) warnings.push('A food named "' + dupe.name + '" already exists.');

    const food = {
      name: name,
      category: d.category,
      serving: String(d.serving || '').trim() || (U.round(g, 1) + ' g'),
      grams: U.round(g, 1),
      kcal: Math.round(kcal),
      protein: U.round(p, 1),
      carbs: U.round(c, 1),
      fat: U.round(fat, 1),
      fiber: U.round(num(d.fiber), 1),
      sugar: U.round(num(d.sugar), 1),
      sodium: Math.round(num(d.sodium))
    };
    return { errors: errors, warnings: warnings, food: food };
  }

  function openCustomForm(existing, onChange, isCopy) {
    const editing = !!(existing && existing.id && isCustom(existing.id));
    const f = existing || { category: state.category || (categories()[0] || {}).value || 'other', grams: 100, serving: '100 g' };
    const cats = categories();
    if (!cats.some(function (c) { return c.value === f.category; }) && f.category) cats.push({ value: f.category, label: U.titleCase(f.category) });
    if (!cats.some(function (c) { return c.value === 'other'; })) cats.push({ value: 'other', label: 'Other' });

    const numInput = function (fd) {
      const v = f[fd[0]];
      return '<label class="field fd-f-' + fd[0] + '"><span class="field-label">' + fd[1] + ' <span class="muted">(' + fd[2] + ')</span></span>' +
        '<input class="input" name="' + fd[0] + '" type="number" min="0" max="' + fd[3] + '" step="' + fd[4] + '" value="' + (v != null ? esc(v) : '') + '"' +
        (fd[0] === 'kcal' || fd[0] === 'grams' ? ' required' : '') + '>' +
        '<small class="fd-err" data-err="' + fd[0] + '"></small></label>';
    };

    const body =
      '<form class="fd-form stack" novalidate>' +
        '<label class="field"><span class="field-label">Name</span><input class="input" name="name" maxlength="60" required autofocus value="' + esc(f.name || '') + '" placeholder="e.g. Grandma\'s granola"><small class="fd-err" data-err="name"></small></label>' +
        '<div class="grid grid-2 gap-2">' +
          '<label class="field"><span class="field-label">Category</span>' + FF.ui.select('category', cats, f.category) + '<small class="fd-err" data-err="category"></small></label>' +
          '<label class="field"><span class="field-label">Serving label</span><input class="input" name="serving" maxlength="40" value="' + esc(f.serving || '') + '" placeholder="e.g. 1 cup (240 ml)"></label>' +
        '</div>' +
        '<div class="fd-form-section small muted">Nutrition per serving</div>' +
        '<div class="grid grid-2 gap-2">' + NUM_FIELDS.slice(0, 2).map(numInput).join('') + '</div>' +
        '<div class="grid grid-3 gap-2">' + NUM_FIELDS.slice(2, 5).map(numInput).join('') + '</div>' +
        '<div class="grid grid-3 gap-2">' + NUM_FIELDS.slice(5).map(numInput).join('') + '</div>' +
        '<div class="fd-warnings" data-role="warn"></div>' +
      '</form>';

    function showErrors(el, res) {
      U.qsa('[data-err]', el).forEach(function (s) {
        const msg = res.errors[s.dataset.err] || '';
        s.textContent = msg;
        const input = s.parentNode.querySelector('.input');
        if (input) input.classList.toggle('invalid', !!msg);
      });
      U.qs('[data-role="warn"]', el).innerHTML = res.warnings.map(function (w) {
        return '<div class="fd-warn small">⚠️ ' + esc(w) + '</div>';
      }).join('');
    }

    FF.ui.modal({
      title: editing ? 'Edit custom food' : (isCopy ? 'Duplicate as custom food' : 'New custom food'),
      size: 'md',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: editing ? 'Save changes' : 'Create food', kind: 'primary', onClick: function (el) {
            const data = U.formToObject(U.qs('form', el));
            data.id = editing ? existing.id : null;
            const res = validate(data);
            showErrors(el, res);
            if (Object.keys(res.errors).length) {
              FF.ui.toast('Please fix the highlighted fields.', 'error');
              const bad = U.qs('.input.invalid', el);
              if (bad) bad.focus();
              return false;
            }
            if (editing) {
              customFoods.update(existing.id, res.food);
              // Keep diary entry names in sync with a renamed food.
              if (existing.name !== res.food.name) {
                foodLog.where(function (e) { return e.foodId === existing.id && e.name === existing.name; }).forEach(function (e) {
                  foodLog.update(e.id, { name: res.food.name });
                });
              }
              FF.ui.toast('Saved ' + res.food.name, 'success');
            } else {
              customFoods.add(Object.assign({ id: 'custom-' + U.uid(), custom: true }, res.food));
              FF.ui.toast('Created ' + res.food.name, 'success');
            }
            if (onChange) onChange();
          }
        }
      ],
      onOpen: function (el) {
        // Live validation after the first interaction with a field.
        const touched = {};
        U.on(el, 'input', '.input', function (e, input) {
          touched[input.name] = true;
          const data = U.formToObject(U.qs('form', el));
          data.id = editing ? existing.id : null;
          const res = validate(data);
          Object.keys(res.errors).forEach(function (k) { if (!touched[k]) delete res.errors[k]; });
          showErrors(el, res);
        });
      }
    });
  }

  function deleteCustom(food, onChange) {
    const used = foodLog.count(function (e) { return e.foodId === food.id; });
    const msg = 'Delete "' + food.name + '"?' + (used ? ' It is used in ' + U.pluralize(used, 'diary entry', 'diary entries') + ' — those entries keep their logged values.' : '');
    FF.ui.confirm(msg, { title: 'Delete custom food', okLabel: 'Delete', danger: true }).then(function (ok) {
      if (!ok) return;
      customFoods.remove(food.id);
      FF.store.update('favorites', function (f) {
        f = f || {};
        f.foods = (f.foods || []).filter(function (x) { return x !== food.id; });
        return f;
      }, {});
      FF.ui.toast('Deleted ' + food.name, 'info');
      if (onChange) onChange();
    });
  }

  /** Import custom foods from a JSON file (array of food objects). */
  function importCustom(file, onChange) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(reader.result);
        const list = Array.isArray(parsed) ? parsed : (parsed && parsed.customFoods) || [];
        let ok = 0, bad = 0;
        list.forEach(function (item) {
          const res = validate(Object.assign({}, item, { id: null }));
          if (Object.keys(res.errors).length) { bad++; return; }
          customFoods.add(Object.assign({ id: 'custom-' + U.uid(), custom: true }, res.food));
          ok++;
        });
        FF.ui.toast('Imported ' + U.pluralize(ok, 'food') + (bad ? ' · skipped ' + bad + ' invalid' : ''), ok ? 'success' : 'warn');
        if (onChange) onChange();
      } catch (e) {
        FF.ui.toast('Could not read that file: ' + e.message, 'error');
      }
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------ *
   * Page
   * ------------------------------------------------------------------ */

  function render(container) {
    const unbind = [];

    function rowHtml(f, favs) {
      const fav = favs.indexOf(f.id) >= 0;
      const custom = isCustom(f.id);
      return '<tr class="fd-row" data-id="' + esc(f.id) + '">' +
        '<td class="fd-name-cell"><button class="btn-icon fd-star' + (fav ? ' on' : '') + '" data-act="fav" data-id="' + esc(f.id) + '" title="Favorite" aria-label="Toggle favorite">' + (fav ? '★' : '☆') + '</button>' +
          '<div><div class="fd-name">' + esc(f.name) + (custom ? ' <span class="badge badge-info">custom</span>' : '') + '</div>' +
          '<div class="small muted">' + esc(catLabel(f.category)) + ' · ' + esc(f.serving || (f.grams + ' g')) + '</div></div></td>' +
        '<td class="text-right fd-kcal"><strong>' + U.fmtNum(f.kcal) + '</strong></td>' +
        '<td class="text-right fd-p">' + U.fmtNum(f.protein, 1) + '</td>' +
        '<td class="text-right fd-c">' + U.fmtNum(f.carbs, 1) + '</td>' +
        '<td class="text-right fd-f">' + U.fmtNum(f.fat, 1) + '</td>' +
        '<td class="text-right fd-actions">' +
          (custom ? '<button class="btn-icon" data-act="edit" data-id="' + esc(f.id) + '" title="Edit">✏️</button>' +
            '<button class="btn-icon" data-act="delete" data-id="' + esc(f.id) + '" title="Delete">🗑️</button>' : '') +
          '<button class="btn btn-sm btn-ghost" data-act="open" data-id="' + esc(f.id) + '">Details</button>' +
        '</td>' +
      '</tr>';
    }

    function listHtml() {
      const list = filtered();
      const pg = U.paginate(list, state.page, PER_PAGE);
      state.page = pg.page;
      const favs = favIds();

      if (!list.length) {
        let empty;
        if (state.view === 'custom' && !state.q && !state.category) {
          empty = FF.ui.empty('✏️', 'No custom foods yet', 'Add foods that are missing from the database — your own recipes, local brands, anything.',
            '<button class="btn btn-primary" data-act="new">+ New custom food</button>');
        } else if (state.view === 'favorites' && !state.q && !state.category) {
          empty = FF.ui.empty('⭐', 'No favorite foods', 'Tap the ☆ next to a food to keep it handy here and in the diary.');
        } else {
          empty = FF.ui.empty('🔍', 'No foods match', 'Try another search or clear the filters.',
            '<button class="btn" data-act="reset">Clear filters</button> <button class="btn btn-primary" data-act="new">+ Create "' + esc(state.q || 'custom food') + '"</button>');
        }
        return empty;
      }

      return '<div class="card fd-table-card"><table class="table fd-table">' +
          '<thead><tr><th>Food</th><th class="text-right">kcal</th><th class="text-right">Protein</th><th class="text-right">Carbs</th><th class="text-right">Fat</th><th></th></tr></thead>' +
          '<tbody>' + pg.items.map(function (f) { return rowHtml(f, favs); }).join('') + '</tbody>' +
        '</table></div>' +
        (pg.total > 1 ? '<div class="fd-pager">' +
          '<button class="btn btn-sm" data-page="' + (pg.page - 1) + '"' + (pg.page <= 1 ? ' disabled' : '') + '>‹ Prev</button>' +
          '<span class="small muted">Page ' + pg.page + ' of ' + pg.total + ' · ' + U.pluralize(list.length, 'food') + '</span>' +
          '<button class="btn btn-sm" data-page="' + (pg.page + 1) + '"' + (pg.page >= pg.total ? ' disabled' : '') + '>Next ›</button>' +
        '</div>' : '<div class="fd-pager small muted">' + U.pluralize(list.length, 'food') + '</div>');
    }

    function drawList() {
      const box = U.qs('[data-role="list"]', container);
      if (box) box.innerHTML = listHtml();
      const counts = U.qs('[data-role="tabs"]', container);
      if (counts) counts.innerHTML = tabsHtml();
    }

    function tabsHtml() {
      return FF.ui.tabs([
        { key: 'all', label: 'All foods (' + allFoods().length + ')' },
        { key: 'favorites', label: '⭐ Favorites (' + favIds().length + ')' },
        { key: 'custom', label: '✏️ My foods (' + customFoods.count() + ')' }
      ], state.view);
    }

    function draw() {
      const cats = categories();
      container.innerHTML =
        FF.ui.pageHeader('Food Database', 'Browse ' + U.fmtNum(dataFoods().length) + ' foods with full nutrition facts',
          '<button class="btn btn-ghost" data-act="export" title="Export custom foods">⬇ Export</button>' +
          '<label class="btn btn-ghost fd-import" title="Import custom foods">⬆ Import<input type="file" accept="application/json,.json" data-act="import" hidden></label>' +
          '<button class="btn btn-primary" data-act="new">+ Custom food</button>') +
        '<div data-role="tabs">' + tabsHtml() + '</div>' +
        '<div class="toolbar fd-toolbar">' +
          '<input class="input search fd-search" type="search" data-role="q" placeholder="Search foods…" value="' + esc(state.q) + '" aria-label="Search foods">' +
          FF.ui.select('category', [{ value: '', label: 'All categories' }].concat(cats), state.category, 'data-role="category" aria-label="Category"') +
          FF.ui.select('sort', SORTS, state.sort, 'data-role="sort" aria-label="Sort"') +
        '</div>' +
        '<div class="chips fd-cat-chips">' +
          '<button class="chip' + (!state.category ? ' active' : '') + '" data-cat="">All</button>' +
          cats.map(function (c) {
            return '<button class="chip' + (state.category === c.value ? ' active' : '') + '" data-cat="' + esc(c.value) + '">' + esc(c.label) + '</button>';
          }).join('') +
        '</div>' +
        '<div data-role="list">' + listHtml() + '</div>' +
        '<p class="small muted mt-2">Values are per serving. Open a food to scale nutrients to any weight.</p>';
    }

    const onSearch = U.debounce(function (value) {
      state.q = value;
      state.page = 1;
      drawList();
    }, 150);

    unbind.push(U.on(container, 'input', '[data-role="q"]', function (e, input) { onSearch(input.value); }));
    unbind.push(U.on(container, 'change', '[data-role="category"]', function (e, sel) {
      state.category = sel.value;
      state.page = 1;
      draw();
    }));
    unbind.push(U.on(container, 'change', '[data-role="sort"]', function (e, sel) {
      state.sort = sel.value;
      state.page = 1;
      drawList();
    }));
    unbind.push(U.on(container, 'change', '[data-act="import"]', function (e, input) {
      if (input.files && input.files[0]) importCustom(input.files[0], draw);
      input.value = '';
    }));
    unbind.push(U.on(container, 'click', '[data-tab]', function (e, tab) {
      state.view = tab.dataset.tab;
      state.page = 1;
      drawList();
    }));
    unbind.push(U.on(container, 'click', '[data-cat]', function (e, chip) {
      state.category = chip.dataset.cat;
      state.page = 1;
      draw();
    }));
    unbind.push(U.on(container, 'click', '[data-page]', function (e, btn) {
      if (btn.disabled) return;
      state.page = Number(btn.dataset.page);
      drawList();
      const top = U.qs('[data-role="tabs"]', container);
      if (top && top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    unbind.push(U.on(container, 'click', '[data-act]', function (e, btn) {
      const id = btn.dataset.id;
      switch (btn.dataset.act) {
        case 'new': {
          const preset = state.q ? { name: U.capitalize(state.q), category: state.category || 'other', grams: 100, serving: '100 g' } : null;
          openCustomForm(preset, draw);
          break;
        }
        case 'fav': {
          e.stopPropagation();
          const added = toggleFav(id);
          FF.ui.toast(added ? 'Added to favorites' : 'Removed from favorites', 'info');
          drawList();
          break;
        }
        case 'edit': {
          const f = customFoods.get(id);
          if (f) openCustomForm(f, draw);
          break;
        }
        case 'delete': {
          const f = customFoods.get(id);
          if (f) deleteCustom(f, draw);
          break;
        }
        case 'open': openDetail(id, drawList); break;
        case 'reset':
          state.q = ''; state.category = ''; state.page = 1;
          draw();
          break;
        case 'export': {
          const list = customFoods.all();
          if (!list.length) { FF.ui.toast('You have no custom foods to export.', 'warn'); break; }
          U.downloadFile('fitfuel-custom-foods-' + U.today() + '.json', JSON.stringify(list, null, 2));
          break;
        }
      }
    }));
    // Clicking anywhere on a row opens the detail view.
    unbind.push(U.on(container, 'click', '.fd-row', function (e, row) {
      if (e.target.closest('button, a, input, select')) return;
      openDetail(row.dataset.id, drawList);
    }));

    const unsubs = [
      customFoods.subscribe(function () { drawList(); }),
      FF.store.subscribe('favorites', function () { drawList(); })
    ];

    draw();

    return function cleanup() {
      unbind.forEach(function (fn) { fn(); });
      unsubs.forEach(function (fn) { fn(); });
    };
  }

  FF.router.register('/foods', {
    title: 'Food Database',
    nav: true,
    icon: '🍎',
    order: 12,
    group: 'Nutrition',
    render: render
  });
})();
