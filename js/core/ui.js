/* FitFuel — UI kit: toasts, modals, and HTML helpers (FF.ui) */
(function () {
  'use strict';
  window.FF = window.FF || {};
  const esc = function (s) { return FF.utils.esc(s); };

  /* ---------------- Toasts ---------------- */
  const TOAST_ICONS = { info: 'ℹ️', success: '✅', error: '⛔', warn: '⚠️' };

  function toastHost() {
    let host = document.getElementById('toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-host';
      host.className = 'toast-host';
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, type, ms) {
    const kind = TOAST_ICONS[type] ? type : 'info';
    const el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon">' + TOAST_ICONS[kind] + '</span>' +
      '<span class="toast-msg">' + esc(message) + '</span>' +
      '<button class="toast-close" aria-label="Dismiss">×</button>';
    toastHost().appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    let timer = setTimeout(dismiss, ms || (kind === 'error' ? 5000 : 3000));
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 250);
    }
    el.querySelector('.toast-close').addEventListener('click', dismiss);
    el.addEventListener('mouseenter', function () { clearTimeout(timer); });
    el.addEventListener('mouseleave', function () { timer = setTimeout(dismiss, 1500); });
    return dismiss;
  }

  /* ---------------- Modals ---------------- */
  const openModals = [];

  function modal(opts) {
    const o = opts || {};
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    const actions = o.actions || [];
    backdrop.innerHTML =
      '<div class="modal modal-' + (o.size || 'md') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title || 'Dialog') + '">' +
        '<div class="modal-header">' +
          '<h3 class="modal-title">' + esc(o.title || '') + '</h3>' +
          '<button class="btn-icon modal-x" aria-label="Close">×</button>' +
        '</div>' +
        '<div class="modal-body">' + (o.body || '') + '</div>' +
        (actions.length ? '<div class="modal-footer">' + actions.map(function (a, i) {
          return '<button class="btn btn-' + (a.kind || 'ghost') + '" data-action="' + i + '">' + esc(a.label) + '</button>';
        }).join('') + '</div>' : '') +
      '</div>';
    document.body.appendChild(backdrop);
    document.body.classList.add('modal-open');
    const el = backdrop.querySelector('.modal');
    const previousFocus = document.activeElement;

    function close() {
      const i = openModals.indexOf(api);
      if (i !== -1) openModals.splice(i, 1);
      backdrop.classList.remove('show');
      setTimeout(function () { backdrop.remove(); }, 200);
      if (!openModals.length) document.body.classList.remove('modal-open');
      if (previousFocus && previousFocus.focus) previousFocus.focus();
      if (o.onClose) o.onClose();
    }

    backdrop.addEventListener('mousedown', function (e) {
      if (e.target === backdrop && o.dismissable !== false) close();
    });
    el.querySelector('.modal-x').addEventListener('click', close);
    FF.utils.qsa('[data-action]', el).forEach(function (btn) {
      btn.addEventListener('click', function () {
        const a = actions[Number(btn.dataset.action)];
        const result = a.onClick ? a.onClick(el) : undefined;
        if (result !== false) close();
      });
    });
    // Enter inside a form submits the primary action.
    el.addEventListener('submit', function (e) {
      e.preventDefault();
      const primary = el.querySelector('.modal-footer .btn-primary, .modal-footer .btn-danger');
      if (primary) primary.click();
    });

    const api = { el: el, close: close };
    openModals.push(api);
    requestAnimationFrame(function () {
      backdrop.classList.add('show');
      const focusable = el.querySelector('[autofocus], input, select, textarea, .modal-footer .btn-primary');
      if (focusable) focusable.focus();
    });
    if (o.onOpen) o.onOpen(el, api);
    return api;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openModals.length) {
      openModals[openModals.length - 1].close();
    }
  });

  function closeAllModals() {
    openModals.slice().forEach(function (m) { m.close(); });
  }

  function confirm(message, opts) {
    const o = opts || {};
    return new Promise(function (resolve) {
      let answered = false;
      modal({
        title: o.title || 'Are you sure?',
        size: 'sm',
        body: '<p>' + esc(message) + '</p>',
        actions: [
          { label: o.cancelLabel || 'Cancel', kind: 'ghost', onClick: function () { answered = true; resolve(false); } },
          { label: o.okLabel || 'OK', kind: o.danger ? 'danger' : 'primary', onClick: function () { answered = true; resolve(true); } }
        ],
        onClose: function () { if (!answered) resolve(false); }
      });
    });
  }

  function prompt(message, opts) {
    const o = opts || {};
    return new Promise(function (resolve) {
      let answered = false;
      modal({
        title: o.title || 'Input',
        size: 'sm',
        body: '<form class="stack"><label class="field"><span>' + esc(message) + '</span>' +
          '<input class="input" name="value" type="' + esc(o.type || 'text') + '" value="' + esc(o.value == null ? '' : o.value) +
          '" placeholder="' + esc(o.placeholder || '') + '" autofocus></label></form>',
        actions: [
          { label: 'Cancel', kind: 'ghost', onClick: function () { answered = true; resolve(null); } },
          { label: o.okLabel || 'Save', kind: 'primary', onClick: function (el) { answered = true; resolve(el.querySelector('input').value); } }
        ],
        onClose: function () { if (!answered) resolve(null); }
      });
    });
  }

  /* ---------------- HTML helpers ---------------- */
  function empty(icon, title, text, actionHtml) {
    return '<div class="empty"><div class="empty-icon">' + (icon || '📭') + '</div>' +
      '<h3>' + esc(title || 'Nothing here yet') + '</h3>' +
      (text ? '<p class="muted">' + esc(text) + '</p>' : '') +
      (actionHtml ? '<div class="mt-2">' + actionHtml + '</div>' : '') + '</div>';
  }

  function stat(label, value, sub, icon) {
    return '<div class="stat">' +
      (icon ? '<div class="stat-icon">' + icon + '</div>' : '') +
      '<div class="stat-main"><div class="stat-label">' + esc(label) + '</div>' +
      '<div class="stat-value">' + value + '</div>' +
      (sub ? '<div class="stat-sub">' + sub + '</div>' : '') + '</div></div>';
  }

  function progress(value, max, opts) {
    const o = opts || {};
    const pct = max > 0 ? FF.utils.clamp((value / max) * 100, 0, 100) : 0;
    const over = max > 0 && value > max;
    return '<div class="progress-wrap">' +
      (o.label || o.showValue ? '<div class="progress-head"><span>' + esc(o.label || '') + '</span>' +
        (o.showValue !== false ? '<span class="muted">' + FF.utils.fmtNum(value) + ' / ' + FF.utils.fmtNum(max) + (o.unit ? ' ' + esc(o.unit) : '') + '</span>' : '') +
      '</div>' : '') +
      '<div class="progress' + (over ? ' over' : '') + '"><div class="progress-bar" style="width:' + pct.toFixed(1) + '%;' +
      (o.color ? 'background:' + o.color + ';' : '') + '"></div></div></div>';
  }

  function ring(value, max, opts) {
    const o = opts || {};
    const size = o.size || 140;
    const stroke = o.stroke || 12;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const pct = max > 0 ? FF.utils.clamp(value / max, 0, 1) : 0;
    const color = o.color || 'var(--primary)';
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--surface-2)" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke +
      '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - pct)).toFixed(2) +
      '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')" class="ring-bar"/></svg>' +
      '<div class="ring-center"><div class="ring-label">' + (o.label != null ? o.label : Math.round(pct * 100) + '%') + '</div>' +
      (o.sub ? '<div class="ring-sub">' + esc(o.sub) + '</div>' : '') + '</div></div>';
  }

  function tabs(items, active, cls) {
    return '<div class="tabs ' + (cls || '') + '" role="tablist">' + items.map(function (t) {
      return '<button class="tab' + (t.key === active ? ' active' : '') + '" role="tab" data-tab="' + esc(t.key) + '">' + esc(t.label) + '</button>';
    }).join('') + '</div>';
  }

  function badge(text, kind) {
    return '<span class="badge' + (kind ? ' badge-' + kind : '') + '">' + esc(text) + '</span>';
  }

  function pageHeader(title, subtitle, actionsHtml) {
    return '<div class="page-header"><div><h1 class="page-title">' + esc(title) + '</h1>' +
      (subtitle ? '<p class="page-sub muted">' + subtitle + '</p>' : '') + '</div>' +
      (actionsHtml ? '<div class="page-actions">' + actionsHtml + '</div>' : '') + '</div>';
  }

  function select(name, options, selected, attrs) {
    return '<select class="input" name="' + esc(name) + '" ' + (attrs || '') + '>' + (options || []).map(function (opt) {
      const o = typeof opt === 'object' ? opt : { value: opt, label: FF.utils.titleCase(opt) };
      return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(selected) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('') + '</select>';
  }

  function field(label, inputHtml, hint) {
    return '<label class="field"><span class="field-label">' + esc(label) + '</span>' + inputHtml +
      (hint ? '<small class="muted">' + esc(hint) + '</small>' : '') + '</label>';
  }

  function card(title, bodyHtml, actionsHtml, cls) {
    return '<section class="card ' + (cls || '') + '">' +
      (title ? '<div class="card-header"><h2 class="card-title">' + esc(title) + '</h2>' + (actionsHtml || '') + '</div>' : '') +
      '<div class="card-body">' + bodyHtml + '</div></section>';
  }

  function loading(text) {
    return '<div class="loading"><span class="spinner"></span>' + esc(text || 'Loading…') + '</div>';
  }

  FF.ui = {
    toast: toast,
    modal: modal,
    closeAllModals: closeAllModals,
    confirm: confirm,
    prompt: prompt,
    empty: empty,
    stat: stat,
    progress: progress,
    ring: ring,
    tabs: tabs,
    badge: badge,
    pageHeader: pageHeader,
    select: select,
    field: field,
    card: card,
    loading: loading
  };
})();
