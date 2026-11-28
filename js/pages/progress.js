/* FitFuel — Progress pages
 *   '/progress'          body weight & measurements log with charts and stats
 *   '/progress/strength' estimated 1RM progress, weekly volume and PR table
 */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;

  // completed workouts only (unfinished live sessions carry inProgress:true)
  function finishedWorkouts() {
    return FF.store.collection('workouts').where(function (w) { return w && !w.inProgress; });
  }
  const RANGES = [
    { key: '30', label: '30 d' },
    { key: '90', label: '90 d' },
    { key: '180', label: '6 mo' },
    { key: '365', label: '1 yr' },
    { key: 'all', label: 'All' }
  ];
  const MEASUREMENTS = [
    { key: 'waistCm', label: 'Waist', color: '#f59e0b' },
    { key: 'chestCm', label: 'Chest', color: '#3b82f6' },
    { key: 'hipsCm', label: 'Hips', color: '#ec4899' },
    { key: 'armCm', label: 'Arm', color: '#10b981' },
    { key: 'thighCm', label: 'Thigh', color: '#8b5cf6' }
  ];
  const PER_PAGE = 12;

  // page-level UI state survives re-renders within the session
  const ui = { range: '90', page: 1, exercise: null, metric: 'e1rm' };

  /* ---------- helpers ---------- */

  function profile() {
    if (FF.calc && FF.calc.profile) return FF.calc.profile();
    return FF.store.get('profile', null) || { units: 'metric' };
  }
  function imperial() { return profile().units === 'imperial'; }
  function wUnit() { return imperial() ? 'lb' : 'kg'; }
  function lUnit() { return imperial() ? 'in' : 'cm'; }
  function toDispW(kg) { return imperial() ? FF.calc.kgToLb(kg) : kg; }
  function fromDispW(v) { return imperial() ? FF.calc.lbToKg(v) : v; }
  function toDispL(cm) { return imperial() ? FF.calc.cmToIn(cm) : cm; }
  function fromDispL(v) { return imperial() ? FF.calc.inToCm(v) : v; }
  function fmtW(kg) { return kg == null || isNaN(kg) ? '–' : FF.calc.fmtWeight(kg, profile().units); }
  function fmtL(cm) { return cm ? U.fmtNum(toDispL(cm), 1) + ' ' + lUnit() : '–'; }
  function color(name, fb) { return (FF.charts && FF.charts.colors && FF.charts.colors[name]) || fb; }
  function settings() { return Object.assign({ weekStart: 1 }, FF.store.get('settings', {}) || {}); }

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { console.warn('[progress]', e); return fallback; }
  }

  function exName(id) {
    const ex = FF.data && FF.data.exerciseById ? FF.data.exerciseById(id) : null;
    return ex ? ex.name : U.titleCase(String(id || 'Exercise'));
  }

  function oneRM(w, r) {
    if (FF.calc && FF.calc.oneRepMax) return FF.calc.oneRepMax(w, r);
    return r === 1 ? w : w * (1 + r / 30);
  }

  function subNav(active) {
    return '<div class="tabs pr-subnav">' +
      '<a class="tab' + (active === 'body' ? ' active' : '') + '" href="#/progress">⚖️ Body</a>' +
      '<a class="tab' + (active === 'strength' ? ' active' : '') + '" href="#/progress/strength">🏋️ Strength</a>' +
      '</div>';
  }

  function sortedLog() {
    return U.sortBy(FF.store.collection('bodyLog').all(), 'date');
  }

  function inRange(list) {
    if (ui.range === 'all') return list;
    const since = U.addDays(U.today(), -Number(ui.range));
    return list.filter(function (e) { return e.date >= since; });
  }

  // time-based trailing moving average (entries within the previous `days` days)
  function movingAvg(entries, key, days) {
    return entries.map(function (e) {
      const from = U.addDays(e.date, -(days - 1));
      const win = entries.filter(function (x) { return x.date >= from && x.date <= e.date && x[key] > 0; });
      return win.length ? U.avg(win, function (x) { return x[key]; }) : null;
    });
  }

  // least-squares slope in units/day
  function slopePerDay(entries, key) {
    const pts = entries.filter(function (e) { return e[key] > 0; });
    if (pts.length < 2) return 0;
    const x0 = pts[0].date;
    const xs = pts.map(function (p) { return U.daysBetween(x0, p.date); });
    const ys = pts.map(function (p) { return p[key]; });
    const mx = U.avg(xs), my = U.avg(ys);
    let num = 0, den = 0;
    for (let i = 0; i < xs.length; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
    return den ? num / den : 0;
  }

  function weightGoal() {
    const g = FF.store.collection('goals').where(function (x) { return x.type === 'weight' && !x.done && !x.archived && x.target > 0; });
    return g.length ? g[g.length - 1] : null;
  }

  function signed(n, decimals) {
    const v = U.round(n, decimals == null ? 1 : decimals);
    return (v > 0 ? '+' : v < 0 ? '−' : '±') + U.fmtNum(Math.abs(v), decimals == null ? 1 : decimals);
  }

  /* ---------- body entry modal ---------- */

  function entryModal(existing) {
    const e = existing || {};
    const last = sortedLog().filter(function (x) { return x.weightKg > 0; }).pop();
    const wVal = e.weightKg ? U.round(toDispW(e.weightKg), 1) : last ? U.round(toDispW(last.weightKg), 1) : '';
    const num = function (name, label, val, step, min, max) {
      return FF.ui.field(label, '<input class="input" type="number" name="' + name + '" step="' + step + '" min="' + min + '" max="' + max + '" value="' + (val == null || val === '' ? '' : val) + '">');
    };
    const body = '<form class="pr-form" novalidate>' +
      '<div class="grid grid-2 gap-2">' +
      FF.ui.field('Date', '<input class="input" type="date" name="date" required max="' + U.today() + '" value="' + (e.date || U.today()) + '">') +
      num('weight', 'Weight (' + wUnit() + ')', wVal, 0.1, 20, 700) +
      num('bodyFatPct', 'Body fat %', e.bodyFatPct, 0.1, 2, 70) +
      MEASUREMENTS.map(function (m) {
        return num(m.key, m.label + ' (' + lUnit() + ')', e[m.key] ? U.round(toDispL(e[m.key]), 1) : '', 0.1, 1, 300);
      }).join('') +
      '</div>' +
      FF.ui.field('Note', '<input class="input" name="note" maxlength="140" value="' + U.esc(e.note || '') + '" placeholder="Optional">') +
      '</form>';
    FF.ui.modal({
      title: existing ? 'Edit entry' : 'New body entry',
      size: 'md',
      body: body,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        {
          label: 'Save', kind: 'primary', onClick: function (el) {
            const d = U.formToObject(U.qs('form', el));
            if (!d.date) { FF.ui.toast('Pick a date', 'warn'); return false; }
            const hasAny = d.weight || d.bodyFatPct || MEASUREMENTS.some(function (m) { return d[m.key]; });
            if (!hasAny) { FF.ui.toast('Enter at least one value', 'warn'); return false; }
            if (d.weight && (d.weight < 20 || d.weight > 700)) { FF.ui.toast('Weight looks off', 'warn'); return false; }
            const rec = {
              date: d.date,
              weightKg: d.weight ? U.round(fromDispW(d.weight), 2) : null,
              bodyFatPct: d.bodyFatPct || null,
              note: d.note || ''
            };
            MEASUREMENTS.forEach(function (m) { rec[m.key] = d[m.key] ? U.round(fromDispL(d[m.key]), 1) : null; });
            const coll = FF.store.collection('bodyLog');
            if (existing) {
              coll.update(existing.id, rec);
            } else {
              const same = coll.where(function (x) { return x.date === d.date; })[0];
              if (same) {
                // merge into the existing entry for that day, keeping its other values
                const merged = {};
                Object.keys(rec).forEach(function (k) { if (rec[k] != null && rec[k] !== '') merged[k] = rec[k]; });
                coll.update(same.id, merged);
              } else coll.add(rec);
            }
            syncProfileWeight();
            FF.ui.toast('Entry saved', 'success');
          }
        }
      ]
    });
  }

  function syncProfileWeight() {
    const p = FF.store.get('profile', null);
    const latest = sortedLog().filter(function (x) { return x.weightKg > 0; }).pop();
    if (p && latest && p.weightKg !== latest.weightKg) FF.store.set('profile', Object.assign({}, p, { weightKg: latest.weightKg }));
  }

  /* ---------- body page sections ---------- */

  function statsRow(all, ranged) {
    const ws = all.filter(function (e) { return e.weightKg > 0; });
    const wr = ranged.filter(function (e) { return e.weightKg > 0; });
    if (!ws.length) return '';
    const first = ws[0], latest = ws[ws.length - 1];
    const rStart = wr.length ? wr[0] : latest;
    const rate = slopePerDay(wr.length >= 2 ? wr : ws, 'weightKg') * 7;
    const goal = weightGoal();
    const toGoal = goal ? goal.target - latest.weightKg : null;
    const low = Math.min.apply(null, wr.length ? wr.map(function (e) { return e.weightKg; }) : [latest.weightKg]);
    const high = Math.max.apply(null, wr.length ? wr.map(function (e) { return e.weightKg; }) : [latest.weightKg]);
    let eta = '';
    if (goal && rate && Math.sign(rate) === Math.sign(toGoal) && Math.abs(toGoal) > 0.1) {
      const weeks = Math.abs(toGoal / rate);
      if (weeks < 260) eta = 'ETA ' + U.fmtDate(U.addDays(U.today(), Math.round(weeks * 7)), 'full');
    }
    return '<div class="grid grid-4 gap-2 pr-stats">' +
      FF.ui.stat('Current', fmtW(latest.weightKg), U.relativeDate(latest.date), '⚖️') +
      FF.ui.stat('Since start', signed(toDispW(latest.weightKg - first.weightKg)) + ' ' + wUnit(), 'from ' + fmtW(first.weightKg) + ' · ' + U.fmtDate(first.date, 'full'), '📍') +
      FF.ui.stat('In range', signed(toDispW(latest.weightKg - rStart.weightKg)) + ' ' + wUnit(), 'low ' + fmtW(low) + ' · high ' + fmtW(high), '📊') +
      FF.ui.stat('Weekly rate', signed(toDispW(rate), 2) + ' ' + wUnit(), goal ? (Math.abs(toGoal) < 0.1 ? 'Goal reached 🎉' : U.fmtNum(Math.abs(toDispW(toGoal)), 1) + ' ' + wUnit() + ' to goal' + (eta ? ' · ' + eta : '')) : 'trend over range', '📈') +
      '</div>';
  }

  function bmiCard(all) {
    const p = profile();
    const latest = all.filter(function (e) { return e.weightKg > 0; }).pop();
    const kg = latest ? latest.weightKg : p.weightKg;
    if (!kg || !p.heightCm) {
      return FF.ui.card('BMI', '<p class="muted">Add your height in <a href="#/settings">Settings</a> to see your BMI.</p>', '', 'pr-bmi');
    }
    const bmi = safe(function () { return FF.calc.bmi(kg, p.heightCm); }, kg / Math.pow(p.heightCm / 100, 2));
    const cat = (function (c) { return c && typeof c === 'object' ? c.label : (c || ''); })(safe(function () { return FF.calc.bmiCategory(bmi); }, ''));
    const pos = U.clamp((bmi - 15) / (40 - 15) * 100, 0, 100);
    const hMin = 18.5 * Math.pow(p.heightCm / 100, 2);
    const hMax = 24.9 * Math.pow(p.heightCm / 100, 2);
    const body = '<div class="pr-bmi-top"><div class="pr-bmi-val">' + U.fmtNum(bmi, 1) + '</div>' +
      '<div><div class="pr-bmi-cat">' + U.esc(cat) + '</div><div class="muted small">at ' + fmtW(kg) + ' · ' + U.esc(FF.calc.fmtHeight(p.heightCm, p.units)) + '</div></div></div>' +
      '<div class="pr-bmi-scale"><span class="seg under"></span><span class="seg normal"></span><span class="seg over"></span><span class="seg obese"></span>' +
      '<span class="pr-bmi-marker" style="left:' + pos + '%"></span></div>' +
      '<div class="pr-bmi-labels small muted"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>' +
      '<p class="small muted mt-2">Healthy range for your height: <strong>' + fmtW(hMin) + ' – ' + fmtW(hMax) + '</strong>. ' +
      'BMI doesn\'t distinguish muscle from fat — use it alongside body fat % and measurements.</p>';
    return FF.ui.card('BMI', body, '', 'pr-bmi');
  }

  function latestMeasurementsCard(all) {
    const rows = MEASUREMENTS.map(function (m) {
      const vals = all.filter(function (e) { return e[m.key] > 0; });
      if (!vals.length) return '';
      const last = vals[vals.length - 1], first = vals[0];
      const diff = toDispL(last[m.key] - first[m.key]);
      return '<tr><td><span class="pr-dot" style="background:' + m.color + '"></span>' + m.label + '</td>' +
        '<td class="text-right">' + fmtL(last[m.key]) + '</td>' +
        '<td class="text-right ' + (diff < 0 ? 'pr-down' : diff > 0 ? 'pr-up' : '') + '">' + (vals.length > 1 ? signed(diff) : '–') + '</td></tr>';
    }).join('');
    const bf = all.filter(function (e) { return e.bodyFatPct > 0; });
    const bfRow = bf.length ? '<tr><td><span class="pr-dot" style="background:var(--warn)"></span>Body fat</td><td class="text-right">' +
      U.fmtNum(bf[bf.length - 1].bodyFatPct, 1) + '%</td><td class="text-right">' + (bf.length > 1 ? signed(bf[bf.length - 1].bodyFatPct - bf[0].bodyFatPct) : '–') + '</td></tr>' : '';
    if (!rows && !bfRow) {
      return FF.ui.card('Measurements', '<p class="muted small">No measurements logged yet. Add waist, chest, hips, arms or thighs to an entry to track them here.</p>', '', 'pr-meas');
    }
    return FF.ui.card('Measurements', '<table class="table pr-meas-table"><thead><tr><th></th><th class="text-right">Latest</th><th class="text-right">Change</th></tr></thead><tbody>' +
      bfRow + rows + '</tbody></table>', '', 'pr-meas');
  }

  function historyTable(all) {
    const desc = all.slice().reverse();
    if (!desc.length) return '';
    const pg = U.paginate(desc, ui.page, PER_PAGE);
    ui.page = pg.page;
    const rows = pg.items.map(function (e) {
      const idx = all.indexOf(e);
      const prev = all.slice(0, idx).filter(function (x) { return x.weightKg > 0; }).pop();
      const delta = e.weightKg && prev ? toDispW(e.weightKg - prev.weightKg) : null;
      const meas = MEASUREMENTS.filter(function (m) { return e[m.key]; }).map(function (m) { return m.label + ' ' + fmtL(e[m.key]); }).join(', ');
      return '<tr>' +
        '<td><strong>' + U.fmtDate(e.date, 'medium') + '</strong><div class="muted small">' + U.fmtDate(e.date, 'full').split(', ')[1] + '</div></td>' +
        '<td class="text-right">' + (e.weightKg ? fmtW(e.weightKg) : '–') + '</td>' +
        '<td class="text-right hide-mobile ' + (delta < 0 ? 'pr-down' : delta > 0 ? 'pr-up' : '') + '">' + (delta == null ? '' : signed(delta)) + '</td>' +
        '<td class="text-right hide-mobile">' + (e.bodyFatPct ? U.fmtNum(e.bodyFatPct, 1) + '%' : '–') + '</td>' +
        '<td class="hide-mobile small">' + U.esc(meas) + (e.note ? '<div class="muted">' + U.esc(e.note) + '</div>' : '') + '</td>' +
        '<td class="text-right pr-actions"><button class="btn btn-icon btn-sm btn-ghost" data-edit="' + U.esc(e.id) + '" title="Edit" aria-label="Edit">✏️</button>' +
        '<button class="btn btn-icon btn-sm btn-ghost" data-del="' + U.esc(e.id) + '" title="Delete" aria-label="Delete">🗑️</button></td>' +
        '</tr>';
    }).join('');
    const pager = pg.total > 1 ? '<div class="row gap-1 pr-pager"><button class="btn btn-sm btn-ghost" data-page="' + (pg.page - 1) + '"' + (pg.page <= 1 ? ' disabled' : '') + '>‹ Prev</button>' +
      '<span class="muted small">Page ' + pg.page + ' of ' + pg.total + '</span>' +
      '<button class="btn btn-sm btn-ghost" data-page="' + (pg.page + 1) + '"' + (pg.page >= pg.total ? ' disabled' : '') + '>Next ›</button></div>' : '';
    return FF.ui.card('History (' + all.length + ')', '<div class="pr-table-wrap"><table class="table pr-table"><thead><tr>' +
      '<th>Date</th><th class="text-right">Weight</th><th class="text-right hide-mobile">Δ</th><th class="text-right hide-mobile">BF</th><th class="hide-mobile">Measurements</th><th></th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' + pager,
      '<button class="btn btn-sm btn-ghost" data-export-csv>Export CSV</button>', 'pr-history');
  }

  function rangeChips() {
    return '<div class="chips pr-range">' + RANGES.map(function (r) {
      return '<button class="chip' + (ui.range === r.key ? ' active' : '') + '" data-range="' + r.key + '">' + r.label + '</button>';
    }).join('') + '</div>';
  }

  function drawBodyCharts(container, ranged) {
    if (!FF.charts) return;
    const ws = ranged.filter(function (e) { return e.weightKg > 0; });
    const wc = U.qs('[data-chart=weight]', container);
    if (wc && ws.length) {
      const goal = weightGoal();
      const ma = movingAvg(ws, 'weightKg', 7);
      safe(function () {
        FF.charts.line(wc, {
          labels: ws.map(function (e) { return U.fmtDate(e.date, 'short'); }),
          series: [
            { name: 'Weight', data: ws.map(function (e) { return U.round(toDispW(e.weightKg), 1); }), color: color('primary', '#4f46e5') },
            { name: '7-day avg', data: ma.map(function (v) { return v == null ? null : U.round(toDispW(v), 1); }), color: color('secondary', '#2563eb') }
          ],
          goal: goal ? U.round(toDispW(goal.target), 1) : undefined,
          unit: wUnit()
        });
      });
    }
    const bf = ranged.filter(function (e) { return e.bodyFatPct > 0; });
    const bc = U.qs('[data-chart=bodyfat]', container);
    if (bc && bf.length) {
      safe(function () {
        FF.charts.line(bc, {
          labels: bf.map(function (e) { return U.fmtDate(e.date, 'short'); }),
          series: [{ name: 'Body fat', data: bf.map(function (e) { return e.bodyFatPct; }), color: color('fat', '#f59e0b') }],
          unit: '%'
        });
      });
    }
    const mc = U.qs('[data-chart=measurements]', container);
    const mEntries = ranged.filter(function (e) { return MEASUREMENTS.some(function (m) { return e[m.key] > 0; }); });
    if (mc && mEntries.length) {
      const series = MEASUREMENTS.filter(function (m) { return mEntries.some(function (e) { return e[m.key] > 0; }); }).map(function (m) {
        // carry values forward so the chart never sees gaps
        let lastVal = (mEntries.find(function (e) { return e[m.key] > 0; }) || {})[m.key];
        return {
          name: m.label,
          color: m.color,
          data: mEntries.map(function (e) {
            if (e[m.key] > 0) lastVal = e[m.key];
            return U.round(toDispL(lastVal), 1);
          })
        };
      });
      safe(function () {
        FF.charts.line(mc, { labels: mEntries.map(function (e) { return U.fmtDate(e.date, 'short'); }), series: series, unit: lUnit() });
      });
    }
  }

  function exportCsv(all) {
    const cols = ['date', 'weight_' + wUnit(), 'body_fat_pct'].concat(MEASUREMENTS.map(function (m) { return m.label.toLowerCase() + '_' + lUnit(); }), ['note']);
    const lines = [cols.join(',')].concat(all.map(function (e) {
      return [e.date, e.weightKg ? U.round(toDispW(e.weightKg), 1) : '', e.bodyFatPct || '']
        .concat(MEASUREMENTS.map(function (m) { return e[m.key] ? U.round(toDispL(e[m.key]), 1) : ''; }),
          ['"' + String(e.note || '').replace(/"/g, '""') + '"']).join(',');
    }));
    U.downloadFile('fitfuel-body-log-' + U.today() + '.csv', lines.join('\n'), 'text/csv');
  }

  function paintBody(container) {
    const all = sortedLog();
    const ranged = inRange(all);
    const header = FF.ui.pageHeader('Progress', 'Body weight, composition and measurements',
      '<button class="btn btn-primary" data-add>＋ New entry</button>');
    if (!all.length) {
      container.innerHTML = '<div class="pr">' + header + subNav('body') +
        FF.ui.empty('⚖️', 'No body data yet', 'Log your weight and measurements regularly to see trends, rates of change and your BMI.',
          '<button class="btn btn-primary" data-add>Log first entry</button>') +
        '<div class="mt-3">' + bmiCard(all) + '</div></div>';
      return;
    }
    const hasBf = ranged.some(function (e) { return e.bodyFatPct > 0; });
    const hasM = ranged.some(function (e) { return MEASUREMENTS.some(function (m) { return e[m.key] > 0; }); });
    const weightCount = ranged.filter(function (e) { return e.weightKg > 0; }).length;
    container.innerHTML = '<div class="pr">' + header + subNav('body') +
      statsRow(all, ranged) +
      FF.ui.card('Weight', weightCount
        ? '<canvas class="pr-chart pr-chart-lg" height="280" data-chart="weight"></canvas><div class="pr-legend small muted">' +
          '<span>7-day average smooths out daily water-weight swings.</span>' +
          (weightGoal() ? '<span><i class="pr-goal-swatch"></i>Goal ' + fmtW(weightGoal().target) + '</span>' : '') + '</div>'
        : '<p class="muted">No weigh-ins in this range.</p>', rangeChips(), 'pr-weight-card') +
      '<div class="grid grid-2 gap-3 mt-3">' +
      FF.ui.card('Body fat %', hasBf ? '<canvas class="pr-chart" height="200" data-chart="bodyfat"></canvas>' : '<p class="muted small">No body fat readings in this range. Try the <a href="#/calculators?tab=bodyfat">body fat calculator</a>.</p>') +
      FF.ui.card('Measurements (' + lUnit() + ')', hasM ? '<canvas class="pr-chart" height="200" data-chart="measurements"></canvas>' : '<p class="muted small">No measurements in this range.</p>') +
      '</div>' +
      '<div class="grid grid-2 gap-3 mt-3">' + bmiCard(all) + latestMeasurementsCard(all) + '</div>' +
      '<div class="mt-3">' + historyTable(all) + '</div>' +
      '</div>';
    drawBodyCharts(container, ranged);
  }

  /* ---------- strength ---------- */

  function strengthData() {
    const workouts = U.sortBy(finishedWorkouts(), 'date');
    const perEx = {};
    workouts.forEach(function (w) {
      (w.exercises || []).forEach(function (ex) {
        if (!ex.exerciseId) return;
        let best = null, heaviest = null, vol = 0, sets = 0;
        (ex.sets || []).forEach(function (s) {
          if (s.done === false) return;
          const wt = Number(s.weight) || 0, r = Number(s.reps) || 0;
          if (!r) return;
          sets++;
          vol += wt * r;
          if (!wt) return;
          const e1 = oneRM(wt, r);
          if (!best || e1 > best.e1rm) best = { e1rm: e1, weight: wt, reps: r };
          if (!heaviest || wt > heaviest.weight || (wt === heaviest.weight && r > heaviest.reps)) heaviest = { weight: wt, reps: r };
        });
        if (!sets) return;
        (perEx[ex.exerciseId] = perEx[ex.exerciseId] || []).push({
          date: w.date, workoutId: w.id, e1rm: best ? best.e1rm : 0, bestSet: best, heaviest: heaviest, volume: vol, sets: sets
        });
      });
    });
    return { workouts: workouts, perEx: perEx };
  }

  function prRows(perEx) {
    return Object.keys(perEx).map(function (id) {
      const sessions = perEx[id];
      let bestE = null, bestW = null, bestVol = null, prs = [];
      let running = 0;
      sessions.forEach(function (s) {
        if (s.e1rm > running) {
          if (running > 0) prs.push({ date: s.date, e1rm: s.e1rm, prev: running });
          running = s.e1rm;
        }
        if (s.e1rm && (!bestE || s.e1rm > bestE.e1rm)) bestE = s;
        if (s.heaviest && (!bestW || s.heaviest.weight > bestW.heaviest.weight)) bestW = s;
        if (!bestVol || s.volume > bestVol.volume) bestVol = s;
      });
      return { id: id, name: exName(id), sessions: sessions, bestE: bestE, bestW: bestW, bestVol: bestVol, prs: prs };
    }).filter(function (r) { return r.bestE || r.bestVol; });
  }

  function weeklyVolume(workouts, weeks) {
    const ws = settings().weekStart;
    const thisWeek = U.startOfWeek(U.today(), ws);
    const starts = [];
    for (let i = weeks - 1; i >= 0; i--) starts.push(U.addDays(thisWeek, -7 * i));
    const vol = starts.map(function () { return 0; });
    const count = starts.map(function () { return 0; });
    workouts.forEach(function (w) {
      const s = U.startOfWeek(w.date, ws);
      const i = starts.indexOf(s);
      if (i === -1) return;
      count[i]++;
      vol[i] += safe(function () { return FF.calc.volume(w); }, 0) || 0;
    });
    return { starts: starts, vol: vol, count: count };
  }

  function paintStrength(container) {
    const d = strengthData();
    const rows = U.sortBy(prRows(d.perEx), function (r) { return r.sessions.length; }, true);
    const header = FF.ui.pageHeader('Strength progress', 'Estimated 1RM trends, weekly volume and personal records',
      '<a class="btn btn-primary" href="#/workouts/new">＋ Log workout</a>');
    if (!rows.length) {
      container.innerHTML = '<div class="pr">' + header + subNav('strength') +
        FF.ui.empty('🏋️', 'No strength data yet', 'Log workouts with weights and reps to see your estimated one-rep max and PRs here.',
          '<a class="btn btn-primary" href="#/workouts/new">Start a workout</a>') + '</div>';
      return;
    }
    const withE = rows.filter(function (r) { return r.bestE; });
    if (!ui.exercise || !d.perEx[ui.exercise]) ui.exercise = (withE[0] || rows[0]).id;
    const sel = rows.find(function (r) { return r.id === ui.exercise; });
    const vw = weeklyVolume(d.workouts, 12);
    const recentPRs = [];
    rows.forEach(function (r) {
      r.prs.forEach(function (p) { if (p.date >= U.addDays(U.today(), -30)) recentPRs.push({ name: r.name, id: r.id, date: p.date, e1rm: p.e1rm, prev: p.prev }); });
    });
    recentPRs.sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    const totalVol = U.sum(d.workouts, function (w) { return safe(function () { return FF.calc.volume(w); }, 0); });
    const last4 = U.sum(vw.vol.slice(-4)), prev4 = U.sum(vw.vol.slice(-8, -4));
    const volChange = prev4 ? (last4 - prev4) / prev4 * 100 : null;

    const selStats = sel ? (function () {
      const s = sel.sessions.filter(function (x) { return x.e1rm; });
      if (!s.length) return '<p class="muted small">No weighted sets for this exercise.</p>';
      const first = s[0], last = s[s.length - 1];
      const pct = first.e1rm ? (sel.bestE.e1rm - first.e1rm) / first.e1rm * 100 : 0;
      return '<div class="pr-ex-stats">' +
        '<div><span class="muted small">Best e1RM</span><strong>' + fmtW(sel.bestE.e1rm) + '</strong><span class="muted small">' + U.fmtDate(sel.bestE.date, 'full') + '</span></div>' +
        '<div><span class="muted small">Latest e1RM</span><strong>' + fmtW(last.e1rm) + '</strong><span class="muted small">' + U.relativeDate(last.date) + '</span></div>' +
        '<div><span class="muted small">Progress</span><strong class="' + (pct >= 0 ? 'pr-up-good' : 'pr-down') + '">' + signed(pct, 1) + '%</strong><span class="muted small">since ' + U.fmtDate(first.date, 'short') + '</span></div>' +
        '<div><span class="muted small">Sessions</span><strong>' + sel.sessions.length + '</strong><span class="muted small">' + U.pluralize(U.sum(sel.sessions, function (x) { return x.sets; }), 'set') + '</span></div>' +
        '</div>';
    })() : '';

    const options = rows.map(function (r) { return { value: r.id, label: r.name + ' (' + r.sessions.length + ')' }; });
    const metricChips = '<div class="chips">' + [['e1rm', 'Est. 1RM'], ['heaviest', 'Top weight'], ['volume', 'Volume']].map(function (m) {
      return '<button class="chip' + (ui.metric === m[0] ? ' active' : '') + '" data-metric="' + m[0] + '">' + m[1] + '</button>';
    }).join('') + '</div>';

    const prTable = '<div class="pr-table-wrap"><table class="table pr-pr-table"><thead><tr>' +
      '<th>Exercise</th><th class="text-right">Best e1RM</th><th class="text-right hide-mobile">Heaviest set</th><th class="text-right hide-mobile">Best volume</th><th class="text-right">Sessions</th>' +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr class="' + (r.id === ui.exercise ? 'pr-row-active' : '') + '" data-pick="' + U.esc(r.id) + '">' +
          '<td><strong>' + U.esc(r.name) + '</strong>' + (r.prs.length && r.prs[r.prs.length - 1].date >= U.addDays(U.today(), -14) ? ' ' + FF.ui.badge('New PR', 'success') : '') + '</td>' +
          '<td class="text-right">' + (r.bestE ? fmtW(r.bestE.e1rm) + '<div class="muted small">' + U.fmtDate(r.bestE.date, 'short') + '</div>' : '–') + '</td>' +
          '<td class="text-right hide-mobile">' + (r.bestW ? fmtW(r.bestW.heaviest.weight) + ' × ' + r.bestW.heaviest.reps : '–') + '</td>' +
          '<td class="text-right hide-mobile">' + (r.bestVol ? fmtW(r.bestVol.volume) : '–') + '</td>' +
          '<td class="text-right">' + r.sessions.length + '</td></tr>';
      }).join('') + '</tbody></table></div>';

    container.innerHTML = '<div class="pr">' + header + subNav('strength') +
      '<div class="grid grid-4 gap-2 pr-stats">' +
      FF.ui.stat('Workouts', U.fmtNum(d.workouts.length), 'all time', '🏋️') +
      FF.ui.stat('Total volume', fmtW(totalVol), 'all time', '📦') +
      FF.ui.stat('Last 4 weeks', fmtW(last4), volChange == null ? 'volume' : signed(volChange, 0) + '% vs prior 4', '📈') +
      FF.ui.stat('PRs (30 d)', String(recentPRs.length), U.pluralize(rows.length, 'exercise') + ' tracked', '🏆') +
      '</div>' +
      FF.ui.card('Exercise progress',
        '<div class="toolbar pr-ex-toolbar"><select class="input" name="exercise" data-ex-select aria-label="Exercise">' + options.map(function (o) {
          return '<option value="' + U.esc(o.value) + '"' + (o.value === ui.exercise ? ' selected' : '') + '>' + U.esc(o.label) + '</option>';
        }).join('') + '</select><span class="spacer"></span>' + metricChips + '</div>' +
        selStats + '<canvas class="pr-chart pr-chart-lg" height="260" data-chart="strength"></canvas>', '', 'pr-strength-card') +
      '<div class="grid grid-2 gap-3 mt-3">' +
      FF.ui.card('Weekly volume (' + wUnit() + ')', '<canvas class="pr-chart" height="220" data-chart="volume"></canvas>' +
        '<div class="muted small mt-1">Last 12 weeks · ' + U.pluralize(U.sum(vw.count), 'workout') + '</div>') +
      FF.ui.card('Recent PRs', recentPRs.length ? '<div class="list">' + recentPRs.slice(0, 8).map(function (p) {
        return '<div class="list-item pr-pr-item"><span class="pr-pr-icon">🏆</span><span class="pr-pr-text"><strong>' + U.esc(p.name) + '</strong>' +
          '<span class="muted small">' + fmtW(p.prev) + ' → ' + fmtW(p.e1rm) + ' e1RM</span></span><span class="muted small">' + U.relativeDate(p.date) + '</span></div>';
      }).join('') + '</div>' : '<p class="muted small">No new estimated-1RM records in the last 30 days. Keep pushing!</p>') +
      '</div>' +
      '<div class="mt-3">' + FF.ui.card('Personal records', prTable) + '</div>' +
      '<p class="muted small mt-2">Estimated 1RM is calculated from your best set of each session; most accurate for sets of 1–10 reps.</p>' +
      '</div>';

    drawStrengthCharts(container, sel, vw);
  }

  function drawStrengthCharts(container, sel, vw) {
    if (!FF.charts) return;
    const sc = U.qs('[data-chart=strength]', container);
    if (sc && sel) {
      const pts = sel.sessions.filter(function (s) {
        return ui.metric === 'volume' ? s.volume > 0 : ui.metric === 'heaviest' ? s.heaviest : s.e1rm > 0;
      });
      const data = pts.map(function (s) {
        const kg = ui.metric === 'volume' ? s.volume : ui.metric === 'heaviest' ? s.heaviest.weight : s.e1rm;
        return U.round(toDispW(kg), 1);
      });
      safe(function () {
        FF.charts.line(sc, {
          labels: pts.map(function (s) { return U.fmtDate(s.date, 'short'); }),
          series: [{ name: ui.metric === 'volume' ? 'Volume' : ui.metric === 'heaviest' ? 'Top weight' : 'Est. 1RM', data: data, color: color('primary', '#4f46e5') }],
          unit: wUnit()
        });
      });
    }
    const vc = U.qs('[data-chart=volume]', container);
    if (vc) {
      safe(function () {
        FF.charts.bar(vc, {
          labels: vw.starts.map(function (s) { return U.fmtDate(s, 'short'); }),
          series: [{ name: 'Volume', data: vw.vol.map(function (v) { return Math.round(toDispW(v)); }), color: color('secondary', '#2563eb') }],
          unit: wUnit()
        });
      });
    }
  }

  /* ---------- routes ---------- */

  FF.router.register('/progress', {
    title: 'Progress',
    nav: true,
    icon: '📈',
    order: 50,
    group: 'Progress',
    render: function (container) {
      paintBody(container);
      const unbinds = [];
      unbinds.push(U.on(container, 'click', '[data-add]', function () { entryModal(null); }));
      unbinds.push(U.on(container, 'click', '[data-edit]', function (e, btn) {
        const item = FF.store.collection('bodyLog').get(btn.dataset.edit);
        if (item) entryModal(item);
      }));
      unbinds.push(U.on(container, 'click', '[data-del]', function (e, btn) {
        const item = FF.store.collection('bodyLog').get(btn.dataset.del);
        if (!item) return;
        FF.ui.confirm('Delete the entry from ' + U.fmtDate(item.date, 'full') + '?', { title: 'Delete entry', okLabel: 'Delete', danger: true }).then(function (ok) {
          if (!ok) return;
          FF.store.collection('bodyLog').remove(item.id);
          syncProfileWeight();
          FF.ui.toast('Entry deleted', 'success');
        });
      }));
      unbinds.push(U.on(container, 'click', '[data-range]', function (e, btn) {
        ui.range = btn.dataset.range;
        paintBody(container);
      }));
      unbinds.push(U.on(container, 'click', '[data-page]', function (e, btn) {
        ui.page = Number(btn.dataset.page) || 1;
        paintBody(container);
        const h = U.qs('.pr-history', container);
        if (h && h.scrollIntoView) h.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }));
      unbinds.push(U.on(container, 'click', '[data-export-csv]', function () { exportCsv(sortedLog()); }));
      const repaint = U.debounce(function () { if (container.isConnected) paintBody(container); }, 60);
      ['bodyLog', 'goals', 'profile'].forEach(function (k) { unbinds.push(FF.store.subscribe(k, repaint)); });
      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });

  FF.router.register('/progress/strength', {
    title: 'Strength',
    nav: true,
    icon: '🏆',
    order: 51,
    group: 'Progress',
    render: function (container, params, query) {
      if (query && query.exercise) ui.exercise = query.exercise;
      paintStrength(container);
      const unbinds = [];
      unbinds.push(U.on(container, 'change', '[data-ex-select]', function (e, el) {
        ui.exercise = el.value;
        paintStrength(container);
      }));
      unbinds.push(U.on(container, 'click', '[data-pick]', function (e, row) {
        ui.exercise = row.dataset.pick;
        paintStrength(container);
        const card = U.qs('.pr-strength-card', container);
        if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }));
      unbinds.push(U.on(container, 'click', '[data-metric]', function (e, btn) {
        ui.metric = btn.dataset.metric;
        paintStrength(container);
      }));
      const repaint = U.debounce(function () { if (container.isConnected) paintStrength(container); }, 60);
      ['workouts', 'profile', 'settings'].forEach(function (k) { unbinds.push(FF.store.subscribe(k, repaint)); });
      return function () { unbinds.forEach(function (u) { u(); }); };
    }
  });
})();
