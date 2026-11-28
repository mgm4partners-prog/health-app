/* FitFuel — Settings ('/settings')
 * Profile, preferences (units/theme/week start/rest timer), calorie & macro overrides,
 * data management (export/import/demo data/reset) and an about section.
 */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const YEAR = new Date().getFullYear();
  const VERSION = '1.0.0';

  const ACTIVITY = [
    { value: 'sedentary', label: 'Sedentary' },
    { value: 'light', label: 'Lightly active' },
    { value: 'moderate', label: 'Moderately active' },
    { value: 'active', label: 'Very active' },
    { value: 'very_active', label: 'Extremely active' }
  ];
  const GOALS = [
    { value: 'lose', label: 'Lose fat' },
    { value: 'maintain', label: 'Maintain' },
    { value: 'gain', label: 'Build muscle' }
  ];
  const DEFAULT_SETTINGS = { theme: 'system', weekStart: 1, restSeconds: 90 };

  /* ---------- helpers ---------- */

  function rawProfile() { return FF.store.get('profile', null); }
  function profile() {
    if (FF.calc && FF.calc.profile) return FF.calc.profile();
    return rawProfile() || { units: 'metric' };
  }
  function settings() { return Object.assign({}, DEFAULT_SETTINGS, FF.store.get('settings', {}) || {}); }
  function safe(fn, fb) { try { return fn(); } catch (e) { console.warn('[settings]', e); return fb; } }
  function imperial() { return profile().units === 'imperial'; }

  function opts(list, selected) {
    return list.map(function (o) {
      return '<option value="' + U.esc(o.value) + '"' + (String(o.value) === String(selected) ? ' selected' : '') + '>' + U.esc(o.label) + '</option>';
    }).join('');
  }

  /** Apply a theme preference to <html data-theme>. 'system' resolves via prefers-color-scheme. */
  function applyTheme(theme) {
    let t = theme || 'system';
    if (t === 'system') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = t;
  }

  function saveSettings(patch) {
    FF.store.set('settings', Object.assign(settings(), patch));
  }

  function saveProfile(patch) {
    const base = rawProfile() || Object.assign({ name: '', sex: 'male', birthYear: YEAR - 30, heightCm: 170, weightKg: 70, activity: 'moderate', goal: 'maintain', units: 'metric', proteinPct: 30, carbPct: 40, fatPct: 30 }, {});
    FF.store.set('profile', Object.assign({}, base, patch));
  }

  function bytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return U.fmtNum(n / 1024, 1) + ' KB';
    return U.fmtNum(n / 1024 / 1024, 2) + ' MB';
  }

  /* ---------- section renderers ---------- */

  function profileSection() {
    const p = profile();
    const has = !!rawProfile();
    const imp = imperial();
    const totalIn = p.heightCm ? Math.round(FF.calc.cmToIn(p.heightCm)) : '';
    const heightInputs = imp
      ? '<div class="row gap-1">' +
        '<div class="st-inline"><input class="input" type="number" name="ft" min="3" max="7" value="' + (totalIn ? Math.floor(totalIn / 12) : '') + '"><span class="muted small">ft</span></div>' +
        '<div class="st-inline"><input class="input" type="number" name="in" min="0" max="11" value="' + (totalIn !== '' ? totalIn % 12 : '') + '"><span class="muted small">in</span></div></div>'
      : '<div class="st-inline"><input class="input" type="number" name="heightCm" min="120" max="230" step="0.5" value="' + (p.heightCm ? U.round(p.heightCm, 1) : '') + '"><span class="muted small">cm</span></div>';
    const wVal = p.weightKg ? U.round(imp ? FF.calc.kgToLb(p.weightKg) : p.weightKg, 1) : '';
    const body = (has ? '' : '<div class="st-notice">You haven\'t set up a profile yet. Fill this in, or use the <a href="#/onboarding">setup wizard</a>.</div>') +
      '<form class="st-form" data-form="profile" novalidate>' +
      '<div class="grid grid-2 gap-2">' +
      FF.ui.field('Name', '<input class="input" name="name" maxlength="40" value="' + U.esc(p.name || '') + '" placeholder="Optional">') +
      FF.ui.field('Sex', '<select class="input" name="sex">' + opts([{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], p.sex) + '</select>') +
      FF.ui.field('Birth year', '<input class="input" type="number" name="birthYear" min="' + (YEAR - 100) + '" max="' + (YEAR - 13) + '" value="' + (p.birthYear || '') + '">') +
      FF.ui.field('Height', heightInputs) +
      FF.ui.field('Weight (' + (imp ? 'lb' : 'kg') + ')', '<input class="input" type="number" name="weight" step="0.1" min="1" value="' + wVal + '">', 'Log weigh-ins on the Progress page') +
      FF.ui.field('Activity level', '<select class="input" name="activity">' + opts(ACTIVITY, p.activity) + '</select>') +
      FF.ui.field('Goal', '<select class="input" name="goal">' + opts(GOALS, p.goal) + '</select>') +
      '</div>' +
      '<div class="st-actions"><a class="btn btn-ghost" href="#/onboarding">Run setup wizard</a><span class="spacer"></span><button class="btn btn-primary" type="submit">Save profile</button></div>' +
      '</form>';
    return FF.ui.card('👤 Profile', body, '', 'st-section');
  }

  function preferencesSection() {
    const s = settings();
    const p = profile();
    const seg = function (name, list, value) {
      return '<div class="st-seg" role="radiogroup">' + list.map(function (o) {
        return '<button type="button" class="st-seg-btn' + (String(o.value) === String(value) ? ' active' : '') + '" data-pref="' + name + '" data-value="' + o.value + '">' + o.label + '</button>';
      }).join('') + '</div>';
    };
    const body = '<div class="st-prefs">' +
      '<div class="st-pref"><div><strong>Units</strong><div class="muted small">Weights are stored in kg and converted for display.</div></div>' +
      seg('units', [{ value: 'metric', label: 'Metric (kg, cm)' }, { value: 'imperial', label: 'Imperial (lb, in)' }], p.units || 'metric') + '</div>' +
      '<div class="st-pref"><div><strong>Theme</strong><div class="muted small">System follows your device setting.</div></div>' +
      seg('theme', [{ value: 'light', label: '☀️ Light' }, { value: 'dark', label: '🌙 Dark' }, { value: 'system', label: '💻 System' }], s.theme) + '</div>' +
      '<div class="st-pref"><div><strong>Week starts on</strong><div class="muted small">Used for weekly stats and charts.</div></div>' +
      seg('weekStart', [{ value: 1, label: 'Monday' }, { value: 0, label: 'Sunday' }], s.weekStart) + '</div>' +
      '<div class="st-pref"><div><strong>Default rest timer</strong><div class="muted small">Between sets during workouts.</div></div>' +
      '<div class="st-rest"><input type="range" min="15" max="300" step="15" name="restSeconds" value="' + s.restSeconds + '" data-rest>' +
      '<span class="st-rest-val" data-rest-val>' + U.fmtDuration(s.restSeconds) + '</span></div></div>' +
      '</div>';
    return FF.ui.card('⚙️ Preferences', body, '', 'st-section');
  }

  function targetsSection() {
    const p = profile();
    const auto = safe(function () {
      const copy = Object.assign({}, p);
      delete copy.calorieTarget;
      return FF.calc.calorieTarget(copy);
    }, null);
    const bmr = safe(function () { return FF.calc.bmr(p); }, null);
    const tdee = safe(function () { return FF.calc.tdee(p); }, null);
    const m = safe(function () { return FF.calc.macroTargets(p); }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
    const autoWater = safe(function () {
      const copy = Object.assign({}, p);
      delete copy.waterTargetMl;
      return FF.calc.waterTarget(copy);
    }, 2500);
    const body = '<div class="st-calc-summary">' +
      '<div><span class="muted small">BMR</span><strong>' + (bmr ? U.fmtNum(Math.round(bmr)) : '–') + '</strong></div>' +
      '<div><span class="muted small">TDEE</span><strong>' + (tdee ? U.fmtNum(Math.round(tdee)) : '–') + '</strong></div>' +
      '<div><span class="muted small">Auto target</span><strong>' + (auto ? U.fmtNum(Math.round(auto)) : '–') + '</strong></div>' +
      '<div class="st-hl"><span class="muted small">Active target</span><strong>' + U.fmtNum(Math.round(m.kcal)) + ' kcal</strong></div>' +
      '</div>' +
      '<form class="st-form" data-form="targets" novalidate>' +
      '<div class="grid grid-2 gap-2">' +
      FF.ui.field('Calorie target override', '<input class="input" type="number" name="calorieTarget" min="800" max="8000" step="10" placeholder="Auto (' + (auto ? Math.round(auto) : '–') + ')" value="' + (p.calorieTarget || '') + '">', 'Leave blank to use the automatic target') +
      FF.ui.field('Daily water target (ml)', '<input class="input" type="number" name="waterTargetMl" min="500" max="8000" step="50" placeholder="Auto (' + Math.round(autoWater) + ')" value="' + (rawProfile() && rawProfile().waterTargetMl ? rawProfile().waterTargetMl : '') + '">', 'Leave blank for automatic') +
      '</div>' +
      '<div class="st-macro-grid">' +
      ['proteinPct', 'carbPct', 'fatPct'].map(function (k, i) {
        const label = ['Protein', 'Carbs', 'Fat'][i];
        const css = ['--protein', '--carbs', '--fat'][i];
        const grams = [m.protein, m.carbs, m.fat][i];
        return '<div class="st-macro" style="--c:var(' + css + ')">' + FF.ui.field(label + ' %', '<input class="input" type="number" name="' + k + '" min="5" max="80" step="1" value="' + (p[k] || '') + '">') +
          '<div class="muted small">' + Math.round(grams) + ' g/day</div></div>';
      }).join('') +
      '</div>' +
      '<div class="small" data-macro-total></div>' +
      '<div class="st-actions"><button class="btn btn-ghost" type="button" data-reset-targets>Reset to automatic</button><span class="spacer"></span><button class="btn btn-primary" type="submit">Save targets</button></div>' +
      '</form>';
    return FF.ui.card('🎯 Calorie & macro targets', body, '', 'st-section');
  }

  function dataSection() {
    const counts = [
      ['Workouts', FF.store.collection('workouts').count(function (w) { return !w.inProgress; })],
      ['Food entries', FF.store.collection('foodLog').count()],
      ['Body entries', FF.store.collection('bodyLog').count()],
      ['Goals', FF.store.collection('goals').count()],
      ['Templates', FF.store.collection('templates').count()],
      ['Custom foods', FF.store.collection('customFoods').count()],
      ['Water days', Object.keys(FF.store.get('water', {}) || {}).length]
    ];
    const size = safe(function () { return JSON.stringify(FF.store.exportAll()).length; }, 0);
    const body = '<div class="st-counts">' + counts.map(function (c) {
      return '<div><strong>' + U.fmtNum(c[1]) + '</strong><span class="muted small">' + c[0] + '</span></div>';
    }).join('') + '</div>' +
      '<div class="muted small mb-2">Storage used: ' + bytes(size) + (FF.store.persistent === false ? ' · <span class="st-warn-text">Browser storage unavailable — data will be lost when you close this tab.</span>' : ' · stored locally in this browser only') + '</div>' +
      '<div class="st-data-actions">' +
      '<div class="st-data-row"><div><strong>Export backup</strong><div class="muted small">Download all your data as a JSON file.</div></div><button class="btn" data-export>⬇️ Export</button></div>' +
      '<div class="st-data-row"><div><strong>Import backup</strong><div class="muted small">Restore from a FitFuel JSON export. Existing keys are overwritten.</div></div>' +
      '<label class="btn st-file-btn">⬆️ Import<input type="file" accept=".json,application/json" data-import hidden></label></div>' +
      '<div class="st-data-row"><div><strong>Load demo data</strong><div class="muted small">~60 days of sample workouts, meals, weigh-ins and water. Replaces those logs.</div></div><button class="btn" data-demo>🎲 Load demo</button></div>' +
      '<div class="st-data-row st-danger"><div><strong>Reset everything</strong><div class="muted small">Permanently delete all FitFuel data from this browser.</div></div><button class="btn btn-danger" data-reset-all>🗑️ Reset</button></div>' +
      '</div>';
    return FF.ui.card('💾 Data', body, '', 'st-section');
  }

  function aboutSection() {
    const counts = [
      ['exercises', FF.data && FF.data.exercises],
      ['foods', FF.data && FF.data.foods],
      ['recipes', FF.data && FF.data.recipes],
      ['programs', FF.data && FF.data.programs]
    ].filter(function (c) { return Array.isArray(c[1]); }).map(function (c) { return U.fmtNum(c[1].length) + ' ' + c[0]; });
    const body = '<div class="st-about">' +
      '<div class="st-logo" aria-hidden="true">⚡</div>' +
      '<div><h3>FitFuel <span class="muted small">v' + VERSION + '</span></h3>' +
      '<p class="muted">A private, offline-first fitness &amp; nutrition tracker. No accounts, no servers, no tracking — everything is stored in your browser\'s local storage.</p>' +
      (counts.length ? '<p class="small muted">Built-in library: ' + counts.join(' · ') + '.</p>' : '') +
      '<p class="small muted">Calculations (BMR, TDEE, 1RM, body fat) are estimates for general fitness purposes and are not medical advice. ' +
      'Consult a healthcare professional before starting a new diet or exercise program.</p>' +
      '<p class="small muted">Tip: back up your data regularly with <em>Export</em> — clearing browser data will erase it.</p>' +
      '</div></div>';
    return FF.ui.card('ℹ️ About', body, '', 'st-section');
  }

  function paint(container) {
    container.innerHTML = '<div class="st">' +
      FF.ui.pageHeader('Settings', 'Profile, preferences and data', '') +
      '<div class="st-layout">' +
      '<nav class="st-toc hide-mobile">' +
      '<a href="#" data-jump="0">👤 Profile</a><a href="#" data-jump="1">⚙️ Preferences</a><a href="#" data-jump="2">🎯 Targets</a><a href="#" data-jump="3">💾 Data</a><a href="#" data-jump="4">ℹ️ About</a>' +
      '</nav>' +
      '<div class="st-sections stack gap-3">' + profileSection() + preferencesSection() + targetsSection() + dataSection() + aboutSection() + '</div>' +
      '</div></div>';
    updateMacroTotal(container);
  }

  function updateMacroTotal(container) {
    const form = U.qs('[data-form=targets]', container);
    const out = U.qs('[data-macro-total]', container);
    if (!form || !out) return;
    const d = U.formToObject(form);
    const total = (d.proteinPct || 0) + (d.carbPct || 0) + (d.fatPct || 0);
    out.textContent = 'Total: ' + total + '%' + (total === 100 ? ' ✓' : ' — must equal 100%');
    out.className = 'small ' + (total === 100 ? 'muted' : 'st-warn-text');
  }

  /* ---------- demo data ---------- */

  // deterministic PRNG so demo data looks the same each time
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // resolve an exercise id by name pattern against FF.data.exercises, falling back to a slug
  function resolveEx(pattern, fallback) {
    const list = FF.data && Array.isArray(FF.data.exercises) ? FF.data.exercises : [];
    const byId = list.find(function (e) { return e.id === fallback; });
    if (byId) return byId.id;
    const hit = list.find(function (e) { return pattern.test(e.name); });
    return hit ? hit.id : fallback;
  }

  const DEMO_SPLITS = [
    {
      name: 'Push Day', exercises: [
        [/^(barbell )?bench press$/i, 'bench-press', 60, 6], [/overhead press|military press|shoulder press/i, 'overhead-press', 35, 8],
        [/incline.*(dumbbell|db).*press/i, 'incline-dumbbell-press', 22, 10], [/tricep.*pushdown|pushdown/i, 'tricep-pushdown', 25, 12],
        [/lateral raise/i, 'lateral-raise', 9, 15]
      ]
    },
    {
      name: 'Pull Day', exercises: [
        [/^(barbell |conventional )?deadlift$/i, 'deadlift', 100, 5], [/barbell row|bent.over row/i, 'barbell-row', 55, 8],
        [/lat pulldown/i, 'lat-pulldown', 50, 10], [/(barbell |dumbbell )?bicep(s)? curl|^curl/i, 'bicep-curl', 12, 12],
        [/face pull/i, 'face-pull', 20, 15]
      ]
    },
    {
      name: 'Leg Day', exercises: [
        [/^(barbell |back )?squat$/i, 'squat', 80, 6], [/romanian deadlift/i, 'romanian-deadlift', 60, 10],
        [/leg press/i, 'leg-press', 120, 12], [/leg curl/i, 'leg-curl', 35, 12],
        [/calf raise/i, 'calf-raise', 50, 15]
      ]
    }
  ];

  const DEMO_MEALS = {
    breakfast: [
      [['Oatmeal with banana', 1, 350, 10, 66, 6], ['Black coffee', 1, 5, 0, 1, 0]],
      [['Greek yogurt', 1, 150, 20, 8, 4], ['Mixed berries', 1, 60, 1, 14, 0], ['Granola', 0.5, 120, 3, 18, 4]],
      [['Scrambled eggs (3)', 1, 270, 19, 2, 20], ['Whole wheat toast', 2, 80, 4, 14, 1], ['Orange juice', 1, 110, 2, 26, 0]],
      [['Protein smoothie', 1, 320, 30, 38, 6]]
    ],
    lunch: [
      [['Chicken breast', 1.5, 165, 31, 0, 4], ['Brown rice', 1, 215, 5, 45, 2], ['Steamed broccoli', 1, 55, 4, 11, 1]],
      [['Turkey sandwich', 1, 420, 30, 44, 12], ['Apple', 1, 95, 0, 25, 0]],
      [['Tuna salad', 1, 380, 32, 12, 22], ['Whole grain crackers', 1, 130, 3, 21, 4]],
      [['Burrito bowl', 1, 650, 38, 72, 20]]
    ],
    dinner: [
      [['Baked salmon', 1, 360, 34, 0, 24], ['Roasted potatoes', 1, 210, 4, 37, 6], ['Green salad', 1, 70, 2, 7, 4]],
      [['Beef stir-fry', 1, 480, 36, 22, 26], ['Jasmine rice', 1, 205, 4, 45, 0]],
      [['Pasta with meat sauce', 1, 620, 32, 78, 18]],
      [['Chicken thighs', 1, 330, 30, 0, 22], ['Quinoa', 1, 220, 8, 39, 4], ['Roasted vegetables', 1, 120, 3, 16, 6]]
    ],
    snack: [
      [['Apple with peanut butter', 1, 280, 7, 30, 16]],
      [['Protein bar', 1, 210, 20, 22, 7]],
      [['Almonds', 1, 165, 6, 6, 14]],
      [['Cottage cheese', 1, 180, 24, 8, 5]],
      [['Banana', 1, 105, 1, 27, 0]]
    ]
  };

  function stampAt(iso, hour, minute) {
    const d = U.parseDate(iso);
    d.setHours(hour, minute || 0, 0, 0);
    return d.toISOString();
  }

  function generateDemo(days) {
    const rnd = mulberry32(20261128);
    const pick = function (arr) { return arr[Math.floor(rnd() * arr.length)]; };
    const between = function (a, b) { return a + rnd() * (b - a); };
    const today = U.today();
    const start = U.addDays(today, -(days - 1));

    // profile (keep the user's own if present)
    let p = rawProfile();
    if (!p) {
      p = { name: 'Alex', sex: 'male', birthYear: YEAR - 32, heightCm: 178, weightKg: 82, activity: 'moderate', goal: 'lose',
        units: 'metric', proteinPct: 30, carbPct: 40, fatPct: 30 };
      p.waterTargetMl = Math.round(safe(function () { return FF.calc.waterTarget(p); }, 2800) || 2800);
    }
    const targetKcal = safe(function () { return FF.calc.calorieTarget(p); }, 2200) || 2200;

    // ----- workouts: push/pull/legs on Mon, Wed, Fri, Sat with progressive overload
    const splits = DEMO_SPLITS.map(function (s) {
      return {
        name: s.name,
        exercises: s.exercises.map(function (e) { return { id: resolveEx(e[0], e[1]), base: e[2], reps: e[3] }; })
      };
    });
    const workouts = [];
    let splitIdx = 0;
    for (let i = 0; i < days; i++) {
      const date = U.addDays(start, i);
      const dow = U.parseDate(date).getDay();
      if ([1, 3, 5, 6].indexOf(dow) === -1) continue;
      if (rnd() < 0.1 && date !== today) continue; // occasional missed session
      if (date === today) continue; // leave today open for the user
      const split = splits[splitIdx % splits.length];
      splitIdx++;
      const progress = 1 + (i / days) * 0.12; // ~12% stronger over the period
      const exercises = split.exercises.map(function (ex, j) {
        const setCount = j < 2 ? 4 : 3;
        const top = Math.round(ex.base * progress / 2.5) * 2.5;
        const sets = [];
        for (let s = 0; s < setCount; s++) {
          const reps = Math.max(3, ex.reps + (s === setCount - 1 ? -Math.round(rnd() * 2) : 0));
          // final set of accessories occasionally drops weight slightly
          const w = s === setCount - 1 && j >= 2 && rnd() < 0.3 ? top - 2.5 : top;
          sets.push({ reps: reps, weight: Math.max(2.5, w), done: true });
        }
        return { exerciseId: ex.id, sets: sets };
      });
      const hour = 17 + Math.floor(rnd() * 3);
      workouts.push({
        id: U.uid(), date: date, name: split.name, durationMin: Math.round(between(48, 75)),
        notes: rnd() < 0.15 ? pick(['Felt strong today', 'Short on sleep', 'Great pump', 'Focused on form', 'New gym playlist helped']) : '',
        exercises: exercises, createdAt: stampAt(date, hour, Math.floor(rnd() * 60))
      });
    }

    // ----- food log
    const food = [];
    const mealHours = { breakfast: 8, lunch: 13, dinner: 19, snack: 16 };
    for (let i = 0; i < days; i++) {
      const date = U.addDays(start, i);
      if (rnd() < 0.07 && date !== today) continue; // a few untracked days
      const isToday = date === today;
      const nowH = new Date().getHours();
      ['breakfast', 'lunch', 'snack', 'dinner'].forEach(function (meal) {
        if (isToday && nowH < mealHours[meal] + 1) return; // only log meals already eaten today
        if (meal === 'snack' && rnd() < 0.35) return;
        const combo = pick(DEMO_MEALS[meal]);
        const scale = between(0.88, 1.15) * (targetKcal / 2200);
        combo.forEach(function (it) {
          const servings = U.round(it[1] * scale, 2);
          food.push({
            id: U.uid(), date: date, meal: meal, name: it[0], servings: servings,
            kcal: Math.round(it[2] * servings), protein: U.round(it[3] * servings, 1), carbs: U.round(it[4] * servings, 1), fat: U.round(it[5] * servings, 1),
            createdAt: stampAt(date, mealHours[meal], Math.floor(rnd() * 50))
          });
        });
      });
    }

    // ----- body log: steady loss with daily noise, weekly measurements, biweekly body fat
    const body = [];
    const startWeight = (p.weightKg || 82) + (p.goal === 'gain' ? -2.5 : p.goal === 'maintain' ? 0.3 : 3.5);
    const perDay = p.goal === 'gain' ? 0.04 : p.goal === 'maintain' ? -0.005 : -0.058;
    let waist = (p.sex === 'female' ? 80 : 92) + (p.goal === 'lose' ? 3 : 0);
    let bf = p.sex === 'female' ? 29 : 22;
    for (let i = 0; i < days; i++) {
      const date = U.addDays(start, i);
      if (rnd() < 0.3 && i !== 0 && i !== days - 1) continue;
      const trend = startWeight + perDay * i;
      const entry = { id: U.uid(), date: date, weightKg: U.round(trend + between(-0.45, 0.45), 1), createdAt: stampAt(date, 7, Math.floor(rnd() * 30)) };
      if (i % 7 === 0) {
        waist += p.goal === 'lose' ? -0.35 : p.goal === 'gain' ? 0.1 : 0;
        entry.waistCm = U.round(waist + between(-0.3, 0.3), 1);
        entry.chestCm = U.round((p.sex === 'female' ? 92 : 104) + between(-0.5, 0.5), 1);
        entry.hipsCm = U.round((p.sex === 'female' ? 100 : 98) - i * 0.02, 1);
        entry.armCm = U.round(35 + i * 0.008 + between(-0.2, 0.2), 1);
        entry.thighCm = U.round(58 + between(-0.4, 0.4), 1);
      }
      if (i % 14 === 0) {
        bf += p.goal === 'lose' ? -0.5 : p.goal === 'gain' ? 0.1 : -0.1;
        entry.bodyFatPct = U.round(bf + between(-0.3, 0.3), 1);
      }
      body.push(entry);
    }
    const latestW = body[body.length - 1].weightKg;

    // ----- water
    const water = {};
    for (let i = 0; i < days; i++) {
      const date = U.addDays(start, i);
      if (date === today) { water[date] = 250 * Math.max(1, Math.floor(new Date().getHours() / 3)); continue; }
      if (rnd() < 0.08) continue;
      water[date] = Math.round(between(1500, 3300) / 50) * 50;
    }

    return { profile: Object.assign({}, p, { weightKg: latestW }), workouts: workouts, foodLog: food, bodyLog: body, water: water, startWeight: startWeight };
  }

  function loadDemo() {
    const has = FF.store.collection('workouts').count() + FF.store.collection('foodLog').count() + FF.store.collection('bodyLog').count();
    const go = function () {
      const d = generateDemo(60);
      FF.store.set('profile', d.profile);
      FF.store.set('workouts', d.workouts);
      FF.store.set('foodLog', d.foodLog);
      FF.store.set('bodyLog', d.bodyLog);
      FF.store.set('water', d.water);
      // a few sample goals if none exist
      const goals = FF.store.collection('goals');
      if (!goals.count()) {
        const target = d.profile.goal === 'gain' ? d.startWeight + 4 : d.profile.goal === 'maintain' ? d.profile.weightKg : d.startWeight - 7;
        goals.add({ title: 'Reach ' + FF.calc.fmtWeight(target, d.profile.units), type: 'weight', target: U.round(target, 1), start: U.round(d.startWeight, 1), current: d.profile.weightKg, unit: 'kg',
          startDate: U.addDays(U.today(), -59), deadline: U.addDays(U.today(), 45), done: false });
        goals.add({ title: '14 workouts this month', type: 'workouts', metric: 'month', target: 14, start: 0, current: 0, unit: 'workouts', startDate: U.today().slice(0, 8) + '01', done: false });
        goals.add({ title: 'Hit protein target on 30 days', type: 'nutrition', metric: 'proteinDays', target: 30, start: 0, current: 0, unit: 'days', startDate: U.addDays(U.today(), -59), done: false });
      }
      // start the first program if available and none active
      if (!FF.store.get('activeProgram', null) && FF.data && Array.isArray(FF.data.programs) && FF.data.programs.length) {
        const prog = FF.data.programs[0];
        const completed = {};
        const perWeek = (prog.days || []).length || 3;
        const n = Math.min((prog.weeks || 4) * perWeek - 1, perWeek * 2 + 1);
        for (let k = 0; k < n; k++) {
          completed['w' + (Math.floor(k / perWeek) + 1) + 'd' + (k % perWeek + 1)] = U.addDays(U.today(), -(n - k) * 2);
        }
        FF.store.set('activeProgram', { programId: prog.id, startDate: U.addDays(U.today(), -n * 2 - 1), completed: completed });
      }
      FF.ui.toast('Demo data loaded: ' + d.workouts.length + ' workouts, ' + d.foodLog.length + ' food entries, ' + d.bodyLog.length + ' weigh-ins', 'success');
      FF.router.navigate('/dashboard');
    };
    if (!has) return go();
    FF.ui.confirm('This replaces your existing workouts, food log, body log and water history with sample data. Consider exporting a backup first.',
      { title: 'Load demo data?', okLabel: 'Replace with demo', danger: true }).then(function (ok) { if (ok) go(); });
  }

  /* ---------- actions ---------- */

  function exportData() {
    const data = FF.store.exportAll();
    U.downloadFile('fitfuel-backup-' + U.today() + '.json', JSON.stringify(data, null, 2), 'application/json');
    FF.ui.toast('Backup downloaded', 'success');
  }

  function importData(file) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { FF.ui.toast('File is too large', 'error'); return; }
    const reader = new FileReader();
    reader.onload = function () {
      let obj;
      try { obj = JSON.parse(reader.result); } catch (e) { FF.ui.toast('That file is not valid JSON', 'error'); return; }
      if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
        FF.ui.toast('Not a FitFuel backup file', 'error');
        return;
      }
      const keys = Object.keys(obj.data);
      const when = obj.exportedAt ? ' from ' + U.fmtDate(U.toISODate(new Date(obj.exportedAt)), 'full') : '';
      FF.ui.confirm('Import ' + U.pluralize(keys.length, 'data set') + when + '? Matching data in this browser will be overwritten.',
        { title: 'Import backup', okLabel: 'Import' }).then(function (ok) {
        if (!ok) return;
        try {
          FF.store.importAll(obj);
          applyTheme(settings().theme);
          FF.ui.toast('Backup imported', 'success');
          FF.router.refresh();
        } catch (e) {
          FF.ui.toast('Import failed: ' + e.message, 'error');
        }
      });
    };
    reader.onerror = function () { FF.ui.toast('Could not read the file', 'error'); };
    reader.readAsText(file);
  }

  function resetAll() {
    FF.ui.confirm('This permanently deletes ALL your FitFuel data — profile, workouts, food log, body log, goals and settings. This cannot be undone.',
      { title: 'Reset everything?', okLabel: 'Delete everything', danger: true }).then(function (ok) {
      if (!ok) return;
      return FF.ui.prompt('Type RESET to confirm', { title: 'Are you absolutely sure?', placeholder: 'RESET' }).then(function (v) {
        if (v == null) return;
        if (String(v).trim().toUpperCase() !== 'RESET') { FF.ui.toast('Reset cancelled', 'info'); return; }
        FF.store.clearAll();
        applyTheme('system');
        FF.ui.toast('All data deleted', 'success');
        FF.router.navigate('/dashboard');
      });
    });
  }

  /* ---------- route ---------- */

  FF.router.register('/settings', {
    title: 'Settings',
    nav: true,
    icon: '⚙️',
    order: 99,
    group: 'Tools',
    render: function (container) {
      paint(container);
      const unbinds = [];
      const on = function (ev, sel, fn) { unbinds.push(U.on(container, ev, sel, fn)); };

      on('submit', '[data-form=profile]', function (e, form) {
        e.preventDefault();
        const d = U.formToObject(form);
        const imp = imperial();
        let heightCm;
        if (imp) {
          const inches = (Number(d.ft) || 0) * 12 + (Number(d.in) || 0);
          heightCm = inches ? U.round(FF.calc.inToCm(inches), 1) : null;
        } else heightCm = d.heightCm;
        const weightKg = d.weight ? U.round(imp ? FF.calc.lbToKg(d.weight) : d.weight, 2) : null;
        if (!d.birthYear || d.birthYear < YEAR - 100 || d.birthYear > YEAR - 13) { FF.ui.toast('Enter a valid birth year', 'warn'); return; }
        if (!heightCm || heightCm < 120 || heightCm > 230) { FF.ui.toast('Enter a valid height', 'warn'); return; }
        if (!weightKg || weightKg < 30 || weightKg > 300) { FF.ui.toast('Enter a valid weight', 'warn'); return; }
        saveProfile({ name: d.name || '', sex: d.sex, birthYear: d.birthYear, heightCm: heightCm, weightKg: weightKg, activity: d.activity, goal: d.goal });
        FF.ui.toast('Profile saved', 'success');
        paint(container);
      });

      on('click', '[data-pref]', function (e, btn) {
        const key = btn.dataset.pref;
        const val = btn.dataset.value;
        U.qsa('[data-pref="' + key + '"]', container).forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (key === 'units') {
          saveProfile({ units: val });
          paint(container); // re-render inputs in new units
        } else if (key === 'theme') {
          saveSettings({ theme: val });
          applyTheme(val);
        } else if (key === 'weekStart') {
          saveSettings({ weekStart: Number(val) });
        }
        FF.ui.toast('Preference saved', 'success');
      });

      on('input', '[data-rest]', function (e, input) {
        const out = U.qs('[data-rest-val]', container);
        if (out) out.textContent = U.fmtDuration(Number(input.value));
      });
      on('change', '[data-rest]', function (e, input) {
        saveSettings({ restSeconds: Number(input.value) });
        FF.ui.toast('Rest timer set to ' + U.fmtDuration(Number(input.value)), 'success');
      });

      on('input', '[data-form=targets] input', function () { updateMacroTotal(container); });
      on('submit', '[data-form=targets]', function (e, form) {
        e.preventDefault();
        const d = U.formToObject(form);
        const total = (d.proteinPct || 0) + (d.carbPct || 0) + (d.fatPct || 0);
        if (total !== 100) { FF.ui.toast('Macro percentages must add up to 100%', 'warn'); return; }
        if (d.calorieTarget && (d.calorieTarget < 800 || d.calorieTarget > 8000)) { FF.ui.toast('Calorie target should be 800–8000', 'warn'); return; }
        const patch = { proteinPct: d.proteinPct, carbPct: d.carbPct, fatPct: d.fatPct };
        patch.calorieTarget = d.calorieTarget || null;
        patch.waterTargetMl = d.waterTargetMl || null;
        const base = rawProfile() || {};
        const next = Object.assign({}, base, patch);
        if (!next.calorieTarget) delete next.calorieTarget;
        if (!next.waterTargetMl) next.waterTargetMl = Math.round(safe(function () { const c = Object.assign({}, next); delete c.waterTargetMl; return FF.calc.waterTarget(c); }, 2500));
        if (!rawProfile()) { saveProfile(next); } else FF.store.set('profile', next);
        FF.ui.toast('Targets saved', 'success');
        paint(container);
      });
      on('click', '[data-reset-targets]', function () {
        const p = rawProfile();
        if (!p) return;
        const next = Object.assign({}, p, { proteinPct: 30, carbPct: 40, fatPct: 30 });
        delete next.calorieTarget;
        delete next.waterTargetMl;
        next.waterTargetMl = Math.round(safe(function () { return FF.calc.waterTarget(next); }, 2500));
        FF.store.set('profile', next);
        FF.ui.toast('Targets reset to automatic', 'success');
        paint(container);
      });

      on('click', '[data-export]', exportData);
      on('change', '[data-import]', function (e, input) {
        importData(input.files && input.files[0]);
        input.value = '';
      });
      on('click', '[data-demo]', loadDemo);
      on('click', '[data-reset-all]', resetAll);
      on('click', '[data-jump]', function (e, a) {
        e.preventDefault();
        const sec = U.qsa('.st-section', container)[Number(a.dataset.jump)];
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      // keep 'system' theme in sync with OS changes while on this page
      let mq = null;
      const onScheme = function () { if (settings().theme === 'system') applyTheme('system'); };
      if (window.matchMedia) {
        mq = window.matchMedia('(prefers-color-scheme: dark)');
        if (mq.addEventListener) mq.addEventListener('change', onScheme); else if (mq.addListener) mq.addListener(onScheme);
      }

      return function () {
        unbinds.forEach(function (u) { u(); });
        if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onScheme); else if (mq.removeListener) mq.removeListener(onScheme); }
      };
    }
  });

  // exposed so app boot or other pages can reuse it
  FF.applyTheme = FF.applyTheme || applyTheme;
})();
