/* FitFuel — Hydration tracker (/water) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const U = FF.utils;
  const esc = U.esc;

  const QUICK = [
    { ml: 250, label: 'Glass', icon: '🥛' },
    { ml: 500, label: 'Bottle', icon: '🧴' },
    { ml: 750, label: 'Large bottle', icon: '🍶' }
  ];
  const MAX_DAY_ML = 10000; // sanity cap per day

  const TIPS = [
    'Start your day with a glass of water before coffee.',
    'Keep a bottle within reach — you drink more when it is visible.',
    'Drink a glass with every meal and snack.',
    'Add lemon, mint or cucumber if plain water feels boring.',
    'Thirst often feels like hunger — try water first.',
    'Have an extra 500 ml for every hour of exercise.',
    'Pale-yellow urine is a good sign you are well hydrated.'
  ];

  // Undo history survives navigation within the session.
  const undoStack = []; // [{date, prev}]

  function num(v) {
    const n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function isISO(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(U.parseDate(s).getTime());
  }

  function getWater() {
    const w = FF.store.get('water', {});
    return w && typeof w === 'object' ? w : {};
  }

  function amount(date) {
    return num(getWater()[date]);
  }

  function setAmount(date, ml) {
    const prev = amount(date);
    const next = Math.round(U.clamp(ml, 0, MAX_DAY_ML));
    if (next === prev) return false;
    undoStack.push({ date: date, prev: prev });
    if (undoStack.length > 30) undoStack.shift();
    FF.store.update('water', function (w) {
      w = w && typeof w === 'object' ? w : {};
      if (next > 0) w[date] = next; else delete w[date];
      return w;
    }, {});
    return true;
  }

  function target() {
    try {
      const t = FF.calc.waterTarget(FF.calc.profile());
      if (t > 0) return t;
    } catch (e) { /* ignore */ }
    return 2500;
  }

  function fmtMl(ml) {
    ml = Math.round(num(ml));
    return ml >= 1000 ? U.round(ml / 1000, 2) + ' L' : ml + ' ml';
  }

  /** Consecutive days meeting the target, ending today (or yesterday if today isn't met yet). */
  function streak(water, tgt) {
    let n = 0;
    let d = U.today();
    if (num(water[d]) < tgt) d = U.addDays(d, -1);
    while (num(water[d]) >= tgt) { n++; d = U.addDays(d, -1); }
    return n;
  }

  function bestStreak(water, tgt) {
    const dates = Object.keys(water).filter(function (d) { return num(water[d]) >= tgt; }).sort();
    let best = 0, cur = 0, prev = null;
    dates.forEach(function (d) {
      cur = prev && U.daysBetween(prev, d) === 1 ? cur + 1 : 1;
      best = Math.max(best, cur);
      prev = d;
    });
    return best;
  }

  /** Animated SVG glass; fill level via CSS transition on a clip rect. */
  function glassSvg(pct) {
    const p = U.clamp(pct, 0, 1);
    const top = 20, bottom = 300, h = bottom - top;
    const y = bottom - h * p;
    return '<svg class="wt-glass" viewBox="0 0 220 320" role="img" aria-label="Water glass ' + Math.round(p * 100) + '% full">' +
      '<defs>' +
        '<clipPath id="wt-clip"><path d="M30 20 L190 20 L170 300 Q168 310 158 310 L62 310 Q52 310 50 300 Z"/></clipPath>' +
        '<linearGradient id="wt-grad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="var(--water, #38bdf8)" stop-opacity="0.85"/>' +
          '<stop offset="1" stop-color="var(--water, #0ea5e9)" stop-opacity="1"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<g clip-path="url(#wt-clip)">' +
        '<rect x="0" y="0" width="220" height="320" class="wt-glass-bg"/>' +
        '<g class="wt-water" style="transform:translateY(' + y.toFixed(1) + 'px)">' +
          '<path class="wt-wave wt-wave-back" d="M-220 0 Q-165 -12 -110 0 T0 0 T110 0 T220 0 T330 0 T440 0 V340 H-220 Z"/>' +
          '<path class="wt-wave wt-wave-front" d="M-220 4 Q-165 -8 -110 4 T0 4 T110 4 T220 4 T330 4 T440 4 V340 H-220 Z"/>' +
          '<circle class="wt-bubble" cx="80" cy="200" r="4"/>' +
          '<circle class="wt-bubble b2" cx="130" cy="240" r="3"/>' +
          '<circle class="wt-bubble b3" cx="110" cy="280" r="5"/>' +
        '</g>' +
      '</g>' +
      '<path class="wt-glass-outline" d="M30 20 L190 20 L170 300 Q168 310 158 310 L62 310 Q52 310 50 300 Z"/>' +
      '<path class="wt-glass-shine" d="M48 40 L60 280"/>' +
      [0.25, 0.5, 0.75].map(function (m) {
        const yy = bottom - h * m;
        return '<line class="wt-tick" x1="150" x2="178" y1="' + yy + '" y2="' + yy + '"/>';
      }).join('') +
    '</svg>';
  }

  function render(container, params, query) {
    let date = isISO(query && query.date) && query.date <= U.today() ? query.date : U.today();
    let lastPct = null;
    const unbind = [];

    function goTo(iso) {
      if (!isISO(iso) || iso > U.today()) return;
      date = iso;
      if (FF.router.setQuery) FF.router.setQuery({ date: iso === U.today() ? '' : iso }, { silent: true });
      draw();
    }

    function draw() {
      const water = getWater();
      const tgt = target();
      const ml = num(water[date]);
      const pct = tgt ? ml / tgt : 0;
      const isToday = date === U.today();
      const days = U.lastNDays(14, isToday ? U.today() : date);
      const hist = days.map(function (d) { return num(water[d]); });
      const tracked = hist.filter(function (v) { return v > 0; });
      const avg14 = tracked.length ? Math.round(U.avg(tracked)) : 0;
      const hitDays = hist.filter(function (v) { return v >= tgt; }).length;
      const st = streak(water, tgt);
      const best = bestStreak(water, tgt);
      const remaining = Math.max(0, tgt - ml);
      const glasses = Math.ceil(remaining / 250);
      const tip = TIPS[U.parseDate(date).getDate() % TIPS.length];

      container.innerHTML =
        FF.ui.pageHeader('Hydration', esc(U.relativeDate(date)) + ' · daily target ' + fmtMl(tgt),
          '<button class="btn btn-ghost" data-act="target" title="Set a custom daily target">🎯 Set target</button>') +
        '<div class="wt-datebar card">' +
          '<button class="btn btn-icon" data-act="prev" aria-label="Previous day">‹</button>' +
          '<div class="wt-datebar-mid"><strong>' + esc(U.fmtDate(date, 'long')) + '</strong></div>' +
          '<button class="btn btn-icon" data-act="next" aria-label="Next day"' + (isToday ? ' disabled' : '') + '>›</button>' +
          (isToday ? '' : '<button class="btn btn-sm" data-act="today">Today</button>') +
        '</div>' +
        '<div class="wt-layout">' +
          '<section class="card wt-main">' +
            '<div class="wt-glass-wrap' + (pct >= 1 ? ' complete' : '') + '">' +
              glassSvg(lastPct != null ? lastPct : 0) +
              '<div class="wt-readout">' +
                '<div class="wt-amount">' + fmtMl(ml) + '</div>' +
                '<div class="wt-pct">' + Math.round(pct * 100) + '% of ' + fmtMl(tgt) + '</div>' +
                '<div class="wt-remaining small muted">' + (remaining ? fmtMl(remaining) + ' to go · about ' + U.pluralize(glasses, 'glass', 'glasses') : '🎉 Goal reached!') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="wt-quick">' + QUICK.map(function (q) {
              return '<button class="wt-qbtn" data-add="' + q.ml + '"><span class="wt-qicon">' + q.icon + '</span><strong>+' + q.ml + ' ml</strong><span class="small muted">' + q.label + '</span></button>';
            }).join('') + '</div>' +
            '<form class="wt-custom" data-role="custom">' +
              '<input class="input" type="number" name="ml" min="10" max="3000" step="10" placeholder="Custom ml" aria-label="Custom amount in ml">' +
              '<button class="btn btn-primary" type="submit">Add</button>' +
              '<button class="btn" type="button" data-add="-250" title="Remove 250 ml"' + (ml <= 0 ? ' disabled' : '') + '>−250</button>' +
              '<button class="btn btn-ghost" type="button" data-act="undo"' + (undoStack.length ? '' : ' disabled') + '>↶ Undo</button>' +
              '<button class="btn btn-ghost" type="button" data-act="reset"' + (ml <= 0 ? ' disabled' : '') + '>Reset</button>' +
            '</form>' +
          '</section>' +
          '<div class="wt-side">' +
            '<div class="grid grid-2 gap-2">' +
              FF.ui.stat('Streak', st + (st === 1 ? ' day' : ' days'), 'best ' + best, '🔥') +
              FF.ui.stat('14-day avg', fmtMl(avg14), tracked.length + ' days tracked', '📊') +
              FF.ui.stat('Goal days', hitDays + ' / 14', Math.round(hitDays / 14 * 100) + '% hit rate', '🎯') +
              FF.ui.stat('Today', Math.round(pct * 100) + '%', glasses ? glasses + ' glasses left' : 'done!', '💧') +
            '</div>' +
            FF.ui.card('Last 14 days', '<canvas class="wt-chart" data-chart="hist" height="200"></canvas>') +
            '<div class="card wt-tip"><div class="card-body"><strong>💡 Tip</strong><p class="small">' + esc(tip) + '</p></div></div>' +
          '</div>' +
        '</div>';

      FF.charts && FF.charts.bar && (function () {
        try {
          FF.charts.bar(U.qs('[data-chart="hist"]', container), {
            labels: days.map(function (d) { return U.fmtDate(d, 'short'); }),
            series: [{ name: 'Water', data: hist, color: (FF.charts.colors && FF.charts.colors.water) || '#0ea5e9' }],
            goal: tgt,
            unit: 'ml'
          });
        } catch (e) { console.error(e); }
      })();

      // Animate the fill from the previous level to the new one.
      const water$ = U.qs('.wt-water', container);
      const finalY = (300 - 280 * U.clamp(pct, 0, 1)).toFixed(1);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { if (water$) water$.style.transform = 'translateY(' + finalY + 'px)'; });
      });
      lastPct = U.clamp(pct, 0, 1);
    }

    function add(ml) {
      const before = amount(date);
      const tgt = target();
      if (ml > 0 && before + ml > MAX_DAY_ML) { FF.ui.toast('That is more than ' + fmtMl(MAX_DAY_ML) + ' in a day — please double-check.', 'warn'); return; }
      if (setAmount(date, before + ml)) {
        if (before < tgt && before + ml >= tgt) FF.ui.toast('💧 Hydration goal reached — nice work!', 'success');
        else if (ml > 0) FF.ui.toast('+' + ml + ' ml', 'info');
      }
    }

    unbind.push(U.on(container, 'click', '[data-add]', function (e, b) {
      if (b.disabled) return;
      add(Number(b.dataset.add));
    }));
    unbind.push(U.on(container, 'submit', '[data-role="custom"]', function (e, form) {
      e.preventDefault();
      const v = num(form.elements.ml.value);
      if (v < 10 || v > 3000) { FF.ui.toast('Enter an amount between 10 and 3000 ml.', 'error'); return; }
      add(Math.round(v));
    }));
    unbind.push(U.on(container, 'click', '[data-act]', function (e, b) {
      if (b.disabled) return;
      switch (b.dataset.act) {
        case 'prev': goTo(U.addDays(date, -1)); break;
        case 'next': goTo(U.addDays(date, 1)); break;
        case 'today': goTo(U.today()); break;
        case 'undo': {
          const last = undoStack.pop();
          if (!last) break;
          FF.store.update('water', function (w) {
            w = w || {};
            if (last.prev > 0) w[last.date] = last.prev; else delete w[last.date];
            return w;
          }, {});
          if (last.date !== date) goTo(last.date);
          FF.ui.toast('Undone', 'info');
          break;
        }
        case 'reset':
          setAmount(date, 0);
          FF.ui.toast('Reset — tap Undo to restore', 'info');
          break;
        case 'target': {
          // Custom target stored on the profile; empty input restores the automatic value.
          const p = FF.store.get('profile', null) || {};
          FF.ui.prompt('Daily water target in ml (leave empty for automatic, based on weight & activity).', {
            title: 'Hydration target', type: 'number', value: p.waterTargetMl || '', placeholder: String(target())
          }).then(function (val) {
            if (val == null) return;
            const v = Math.round(num(val));
            if (String(val).trim() !== '' && (v < 500 || v > 8000)) {
              FF.ui.toast('Choose a target between 500 and 8000 ml.', 'error');
              return;
            }
            FF.store.update('profile', function (prof) {
              prof = prof || {};
              prof.waterTargetMl = String(val).trim() === '' ? null : v;
              return prof;
            }, {});
            FF.ui.toast('Target set to ' + fmtMl(target()), 'success');
          });
          break;
        }
      }
    }));

    const unsubs = [
      FF.store.subscribe('water', function () { draw(); }),
      FF.store.subscribe('profile', function () { draw(); })
    ];
    draw();

    return function cleanup() {
      unbind.forEach(function (fn) { fn(); });
      unsubs.forEach(function (fn) { fn(); });
    };
  }

  FF.router.register('/water', {
    title: 'Hydration',
    nav: true,
    icon: '💧',
    order: 15,
    group: 'Nutrition',
    render: render
  });
})();
