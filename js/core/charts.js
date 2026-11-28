/* FitFuel — dependency-free canvas charts (FF.charts) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const colors = {
    primary: '#16a34a',
    secondary: '#2563eb',
    accent: '#f59e0b',
    danger: '#dc2626',
    protein: '#ef4444',
    carbs: '#3b82f6',
    fat: '#f59e0b',
    water: '#06b6d4',
    purple: '#8b5cf6',
    pink: '#ec4899',
    teal: '#14b8a6',
    gray: '#94a3b8',
    series: ['#16a34a', '#2563eb', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899', '#64748b']
  };

  function cssVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function theme() {
    return {
      text: cssVar('--text-muted', '#64748b'),
      grid: cssVar('--border', '#e2e8f0'),
      surface: cssVar('--surface', '#ffffff'),
      font: '12px ' + cssVar('--font', 'system-ui, sans-serif')
    };
  }

  /** Size canvas to its CSS box at device pixel ratio; returns ctx + logical size. */
  function setup(canvas, defaultHeight) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(120, rect.width || canvas.parentElement.clientWidth || 300);
    const height = rect.height || Number(canvas.getAttribute('height')) || defaultHeight || 220;
    canvas.style.width = '100%';
    canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx: ctx, w: width, h: height };
  }

  function niceStep(range, ticks) {
    const raw = range / Math.max(1, ticks);
    const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const norm = raw / mag;
    const nice = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
    return nice * mag;
  }

  function niceScale(min, max, ticks) {
    if (min === max) {
      min = min - 1;
      max = max + 1;
    }
    const step = niceStep(max - min, ticks || 4);
    return { min: Math.floor(min / step) * step, max: Math.ceil(max / step) * step, step: step };
  }

  function fmtTick(v) {
    const a = Math.abs(v);
    if (a >= 10000) return Math.round(v / 1000) + 'k';
    if (a >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return Number.isInteger(v) ? String(v) : v.toFixed(1);
  }

  function noData(ctx, w, h, t) {
    ctx.fillStyle = t.text;
    ctx.font = t.font;
    ctx.textAlign = 'center';
    ctx.fillText('No data yet', w / 2, h / 2);
  }

  function drawAxes(ctx, area, scale, labels, t, unit) {
    ctx.font = t.font;
    ctx.fillStyle = t.text;
    ctx.strokeStyle = t.grid;
    ctx.lineWidth = 1;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) {
      const y = area.y + area.h - ((v - scale.min) / (scale.max - scale.min)) * area.h;
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.moveTo(area.x, Math.round(y) + 0.5);
      ctx.lineTo(area.x + area.w, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(fmtTick(v) + (unit && v === scale.max ? ' ' + unit : ''), area.x - 6, y);
    }
    // x labels — thin out to avoid overlap
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const n = labels.length;
    const maxLabels = Math.max(2, Math.floor(area.w / 48));
    const every = Math.ceil(n / maxLabels);
    labels.forEach(function (lab, i) {
      if (i % every !== 0 && i !== n - 1) return;
      const x = n === 1 ? area.x + area.w / 2 : area.x + (i / (n - 1)) * area.w;
      ctx.fillText(String(lab), x, area.y + area.h + 6);
    });
  }

  function drawGoal(ctx, area, scale, goal, t) {
    if (goal == null || goal < scale.min || goal > scale.max) return;
    const y = area.y + area.h - ((goal - scale.min) / (scale.max - scale.min)) * area.h;
    ctx.save();
    ctx.strokeStyle = colors.accent;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(area.x, y);
    ctx.lineTo(area.x + area.w, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = colors.accent;
    ctx.font = t.font;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Goal ' + fmtTick(goal), area.x + area.w, y - 2);
    ctx.restore();
  }

  function legend(ctx, series, w, t) {
    if (series.length < 2) return 0;
    ctx.font = t.font;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let x = 8;
    series.forEach(function (s, i) {
      const c = s.color || colors.series[i % colors.series.length];
      ctx.fillStyle = c;
      ctx.fillRect(x, 8, 10, 10);
      ctx.fillStyle = t.text;
      ctx.fillText(s.name || '', x + 14, 13);
      x += ctx.measureText(s.name || '').width + 30;
    });
    return 22;
  }

  /* Tooltip shared by line & bar charts */
  function attachTooltip(canvas, getInfo) {
    if (canvas._ffTip) canvas.removeEventListener('mousemove', canvas._ffTip);
    if (canvas._ffTipOut) canvas.removeEventListener('mouseleave', canvas._ffTipOut);
    let tip = canvas.parentElement.querySelector('.chart-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'chart-tip';
      canvas.parentElement.style.position = 'relative';
      canvas.parentElement.appendChild(tip);
    }
    canvas._ffTip = function (e) {
      const rect = canvas.getBoundingClientRect();
      const info = getInfo(e.clientX - rect.left, e.clientY - rect.top);
      if (!info) {
        tip.style.opacity = 0;
        return;
      }
      tip.innerHTML = info.html;
      tip.style.opacity = 1;
      const left = FF.utils.clamp(info.x - tip.offsetWidth / 2, 0, rect.width - tip.offsetWidth);
      tip.style.left = left + 'px';
      tip.style.top = Math.max(0, info.y - tip.offsetHeight - 10) + 'px';
    };
    canvas._ffTipOut = function () { tip.style.opacity = 0; };
    canvas.addEventListener('mousemove', canvas._ffTip);
    canvas.addEventListener('mouseleave', canvas._ffTipOut);
  }

  function tipHtml(label, rows, unit) {
    return '<strong>' + FF.utils.esc(label) + '</strong>' + rows.map(function (r) {
      return '<div><span class="dot" style="background:' + r.color + '"></span>' + FF.utils.esc(r.name || '') +
        (r.name ? ': ' : '') + (r.value == null ? '–' : FF.utils.fmtNum(r.value, Number.isInteger(r.value) ? 0 : 1)) +
        (unit ? ' ' + FF.utils.esc(unit) : '') + '</div>';
    }).join('');
  }

  /* ---------------- Line ---------------- */
  function line(canvas, opts) {
    if (!canvas) return;
    const o = opts || {};
    const t = theme();
    const s = setup(canvas, o.height);
    const ctx = s.ctx;
    const series = (o.series || []).map(function (ser, i) {
      return Object.assign({ color: colors.series[i % colors.series.length] }, ser);
    });
    const labels = o.labels || [];
    const all = [];
    series.forEach(function (ser) { ser.data.forEach(function (v) { if (v != null && !isNaN(v)) all.push(v); }); });
    if (!all.length) return noData(ctx, s.w, s.h, t);
    if (o.goal != null) all.push(o.goal);
    const top = legend(ctx, series, s.w, t);
    const scale = niceScale(o.min != null ? o.min : Math.min.apply(null, all), o.max != null ? o.max : Math.max.apply(null, all), 4);
    const area = { x: 44, y: 10 + top, w: s.w - 54, h: s.h - 34 - top };
    drawAxes(ctx, area, scale, labels, t, o.unit);
    drawGoal(ctx, area, scale, o.goal, t);
    const n = labels.length;
    function px(i) { return n === 1 ? area.x + area.w / 2 : area.x + (i / (n - 1)) * area.w; }
    function py(v) { return area.y + area.h - ((v - scale.min) / (scale.max - scale.min)) * area.h; }

    series.forEach(function (ser) {
      const pts = [];
      ser.data.forEach(function (v, i) { if (v != null && !isNaN(v)) pts.push([px(i), py(v)]); });
      if (!pts.length) return;
      // area fill
      if (ser.fill !== false && series.length === 1) {
        const grad = ctx.createLinearGradient(0, area.y, 0, area.y + area.h);
        grad.addColorStop(0, ser.color + '40');
        grad.addColorStop(1, ser.color + '00');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], area.y + area.h);
        pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
        ctx.lineTo(pts[pts.length - 1][0], area.y + area.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = ser.color;
      ctx.lineWidth = ser.width || 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (ser.dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
      ctx.stroke();
      ctx.setLineDash([]);
      if (pts.length <= 40 && ser.points !== false) {
        pts.forEach(function (p) {
          ctx.fillStyle = t.surface;
          ctx.beginPath();
          ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = ser.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      }
    });

    attachTooltip(canvas, function (mx) {
      if (mx < area.x - 10 || mx > area.x + area.w + 10 || !n) return null;
      const i = n === 1 ? 0 : Math.round(((mx - area.x) / area.w) * (n - 1));
      const idx = FF.utils.clamp(i, 0, n - 1);
      const rows = series.map(function (ser) { return { name: series.length > 1 ? ser.name : '', value: ser.data[idx], color: ser.color }; });
      const ys = series.map(function (ser) { return ser.data[idx]; }).filter(function (v) { return v != null; });
      return { x: px(idx), y: ys.length ? py(Math.max.apply(null, ys)) : area.y, html: tipHtml(labels[idx], rows, o.unit) };
    });
  }

  /* ---------------- Bar ---------------- */
  function bar(canvas, opts) {
    if (!canvas) return;
    const o = opts || {};
    const t = theme();
    const s = setup(canvas, o.height);
    const ctx = s.ctx;
    const labels = o.labels || [];
    const series = (o.series || []).map(function (ser, i) {
      return Object.assign({ color: colors.series[i % colors.series.length] }, ser);
    });
    const n = labels.length;
    if (!n || !series.length) return noData(ctx, s.w, s.h, t);
    let maxV = 0;
    for (let i = 0; i < n; i++) {
      if (o.stacked) {
        maxV = Math.max(maxV, FF.utils.sum(series, function (ser) { return ser.data[i]; }));
      } else {
        series.forEach(function (ser) { maxV = Math.max(maxV, ser.data[i] || 0); });
      }
    }
    if (o.goal != null) maxV = Math.max(maxV, o.goal);
    if (maxV === 0) maxV = 1;
    const top = legend(ctx, series, s.w, t);
    const scale = niceScale(0, maxV, 4);
    const area = { x: 44, y: 10 + top, w: s.w - 54, h: s.h - 34 - top };
    // x labels are centered per band, so draw axes with band-centered labels
    ctx.font = t.font;
    ctx.fillStyle = t.text;
    ctx.strokeStyle = t.grid;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) {
      const y = area.y + area.h - ((v - scale.min) / (scale.max - scale.min)) * area.h;
      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.moveTo(area.x, Math.round(y) + 0.5);
      ctx.lineTo(area.x + area.w, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(fmtTick(v), area.x - 6, y);
    }
    const band = area.w / n;
    const groupW = Math.min(band * 0.7, 48);
    const barW = o.stacked ? groupW : groupW / series.length;
    function py(v) { return area.y + area.h - (v / scale.max) * area.h; }
    const maxLabels = Math.max(2, Math.floor(area.w / 42));
    const every = Math.ceil(n / maxLabels);

    for (let i = 0; i < n; i++) {
      const cx = area.x + band * i + band / 2;
      let stackBase = 0;
      series.forEach(function (ser, si) {
        const v = ser.data[i] || 0;
        if (v <= 0) return;
        const x = o.stacked ? cx - groupW / 2 : cx - groupW / 2 + si * barW;
        const y0 = py(stackBase);
        const y1 = py(stackBase + v);
        ctx.fillStyle = ser.colorFn ? ser.colorFn(v, i) : ser.color;
        roundRect(ctx, x, y1, Math.max(1, barW - (o.stacked ? 0 : 2)), y0 - y1, o.stacked && si < series.length - 1 ? 0 : 4);
        ctx.fill();
        if (o.stacked) stackBase += v;
      });
      if (i % every === 0 || i === n - 1) {
        ctx.fillStyle = t.text;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(labels[i]), cx, area.y + area.h + 6);
      }
    }
    drawGoal(ctx, area, scale, o.goal, t);

    attachTooltip(canvas, function (mx) {
      if (mx < area.x || mx > area.x + area.w) return null;
      const i = FF.utils.clamp(Math.floor((mx - area.x) / band), 0, n - 1);
      const rows = series.map(function (ser) { return { name: series.length > 1 ? ser.name : '', value: ser.data[i] || 0, color: ser.color }; });
      const total = o.stacked ? FF.utils.sum(series, function (ser) { return ser.data[i]; }) : Math.max.apply(null, series.map(function (ser) { return ser.data[i] || 0; }));
      return { x: area.x + band * i + band / 2, y: py(total), html: tipHtml(labels[i], rows, o.unit) };
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r || 0, w / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  /* ---------------- Donut ---------------- */
  function donut(canvas, opts) {
    if (!canvas) return;
    const o = opts || {};
    const t = theme();
    const s = setup(canvas, o.height || 180);
    const ctx = s.ctx;
    const segs = (o.segments || []).filter(function (x) { return x.value > 0; });
    const total = FF.utils.sum(segs, function (x) { return x.value; });
    const size = Math.min(s.w, s.h);
    const cx = s.w / 2;
    const cy = s.h / 2;
    const r = size / 2 - 4;
    const inner = r * (o.thickness ? 1 - o.thickness : 0.62);
    if (!total) {
      ctx.strokeStyle = t.grid;
      ctx.lineWidth = r - inner;
      ctx.beginPath();
      ctx.arc(cx, cy, (r + inner) / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      let a = -Math.PI / 2;
      segs.forEach(function (seg, i) {
        const span = (seg.value / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a, a + span);
        ctx.arc(cx, cy, inner, a + span, a, true);
        ctx.closePath();
        ctx.fillStyle = seg.color || colors.series[i % colors.series.length];
        ctx.fill();
        a += span;
      });
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (o.center != null) {
      ctx.fillStyle = cssVar('--text', '#0f172a');
      ctx.font = '600 ' + Math.round(inner / 2.4) + 'px ' + cssVar('--font', 'system-ui');
      ctx.fillText(String(o.center), cx, cy - (o.sub ? 8 : 0));
    }
    if (o.sub) {
      ctx.fillStyle = t.text;
      ctx.font = t.font;
      ctx.fillText(o.sub, cx, cy + inner / 3.2);
    }
  }

  /* ---------------- Sparkline ---------------- */
  function sparkline(canvas, data, color) {
    if (!canvas) return;
    const s = setup(canvas, 40);
    const ctx = s.ctx;
    const vals = (data || []).filter(function (v) { return v != null && !isNaN(v); });
    if (vals.length < 2) return;
    const min = Math.min.apply(null, vals);
    const max = Math.max.apply(null, vals);
    const range = max - min || 1;
    ctx.strokeStyle = color || colors.primary;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    vals.forEach(function (v, i) {
      const x = 2 + (i / (vals.length - 1)) * (s.w - 4);
      const y = 3 + (1 - (v - min) / range) * (s.h - 6);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  /* ---------------- Heatmap (HTML) ---------------- */
  function heatmap(values, opts) {
    const o = opts || {};
    const weeks = o.weeks || 20;
    const vals = values || {};
    const end = FF.utils.today();
    const start = FF.utils.addDays(FF.utils.startOfWeek(end, 0), -(weeks - 1) * 7);
    const max = Math.max(1, Math.max.apply(null, Object.keys(vals).map(function (k) { return vals[k] || 0; }).concat([0])));
    const color = o.color || 'var(--primary)';
    let html = '<div class="heatmap" style="--hm-color:' + color + '">';
    for (let w = 0; w < weeks; w++) {
      html += '<div class="hm-col">';
      for (let d = 0; d < 7; d++) {
        const iso = FF.utils.addDays(start, w * 7 + d);
        if (iso > end) {
          html += '<div class="hm-cell hm-future"></div>';
          continue;
        }
        const v = vals[iso] || 0;
        const level = v === 0 ? 0 : Math.min(4, Math.ceil((v / max) * 4));
        html += '<div class="hm-cell hm-l' + level + '" title="' + FF.utils.fmtDate(iso, 'full') + ': ' + v + (o.unit ? ' ' + FF.utils.esc(o.unit) : '') + '"></div>';
      }
      html += '</div>';
    }
    html += '</div><div class="hm-legend muted small">Less <span class="hm-cell hm-l0"></span><span class="hm-cell hm-l1"></span><span class="hm-cell hm-l2"></span><span class="hm-cell hm-l3"></span><span class="hm-cell hm-l4"></span> More</div>';
    return html;
  }

  function movingAverage(data, window) {
    const w = window || 7;
    return data.map(function (_, i) {
      const slice = data.slice(Math.max(0, i - w + 1), i + 1).filter(function (v) { return v != null; });
      return slice.length ? FF.utils.round(FF.utils.avg(slice), 1) : null;
    });
  }

  // Redraw registered charts on resize.
  const resizeHandlers = new Set();
  window.addEventListener('resize', FF.utils.debounce(function () {
    resizeHandlers.forEach(function (fn) {
      try { fn(); } catch (e) { resizeHandlers.delete(fn); }
    });
  }, 150));
  function onResize(fn) {
    resizeHandlers.add(fn);
    return function () { resizeHandlers.delete(fn); };
  }

  FF.charts = {
    colors: colors,
    line: line,
    bar: bar,
    donut: donut,
    sparkline: sparkline,
    heatmap: heatmap,
    movingAverage: movingAverage,
    onResize: onResize
  };
})();
