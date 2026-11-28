/* FitFuel — Onboarding wizard ('/onboarding')
 * Multi-step profile setup with validation and a live BMR/TDEE/target preview.
 * Saves the 'profile' key and navigates to the dashboard.
 */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const YEAR = new Date().getFullYear();

  const ACTIVITY = [
    { value: 'sedentary', label: 'Sedentary', desc: 'Desk job, little or no exercise', icon: '🪑' },
    { value: 'light', label: 'Lightly active', desc: 'Light exercise 1–3 days/week', icon: '🚶' },
    { value: 'moderate', label: 'Moderately active', desc: 'Moderate exercise 3–5 days/week', icon: '🚴' },
    { value: 'active', label: 'Very active', desc: 'Hard exercise 6–7 days/week', icon: '🏃' },
    { value: 'very_active', label: 'Extremely active', desc: 'Physical job or 2× daily training', icon: '🔥' }
  ];

  const GOALS = [
    { value: 'lose', label: 'Lose fat', desc: 'Moderate calorie deficit while keeping muscle', icon: '📉' },
    { value: 'maintain', label: 'Maintain', desc: 'Stay at your current weight, improve composition', icon: '⚖️' },
    { value: 'gain', label: 'Build muscle', desc: 'Small surplus to support muscle growth', icon: '💪' }
  ];

  // macro split presets (percent of calories)
  const PRESETS = [
    { value: 'balanced', label: 'Balanced', p: 30, c: 40, f: 30, desc: 'A sensible default for most people' },
    { value: 'high_protein', label: 'High protein', p: 40, c: 35, f: 25, desc: 'Great for fat loss & muscle retention' },
    { value: 'low_carb', label: 'Low carb', p: 35, c: 25, f: 40, desc: 'Fewer carbs, more fats' },
    { value: 'endurance', label: 'Endurance', p: 20, c: 55, f: 25, desc: 'Fuel for runners & cyclists' },
    { value: 'keto', label: 'Keto', p: 25, c: 5, f: 70, desc: 'Very low carb, high fat' },
    { value: 'custom', label: 'Custom', p: null, c: null, f: null, desc: 'Set your own percentages' }
  ];

  const STEPS = [
    { key: 'units', title: 'Welcome! Let\'s set you up', sub: 'First, what should we call you and which units do you prefer?' },
    { key: 'sex', title: 'Biological sex', sub: 'Used only for metabolic rate formulas.' },
    { key: 'birthYear', title: 'Year of birth', sub: 'Your metabolism changes with age.' },
    { key: 'height', title: 'How tall are you?', sub: '' },
    { key: 'weight', title: 'Current weight', sub: 'You can log weigh-ins later to track progress.' },
    { key: 'activity', title: 'Activity level', sub: 'Pick what best describes a typical week.' },
    { key: 'goal', title: 'What\'s your goal?', sub: 'We\'ll adjust your calorie target accordingly.' },
    { key: 'macros', title: 'Macro split', sub: 'How should your calories be divided?' }
  ];

  function defaults() {
    const existing = FF.store.get('profile', null);
    return Object.assign({
      name: '',
      units: (navigator.language || '').indexOf('en-US') === 0 ? 'imperial' : 'metric',
      sex: '',
      birthYear: '',
      heightCm: '',
      weightKg: '',
      activity: 'moderate',
      goal: 'maintain',
      preset: 'balanced',
      proteinPct: 30,
      carbPct: 40,
      fatPct: 30
    }, existing || {}, { preset: existing ? detectPreset(existing) : 'balanced' });
  }

  function detectPreset(p) {
    const hit = PRESETS.find(function (x) { return x.p === p.proteinPct && x.c === p.carbPct && x.f === p.fatPct; });
    return hit ? hit.value : 'custom';
  }

  function isImperial(s) { return s.units === 'imperial'; }

  /* ---------- validation ---------- */

  function validate(step, s) {
    switch (step) {
      case 'units':
        if (s.name && s.name.length > 40) return 'Name is too long (max 40 characters).';
        return s.units ? null : 'Choose a unit system.';
      case 'sex':
        return s.sex === 'male' || s.sex === 'female' ? null : 'Please choose one option.';
      case 'birthYear': {
        const y = Number(s.birthYear);
        if (!y) return 'Enter your year of birth.';
        if (y < YEAR - 100 || y > YEAR - 13) return 'Year must be between ' + (YEAR - 100) + ' and ' + (YEAR - 13) + '.';
        return null;
      }
      case 'height': {
        const h = Number(s.heightCm);
        if (!h) return 'Enter your height.';
        if (h < 120 || h > 230) return 'Height should be between ' + (isImperial(s) ? '3\'11" and 7\'7"' : '120 and 230 cm') + '.';
        return null;
      }
      case 'weight': {
        const w = Number(s.weightKg);
        if (!w) return 'Enter your weight.';
        if (w < 30 || w > 300) return 'Weight should be between ' + (isImperial(s) ? '66 and 660 lb' : '30 and 300 kg') + '.';
        return null;
      }
      case 'activity':
        return s.activity ? null : 'Choose an activity level.';
      case 'goal':
        return s.goal ? null : 'Choose a goal.';
      case 'macros': {
        const total = Number(s.proteinPct) + Number(s.carbPct) + Number(s.fatPct);
        if (total !== 100) return 'Percentages must add up to 100 (currently ' + total + ').';
        if (s.proteinPct < 10) return 'Protein should be at least 10%.';
        return null;
      }
    }
    return null;
  }

  /* ---------- preview ---------- */

  function asProfile(s) {
    return {
      name: s.name || '',
      sex: s.sex || 'male',
      birthYear: Number(s.birthYear) || YEAR - 30,
      heightCm: Number(s.heightCm) || 170,
      weightKg: Number(s.weightKg) || 70,
      activity: s.activity || 'moderate',
      goal: s.goal || 'maintain',
      units: s.units || 'metric',
      proteinPct: Number(s.proteinPct) || 30,
      carbPct: Number(s.carbPct) || 40,
      fatPct: Number(s.fatPct) || 30
    };
  }

  function preview(s) {
    const p = asProfile(s);
    let bmr = 0, tdee = 0, m = { kcal: 0, protein: 0, carbs: 0, fat: 0 }, water = 0, bmi = 0;
    try {
      bmr = FF.calc.bmr(p);
      tdee = FF.calc.tdee(p);
      m = FF.calc.macroTargets(p);
      water = FF.calc.waterTarget(p);
      bmi = FF.calc.bmi(p.weightKg, p.heightCm);
    } catch (e) { console.warn('[onboarding] calc unavailable', e); }
    const known = function (k) { return !!s[k]; };
    const ready = known('sex') && known('birthYear') && known('heightCm') && known('weightKg');
    const row = function (label, value, cls) {
      return '<div class="ob-prev-row ' + (cls || '') + '"><span class="muted">' + label + '</span><strong>' + value + '</strong></div>';
    };
    return '<div class="ob-preview-inner">' +
      '<div class="ob-prev-title">Your numbers' + (ready ? '' : ' <span class="muted small">(estimate)</span>') + '</div>' +
      row('BMR', U.fmtNum(Math.round(bmr)) + ' kcal') +
      row('TDEE', U.fmtNum(Math.round(tdee)) + ' kcal') +
      row('Daily target', U.fmtNum(Math.round(m.kcal)) + ' kcal', 'ob-prev-hl') +
      '<div class="ob-prev-macros">' +
      '<div><span class="ob-mdot" style="background:var(--protein)"></span>' + Math.round(m.protein) + ' g<small>protein</small></div>' +
      '<div><span class="ob-mdot" style="background:var(--carbs)"></span>' + Math.round(m.carbs) + ' g<small>carbs</small></div>' +
      '<div><span class="ob-mdot" style="background:var(--fat)"></span>' + Math.round(m.fat) + ' g<small>fat</small></div>' +
      '</div>' +
      row('Water', U.fmtNum(Math.round(water)) + ' ml') +
      (s.heightCm && s.weightKg ? row('BMI', U.fmtNum(bmi, 1) + ' · ' + U.esc(safeCategory(bmi))) : '') +
      '</div>';
  }

  function safeCategory(bmi) {
    try { const c = FF.calc.bmiCategory(bmi); return c && typeof c === 'object' ? c.label : (c || ''); } catch (e) { return ''; }
  }

  /* ---------- step bodies ---------- */

  function optionCards(name, options, selected) {
    return '<div class="ob-options">' + options.map(function (o) {
      return '<label class="ob-option' + (String(selected) === String(o.value) ? ' selected' : '') + '">' +
        '<input type="radio" name="' + name + '" value="' + o.value + '"' + (String(selected) === String(o.value) ? ' checked' : '') + '>' +
        (o.icon ? '<span class="ob-option-icon">' + o.icon + '</span>' : '') +
        '<span class="ob-option-text"><strong>' + U.esc(o.label) + '</strong>' + (o.desc ? '<span class="muted small">' + U.esc(o.desc) + '</span>' : '') + '</span>' +
        '</label>';
    }).join('') + '</div>';
  }

  function stepBody(step, s) {
    switch (step) {
      case 'units':
        return FF.ui.field('Your name (optional)', '<input class="input" name="name" maxlength="40" placeholder="e.g. Alex" value="' + U.esc(s.name || '') + '" autocomplete="given-name">') +
          '<div class="mt-2">' + optionCards('units', [
            { value: 'metric', label: 'Metric', desc: 'kg · cm · ml', icon: '📏' },
            { value: 'imperial', label: 'Imperial', desc: 'lb · ft/in', icon: '🦅' }
          ], s.units) + '</div>';
      case 'sex':
        return optionCards('sex', [
          { value: 'male', label: 'Male', icon: '♂️' },
          { value: 'female', label: 'Female', icon: '♀️' }
        ], s.sex);
      case 'birthYear': {
        const age = s.birthYear ? YEAR - Number(s.birthYear) : null;
        return FF.ui.field('Year of birth', '<input class="input ob-big-input" type="number" name="birthYear" min="' + (YEAR - 100) + '" max="' + (YEAR - 13) +
          '" placeholder="' + (YEAR - 30) + '" value="' + U.esc(s.birthYear || '') + '" inputmode="numeric">',
          age && age > 0 && age < 120 ? 'You are about ' + age + ' years old.' : '');
      }
      case 'height': {
        if (isImperial(s)) {
          const totalIn = s.heightCm ? FF.calc.cmToIn(Number(s.heightCm)) : null;
          const ft = totalIn != null ? Math.floor(Math.round(totalIn) / 12) : '';
          const inch = totalIn != null ? Math.round(totalIn) % 12 : '';
          return '<div class="row gap-2">' +
            FF.ui.field('Feet', '<input class="input ob-big-input" type="number" name="ft" min="3" max="7" value="' + ft + '" inputmode="numeric">') +
            FF.ui.field('Inches', '<input class="input ob-big-input" type="number" name="in" min="0" max="11" value="' + inch + '" inputmode="numeric">') +
            '</div>';
        }
        return FF.ui.field('Height (cm)', '<input class="input ob-big-input" type="number" name="heightCm" min="120" max="230" step="0.5" placeholder="175" value="' +
          (s.heightCm ? U.round(s.heightCm, 1) : '') + '" inputmode="decimal">');
      }
      case 'weight': {
        const val = s.weightKg ? U.round(isImperial(s) ? FF.calc.kgToLb(Number(s.weightKg)) : Number(s.weightKg), 1) : '';
        return FF.ui.field('Weight (' + (isImperial(s) ? 'lb' : 'kg') + ')', '<input class="input ob-big-input" type="number" name="weightDisp" step="0.1" min="1" placeholder="' +
          (isImperial(s) ? '170' : '75') + '" value="' + val + '" inputmode="decimal">');
      }
      case 'activity':
        return optionCards('activity', ACTIVITY, s.activity);
      case 'goal':
        return optionCards('goal', GOALS, s.goal);
      case 'macros': {
        const custom = s.preset === 'custom';
        const slider = function (key, label, cssVar) {
          return '<div class="ob-slider">' +
            '<div class="row"><span class="ob-mdot" style="background:var(' + cssVar + ')"></span><strong>' + label + '</strong><span class="spacer"></span>' +
            '<span data-pct-label="' + key + '">' + s[key] + '%</span></div>' +
            '<input type="range" name="' + key + '" min="5" max="80" step="1" value="' + s[key] + '"' + (custom ? '' : ' disabled') + '>' +
            '</div>';
        };
        const total = Number(s.proteinPct) + Number(s.carbPct) + Number(s.fatPct);
        return '<div class="chips ob-presets">' + PRESETS.map(function (p) {
          return '<button type="button" class="chip' + (s.preset === p.value ? ' active' : '') + '" data-preset="' + p.value + '" title="' + U.esc(p.desc) + '">' + p.label + '</button>';
        }).join('') + '</div>' +
          '<p class="muted small">' + U.esc((PRESETS.find(function (p) { return p.value === s.preset; }) || {}).desc || '') + '</p>' +
          '<div class="ob-split-bar">' +
          '<span style="width:' + s.proteinPct + '%;background:var(--protein)"></span>' +
          '<span style="width:' + s.carbPct + '%;background:var(--carbs)"></span>' +
          '<span style="width:' + s.fatPct + '%;background:var(--fat)"></span></div>' +
          slider('proteinPct', 'Protein', '--protein') + slider('carbPct', 'Carbs', '--carbs') + slider('fatPct', 'Fat', '--fat') +
          '<div class="small ' + (total === 100 ? 'muted' : 'ob-err-text') + '" data-total>Total: ' + total + '%</div>';
      }
    }
    return '';
  }

  /* ---------- page ---------- */

  FF.router.register('/onboarding', {
    title: 'Get started',
    nav: false,
    icon: '👋',
    render: function (container) {
      const state = defaults();
      let idx = 0;
      let error = null;
      const unbinds = [];

      function readInputs() {
        const form = U.qs('.ob-form', container);
        if (!form) return;
        const step = STEPS[idx].key;
        const data = U.formToObject(form);
        if (step === 'units') {
          state.name = data.name || '';
          if (data.units) state.units = data.units;
        } else if (step === 'sex' && data.sex) {
          state.sex = data.sex;
        } else if (step === 'birthYear') {
          state.birthYear = data.birthYear || '';
        } else if (step === 'height') {
          if (isImperial(state)) {
            const inches = (Number(data.ft) || 0) * 12 + (Number(data.in) || 0);
            state.heightCm = inches ? U.round(FF.calc.inToCm(inches), 1) : '';
          } else {
            state.heightCm = data.heightCm || '';
          }
        } else if (step === 'weight') {
          const v = Number(data.weightDisp);
          state.weightKg = v ? U.round(isImperial(state) ? FF.calc.lbToKg(v) : v, 2) : '';
        } else if (step === 'activity' && data.activity) {
          state.activity = data.activity;
        } else if (step === 'goal' && data.goal) {
          state.goal = data.goal;
        } else if (step === 'macros' && state.preset === 'custom') {
          state.proteinPct = Number(data.proteinPct);
          state.carbPct = Number(data.carbPct);
          state.fatPct = Number(data.fatPct);
        }
      }

      function updatePreview() {
        const el = U.qs('.ob-preview', container);
        if (el) el.innerHTML = preview(state);
      }

      function draw() {
        const step = STEPS[idx];
        const pct = Math.round((idx / STEPS.length) * 100);
        const sub = step.key === 'height' ? (isImperial(state) ? 'In feet and inches.' : 'In centimetres.') : step.sub;
        container.innerHTML = '<div class="ob">' +
          '<div class="ob-main card">' +
          '<div class="ob-progress"><div class="ob-progress-bar" style="width:' + pct + '%"></div></div>' +
          '<div class="ob-steps">' + STEPS.map(function (s, i) {
            return '<span class="ob-step-dot' + (i < idx ? ' done' : i === idx ? ' current' : '') + '" title="' + U.esc(s.title) + '"></span>';
          }).join('') + '<span class="spacer"></span><span class="muted small">Step ' + (idx + 1) + ' of ' + STEPS.length + '</span></div>' +
          '<h1 class="ob-title">' + U.esc(step.title) + '</h1>' +
          (sub ? '<p class="muted">' + U.esc(sub) + '</p>' : '') +
          '<form class="ob-form" novalidate autocomplete="off">' + stepBody(step.key, state) + '</form>' +
          '<div class="ob-error" role="alert">' + (error ? U.esc(error) : '') + '</div>' +
          '<div class="ob-nav">' +
          (idx > 0 ? '<button class="btn btn-ghost" data-nav="back">← Back</button>' : '<a class="btn btn-ghost" href="#/dashboard">Skip for now</a>') +
          '<span class="spacer"></span>' +
          '<button class="btn btn-primary" data-nav="next">' + (idx === STEPS.length - 1 ? 'Finish ✓' : 'Continue →') + '</button>' +
          '</div></div>' +
          '<aside class="ob-preview card">' + preview(state) + '</aside>' +
          '</div>';
        const first = U.qs('.ob-form input:not([type=radio]):not([type=range])', container);
        if (first) setTimeout(function () { try { first.focus(); } catch (e) { /* ignore */ } }, 0);
      }

      function go(delta) {
        readInputs();
        if (delta > 0) {
          error = validate(STEPS[idx].key, state);
          if (error) {
            const el = U.qs('.ob-error', container);
            if (el) el.textContent = error;
            const form = U.qs('.ob-form', container);
            if (form) { form.classList.remove('ob-shake'); void form.offsetWidth; form.classList.add('ob-shake'); }
            return;
          }
          if (idx === STEPS.length - 1) return finish();
        }
        error = null;
        idx = U.clamp(idx + delta, 0, STEPS.length - 1);
        draw();
      }

      function finish() {
        const prev = FF.store.get('profile', null) || {};
        const profile = Object.assign({}, prev, {
          name: state.name || '',
          sex: state.sex,
          birthYear: Number(state.birthYear),
          heightCm: Number(state.heightCm),
          weightKg: Number(state.weightKg),
          activity: state.activity,
          goal: state.goal,
          units: state.units,
          proteinPct: Number(state.proteinPct),
          carbPct: Number(state.carbPct),
          fatPct: Number(state.fatPct)
        });
        delete profile.preset;
        try { profile.waterTargetMl = Math.round(FF.calc.waterTarget(profile)); } catch (e) { profile.waterTargetMl = 2500; }
        FF.store.set('profile', profile);
        // seed the body log with the starting weight if empty
        const log = FF.store.collection('bodyLog');
        if (!log.count()) log.add({ date: U.today(), weightKg: profile.weightKg, note: 'Starting weight' });
        FF.ui.toast('Profile saved — welcome' + (profile.name ? ', ' + profile.name : '') + '! 🎉', 'success');
        FF.router.navigate('/dashboard');
      }

      draw();

      unbinds.push(U.on(container, 'click', '[data-nav]', function (e, btn) {
        e.preventDefault();
        go(btn.dataset.nav === 'next' ? 1 : -1);
      }));

      unbinds.push(U.on(container, 'submit', '.ob-form', function (e) {
        e.preventDefault();
        go(1);
      }));

      // option cards: select visually and auto-advance on single-choice steps
      unbinds.push(U.on(container, 'change', '.ob-option input', function (e, input) {
        U.qsa('.ob-option', container).forEach(function (l) { l.classList.toggle('selected', l.contains(input) && input.checked); });
        readInputs();
        updatePreview();
        if (STEPS[idx].key === 'units') { draw(); return; }
        if (['sex', 'activity', 'goal'].indexOf(STEPS[idx].key) !== -1) setTimeout(function () { go(1); }, 220);
      }));

      unbinds.push(U.on(container, 'input', '.ob-form input', function (e, input) {
        if (input.type === 'radio') return;
        if (input.type === 'range') {
          // keep custom macros summing to 100 by adjusting the "last other" slider
          const key = input.name;
          state[key] = Number(input.value);
          const others = ['proteinPct', 'carbPct', 'fatPct'].filter(function (k) { return k !== key; });
          let rest = 100 - state[key];
          const adj = key === 'fatPct' ? 'carbPct' : 'fatPct';
          const fixed = others.filter(function (k) { return k !== adj; })[0];
          state[adj] = U.clamp(rest - state[fixed], 5, 80);
          if (state[key] + state[fixed] + state[adj] !== 100) state[fixed] = U.clamp(100 - state[key] - state[adj], 5, 80);
          ['proteinPct', 'carbPct', 'fatPct'].forEach(function (k) {
            const r = U.qs('input[name=' + k + ']', container);
            if (r && k !== key) r.value = state[k];
            const lbl = U.qs('[data-pct-label=' + k + ']', container);
            if (lbl) lbl.textContent = state[k] + '%';
          });
          const bar = U.qsa('.ob-split-bar span', container);
          if (bar.length === 3) {
            bar[0].style.width = state.proteinPct + '%';
            bar[1].style.width = state.carbPct + '%';
            bar[2].style.width = state.fatPct + '%';
          }
          const total = state.proteinPct + state.carbPct + state.fatPct;
          const t = U.qs('[data-total]', container);
          if (t) { t.textContent = 'Total: ' + total + '%'; t.className = 'small ' + (total === 100 ? 'muted' : 'ob-err-text'); }
          updatePreview();
          return;
        }
        readInputs();
        updatePreview();
        const errEl = U.qs('.ob-error', container);
        if (errEl && errEl.textContent) errEl.textContent = '';
      }));

      unbinds.push(U.on(container, 'click', '[data-preset]', function (e, btn) {
        const p = PRESETS.find(function (x) { return x.value === btn.dataset.preset; });
        if (!p) return;
        state.preset = p.value;
        if (p.p != null) { state.proteinPct = p.p; state.carbPct = p.c; state.fatPct = p.f; }
        error = null;
        draw();
      }));

      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });
})();
