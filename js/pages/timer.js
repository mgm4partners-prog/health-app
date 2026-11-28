/* FitFuel — Tools: workout timers.
 *
 * Route: /timer
 * Modes: stopwatch (with laps), countdown, rest timer and interval (HIIT / Tabata / EMOM).
 *
 * All timers are derived from wall-clock timestamps kept in module state, so a
 * running stopwatch or countdown keeps its time while you visit other pages.
 * Intervals created by render() are always cleared in the returned cleanup fn.
 */
(function () {
  'use strict';
  const FF = window.FF;
  const U = FF.utils;
  const esc = U.esc;

  const RING_R = 54;
  const RING_C = 2 * Math.PI * RING_R;

  const IV_PRESETS = [
    { id: 'tabata', name: 'Tabata', desc: '20s on / 10s off × 8', prep: 10, work: 20, rest: 10, rounds: 8, sets: 1, setRest: 60 },
    { id: 'hiit', name: 'HIIT 40/20', desc: '40s on / 20s off × 10', prep: 10, work: 40, rest: 20, rounds: 10, sets: 1, setRest: 60 },
    { id: 'thirty', name: '30/30', desc: '30s on / 30s off × 12', prep: 10, work: 30, rest: 30, rounds: 12, sets: 1, setRest: 60 },
    { id: 'emom', name: 'EMOM 10', desc: 'Every minute on the minute × 10', prep: 10, work: 60, rest: 0, rounds: 10, sets: 1, setRest: 0 },
    { id: 'boxing', name: 'Boxing', desc: '3 min rounds / 1 min rest × 12', prep: 10, work: 180, rest: 60, rounds: 12, sets: 1, setRest: 0 },
    { id: 'tabata4', name: 'Tabata × 4', desc: '4 Tabata blocks, 1 min between', prep: 10, work: 20, rest: 10, rounds: 8, sets: 4, setRest: 60 }
  ];

  const CD_PRESETS = [60, 180, 300, 600, 900, 1200, 1800];
  const REST_PRESETS = [30, 45, 60, 90, 120, 180, 240];

  const PHASE_LABEL = { prep: 'Get ready', work: 'Work', rest: 'Rest', setrest: 'Set break', done: 'Done' };

  function restDefault() {
    const s = FF.store.get('settings', {}) || {};
    return Number(s.restSeconds) > 0 ? Number(s.restSeconds) : 90;
  }

  /* ---------- module state (survives navigation) ---------- */

  const state = {
    mode: 'stopwatch',
    sound: FF.store.get('timerSound', true) !== false,
    sw: { running: false, startAt: 0, acc: 0, laps: [] },
    cd: { duration: 300, running: false, endAt: 0, remaining: 300, finished: false, lastBeep: null },
    rest: { duration: restDefault(), running: false, endAt: 0, remaining: restDefault(), finished: false, lastBeep: null },
    iv: {
      cfg: Object.assign({}, IV_PRESETS[0]),
      running: false, startAt: 0, acc: 0, done: false,
      lastPhase: -1, lastBeepSec: null
    }
  };

  /* ---------- audio ---------- */

  let audioCtx = null;
  function tone(freq, dur, times, gap) {
    if (!state.sound) return;
    if (FF.training && FF.training.beep) {
      FF.training.beep({ freq: freq, duration: dur, times: times || 1, gap: gap });
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      for (let i = 0; i < (times || 1); i++) {
        const t = audioCtx.currentTime + 0.01 + i * (dur + (gap || 0.12));
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.3, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + dur + 0.02);
      }
    } catch (e) { /* no audio */ }
  }

  /** Unlock WebAudio on a user gesture (required by most browsers). */
  function unlockAudio() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { /* ignore */ }
  }

  function buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* ignore */ }
  }

  const sounds = {
    tick: function () { tone(660, 0.08); },
    work: function () { tone(1046, 0.25, 1); buzz(200); },
    rest: function () { tone(523, 0.3, 1); buzz([100, 80, 100]); },
    finish: function () { tone(880, 0.35, 3, 0.15); buzz([300, 120, 300, 120, 300]); }
  };

  /* ---------- time helpers ---------- */

  function fmtClock(sec, withTenths) {
    const s = Math.max(0, sec);
    const base = U.fmtDuration(Math.floor(s));
    return withTenths ? base + '<span class="tm-tenths">.' + Math.floor((s * 10) % 10) + '</span>' : base;
  }

  function fmtShort(sec) {
    sec = Math.round(sec);
    if (sec < 60) return sec + 's';
    const m = Math.floor(sec / 60), s = sec % 60;
    return s ? m + 'm ' + s + 's' : m + ' min';
  }

  /* ---------- stopwatch ---------- */

  function swElapsed() {
    const sw = state.sw;
    return (sw.acc + (sw.running ? Date.now() - sw.startAt : 0)) / 1000;
  }
  function swToggle() {
    const sw = state.sw;
    if (sw.running) { sw.acc += Date.now() - sw.startAt; sw.running = false; }
    else { sw.startAt = Date.now(); sw.running = true; }
  }
  function swReset() { Object.assign(state.sw, { running: false, startAt: 0, acc: 0, laps: [] }); }
  function swLap() {
    if (!state.sw.running) return;
    const t = swElapsed();
    const prev = state.sw.laps.length ? state.sw.laps[state.sw.laps.length - 1].total : 0;
    state.sw.laps.push({ total: t, split: t - prev });
  }

  /* ---------- countdown & rest (shared logic) ---------- */

  function cdRemaining(c) {
    return c.running ? Math.max(0, (c.endAt - Date.now()) / 1000) : c.remaining;
  }
  function cdToggle(c) {
    if (c.running) { c.remaining = cdRemaining(c); c.running = false; return; }
    if (c.remaining <= 0 || c.finished) c.remaining = c.duration;
    c.finished = false;
    c.lastBeep = null;
    c.endAt = Date.now() + c.remaining * 1000;
    c.running = true;
  }
  function cdReset(c) {
    Object.assign(c, { running: false, remaining: c.duration, finished: false, lastBeep: null });
  }
  function cdSet(c, seconds, autostart) {
    c.duration = Math.max(1, Math.round(seconds));
    cdReset(c);
    if (autostart) cdToggle(c);
  }
  function cdAdjust(c, delta) {
    if (c.running) {
      c.endAt = Math.max(Date.now() + 1000, c.endAt + delta * 1000);
      c.duration = Math.max(c.duration, Math.ceil(cdRemaining(c)));
    } else {
      c.remaining = Math.max(1, c.remaining + delta);
      c.duration = Math.max(1, c.finished ? c.remaining : Math.max(c.duration + delta, c.remaining));
      c.finished = false;
    }
  }
  /** Returns true if the countdown just finished. Plays 3-2-1 beeps. */
  function cdCheck(c, audible) {
    if (!c.running) return false;
    const left = cdRemaining(c);
    const whole = Math.ceil(left);
    if (audible && whole <= 3 && whole > 0 && c.lastBeep !== whole) { c.lastBeep = whole; sounds.tick(); }
    if (left <= 0) {
      c.running = false;
      c.remaining = 0;
      c.finished = true;
      if (audible) sounds.finish();
      return true;
    }
    return false;
  }

  /* ---------- intervals ---------- */

  function ivSchedule(cfg) {
    const phases = [];
    const rounds = Math.max(1, cfg.rounds | 0);
    const sets = Math.max(1, cfg.sets | 0);
    if (cfg.prep > 0) phases.push({ type: 'prep', dur: cfg.prep, round: 0, set: 1 });
    for (let s = 1; s <= sets; s++) {
      for (let r = 1; r <= rounds; r++) {
        phases.push({ type: 'work', dur: Math.max(1, cfg.work), round: r, set: s });
        const lastOfSet = r === rounds;
        if (!lastOfSet && cfg.rest > 0) phases.push({ type: 'rest', dur: cfg.rest, round: r, set: s });
      }
      if (s < sets && cfg.setRest > 0) phases.push({ type: 'setrest', dur: cfg.setRest, round: rounds, set: s });
    }
    let t = 0;
    phases.forEach(function (p) { p.start = t; t += p.dur; });
    return { phases: phases, total: t };
  }

  function ivElapsed() {
    const iv = state.iv;
    return (iv.acc + (iv.running ? Date.now() - iv.startAt : 0)) / 1000;
  }

  /** Position within the schedule: {index, phase, left, elapsed, total, done}. */
  function ivPosition() {
    const sch = ivSchedule(state.iv.cfg);
    const el = ivElapsed();
    if (el >= sch.total) return { index: sch.phases.length, phase: null, left: 0, elapsed: sch.total, total: sch.total, done: true, sch: sch };
    let idx = 0;
    while (idx < sch.phases.length - 1 && el >= sch.phases[idx].start + sch.phases[idx].dur) idx++;
    const ph = sch.phases[idx];
    return { index: idx, phase: ph, left: ph.start + ph.dur - el, elapsed: el, total: sch.total, done: false, sch: sch };
  }

  function ivToggle() {
    const iv = state.iv;
    if (iv.running) { iv.acc += Date.now() - iv.startAt; iv.running = false; return; }
    if (iv.done) ivReset();
    iv.startAt = Date.now();
    iv.running = true;
  }
  function ivReset() {
    Object.assign(state.iv, { running: false, startAt: 0, acc: 0, done: false, lastPhase: -1, lastBeepSec: null });
  }
  /** Skip to the start of the next phase (or back to the start of the current one). */
  function ivJump(dir) {
    const pos = ivPosition();
    if (pos.done && dir > 0) return;
    const phases = pos.sch.phases;
    let targetIdx = dir > 0 ? pos.index + 1 : (pos.phase && pos.phase.dur - pos.left > 2 ? pos.index : pos.index - 1);
    targetIdx = U.clamp(targetIdx, 0, phases.length);
    const target = targetIdx >= phases.length ? pos.total : phases[targetIdx].start;
    state.iv.acc = target * 1000;
    if (state.iv.running) state.iv.startAt = Date.now();
    state.iv.lastBeepSec = null;
  }
  /** Phase change + countdown beeps; returns true when the whole session finished. */
  function ivCheck(audible) {
    const iv = state.iv;
    if (!iv.running) return false;
    const pos = ivPosition();
    if (pos.done) {
      iv.running = false;
      iv.acc = pos.total * 1000;
      iv.done = true;
      iv.lastPhase = -1;
      if (audible) sounds.finish();
      return true;
    }
    if (pos.index !== iv.lastPhase) {
      const first = iv.lastPhase === -1 && pos.elapsed < 0.5;
      iv.lastPhase = pos.index;
      iv.lastBeepSec = null;
      if (audible && !(first && pos.phase.type === 'prep')) {
        if (pos.phase.type === 'work') sounds.work(); else sounds.rest();
      }
    }
    const whole = Math.ceil(pos.left);
    if (audible && whole <= 3 && whole > 0 && iv.lastBeepSec !== whole && pos.phase.dur > 4) {
      iv.lastBeepSec = whole;
      sounds.tick();
    }
    return false;
  }

  function customPresets() {
    const list = FF.store.get('timerPresets', []);
    return Array.isArray(list) ? list : [];
  }

  /* ------------------------------------------------------------------ *
   * Render
   * ------------------------------------------------------------------ */

  function ringSvg(cls) {
    return '<svg class="tm-ring ' + (cls || '') + '" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="tm-ring-bg" cx="60" cy="60" r="' + RING_R + '"></circle>' +
      '<circle class="tm-ring-fg" data-role="ring" cx="60" cy="60" r="' + RING_R + '" stroke-dasharray="' + RING_C.toFixed(2) + '" stroke-dashoffset="0"></circle>' +
      '</svg>';
  }

  function renderTimer(container) {
    let savedTitle = null; // captured lazily so the router's own title is respected
    const unbind = [];
    let wakeLock = null;

    const tabs = [
      { key: 'stopwatch', label: '⏱ Stopwatch' },
      { key: 'countdown', label: '⏳ Countdown' },
      { key: 'rest', label: '😮‍💨 Rest' },
      { key: 'interval', label: '🔥 Intervals' }
    ];

    container.innerHTML =
      '<div class="tm-page">' +
      FF.ui.pageHeader('Timer', 'Stopwatch, countdown, rest and HIIT intervals',
        '<button class="btn btn-ghost" data-action="sound" data-role="sound-btn" aria-pressed="' + state.sound + '"></button>') +
      '<div class="tm-tabs" data-role="tabs">' + FF.ui.tabs(tabs, state.mode) + '</div>' +
      '<div data-role="panel"></div>' +
      '<p class="small muted text-center tm-keys">Shortcuts: <span class="kbd">Space</span> start/pause · <span class="kbd">R</span> reset · <span class="kbd">L</span> lap / skip</p>' +
      '</div>';

    const panel = U.qs('[data-role="panel"]', container);

    function updateSoundBtn() {
      const b = U.qs('[data-role="sound-btn"]', container);
      if (b) {
        b.textContent = state.sound ? '🔊 Sound on' : '🔇 Sound off';
        b.setAttribute('aria-pressed', String(state.sound));
      }
    }

    /* ----- panels ----- */

    function stopwatchPanel() {
      const sw = state.sw;
      const laps = sw.laps.slice().reverse();
      let fastest = -1, slowest = -1;
      if (sw.laps.length > 1) {
        const splits = sw.laps.map(function (l) { return l.split; });
        fastest = splits.indexOf(Math.min.apply(null, splits));
        slowest = splits.indexOf(Math.max.apply(null, splits));
      }
      return '<div class="card tm-card">' +
        '<div class="tm-display tm-display-sw' + (sw.running ? ' is-running' : '') + '">' +
        '<div class="tm-time" data-role="time">' + fmtClock(swElapsed(), true) + '</div>' +
        '<div class="tm-sub muted" data-role="sub">' + (sw.laps.length ? 'Lap ' + (sw.laps.length + 1) : (sw.running ? 'Running' : 'Ready')) + '</div>' +
        '</div>' +
        '<div class="tm-controls">' +
        '<button class="btn tm-btn" data-action="sw-reset"' + (!sw.running && !sw.acc ? ' disabled' : '') + '>Reset</button>' +
        '<button class="btn btn-primary tm-btn tm-btn-main" data-action="sw-toggle">' + (sw.running ? 'Pause' : (sw.acc ? 'Resume' : 'Start')) + '</button>' +
        '<button class="btn tm-btn" data-action="sw-lap"' + (sw.running ? '' : ' disabled') + '>Lap</button>' +
        '</div>' +
        (laps.length
          ? '<div class="tm-laps"><table class="table"><thead><tr><th>Lap</th><th class="text-right">Split</th><th class="text-right">Total</th></tr></thead><tbody>' +
            laps.map(function (l, i) {
              const n = sw.laps.length - i;
              const cls = n - 1 === fastest ? 'tm-lap-fast' : n - 1 === slowest ? 'tm-lap-slow' : '';
              return '<tr class="' + cls + '"><td>' + n + '</td><td class="text-right">' + fmtClock(l.split, true) + '</td><td class="text-right muted">' + fmtClock(l.total, true) + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : '') +
        '</div>';
    }

    function countdownLike(c, kind) {
      const left = cdRemaining(c);
      const presets = kind === 'rest' ? REST_PRESETS : CD_PRESETS;
      const def = restDefault();
      const mm = Math.floor(c.duration / 60), ss = c.duration % 60;
      return '<div class="card tm-card">' +
        '<div class="tm-display tm-display-ring' + (c.running ? ' is-running' : '') + (c.finished ? ' is-finished' : '') + '" data-kind="' + kind + '">' +
        ringSvg(kind === 'rest' ? 'tm-ring-rest' : '') +
        '<div class="tm-ring-center">' +
        '<div class="tm-time" data-role="time">' + fmtClock(Math.ceil(left)) + '</div>' +
        '<div class="tm-sub muted" data-role="sub">' + (c.finished ? (kind === 'rest' ? 'Rest over — go!' : 'Time’s up!') : (c.running ? 'of ' + fmtShort(c.duration) : 'Ready · ' + fmtShort(c.duration))) + '</div>' +
        '</div></div>' +
        '<div class="tm-controls">' +
        '<button class="btn tm-btn" data-action="cd-minus">−' + (kind === 'rest' ? '15s' : '30s') + '</button>' +
        '<button class="btn btn-primary tm-btn tm-btn-main" data-action="cd-toggle">' + (c.running ? 'Pause' : (c.finished || left === c.duration ? 'Start' : 'Resume')) + '</button>' +
        '<button class="btn tm-btn" data-action="cd-plus">+' + (kind === 'rest' ? '15s' : '30s') + '</button>' +
        '</div>' +
        '<div class="tm-controls tm-controls-sub"><button class="btn btn-ghost btn-sm" data-action="cd-reset">Reset</button></div>' +
        '<div class="divider"></div>' +
        '<div class="tm-presets">' +
        '<div class="small muted mb-1">' + (kind === 'rest' ? 'Quick rest — tap to start' : 'Presets') + '</div>' +
        '<div class="chips">' + presets.map(function (p) {
          return '<button class="chip' + (c.duration === p ? ' active' : '') + '" data-preset="' + p + '">' + fmtShort(p) + (kind === 'rest' && p === def ? ' ★' : '') + '</button>';
        }).join('') + '</div></div>' +
        (kind === 'countdown'
          ? '<form class="tm-custom" data-role="cd-form">' +
            '<label class="tm-num"><span class="small muted">Min</span><input class="input" type="number" name="min" min="0" max="999" value="' + mm + '"></label>' +
            '<span class="tm-colon">:</span>' +
            '<label class="tm-num"><span class="small muted">Sec</span><input class="input" type="number" name="sec" min="0" max="59" value="' + ss + '"></label>' +
            '<button class="btn" type="submit">Set</button></form>'
          : '<div class="tm-rest-default small muted">Default rest in the workout logger: <strong>' + fmtShort(def) + '</strong> ' +
            (c.duration !== def ? '<button class="btn btn-ghost btn-sm" data-action="set-default-rest">Make ' + fmtShort(c.duration) + ' the default</button>' : '') + '</div>') +
        '</div>';
    }

    function intervalPanel() {
      const iv = state.iv;
      const cfg = iv.cfg;
      const sch = ivSchedule(cfg);
      const pos = ivPosition();
      const customs = customPresets();
      const started = iv.running || iv.acc > 0;
      const field = function (name, label, min, max, unit) {
        return '<label class="tm-cfg-field"><span class="small muted">' + label + '</span>' +
          '<div class="tm-stepper">' +
          '<button type="button" class="btn btn-ghost btn-sm btn-icon" data-step="' + name + '" data-dir="-1" aria-label="Decrease ' + label + '">−</button>' +
          '<input class="input" type="number" name="' + name + '" min="' + min + '" max="' + max + '" value="' + esc(cfg[name]) + '"' + (started ? ' disabled' : '') + '>' +
          '<button type="button" class="btn btn-ghost btn-sm btn-icon" data-step="' + name + '" data-dir="1" aria-label="Increase ' + label + '">＋</button>' +
          '</div><span class="small muted">' + unit + '</span></label>';
      };
      return '<div class="tm-iv-layout">' +
        '<div class="card tm-card">' +
        '<div class="tm-display tm-display-iv' + (started ? ' is-running' : '') + '" data-role="iv-display" data-phase="' + (!started ? 'idle' : pos.done ? 'done' : (pos.phase ? pos.phase.type : 'prep')) + '">' +
        '<div class="tm-phase" data-role="phase">' + (pos.done && iv.done ? 'Done 🎉' : (started && pos.phase ? PHASE_LABEL[pos.phase.type] : 'Ready')) + '</div>' +
        '<div class="tm-time tm-time-xl" data-role="time">' + fmtClock(Math.ceil(started ? pos.left : (sch.phases[0] ? sch.phases[0].dur : 0))) + '</div>' +
        '<div class="tm-iv-meta" data-role="meta"></div>' +
        '<div class="tm-iv-bar"><div class="tm-iv-fill" data-role="iv-fill"></div></div>' +
        '<div class="tm-iv-next small" data-role="next"></div>' +
        '</div>' +
        '<div class="tm-controls">' +
        '<button class="btn tm-btn" data-action="iv-back" title="Previous phase"' + (started ? '' : ' disabled') + '>⏮</button>' +
        '<button class="btn btn-primary tm-btn tm-btn-main" data-action="iv-toggle">' + (iv.running ? 'Pause' : (started && !iv.done ? 'Resume' : 'Start')) + '</button>' +
        '<button class="btn tm-btn" data-action="iv-skip" title="Next phase"' + (started && !iv.done ? '' : ' disabled') + '>⏭</button>' +
        '</div>' +
        '<div class="tm-controls tm-controls-sub"><button class="btn btn-ghost btn-sm" data-action="iv-reset"' + (started ? '' : ' disabled') + '>Reset</button></div>' +
        '</div>' +
        '<div class="card tm-card tm-cfg">' +
        '<div class="card-header"><h3 class="card-title">Setup</h3><span class="small muted">Total ' + fmtClock(sch.total) + '</span></div>' +
        '<div class="card-body">' +
        '<form class="tm-cfg-grid" data-role="iv-form">' +
        field('work', 'Work', 1, 3600, 'seconds') +
        field('rest', 'Rest', 0, 3600, 'seconds') +
        field('rounds', 'Rounds', 1, 100, 'per set') +
        field('sets', 'Sets', 1, 20, 'blocks') +
        field('setRest', 'Set break', 0, 3600, 'seconds') +
        field('prep', 'Prep', 0, 120, 'seconds') +
        '</form>' +
        (started ? '<p class="small muted">Reset the timer to change the setup.</p>' : '') +
        '<div class="small muted mt-2 mb-1">Presets</div>' +
        '<div class="tm-iv-presets">' + IV_PRESETS.map(function (p) {
          return '<button type="button" class="tm-preset' + (cfg.id === p.id ? ' active' : '') + '" data-iv-preset="' + p.id + '"' + (started ? ' disabled' : '') + '>' +
            '<strong>' + esc(p.name) + '</strong><span class="small muted">' + esc(p.desc) + '</span></button>';
        }).join('') +
        customs.map(function (p) {
          return '<div class="tm-preset tm-preset-custom' + (cfg.id === p.id ? ' active' : '') + '">' +
            '<button type="button" class="tm-preset-main" data-iv-preset="' + esc(p.id) + '"' + (started ? ' disabled' : '') + '><strong>' + esc(p.name) + '</strong>' +
            '<span class="small muted">' + p.work + 's / ' + p.rest + 's × ' + p.rounds + (p.sets > 1 ? ' × ' + p.sets : '') + '</span></button>' +
            '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-action="del-preset" data-id="' + esc(p.id) + '" aria-label="Delete preset">✕</button></div>';
        }).join('') + '</div>' +
        '<button class="btn btn-ghost btn-sm mt-2" data-action="save-preset">＋ Save current as preset</button>' +
        '</div></div></div>';
    }

    function renderPanel() {
      U.qsa('[data-tab]', container).forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === state.mode); });
      if (state.mode === 'stopwatch') panel.innerHTML = stopwatchPanel();
      else if (state.mode === 'countdown') panel.innerHTML = countdownLike(state.cd, 'countdown');
      else if (state.mode === 'rest') panel.innerHTML = countdownLike(state.rest, 'rest');
      else panel.innerHTML = intervalPanel();
      updateDisplay();
      syncWakeLock();
    }

    /* ----- per-tick display update (no re-render) ----- */

    function setRing(fraction) {
      const ring = U.qs('[data-role="ring"]', panel);
      if (ring) ring.setAttribute('stroke-dashoffset', (RING_C * (1 - U.clamp(fraction, 0, 1))).toFixed(2));
    }

    function updateDisplay() {
      const timeEl = U.qs('[data-role="time"]', panel);
      if (!timeEl) return;
      let titleTime = null;
      if (state.mode === 'stopwatch') {
        const t = swElapsed();
        timeEl.innerHTML = fmtClock(t, true);
        if (state.sw.running) titleTime = U.fmtDuration(t);
      } else if (state.mode === 'countdown' || state.mode === 'rest') {
        const c = state.mode === 'rest' ? state.rest : state.cd;
        const left = cdRemaining(c);
        timeEl.textContent = U.fmtDuration(Math.ceil(left));
        setRing(c.duration ? left / c.duration : 0);
        const disp = timeEl.closest('.tm-display');
        if (disp) disp.classList.toggle('is-ending', c.running && left <= 5);
        if (c.running) titleTime = U.fmtDuration(Math.ceil(left));
      } else {
        const iv = state.iv;
        const started = iv.running || iv.acc > 0;
        const pos = ivPosition();
        const disp = U.qs('[data-role="iv-display"]', panel);
        const cfg = iv.cfg;
        if (started && !pos.done) {
          timeEl.textContent = U.fmtDuration(Math.ceil(pos.left));
          const phEl = U.qs('[data-role="phase"]', panel);
          if (phEl) phEl.textContent = PHASE_LABEL[pos.phase.type];
          if (disp) {
            disp.setAttribute('data-phase', pos.phase.type);
            disp.classList.toggle('is-ending', pos.left <= 3);
          }
          titleTime = PHASE_LABEL[pos.phase.type] + ' ' + U.fmtDuration(Math.ceil(pos.left));
        }
        const meta = U.qs('[data-role="meta"]', panel);
        if (meta) {
          const ph = pos.phase;
          const round = ph ? Math.max(1, ph.round) : cfg.rounds;
          const set = ph ? ph.set : cfg.sets;
          meta.innerHTML =
            '<span><strong>' + (started ? round : 0) + '</strong>/' + cfg.rounds + '<small> rounds</small></span>' +
            (cfg.sets > 1 ? '<span><strong>' + set + '</strong>/' + cfg.sets + '<small> sets</small></span>' : '') +
            '<span><strong>' + fmtClock(Math.max(0, pos.total - pos.elapsed)) + '</strong><small> left</small></span>';
        }
        const fill = U.qs('[data-role="iv-fill"]', panel);
        if (fill) fill.style.width = (pos.total ? 100 * pos.elapsed / pos.total : 0).toFixed(2) + '%';
        const nextEl = U.qs('[data-role="next"]', panel);
        if (nextEl) {
          const nx = pos.sch.phases[pos.index + 1];
          nextEl.textContent = pos.done ? (iv.done ? 'Great work! Session complete.' : '') :
            nx ? 'Next: ' + PHASE_LABEL[nx.type] + ' · ' + fmtShort(nx.dur) : 'Last phase — finish strong!';
        }
      }
      if (titleTime) {
        if (savedTitle == null) savedTitle = document.title;
        document.title = titleTime + ' · FitFuel';
      } else if (savedTitle != null) {
        document.title = savedTitle;
        savedTitle = null;
      }
    }

    /* ----- ticking ----- */

    function anyRunning() {
      return state.sw.running || state.cd.running || state.rest.running || state.iv.running;
    }

    function tick() {
      // Completion checks run for every timer so alerts fire even on another tab of this page.
      let rerender = false;
      if (cdCheck(state.cd, true)) {
        FF.ui.toast('⏳ Countdown finished', 'success');
        rerender = rerender || state.mode === 'countdown';
      }
      if (cdCheck(state.rest, true)) {
        FF.ui.toast('😮‍💨 Rest over — next set!', 'info');
        rerender = rerender || state.mode === 'rest';
      }
      if (ivCheck(true)) {
        FF.ui.toast('🔥 Interval session complete!', 'success');
        rerender = rerender || state.mode === 'interval';
      }
      if (rerender) renderPanel(); else updateDisplay();
    }

    const ticker = setInterval(tick, 100);

    /* ----- wake lock (keep the screen on while a timer runs) ----- */

    function syncWakeLock() {
      const want = anyRunning();
      try {
        if (want && !wakeLock && navigator.wakeLock && navigator.wakeLock.request) {
          wakeLock = 'pending';
          navigator.wakeLock.request('screen').then(function (lock) {
            if (wakeLock === 'pending') wakeLock = lock; else lock.release();
          }).catch(function () { wakeLock = null; });
        } else if (!want && wakeLock) {
          if (wakeLock !== 'pending' && wakeLock.release) wakeLock.release();
          wakeLock = null;
        }
      } catch (e) { wakeLock = null; }
    }

    /* ----- actions ----- */

    function current() {
      return state.mode === 'rest' ? state.rest : state.cd;
    }

    function primary() {
      unlockAudio();
      if (state.mode === 'stopwatch') swToggle();
      else if (state.mode === 'interval') {
        const wasIdle = !state.iv.running && state.iv.acc === 0;
        ivToggle();
        if (wasIdle) { state.iv.lastPhase = -1; ivCheck(true); }
      } else cdToggle(current());
      renderPanel();
    }

    function reset() {
      if (state.mode === 'stopwatch') swReset();
      else if (state.mode === 'interval') ivReset();
      else cdReset(current());
      renderPanel();
    }

    function lapOrSkip() {
      if (state.mode === 'stopwatch') swLap();
      else if (state.mode === 'interval') ivJump(1);
      else return;
      renderPanel();
    }

    function readIvForm() {
      const form = U.qs('[data-role="iv-form"]', panel);
      if (!form) return;
      const v = U.formToObject(form);
      const cfg = state.iv.cfg;
      cfg.work = U.clamp(Math.round(v.work || 1), 1, 3600);
      cfg.rest = U.clamp(Math.round(v.rest || 0), 0, 3600);
      cfg.rounds = U.clamp(Math.round(v.rounds || 1), 1, 100);
      cfg.sets = U.clamp(Math.round(v.sets || 1), 1, 20);
      cfg.setRest = U.clamp(Math.round(v.setRest || 0), 0, 3600);
      cfg.prep = U.clamp(Math.round(v.prep || 0), 0, 120);
      cfg.id = 'custom';
    }

    unbind.push(U.on(container, 'click', '[data-tab]', function (e, el) {
      state.mode = el.getAttribute('data-tab');
      renderPanel();
    }));

    unbind.push(U.on(container, 'click', '[data-action]', function (e, el) {
      const a = el.getAttribute('data-action');
      switch (a) {
        case 'sound':
          state.sound = !state.sound;
          FF.store.set('timerSound', state.sound);
          updateSoundBtn();
          if (state.sound) { unlockAudio(); sounds.tick(); }
          break;
        case 'sw-toggle': case 'cd-toggle': case 'iv-toggle': primary(); break;
        case 'sw-reset': case 'cd-reset': case 'iv-reset': reset(); break;
        case 'sw-lap': swLap(); renderPanel(); break;
        case 'cd-plus': cdAdjust(current(), state.mode === 'rest' ? 15 : 30); renderPanel(); break;
        case 'cd-minus': cdAdjust(current(), state.mode === 'rest' ? -15 : -30); renderPanel(); break;
        case 'iv-skip': ivJump(1); renderPanel(); break;
        case 'iv-back': ivJump(-1); renderPanel(); break;
        case 'set-default-rest':
          FF.store.update('settings', function (s) { return Object.assign({}, s || {}, { restSeconds: state.rest.duration }); }, {});
          FF.ui.toast('Default rest set to ' + fmtShort(state.rest.duration), 'success');
          renderPanel();
          break;
        case 'save-preset': {
          readIvForm();
          const cfg = state.iv.cfg;
          FF.ui.prompt('Preset name', { title: 'Save interval preset', value: cfg.work + '/' + cfg.rest + ' × ' + cfg.rounds, placeholder: 'e.g. Leg burner' }).then(function (name) {
            if (name == null) return;
            const preset = {
              id: 'c-' + U.uid(), name: String(name).trim() || 'Custom',
              prep: cfg.prep, work: cfg.work, rest: cfg.rest, rounds: cfg.rounds, sets: cfg.sets, setRest: cfg.setRest
            };
            FF.store.set('timerPresets', customPresets().concat([preset]));
            state.iv.cfg = Object.assign({}, preset);
            FF.ui.toast('Preset saved', 'success');
            renderPanel();
          });
          break;
        }
        case 'del-preset': {
          const id = el.getAttribute('data-id');
          FF.store.set('timerPresets', customPresets().filter(function (p) { return p.id !== id; }));
          renderPanel();
          break;
        }
      }
    }));

    unbind.push(U.on(container, 'click', '[data-preset]', function (e, el) {
      unlockAudio();
      const secs = parseInt(el.getAttribute('data-preset'), 10);
      cdSet(current(), secs, state.mode === 'rest');
      renderPanel();
    }));

    unbind.push(U.on(container, 'click', '[data-iv-preset]', function (e, el) {
      if (state.iv.running || state.iv.acc > 0) return;
      const id = el.getAttribute('data-iv-preset');
      const p = IV_PRESETS.concat(customPresets()).find(function (x) { return x.id === id; });
      if (p) { state.iv.cfg = Object.assign({ sets: 1, setRest: 0, prep: 10 }, p); renderPanel(); }
    }));

    unbind.push(U.on(container, 'click', '[data-step]', function (e, el) {
      if (state.iv.running || state.iv.acc > 0) return;
      const name = el.getAttribute('data-step');
      const input = U.qs('input[name="' + name + '"]', panel);
      if (!input) return;
      const step = (name === 'work' || name === 'rest' || name === 'setRest') ? 5 : 1;
      input.value = Math.max(Number(input.min) || 0, (Number(input.value) || 0) + step * Number(el.getAttribute('data-dir')));
      readIvForm();
      renderPanel();
    }));

    unbind.push(U.on(container, 'change', '[data-role="iv-form"] input', function () {
      readIvForm();
      renderPanel();
    }));

    unbind.push(U.on(container, 'submit', '[data-role="cd-form"]', function (e, form) {
      e.preventDefault();
      const v = U.formToObject(form);
      const secs = (Number(v.min) || 0) * 60 + U.clamp(Number(v.sec) || 0, 0, 59);
      if (secs <= 0) { FF.ui.toast('Enter a time greater than zero', 'warn'); return; }
      cdSet(state.cd, secs, false);
      renderPanel();
    }));

    // Keyboard shortcuts (ignored while typing in inputs).
    function onKey(e) {
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('.modal, [role="dialog"]') && document.querySelector('.modal, [role="dialog"]').offsetParent !== null) return;
      if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); primary(); }
      else if (e.key === 'r' || e.key === 'R') reset();
      else if (e.key === 'l' || e.key === 'L') lapOrSkip();
    }
    document.addEventListener('keydown', onKey);

    function onVisible() {
      if (document.visibilityState === 'visible') { wakeLock = null; syncWakeLock(); }
    }
    document.addEventListener('visibilitychange', onVisible);

    updateSoundBtn();
    renderPanel();

    return function cleanup() {
      clearInterval(ticker);
      unbind.forEach(function (fn) { fn(); });
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisible);
      try { if (wakeLock && wakeLock !== 'pending' && wakeLock.release) wakeLock.release(); } catch (e) { /* ignore */ }
      wakeLock = null;
      if (savedTitle != null) document.title = savedTitle;
    };
  }

  FF.router.register('/timer', {
    title: 'Timer',
    nav: true,
    icon: '⏱️',
    order: 50,
    group: 'Tools',
    render: renderTimer
  });
})();
