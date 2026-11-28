/* FitFuel — health & fitness formulas (FF.calc) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const ACTIVITY = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  const GOAL_ADJUST = { lose: -500, maintain: 0, gain: 300 };

  const DEFAULT_PROFILE = {
    name: '',
    sex: 'male',
    birthYear: 1990,
    heightCm: 175,
    weightKg: 75,
    activity: 'moderate',
    goal: 'maintain',
    units: 'metric',
    calorieTarget: null,
    proteinPct: 30,
    carbPct: 40,
    fatPct: 30,
    waterTargetMl: null
  };

  function profile() {
    const p = FF.store.get('profile', null);
    const merged = Object.assign({}, DEFAULT_PROFILE, p || {});
    // Latest weigh-in overrides the profile weight.
    const log = FF.store.get('bodyLog', []);
    if (log.length) {
      const latest = FF.utils.sortBy(log, 'date', true)[0];
      if (latest && latest.weightKg) merged.weightKg = latest.weightKg;
    }
    merged.exists = !!p;
    return merged;
  }

  function age(p) {
    const prof = p || profile();
    return new Date().getFullYear() - (prof.birthYear || DEFAULT_PROFILE.birthYear);
  }

  function bmi(kg, cm) {
    if (!kg || !cm) return 0;
    const m = cm / 100;
    return kg / (m * m);
  }

  function bmiCategory(value) {
    if (!value) return { label: 'Unknown', kind: 'info' };
    if (value < 18.5) return { label: 'Underweight', kind: 'warn' };
    if (value < 25) return { label: 'Healthy', kind: 'success' };
    if (value < 30) return { label: 'Overweight', kind: 'warn' };
    return { label: 'Obese', kind: 'danger' };
  }

  /** Mifflin–St Jeor */
  function bmr(p) {
    const prof = p || profile();
    const base = 10 * prof.weightKg + 6.25 * prof.heightCm - 5 * age(prof);
    return Math.round(prof.sex === 'female' ? base - 161 : base + 5);
  }

  function tdee(p) {
    const prof = p || profile();
    return Math.round(bmr(prof) * (ACTIVITY[prof.activity] || 1.55));
  }

  function calorieTarget(p) {
    const prof = p || profile();
    if (prof.calorieTarget) return Math.round(prof.calorieTarget);
    const floor = prof.sex === 'female' ? 1200 : 1500;
    return Math.max(floor, tdee(prof) + (GOAL_ADJUST[prof.goal] || 0));
  }

  function macroTargets(p) {
    const prof = p || profile();
    const kcal = calorieTarget(prof);
    const total = (prof.proteinPct + prof.carbPct + prof.fatPct) || 100;
    return {
      kcal: kcal,
      protein: Math.round((kcal * prof.proteinPct / total) / 4),
      carbs: Math.round((kcal * prof.carbPct / total) / 4),
      fat: Math.round((kcal * prof.fatPct / total) / 9)
    };
  }

  function waterTarget(p) {
    const prof = p || profile();
    if (prof.waterTargetMl) return prof.waterTargetMl;
    const extra = { sedentary: 0, light: 250, moderate: 500, active: 750, very_active: 1000 }[prof.activity] || 0;
    return Math.round((prof.weightKg * 33 + extra) / 50) * 50;
  }

  /** Epley for reps > 1; exact for single */
  function oneRepMax(weight, reps) {
    if (!weight || !reps) return 0;
    if (reps === 1) return weight;
    return weight * (1 + reps / 30);
  }

  function bodyFatNavy(o) {
    const h = o.heightCm;
    const neck = o.neckCm;
    const waist = o.waistCm;
    if (!h || !neck || !waist) return 0;
    let bf;
    if (o.sex === 'female') {
      if (!o.hipCm) return 0;
      bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + o.hipCm - neck) + 0.221 * Math.log10(h)) - 450;
    } else {
      bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
    }
    return FF.utils.clamp(bf, 2, 70);
  }

  /** Devine formula */
  function idealWeight(cm, sex) {
    const inches = cm / 2.54;
    const over = Math.max(0, inches - 60);
    return (sex === 'female' ? 45.5 : 50) + 2.3 * over;
  }

  function kgToLb(kg) { return kg * 2.20462; }
  function lbToKg(lb) { return lb / 2.20462; }
  function cmToIn(cm) { return cm / 2.54; }
  function inToCm(inch) { return inch * 2.54; }

  function units() {
    const p = FF.store.get('profile', null);
    return (p && p.units) || 'metric';
  }

  function fmtWeight(kg, u, decimals) {
    if (kg == null || isNaN(kg)) return '–';
    const unit = u || units();
    const d = decimals == null ? 1 : decimals;
    const v = FF.utils.round(unit === 'imperial' ? kgToLb(kg) : kg, d);
    const shown = FF.utils.fmtNum(v, Number.isInteger(v) ? 0 : d);
    return shown + (unit === 'imperial' ? ' lb' : ' kg');
  }

  /** Display value (number) for a kg weight in the user's units. */
  function displayWeight(kg, u) {
    const unit = u || units();
    return unit === 'imperial' ? FF.utils.round(kgToLb(kg), 1) : FF.utils.round(kg, 1);
  }

  /** Parse a user-entered weight in their units back to kg. */
  function inputWeight(value, u) {
    const unit = u || units();
    const n = Number(value) || 0;
    return unit === 'imperial' ? lbToKg(n) : n;
  }

  function weightUnit(u) {
    return (u || units()) === 'imperial' ? 'lb' : 'kg';
  }

  function fmtHeight(cm, u) {
    if (!cm) return '–';
    if ((u || units()) === 'imperial') {
      const totalIn = Math.round(cmToIn(cm));
      return Math.floor(totalIn / 12) + '′ ' + (totalIn % 12) + '″';
    }
    return Math.round(cm) + ' cm';
  }

  function volume(workout) {
    return FF.utils.sum((workout && workout.exercises) || [], function (ex) {
      return FF.utils.sum(ex.sets || [], function (s) {
        return s.done === false ? 0 : (Number(s.reps) || 0) * (Number(s.weight) || 0);
      });
    });
  }

  function caloriesBurned(met, kg, minutes) {
    return Math.round((met || 0) * 3.5 * (kg || 0) / 200 * (minutes || 0));
  }

  function workoutCalories(workout, kg) {
    const w = kg || profile().weightKg;
    const exs = (workout && workout.exercises) || [];
    let met = 5;
    if (exs.length && FF.data && FF.data.exerciseById) {
      met = FF.utils.avg(exs, function (e) {
        const def = FF.data.exerciseById(e.exerciseId);
        return def && def.met ? def.met : 5;
      });
    }
    return caloriesBurned(met, w, workout.durationMin || 45);
  }

  function dayTotals(date) {
    const entries = FF.store.collection('foodLog').where(function (e) { return e.date === date; });
    return {
      kcal: Math.round(FF.utils.sum(entries, function (e) { return e.kcal; })),
      protein: FF.utils.round(FF.utils.sum(entries, function (e) { return e.protein; }), 1),
      carbs: FF.utils.round(FF.utils.sum(entries, function (e) { return e.carbs; }), 1),
      fat: FF.utils.round(FF.utils.sum(entries, function (e) { return e.fat; }), 1),
      count: entries.length
    };
  }

  function macroCalories(m) {
    return (m.protein || 0) * 4 + (m.carbs || 0) * 4 + (m.fat || 0) * 9;
  }

  function streak(dates) {
    const set = new Set(dates);
    let d = FF.utils.today();
    if (!set.has(d)) d = FF.utils.addDays(d, -1);
    let n = 0;
    while (set.has(d)) {
      n++;
      d = FF.utils.addDays(d, -1);
    }
    return n;
  }

  FF.calc = {
    ACTIVITY: ACTIVITY,
    GOAL_ADJUST: GOAL_ADJUST,
    DEFAULT_PROFILE: DEFAULT_PROFILE,
    profile: profile,
    age: age,
    bmi: bmi,
    bmiCategory: bmiCategory,
    bmr: bmr,
    tdee: tdee,
    calorieTarget: calorieTarget,
    macroTargets: macroTargets,
    waterTarget: waterTarget,
    oneRepMax: oneRepMax,
    bodyFatNavy: bodyFatNavy,
    idealWeight: idealWeight,
    kgToLb: kgToLb,
    lbToKg: lbToKg,
    cmToIn: cmToIn,
    inToCm: inToCm,
    units: units,
    fmtWeight: fmtWeight,
    displayWeight: displayWeight,
    inputWeight: inputWeight,
    weightUnit: weightUnit,
    fmtHeight: fmtHeight,
    volume: volume,
    caloriesBurned: caloriesBurned,
    workoutCalories: workoutCalories,
    dayTotals: dayTotals,
    macroCalories: macroCalories,
    streak: streak
  };
})();
