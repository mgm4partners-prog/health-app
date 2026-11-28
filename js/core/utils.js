/* FitFuel — core utilities (FF.utils) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  let uidCounter = 0;

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function uid() {
    uidCounter = (uidCounter + 1) % 1e6;
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + uidCounter.toString(36);
  }

  function toISODate(date) {
    const d = date instanceof Date ? date : new Date(date);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function today() {
    return toISODate(new Date());
  }

  function parseDate(iso) {
    if (!iso) return new Date(NaN);
    const parts = String(iso).split('-').map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function addDays(iso, n) {
    const d = parseDate(iso);
    d.setDate(d.getDate() + n);
    return toISODate(d);
  }

  function daysBetween(a, b) {
    const ms = parseDate(b).getTime() - parseDate(a).getTime();
    return Math.round(ms / 86400000);
  }

  function lastNDays(n, endIso) {
    const end = endIso || today();
    const out = [];
    for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i));
    return out;
  }

  function startOfWeek(iso, weekStart) {
    const d = parseDate(iso || today());
    const ws = weekStart == null ? 1 : weekStart;
    const diff = (d.getDay() - ws + 7) % 7;
    d.setDate(d.getDate() - diff);
    return toISODate(d);
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function fmtDate(iso, style) {
    const d = parseDate(iso);
    if (isNaN(d)) return '';
    switch (style) {
      case 'long':
        return DAYS_LONG[d.getDay()] + ', ' + MONTHS_LONG[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
      case 'weekday':
        return DAYS[d.getDay()];
      case 'month':
        return MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear();
      case 'medium':
        return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
      case 'full':
        return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
      default:
        return MONTHS[d.getMonth()] + ' ' + d.getDate();
    }
  }

  function relativeDate(iso) {
    const diff = daysBetween(iso, today());
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff === -1) return 'Tomorrow';
    if (diff > 1 && diff < 7) return diff + ' days ago';
    if (diff < -1 && diff > -7) return 'In ' + -diff + ' days';
    return fmtDate(iso, 'full');
  }

  function fmtNum(n, decimals) {
    if (n == null || isNaN(n)) return '–';
    const d = decimals == null ? 0 : decimals;
    return Number(n).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function fmtDuration(seconds) {
    const s = Math.max(0, Math.round(seconds || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0 ? h + ':' + pad(m) + ':' + pad(sec) : pad(m) + ':' + pad(sec);
  }

  function round(n, d) {
    const f = Math.pow(10, d || 0);
    return Math.round((Number(n) || 0) * f) / f;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function sum(arr, fn) {
    return (arr || []).reduce(function (acc, x) {
      return acc + (Number(fn ? fn(x) : x) || 0);
    }, 0);
  }

  function avg(arr, fn) {
    return arr && arr.length ? sum(arr, fn) / arr.length : 0;
  }

  function groupBy(arr, fn) {
    const out = {};
    (arr || []).forEach(function (x) {
      const k = typeof fn === 'function' ? fn(x) : x[fn];
      (out[k] = out[k] || []).push(x);
    });
    return out;
  }

  function sortBy(arr, fn, desc) {
    const get = typeof fn === 'function' ? fn : function (x) { return x[fn]; };
    return (arr || []).slice().sort(function (a, b) {
      const va = get(a);
      const vb = get(b);
      const r = va < vb ? -1 : va > vb ? 1 : 0;
      return desc ? -r : r;
    });
  }

  function unique(arr) {
    return Array.from(new Set(arr || []));
  }

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  }

  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments;
      const self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 200);
    };
  }

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function on(root, event, selector, handler) {
    const listener = function (e) {
      const target = e.target.closest ? e.target.closest(selector) : null;
      if (target && root.contains(target)) handler(e, target);
    };
    root.addEventListener(event, listener);
    return function () { root.removeEventListener(event, listener); };
  }

  function formToObject(form) {
    const out = {};
    Array.from(form.elements).forEach(function (el) {
      if (!el.name || el.disabled) return;
      if (el.type === 'checkbox') {
        out[el.name] = el.checked;
      } else if (el.type === 'radio') {
        if (el.checked) out[el.name] = el.value;
      } else if (el.type === 'number' || el.type === 'range') {
        out[el.name] = el.value === '' ? null : Number(el.value);
      } else {
        out[el.name] = el.value.trim();
      }
    });
    return out;
  }

  function downloadFile(name, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 0);
  }

  function capitalize(s) {
    s = String(s || '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function titleCase(s) {
    return String(s || '').replace(/[_-]+/g, ' ').replace(/\w\S*/g, capitalize);
  }

  function slug(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function pluralize(n, word, plural) {
    return n + ' ' + (n === 1 ? word : plural || word + 's');
  }

  function fuzzyMatch(text, query) {
    if (!query) return true;
    const t = String(text).toLowerCase();
    return String(query).toLowerCase().split(/\s+/).filter(Boolean).every(function (w) {
      return t.indexOf(w) !== -1;
    });
  }

  function paginate(arr, page, perPage) {
    const total = Math.max(1, Math.ceil(arr.length / perPage));
    const p = clamp(page, 1, total);
    return { items: arr.slice((p - 1) * perPage, p * perPage), page: p, total: total };
  }

  function parseQuery(str) {
    const out = {};
    String(str || '').replace(/^\?/, '').split('&').filter(Boolean).forEach(function (pair) {
      const i = pair.indexOf('=');
      const k = decodeURIComponent(i === -1 ? pair : pair.slice(0, i));
      out[k] = i === -1 ? '' : decodeURIComponent(pair.slice(i + 1));
    });
    return out;
  }

  function buildQuery(obj) {
    const parts = Object.keys(obj || {}).filter(function (k) {
      return obj[k] !== '' && obj[k] != null;
    }).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(obj[k]);
    });
    return parts.length ? '?' + parts.join('&') : '';
  }

  FF.utils = {
    uid: uid,
    today: today,
    toISODate: toISODate,
    parseDate: parseDate,
    addDays: addDays,
    daysBetween: daysBetween,
    lastNDays: lastNDays,
    startOfWeek: startOfWeek,
    fmtDate: fmtDate,
    relativeDate: relativeDate,
    fmtNum: fmtNum,
    fmtDuration: fmtDuration,
    round: round,
    clamp: clamp,
    sum: sum,
    avg: avg,
    groupBy: groupBy,
    sortBy: sortBy,
    unique: unique,
    esc: esc,
    debounce: debounce,
    qs: qs,
    qsa: qsa,
    on: on,
    formToObject: formToObject,
    downloadFile: downloadFile,
    capitalize: capitalize,
    titleCase: titleCase,
    slug: slug,
    pluralize: pluralize,
    fuzzyMatch: fuzzyMatch,
    paginate: paginate,
    parseQuery: parseQuery,
    buildQuery: buildQuery,
    MONTHS: MONTHS,
    DAYS: DAYS
  };
})();
