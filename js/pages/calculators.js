/* FitFuel — Calculators ('/calculators')
 * Tabs: BMI, BMR/TDEE, macros, 1RM, body fat (US Navy), ideal weight,
 * calories burned, running pace, water intake and barbell plate loading.
 * Each calculator is described declaratively (fields + compute fn) and
 * rendered by a small generic form engine that handles metric/imperial.
 * Internally every weight is kg and every length is cm.
 */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;

  /* ---------- helpers ---------- */

  function profile() {
    if (FF.calc && FF.calc.profile) return FF.calc.profile();
    return FF.store.get('profile', null) || { units: 'metric' };
  }
  function safe(fn, fb) { try { return fn(); } catch (e) { console.warn('[calculators]', e); return fb; } }
  function kgToLb(kg) { return FF.calc && FF.calc.kgToLb ? FF.calc.kgToLb(kg) : kg * 2.20462; }
  function lbToKg(lb) { return FF.calc && FF.calc.lbToKg ? FF.calc.lbToKg(lb) : lb / 2.20462; }
  function cmToIn(cm) { return FF.calc && FF.calc.cmToIn ? FF.calc.cmToIn(cm) : cm / 2.54; }
  function inToCm(i) { return FF.calc && FF.calc.inToCm ? FF.calc.inToCm(i) : i * 2.54; }
  function color(name, fb) { return (FF.charts && FF.charts.colors && FF.charts.colors[name]) || fb; }

  function age() {
    const p = profile();
    const a = safe(function () { return FF.calc.age(p); }, null);
    return a || (p.birthYear ? new Date().getFullYear() - p.birthYear : 30);
  }

  // weight formatted in calculator units (not necessarily profile units)
  function W(kg, u, d) {
    if (kg == null || isNaN(kg)) return '–';
    return U.fmtNum(u === 'imperial' ? kgToLb(kg) : kg, d == null ? 1 : d) + ' ' + (u === 'imperial' ? 'lb' : 'kg');
  }
  function L(cm, u, d) {
    if (cm == null || isNaN(cm)) return '–';
    if (u === 'imperial') {
      const inches = cmToIn(cm);
      return d === 'ftin' ? Math.floor(Math.round(inches) / 12) + '′' + (Math.round(inches) % 12) + '″' : U.fmtNum(inches, 1) + ' in';
    }
    return U.fmtNum(cm, 1) + ' cm';
  }

  function resultRow(label, value, sub, cls) {
    return '<div class="calc-row ' + (cls || '') + '"><span class="calc-row-label">' + label + '</span>' +
      '<span class="calc-row-value">' + value + (sub ? '<small class="muted">' + sub + '</small>' : '') + '</span></div>';
  }

  function bigResult(value, label, sub, cls) {
    return '<div class="calc-big ' + (cls || '') + '"><div class="calc-big-value">' + value + '</div>' +
      '<div class="calc-big-label">' + label + '</div>' + (sub ? '<div class="muted small">' + sub + '</div>' : '') + '</div>';
  }

  function note(text) { return '<p class="calc-note muted small">' + text + '</p>'; }

  const SEX = [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }];
  const ACTIVITY = [
    { value: 'sedentary', label: 'Sedentary (little/no exercise)', mult: 1.2 },
    { value: 'light', label: 'Light (1–3 days/week)', mult: 1.375 },
    { value: 'moderate', label: 'Moderate (3–5 days/week)', mult: 1.55 },
    { value: 'active', label: 'Very active (6–7 days/week)', mult: 1.725 },
    { value: 'very_active', label: 'Extremely active (physical job)', mult: 1.9 }
  ];
  const MACRO_PRESETS = [
    { value: 'balanced', label: 'Balanced 30/40/30', p: 30, c: 40, f: 30 },
    { value: 'high_protein', label: 'High protein 40/35/25', p: 40, c: 35, f: 25 },
    { value: 'low_carb', label: 'Low carb 35/25/40', p: 35, c: 25, f: 40 },
    { value: 'endurance', label: 'Endurance 20/55/25', p: 20, c: 55, f: 25 },
    { value: 'keto', label: 'Keto 25/5/70', p: 25, c: 5, f: 70 },
    { value: 'zone', label: 'Zone 30/40/30', p: 30, c: 40, f: 30 },
    { value: 'custom', label: 'Custom…', p: null, c: null, f: null }
  ];

  // fallback MET table when FF.data.exercises is unavailable or lacks cardio entries
  const MET_FALLBACK = [
    { id: 'walk-slow', name: 'Walking (3 km/h, slow)', met: 2.8 },
    { id: 'walk-brisk', name: 'Walking (5.5 km/h, brisk)', met: 4.3 },
    { id: 'hiking', name: 'Hiking', met: 6.0 },
    { id: 'jog', name: 'Jogging (8 km/h)', met: 8.3 },
    { id: 'run-10', name: 'Running (10 km/h)', met: 9.8 },
    { id: 'run-12', name: 'Running (12 km/h)', met: 11.8 },
    { id: 'cycling-leisure', name: 'Cycling (leisure, <16 km/h)', met: 4.0 },
    { id: 'cycling-moderate', name: 'Cycling (19–22 km/h)', met: 8.0 },
    { id: 'swim-moderate', name: 'Swimming (moderate)', met: 5.8 },
    { id: 'swim-vigorous', name: 'Swimming (vigorous laps)', met: 9.8 },
    { id: 'rowing', name: 'Rowing machine (moderate)', met: 7.0 },
    { id: 'elliptical', name: 'Elliptical trainer', met: 5.0 },
    { id: 'jump-rope', name: 'Jump rope', met: 11.0 },
    { id: 'weights-light', name: 'Weight training (light)', met: 3.5 },
    { id: 'weights-vigorous', name: 'Weight training (vigorous)', met: 6.0 },
    { id: 'hiit', name: 'HIIT / circuit training', met: 8.0 },
    { id: 'yoga', name: 'Yoga (hatha)', met: 2.5 },
    { id: 'pilates', name: 'Pilates', met: 3.0 },
    { id: 'dancing', name: 'Dancing (aerobic)', met: 7.3 },
    { id: 'basketball', name: 'Basketball (game)', met: 8.0 },
    { id: 'soccer', name: 'Soccer (casual)', met: 7.0 },
    { id: 'tennis', name: 'Tennis (singles)', met: 8.0 },
    { id: 'stairs', name: 'Stair climbing', met: 8.8 },
    { id: 'housework', name: 'Housework (general)', met: 3.3 },
    { id: 'gardening', name: 'Gardening', met: 3.8 }
  ];

  function metOptions() {
    const list = [];
    if (FF.data && Array.isArray(FF.data.exercises)) {
      const withMet = FF.data.exercises.filter(function (e) { return e.met > 0; });
      U.sortBy(withMet, function (e) { return (e.type === 'cardio' ? '0' : '1') + e.name; }).forEach(function (e) {
        list.push({ value: 'ex:' + e.id, label: e.name + ' (MET ' + e.met + ')', met: e.met, group: e.type === 'cardio' ? 'Cardio exercises' : 'Other exercises' });
      });
    }
    MET_FALLBACK.forEach(function (m) { list.push({ value: 'm:' + m.id, label: m.name + ' (MET ' + m.met + ')', met: m.met, group: 'Common activities' }); });
    return list;
  }

  function burned(met, kg, min) {
    if (FF.calc && FF.calc.caloriesBurned) return safe(function () { return FF.calc.caloriesBurned(met, kg, min); }, met * kg * min / 60);
    return met * 3.5 * kg / 200 * min;
  }

  function parseTime(h, m, s) {
    return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
  }

  function fmtPace(secPerUnit) {
    if (!isFinite(secPerUnit) || secPerUnit <= 0) return '–';
    return U.fmtDuration(secPerUnit);
  }

  /* ---------- calculator definitions ---------- */

  const TABS = [
    {
      key: 'bmi', label: 'BMI', icon: '⚖️',
      intro: 'Body Mass Index estimates whether your weight is in a healthy range for your height.',
      fields: [
        { name: 'height', label: 'Height', kind: 'length', def: function (p) { return p.heightCm || 170; }, min: 50, max: 260 },
        { name: 'weight', label: 'Weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 20, max: 400 }
      ],
      compute: function (v, u) {
        if (!v.height || !v.weight) return null;
        const bmi = safe(function () { return FF.calc.bmi(v.weight, v.height); }, v.weight / Math.pow(v.height / 100, 2));
        const cat = (function (c) { return c && typeof c === 'object' ? c.label : (c || ''); })(safe(function () { return FF.calc.bmiCategory(bmi); }, ''));
        const m = v.height / 100;
        const pos = U.clamp((bmi - 15) / 25 * 100, 0, 100);
        const cls = bmi < 18.5 ? 'warn' : bmi < 25 ? 'good' : bmi < 30 ? 'warn' : 'bad';
        return bigResult(U.fmtNum(bmi, 1), 'BMI', U.esc(cat), 'calc-' + cls) +
          '<div class="calc-scale"><span class="seg under"></span><span class="seg normal"></span><span class="seg over"></span><span class="seg obese"></span>' +
          '<span class="calc-marker" style="left:' + pos + '%"></span></div>' +
          '<div class="calc-scale-labels small muted"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>' +
          resultRow('Healthy weight range', W(18.5 * m * m, u) + ' – ' + W(24.9 * m * m, u)) +
          resultRow('BMI Prime', U.fmtNum(bmi / 25, 2), 'ratio to upper normal limit') +
          resultRow('Ponderal index', U.fmtNum(v.weight / Math.pow(m, 3), 1), 'kg/m³') +
          (bmi >= 25 ? resultRow('To reach BMI 24.9', W(v.weight - 24.9 * m * m, u), 'to lose') : bmi < 18.5 ? resultRow('To reach BMI 18.5', W(18.5 * m * m - v.weight, u), 'to gain') : '') +
          note('BMI does not account for muscle mass, bone density or body composition. Athletes often score "overweight" while being lean.');
      }
    },
    {
      key: 'tdee', label: 'BMR / TDEE', icon: '🔥',
      intro: 'Basal metabolic rate is what you burn at rest; total daily energy expenditure adds activity.',
      fields: [
        { name: 'sex', label: 'Sex', kind: 'select', options: SEX, def: function (p) { return p.sex || 'male'; } },
        { name: 'age', label: 'Age', kind: 'num', unit: 'years', def: function () { return age(); }, min: 13, max: 100, step: 1 },
        { name: 'height', label: 'Height', kind: 'length', def: function (p) { return p.heightCm || 170; }, min: 120, max: 240 },
        { name: 'weight', label: 'Weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 30, max: 300 },
        { name: 'activity', label: 'Activity', kind: 'select', options: ACTIVITY, def: function (p) { return p.activity || 'moderate'; }, wide: true },
        { name: 'bodyFat', label: 'Body fat % (optional)', kind: 'num', unit: '%', def: function () { return ''; }, min: 3, max: 60, step: 0.1, hint: 'Enables the Katch-McArdle formula' }
      ],
      compute: function (v) {
        if (!v.age || !v.height || !v.weight) return null;
        const prof = { sex: v.sex, birthYear: new Date().getFullYear() - v.age, heightCm: v.height, weightKg: v.weight, activity: v.activity, goal: 'maintain' };
        const mifflin = safe(function () { return FF.calc.bmr(prof); }, null) ||
          (10 * v.weight + 6.25 * v.height - 5 * v.age + (v.sex === 'male' ? 5 : -161));
        const harris = v.sex === 'male'
          ? 88.362 + 13.397 * v.weight + 4.799 * v.height - 5.677 * v.age
          : 447.593 + 9.247 * v.weight + 3.098 * v.height - 4.33 * v.age;
        const katch = v.bodyFat ? 370 + 21.6 * v.weight * (1 - v.bodyFat / 100) : null;
        const act = ACTIVITY.find(function (a) { return a.value === v.activity; }) || ACTIVITY[2];
        const tdee = safe(function () { return FF.calc.tdee(prof); }, null) || mifflin * act.mult;
        const table = '<table class="table calc-table"><thead><tr><th>Activity level</th><th class="text-right">Multiplier</th><th class="text-right">kcal/day</th></tr></thead><tbody>' +
          ACTIVITY.map(function (a) {
            return '<tr class="' + (a.value === v.activity ? 'calc-hl' : '') + '"><td>' + a.label + '</td><td class="text-right">×' + a.mult + '</td><td class="text-right">' + U.fmtNum(Math.round(mifflin * a.mult)) + '</td></tr>';
          }).join('') + '</tbody></table>';
        return '<div class="calc-bigs">' + bigResult(U.fmtNum(Math.round(mifflin)), 'BMR (kcal)', 'Mifflin-St Jeor') + bigResult(U.fmtNum(Math.round(tdee)), 'TDEE (kcal)', act.label.split(' (')[0], 'calc-good') + '</div>' +
          '<div class="calc-goals">' +
          '<div><span class="muted small">Lose 0.5 kg/wk</span><strong>' + U.fmtNum(Math.max(1200, Math.round(tdee - 500))) + '</strong></div>' +
          '<div><span class="muted small">Lose 0.25 kg/wk</span><strong>' + U.fmtNum(Math.round(tdee - 250)) + '</strong></div>' +
          '<div><span class="muted small">Maintain</span><strong>' + U.fmtNum(Math.round(tdee)) + '</strong></div>' +
          '<div><span class="muted small">Lean gain</span><strong>' + U.fmtNum(Math.round(tdee + 300)) + '</strong></div>' +
          '</div>' +
          resultRow('Harris-Benedict (revised)', U.fmtNum(Math.round(harris)) + ' kcal') +
          (katch ? resultRow('Katch-McArdle', U.fmtNum(Math.round(katch)) + ' kcal', 'uses lean mass') : '') +
          table + note('Formulas are estimates (±10%). Track your weight for 2–3 weeks and adjust calories to match reality.');
      }
    },
    {
      key: 'macros', label: 'Macros', icon: '🥗',
      intro: 'Split your daily calories into protein, carbohydrate and fat targets.',
      fields: [
        { name: 'kcal', label: 'Daily calories', kind: 'num', unit: 'kcal', def: function (p) { return Math.round(safe(function () { return FF.calc.calorieTarget(p); }, 2000) || 2000); }, min: 800, max: 8000, step: 10 },
        { name: 'preset', label: 'Split', kind: 'select', options: MACRO_PRESETS, def: function () { return 'balanced'; }, rerender: true },
        { name: 'p', label: 'Protein %', kind: 'num', unit: '%', def: function (p) { return p.proteinPct || 30; }, min: 5, max: 80, step: 1, showIf: function (v) { return v.preset === 'custom'; } },
        { name: 'c', label: 'Carbs %', kind: 'num', unit: '%', def: function (p) { return p.carbPct || 40; }, min: 0, max: 85, step: 1, showIf: function (v) { return v.preset === 'custom'; } },
        { name: 'f', label: 'Fat %', kind: 'num', unit: '%', def: function (p) { return p.fatPct || 30; }, min: 5, max: 80, step: 1, showIf: function (v) { return v.preset === 'custom'; } },
        { name: 'meals', label: 'Meals per day', kind: 'num', unit: 'meals', def: function () { return 3; }, min: 1, max: 8, step: 1 },
        { name: 'weight', label: 'Body weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 30, max: 300, hint: 'Used for g/kg ratios' }
      ],
      compute: function (v, u) {
        if (!v.kcal) return null;
        let pp = v.p, cp = v.c, fp = v.f;
        const preset = MACRO_PRESETS.find(function (x) { return x.value === v.preset; });
        if (preset && preset.p != null) { pp = preset.p; cp = preset.c; fp = preset.f; }
        const total = (pp || 0) + (cp || 0) + (fp || 0);
        if (total !== 100) return '<div class="calc-error">Percentages add up to ' + total + '% — they must total 100%.</div>';
        const g = { protein: v.kcal * pp / 100 / 4, carbs: v.kcal * cp / 100 / 4, fat: v.kcal * fp / 100 / 9 };
        const meals = Math.max(1, v.meals || 3);
        const perKg = function (grams) { return v.weight ? U.fmtNum(grams / (u === 'imperial' ? kgToLb(v.weight) : v.weight), 2) + ' g/' + (u === 'imperial' ? 'lb' : 'kg') : ''; };
        const card = function (name, grams, pct, css, kcalPer) {
          return '<div class="calc-macro" style="--c:var(' + css + ')"><div class="calc-macro-g">' + Math.round(grams) + '<small>g</small></div>' +
            '<div class="calc-macro-name">' + name + '</div><div class="muted small">' + pct + '% · ' + U.fmtNum(Math.round(grams * kcalPer)) + ' kcal</div>' +
            '<div class="muted small">' + Math.round(grams / meals) + ' g/meal · ' + perKg(grams) + '</div></div>';
        };
        const proteinMin = v.weight ? Math.round(v.weight * 1.6) : null;
        return '<div class="calc-macros">' + card('Protein', g.protein, pp, '--protein', 4) + card('Carbs', g.carbs, cp, '--carbs', 4) + card('Fat', g.fat, fp, '--fat', 9) + '</div>' +
          '<div class="calc-donut-wrap"><canvas class="calc-donut" height="200" data-calc-chart="donut"></canvas></div>' +
          (proteinMin && g.protein < proteinMin ? '<div class="calc-warn">For muscle retention, research suggests at least ~' + proteinMin + ' g of protein per day (1.6 g/kg). Consider a higher-protein split.</div>' : '') +
          note('Protein and carbs provide 4 kcal per gram; fat provides 9 kcal per gram.');
      },
      after: function (root, v) {
        const c = U.qs('[data-calc-chart=donut]', root);
        if (!c || !FF.charts || !FF.charts.donut) return;
        let pp = v.p, cp = v.c, fp = v.f;
        const preset = MACRO_PRESETS.find(function (x) { return x.value === v.preset; });
        if (preset && preset.p != null) { pp = preset.p; cp = preset.c; fp = preset.f; }
        safe(function () {
          FF.charts.donut(c, {
            segments: [
              { label: 'Protein', value: pp, color: color('protein', '#ef4444') },
              { label: 'Carbs', value: cp, color: color('carbs', '#3b82f6') },
              { label: 'Fat', value: fp, color: color('fat', '#f59e0b') }
            ],
            center: U.fmtNum(v.kcal), sub: 'kcal'
          });
        });
      }
    },
    {
      key: 'orm', label: '1RM', icon: '🏋️',
      intro: 'Estimate your one-rep max from a submaximal set and see training percentages.',
      fields: [
        { name: 'weight', label: 'Weight lifted', kind: 'weight', def: function () { return 100; }, min: 1, max: 1000, step: 0.5 },
        { name: 'reps', label: 'Reps completed', kind: 'num', unit: 'reps', def: function () { return 5; }, min: 1, max: 30, step: 1 }
      ],
      compute: function (v, u) {
        if (!v.weight || !v.reps) return null;
        const w = v.weight, r = v.reps;
        const main = safe(function () { return FF.calc.oneRepMax(w, r); }, w * (1 + r / 30));
        const formulas = [
          ['Epley', w * (1 + r / 30)],
          ['Brzycki', r < 37 ? w * 36 / (37 - r) : null],
          ['Lombardi', w * Math.pow(r, 0.1)],
          ['Lander', w * 100 / (101.3 - 2.67123 * r)],
          ["O'Conner", w * (1 + 0.025 * r)],
          ['Wathan', w * 100 / (48.8 + 53.8 * Math.exp(-0.075 * r))]
        ];
        const valid = formulas.filter(function (f) { return f[1] > 0; });
        const avg = U.avg(valid, function (f) { return f[1]; });
        const inc = u === 'imperial' ? lbToKg(5) : 2.5;
        const roundTo = function (kg) { return Math.round(kg / inc) * inc; };
        const rows = [];
        for (let pct = 100; pct >= 50; pct -= 5) {
          const kg = main * pct / 100;
          const reps = pct === 100 ? 1 : Math.max(1, Math.round(30 * (100 / pct - 1)));
          const use = pct >= 90 ? 'Max strength' : pct >= 80 ? 'Strength' : pct >= 70 ? 'Hypertrophy' : pct >= 60 ? 'Endurance / volume' : 'Warm-up / technique';
          rows.push('<tr><td><strong>' + pct + '%</strong></td><td class="text-right">' + W(kg, u) + '</td><td class="text-right hide-mobile">' + W(roundTo(kg), u, 1) +
            '</td><td class="text-right">~' + reps + '</td><td class="hide-mobile muted small">' + use + '</td></tr>');
        }
        return '<div class="calc-bigs">' + bigResult(W(main, u), 'Estimated 1RM', 'FitFuel formula', 'calc-good') + bigResult(W(avg, u), 'Average', 'of ' + valid.length + ' formulas') + '</div>' +
          '<div class="calc-formulas">' + valid.map(function (f) { return '<div><span class="muted small">' + f[0] + '</span><strong>' + W(f[1], u) + '</strong></div>'; }).join('') + '</div>' +
          (r > 12 ? '<div class="calc-warn">Estimates become unreliable above ~12 reps. Use a heavier set for a better estimate.</div>' : '') +
          '<h3 class="calc-sub">Percentage table</h3>' +
          '<table class="table calc-table"><thead><tr><th>% 1RM</th><th class="text-right">Weight</th><th class="text-right hide-mobile">Rounded</th><th class="text-right">Reps</th><th class="hide-mobile">Use</th></tr></thead><tbody>' +
          rows.join('') + '</tbody></table>';
      }
    },
    {
      key: 'bodyfat', label: 'Body fat', icon: '📏',
      intro: 'The US Navy method estimates body fat from a few tape measurements.',
      fields: [
        { name: 'sex', label: 'Sex', kind: 'select', options: SEX, def: function (p) { return p.sex || 'male'; }, rerender: true },
        { name: 'height', label: 'Height', kind: 'length', def: function (p) { return p.heightCm || 170; }, min: 120, max: 240 },
        { name: 'neck', label: 'Neck', kind: 'length', def: function (p) { return p.sex === 'female' ? 33 : 38; }, min: 20, max: 70, hint: 'Just below the larynx' },
        { name: 'waist', label: 'Waist', kind: 'length', def: function (p) { return p.sex === 'female' ? 75 : 85; }, min: 40, max: 200, hint: 'Men: at navel · Women: narrowest point' },
        { name: 'hip', label: 'Hips', kind: 'length', def: function () { return 98; }, min: 50, max: 200, showIf: function (v) { return v.sex === 'female'; }, hint: 'Widest point' },
        { name: 'weight', label: 'Weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 30, max: 300, hint: 'For fat & lean mass' }
      ],
      compute: function (v, u) {
        if (!v.height || !v.neck || !v.waist || (v.sex === 'female' && !v.hip)) return null;
        if (v.waist <= v.neck) return '<div class="calc-error">Waist must be larger than neck.</div>';
        let bf = safe(function () { return FF.calc.bodyFatNavy({ sex: v.sex, heightCm: v.height, neckCm: v.neck, waistCm: v.waist, hipCm: v.hip }); }, null);
        if (bf == null || isNaN(bf)) {
          bf = v.sex === 'male'
            ? 495 / (1.0324 - 0.19077 * Math.log10(v.waist - v.neck) + 0.15456 * Math.log10(v.height)) - 450
            : 495 / (1.29579 - 0.35004 * Math.log10(v.waist + v.hip - v.neck) + 0.22100 * Math.log10(v.height)) - 450;
        }
        bf = U.clamp(bf, 2, 70);
        const cats = v.sex === 'male'
          ? [[2, 6, 'Essential fat'], [6, 14, 'Athletes'], [14, 18, 'Fitness'], [18, 25, 'Average'], [25, 100, 'Obese']]
          : [[10, 14, 'Essential fat'], [14, 21, 'Athletes'], [21, 25, 'Fitness'], [25, 32, 'Average'], [32, 100, 'Obese']];
        const cat = (cats.find(function (c) { return bf >= c[0] && bf < c[1]; }) || cats[0])[2];
        const fatKg = v.weight ? v.weight * bf / 100 : null;
        const scale = '<div class="calc-bf-scale">' + cats.map(function (c) {
          return '<span class="' + (c[2] === cat ? 'active' : '') + '">' + c[2] + '<small>' + c[0] + (c[1] < 100 ? '–' + c[1] : '+') + '%</small></span>';
        }).join('') + '</div>';
        const bmiBf = v.weight ? (1.2 * (v.weight / Math.pow(v.height / 100, 2)) + 0.23 * age() - 10.8 * (v.sex === 'male' ? 1 : 0) - 5.4) : null;
        return bigResult(U.fmtNum(bf, 1) + '%', 'Body fat', cat, 'calc-good') + scale +
          (fatKg ? resultRow('Fat mass', W(fatKg, u)) + resultRow('Lean mass', W(v.weight - fatKg, u)) : '') +
          (bmiBf ? resultRow('BMI-based estimate', U.fmtNum(U.clamp(bmiBf, 2, 70), 1) + '%', 'Deurenberg, for comparison') : '') +
          '<div class="row gap-2 mt-2"><button class="btn btn-sm btn-ghost" data-save-bf="' + U.round(bf, 1) + '" data-waist="' + U.round(v.waist, 1) + '">Save to body log</button></div>' +
          note('Measure on bare skin, relaxed, in the morning. Accuracy is typically ±3–4%.');
      }
    },
    {
      key: 'ideal', label: 'Ideal weight', icon: '🎯',
      intro: 'Classic formulas for an "ideal" body weight based on height and sex.',
      fields: [
        { name: 'sex', label: 'Sex', kind: 'select', options: SEX, def: function (p) { return p.sex || 'male'; } },
        { name: 'height', label: 'Height', kind: 'length', def: function (p) { return p.heightCm || 170; }, min: 130, max: 240 }
      ],
      compute: function (v, u) {
        if (!v.height) return null;
        const inchesOver = Math.max(0, cmToIn(v.height) - 60);
        const male = v.sex === 'male';
        const f = [
          ['Devine (1974)', male ? 50 + 2.3 * inchesOver : 45.5 + 2.3 * inchesOver],
          ['Robinson (1983)', male ? 52 + 1.9 * inchesOver : 49 + 1.7 * inchesOver],
          ['Miller (1983)', male ? 56.2 + 1.41 * inchesOver : 53.1 + 1.36 * inchesOver],
          ['Hamwi (1964)', male ? 48 + 2.7 * inchesOver : 45.5 + 2.2 * inchesOver]
        ];
        const ff = safe(function () { return FF.calc.idealWeight(v.height, v.sex); }, null);
        const m = v.height / 100;
        const avg = U.avg(f, function (x) { return x[1]; });
        const current = profile().weightKg;
        return bigResult(W(typeof ff === 'number' ? ff : avg, u), 'Ideal weight', typeof ff === 'number' ? 'FitFuel estimate' : 'average of formulas', 'calc-good') +
          f.map(function (x) { return resultRow(x[0], W(x[1], u)); }).join('') +
          resultRow('Healthy BMI range', W(18.5 * m * m, u) + ' – ' + W(24.9 * m * m, u), 'BMI 18.5–24.9') +
          (current ? resultRow('Your current weight', W(current, u), (current > 24.9 * m * m ? W(current - 24.9 * m * m, u) + ' above range' : current < 18.5 * m * m ? W(18.5 * m * m - current, u) + ' below range' : 'within healthy BMI range')) : '') +
          (inchesOver === 0 ? '<div class="calc-warn">These formulas were designed for heights above 5 ft (152 cm) and are less meaningful below that.</div>' : '') +
          note('"Ideal" weight formulas originated for medication dosing. Muscle mass, frame size and age all matter — treat these as rough references.');
      }
    },
    {
      key: 'burn', label: 'Calories burned', icon: '🏃',
      intro: 'Estimate energy burned using MET values (metabolic equivalents).',
      fields: [
        { name: 'activity', label: 'Activity', kind: 'select', options: function () { return metOptions(); }, def: function () { const o = metOptions(); return (o.find(function (x) { return /run|jog/i.test(x.label); }) || o[0]).value; }, wide: true },
        { name: 'weight', label: 'Body weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 30, max: 300 },
        { name: 'minutes', label: 'Duration', kind: 'num', unit: 'min', def: function () { return 30; }, min: 1, max: 600, step: 1 }
      ],
      compute: function (v, u) {
        if (!v.weight || !v.minutes) return null;
        const opts = metOptions();
        const sel = opts.find(function (o) { return o.value === v.activity; }) || opts[0];
        if (!sel) return null;
        const kcal = burned(sel.met, v.weight, v.minutes);
        const perHour = burned(sel.met, v.weight, 60);
        const compare = MET_FALLBACK.filter(function (m) { return 'm:' + m.id !== v.activity; })
          .filter(function (m, i) { return i % 3 === 0; }).slice(0, 8);
        return '<div class="calc-bigs">' + bigResult(U.fmtNum(Math.round(kcal)), 'kcal burned', U.esc(sel.label), 'calc-good') + bigResult(U.fmtNum(Math.round(perHour)), 'kcal / hour') + '</div>' +
          resultRow('Fat equivalent', W(kcal / 7700, u, u === 'imperial' ? 2 : 3), '≈ 7,700 kcal per kg of body fat') +
          resultRow('Food equivalent', U.fmtNum(kcal / 105, 1) + ' bananas', '≈ 105 kcal each') +
          '<h3 class="calc-sub">Same duration, other activities</h3>' +
          '<table class="table calc-table"><tbody>' + compare.map(function (m) {
            return '<tr><td>' + U.esc(m.name) + '</td><td class="text-right">' + U.fmtNum(Math.round(burned(m.met, v.weight, v.minutes))) + ' kcal</td></tr>';
          }).join('') + '</tbody></table>' +
          note('MET estimates assume average intensity; actual burn varies with fitness, terrain and effort.');
      }
    },
    {
      key: 'pace', label: 'Pace', icon: '⏱️',
      intro: 'Work out running pace and speed, and predict times for other race distances.',
      fields: [
        { name: 'distance', label: 'Distance', kind: 'num', def: function () { return 5; }, min: 0.1, max: 500, step: 0.01 },
        { name: 'dunit', label: 'Unit', kind: 'select', options: [{ value: 'km', label: 'Kilometres' }, { value: 'mi', label: 'Miles' }], def: function (p) { return p.units === 'imperial' ? 'mi' : 'km'; } },
        { name: 'h', label: 'Hours', kind: 'num', def: function () { return 0; }, min: 0, max: 99, step: 1 },
        { name: 'm', label: 'Minutes', kind: 'num', def: function () { return 27; }, min: 0, max: 59, step: 1 },
        { name: 's', label: 'Seconds', kind: 'num', def: function () { return 30; }, min: 0, max: 59, step: 1 }
      ],
      presets: [['5K', 5, 'km'], ['10K', 10, 'km'], ['Half', 21.0975, 'km'], ['Marathon', 42.195, 'km'], ['1 mile', 1, 'mi']],
      compute: function (v) {
        const t = parseTime(v.h, v.m, v.s);
        if (!v.distance || !t) return null;
        const km = v.dunit === 'mi' ? v.distance * 1.609344 : v.distance;
        const perKm = t / km, perMi = t / (km / 1.609344);
        const kmh = km / (t / 3600);
        const races = [['1 mile', 1.609344], ['5K', 5], ['10K', 10], ['15K', 15], ['Half marathon', 21.0975], ['Marathon', 42.195]];
        const splitUnit = v.dunit;
        const splitLen = splitUnit === 'mi' ? 1.609344 : 1;
        const n = Math.min(50, Math.ceil(km / splitLen - 1e-9));
        let splits = '';
        for (let i = 1; i <= n; i++) {
          const d = Math.min(i * splitLen, km);
          splits += '<tr><td>' + U.fmtNum(d / splitLen, d / splitLen % 1 ? 2 : 0) + ' ' + splitUnit + '</td><td class="text-right">' + U.fmtDuration(perKm * d) + '</td></tr>';
        }
        return '<div class="calc-bigs">' +
          bigResult(fmtPace(perKm), 'min / km', '', v.dunit === 'km' ? 'calc-good' : '') +
          bigResult(fmtPace(perMi), 'min / mile', '', v.dunit === 'mi' ? 'calc-good' : '') + '</div>' +
          resultRow('Speed', U.fmtNum(kmh, 2) + ' km/h', U.fmtNum(kmh / 1.609344, 2) + ' mph') +
          resultRow('Total time', U.fmtDuration(t)) +
          '<h3 class="calc-sub">Race predictions <span class="muted small">(Riegel formula)</span></h3>' +
          '<table class="table calc-table"><thead><tr><th>Race</th><th class="text-right">Time</th><th class="text-right">Pace /' + v.dunit + '</th></tr></thead><tbody>' +
          races.map(function (r) {
            const pt = t * Math.pow(r[1] / km, 1.06);
            const pace = v.dunit === 'mi' ? pt / (r[1] / 1.609344) : pt / r[1];
            return '<tr class="' + (Math.abs(r[1] - km) < 0.05 ? 'calc-hl' : '') + '"><td>' + r[0] + '</td><td class="text-right">' + U.fmtDuration(pt) + '</td><td class="text-right">' + fmtPace(pace) + '</td></tr>';
          }).join('') + '</tbody></table>' +
          (n > 1 ? '<details class="calc-details"><summary>Even splits (' + n + ')</summary><table class="table calc-table"><tbody>' + splits + '</tbody></table></details>' : '');
      }
    },
    {
      key: 'water', label: 'Water', icon: '💧',
      intro: 'Estimate how much water to drink each day.',
      fields: [
        { name: 'weight', label: 'Body weight', kind: 'weight', def: function (p) { return p.weightKg || 70; }, min: 30, max: 300 },
        { name: 'exercise', label: 'Exercise per day', kind: 'num', unit: 'min', def: function () { return 45; }, min: 0, max: 600, step: 5 },
        { name: 'climate', label: 'Climate', kind: 'select', options: [{ value: 'cool', label: 'Cool' }, { value: 'temperate', label: 'Temperate' }, { value: 'hot', label: 'Hot / humid' }], def: function () { return 'temperate'; } },
        { name: 'special', label: 'Situation', kind: 'select', options: [{ value: 'none', label: 'None' }, { value: 'pregnant', label: 'Pregnant' }, { value: 'breastfeeding', label: 'Breastfeeding' }], def: function () { return 'none'; } }
      ],
      compute: function (v) {
        if (!v.weight) return null;
        const base = v.weight * 33;
        const ex = (v.exercise || 0) / 30 * 350;
        const climate = v.climate === 'hot' ? 500 : v.climate === 'cool' ? -150 : 0;
        const special = v.special === 'pregnant' ? 300 : v.special === 'breastfeeding' ? 700 : 0;
        const total = Math.round((base + ex + climate + special) / 50) * 50;
        const glasses = Math.round(total / 250);
        let cups = '';
        for (let i = 0; i < Math.min(glasses, 24); i++) cups += '<span class="calc-glass"></span>';
        const current = profile().waterTargetMl;
        return bigResult(U.fmtNum(total) + ' ml', 'per day', U.fmtNum(total / 1000, 1) + ' L · ' + U.fmtNum(total / 29.5735, 0) + ' fl oz', 'calc-good') +
          '<div class="calc-glasses">' + cups + '</div><div class="muted small text-center">' + glasses + ' glasses of 250 ml</div>' +
          resultRow('Baseline (33 ml/kg)', U.fmtNum(Math.round(base)) + ' ml') +
          resultRow('Exercise', '+' + U.fmtNum(Math.round(ex)) + ' ml') +
          (climate ? resultRow('Climate', (climate > 0 ? '+' : '') + U.fmtNum(climate) + ' ml') : '') +
          (special ? resultRow('Situation', '+' + U.fmtNum(special) + ' ml') : '') +
          (FF.store.get('profile', null) ? '<div class="row gap-2 mt-2 wrap"><button class="btn btn-sm btn-ghost" data-set-water="' + total + '">Use as my daily target</button>' +
            (current ? '<span class="muted small">Current target: ' + U.fmtNum(current) + ' ml</span>' : '') + '</div>' : '') +
          note('About 20% of daily water typically comes from food. Pale-yellow urine is a good sign of adequate hydration.');
      }
    },
    {
      key: 'plates', label: 'Plates', icon: '🔩',
      intro: 'Find which plates to load on each side of the barbell.',
      fields: [
        { name: 'target', label: 'Target weight', kind: 'weight', def: function (p) { return p.units === 'imperial' ? lbToKg(225) : 100; }, min: 0, max: 700, step: 0.5 },
        {
          name: 'bar', label: 'Bar', kind: 'select', def: function (p) { return p.units === 'imperial' ? '45' : '20'; },
          options: function (u) {
            return u === 'imperial'
              ? [{ value: '45', label: 'Olympic bar (45 lb)' }, { value: '35', label: "Women's bar (35 lb)" }, { value: '25', label: 'Technique bar (25 lb)' }, { value: '15', label: 'Training bar (15 lb)' }, { value: '0', label: 'No bar' }]
              : [{ value: '20', label: 'Olympic bar (20 kg)' }, { value: '15', label: "Women's bar (15 kg)" }, { value: '10', label: 'Technique bar (10 kg)' }, { value: '7', label: 'EZ bar (7 kg)' }, { value: '0', label: 'No bar' }];
          }
        },
        {
          name: 'collars', label: 'Collars', kind: 'select', def: function () { return '0'; },
          options: function (u) {
            return u === 'imperial' ? [{ value: '0', label: 'None' }, { value: '5', label: 'Competition (2×2.5 lb)' }] : [{ value: '0', label: 'None' }, { value: '5', label: 'Competition (2×2.5 kg)' }];
          }
        }
      ],
      compute: function (v, u) {
        const imperialMode = u === 'imperial';
        const target = imperialMode ? U.round(kgToLb(v.target || 0), 1) : U.round(v.target || 0, 2);
        const bar = Number(v.bar) || 0;
        const collars = Number(v.collars) || 0;
        const plates = imperialMode ? [45, 35, 25, 10, 5, 2.5, 1.25] : [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];
        const unit = imperialMode ? 'lb' : 'kg';
        if (target < bar + collars) return '<div class="calc-error">Target must be at least the bar' + (collars ? ' + collars' : '') + ' (' + (bar + collars) + ' ' + unit + ').</div>';
        let perSide = (target - bar - collars) / 2;
        const used = [];
        plates.forEach(function (p) {
          while (perSide >= p - 1e-9) { used.push(p); perSide = U.round(perSide - p, 3); }
        });
        const loaded = bar + collars + U.sum(used) * 2;
        const counts = U.groupBy(used, function (p) { return p; });
        const colorsMap = { 25: 'red', 20: 'blue', 15: 'yellow', 10: 'green', 5: 'white', 2.5: 'black', 1.25: 'silver', 0.5: 'silver', 45: 'blue', 35: 'yellow' };
        const visual = '<div class="calc-bar-vis"><div class="calc-bar-sleeve"></div>' +
          used.slice().reverse().map(function (p) { return '<span class="calc-plate p-' + String(p).replace('.', '_') + ' ' + (colorsMap[p] || 'silver') + '">' + p + '</span>'; }).join('') +
          '<div class="calc-bar-shaft"></div>' +
          used.map(function (p) { return '<span class="calc-plate p-' + String(p).replace('.', '_') + ' ' + (colorsMap[p] || 'silver') + '">' + p + '</span>'; }).join('') +
          '<div class="calc-bar-sleeve"></div></div>';
        const list = Object.keys(counts).sort(function (a, b) { return b - a; }).map(function (p) {
          return '<div class="calc-plate-row"><span class="calc-plate-chip ' + (colorsMap[p] || 'silver') + '">' + p + '</span> × ' + counts[p].length + ' per side</div>';
        }).join('');
        return bigResult(U.fmtNum(loaded, loaded % 1 ? 2 : 0) + ' ' + unit, 'Loaded weight', U.round(loaded - target, 2) !== 0 ? 'Closest possible to ' + target + ' ' + unit : 'Exact match ✓', 'calc-good') +
          visual +
          (used.length ? '<div class="calc-plate-list">' + list + '</div>' : '<p class="muted text-center">Just the bar' + (collars ? ' and collars' : '') + '.</p>') +
          resultRow('Bar' + (collars ? ' + collars' : ''), (bar + collars) + ' ' + unit) +
          resultRow('Plates per side', U.fmtNum(U.sum(used), 2) + ' ' + unit, U.pluralize(used.length, 'plate')) +
          '<h3 class="calc-sub">Warm-up suggestion</h3>' +
          '<table class="table calc-table"><tbody>' + [[0.4, 5], [0.6, 3], [0.8, 2], [0.9, 1]].map(function (s) {
            const inc = imperialMode ? 5 : 2.5;
            const w = Math.max(bar, Math.round(target * s[0] / inc) * inc);
            return '<tr><td>' + Math.round(s[0] * 100) + '%</td><td class="text-right">' + U.fmtNum(w, w % 1 ? 1 : 0) + ' ' + unit + '</td><td class="text-right">× ' + s[1] + '</td></tr>';
          }).join('') + '</tbody></table>';
      }
    }
  ];

  /* ---------- generic form engine ---------- */

  const state = { tab: 'bmi', units: null, vals: {} };

  function optionsFor(f, u) {
    return typeof f.options === 'function' ? f.options(u) : f.options;
  }

  function initVals(tab) {
    if (state.vals[tab.key]) return state.vals[tab.key];
    const p = profile();
    const v = {};
    tab.fields.forEach(function (f) { v[f.name] = f.def ? f.def(p) : ''; });
    state.vals[tab.key] = v;
    return v;
  }

  function toDisp(f, val, u) {
    if (val === '' || val == null || isNaN(val)) return val === '' || val == null ? '' : val;
    if (f.kind === 'weight') return U.round(u === 'imperial' ? kgToLb(val) : val, 1);
    if (f.kind === 'length') return U.round(u === 'imperial' ? cmToIn(val) : val, 1);
    return val;
  }

  function fromDisp(f, raw, u) {
    if (raw === '' || raw == null) return '';
    const n = Number(raw);
    if (isNaN(n)) return '';
    if (f.kind === 'weight') return u === 'imperial' ? lbToKg(n) : n;
    if (f.kind === 'length') return u === 'imperial' ? inToCm(n) : n;
    return n;
  }

  function unitLabel(f, u) {
    if (f.kind === 'weight') return u === 'imperial' ? 'lb' : 'kg';
    if (f.kind === 'length') return u === 'imperial' ? 'in' : 'cm';
    return f.unit || '';
  }

  function fieldHtml(f, v, u) {
    if (f.showIf && !f.showIf(v)) return '';
    let input;
    if (f.kind === 'select') {
      const options = optionsFor(f, u) || [];
      if (!options.some(function (o) { return String(o.value) === String(v[f.name]); }) && options.length) v[f.name] = options[0].value;
      // group options if they carry a group label
      const groups = U.unique(options.map(function (o) { return o.group || ''; }));
      const opt = function (o) { return '<option value="' + U.esc(o.value) + '"' + (String(o.value) === String(v[f.name]) ? ' selected' : '') + '>' + U.esc(o.label) + '</option>'; };
      input = '<select class="input" name="' + f.name + '">' + (groups.length > 1
        ? groups.map(function (g) { return '<optgroup label="' + U.esc(g || 'Other') + '">' + options.filter(function (o) { return (o.group || '') === g; }).map(opt).join('') + '</optgroup>'; }).join('')
        : options.map(opt).join('')) + '</select>';
    } else {
      const lbl = unitLabel(f, u);
      const conv = function (x) { return x == null ? '' : U.round(toDisp(f, x, u), 1); };
      input = '<div class="calc-input-wrap"><input class="input" type="number" name="' + f.name + '" inputmode="decimal"' +
        (f.min != null ? ' min="' + conv(f.min) + '"' : '') + (f.max != null ? ' max="' + conv(f.max) + '"' : '') +
        ' step="' + (f.step || (f.kind === 'num' ? 'any' : 0.1)) + '" value="' + U.esc(toDisp(f, v[f.name], u)) + '">' +
        (lbl ? '<span class="calc-unit">' + U.esc(lbl) + '</span>' : '') + '</div>';
    }
    let hint = f.hint || '';
    if (f.kind === 'length' && f.name === 'height' && u === 'imperial' && v.height) hint = L(v.height, u, 'ftin');
    return '<div class="calc-field' + (f.wide ? ' wide' : '') + '">' + FF.ui.field(f.label, input, hint) + '</div>';
  }

  function readForm(form, tab, u) {
    const v = state.vals[tab.key];
    tab.fields.forEach(function (f) {
      const el = form.elements[f.name];
      if (!el) return;
      v[f.name] = f.kind === 'select' ? el.value : fromDisp(f, el.value, u);
    });
    return v;
  }

  function currentTab() {
    return TABS.find(function (t) { return t.key === state.tab; }) || TABS[0];
  }

  function renderResult(root) {
    const tab = currentTab();
    const v = state.vals[tab.key];
    const out = U.qs('.calc-result', root);
    if (!out) return;
    const html = safe(function () { return tab.compute(v, state.units); }, '<div class="calc-error">Could not calculate — check your inputs.</div>');
    out.innerHTML = html || '<div class="calc-placeholder muted">Fill in the fields to see results.</div>';
    if (html && tab.after) tab.after(out, v, state.units);
  }

  function renderForm(root) {
    const tab = currentTab();
    const v = initVals(tab);
    const presets = tab.presets ? '<div class="chips calc-presets">' + tab.presets.map(function (p, i) {
      return '<button type="button" class="chip" data-preset="' + i + '">' + p[0] + '</button>';
    }).join('') + '</div>' : '';
    U.qs('.calc-form-wrap', root).innerHTML =
      '<p class="muted calc-intro">' + U.esc(tab.intro) + '</p>' + presets +
      '<form class="calc-form" novalidate>' + tab.fields.map(function (f) { return fieldHtml(f, v, state.units); }).join('') + '</form>';
    renderResult(root);
  }

  function paint(container) {
    const tabs = '<div class="tabs calc-tabs" role="tablist">' + TABS.map(function (t) {
      return '<button class="tab' + (t.key === state.tab ? ' active' : '') + '" data-tab="' + t.key + '" role="tab"><span class="calc-tab-icon">' + t.icon + '</span>' + t.label + '</button>';
    }).join('') + '</div>';
    const unitToggle = '<div class="chips calc-units"><button class="chip' + (state.units === 'metric' ? ' active' : '') + '" data-units="metric">Metric</button>' +
      '<button class="chip' + (state.units === 'imperial' ? ' active' : '') + '" data-units="imperial">Imperial</button></div>';
    container.innerHTML = '<div class="calc">' +
      FF.ui.pageHeader('Calculators', 'Handy fitness and nutrition tools', unitToggle) + tabs +
      '<div class="calc-body"><div class="card calc-panel"><h2 class="calc-title">' + currentTab().icon + ' ' + U.esc(currentTab().label) + '</h2><div class="calc-form-wrap"></div></div>' +
      '<div class="card calc-panel calc-result" aria-live="polite"></div></div>' +
      '<div class="calc-reset-row"><button class="btn btn-sm btn-ghost" data-reset>↺ Reset to my profile values</button></div>' +
      '</div>';
    renderForm(container);
  }

  FF.router.register('/calculators', {
    title: 'Calculators',
    nav: true,
    icon: '🧮',
    order: 90,
    group: 'Tools',
    render: function (container, params, query) {
      if (!state.units) state.units = profile().units === 'imperial' ? 'imperial' : 'metric';
      if (query && query.tab && TABS.some(function (t) { return t.key === query.tab; })) state.tab = query.tab;
      paint(container);
      const unbinds = [];

      unbinds.push(U.on(container, 'click', '[data-tab]', function (e, btn) {
        state.tab = btn.dataset.tab;
        U.qsa('[data-tab]', container).forEach(function (b) { b.classList.toggle('active', b === btn); });
        const title = U.qs('.calc-title', container);
        if (title) title.textContent = currentTab().icon + ' ' + currentTab().label;
        renderForm(container);
        try { history.replaceState(null, '', '#/calculators?tab=' + state.tab); } catch (err) { /* ignore */ }
      }));

      unbinds.push(U.on(container, 'click', '[data-units]', function (e, btn) {
        const form = U.qs('.calc-form', container);
        if (form) readForm(form, currentTab(), state.units);
        state.units = btn.dataset.units;
        U.qsa('[data-units]', container).forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderForm(container);
      }));

      // live recalculation
      unbinds.push(U.on(container, 'input', '.calc-form input', function (e, input) {
        const tab = currentTab();
        readForm(input.form, tab, state.units);
        renderResult(container);
        if (input.name === 'height' && state.units === 'imperial') {
          const hint = input.closest('.field') && U.qs('.hint, .field-hint, small', input.closest('.field'));
          if (hint && state.vals[tab.key].height) hint.textContent = L(state.vals[tab.key].height, 'imperial', 'ftin');
        }
      }));
      unbinds.push(U.on(container, 'change', '.calc-form select', function (e, sel) {
        const tab = currentTab();
        readForm(sel.form, tab, state.units);
        const f = tab.fields.find(function (x) { return x.name === sel.name; });
        if (f && f.rerender) renderForm(container); else renderResult(container);
      }));
      unbinds.push(U.on(container, 'submit', '.calc-form', function (e) { e.preventDefault(); }));

      unbinds.push(U.on(container, 'click', '[data-preset]', function (e, btn) {
        const tab = currentTab();
        const p = tab.presets && tab.presets[Number(btn.dataset.preset)];
        if (!p) return;
        const v = state.vals[tab.key];
        v.distance = p[1];
        v.dunit = p[2];
        renderForm(container);
      }));

      unbinds.push(U.on(container, 'click', '[data-reset]', function () {
        delete state.vals[currentTab().key];
        renderForm(container);
      }));

      unbinds.push(U.on(container, 'click', '[data-set-water]', function (e, btn) {
        const p = FF.store.get('profile', null);
        if (!p) return;
        FF.store.set('profile', Object.assign({}, p, { waterTargetMl: Number(btn.dataset.setWater) }));
        FF.ui.toast('Daily water target updated', 'success');
        renderResult(container);
      }));

      unbinds.push(U.on(container, 'click', '[data-save-bf]', function (e, btn) {
        const coll = FF.store.collection('bodyLog');
        const today = U.today();
        const existing = coll.where(function (b) { return b.date === today; })[0];
        const patch = { bodyFatPct: Number(btn.dataset.saveBf), waistCm: Number(btn.dataset.waist) };
        if (existing) coll.update(existing.id, patch);
        else {
          const last = U.sortBy(coll.where(function (b) { return b.weightKg > 0; }), 'date', true)[0];
          const v = state.vals.bodyfat || {};
          coll.add(Object.assign({ date: today, weightKg: v.weight || (last && last.weightKg) || profile().weightKg || null }, patch));
        }
        FF.ui.toast('Saved to body log', 'success');
      }));

      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });
})();
