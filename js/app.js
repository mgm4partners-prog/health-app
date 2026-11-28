/* FitFuel — application bootstrap: shell, navigation, theme, shortcuts */
(function () {
  'use strict';
  const U = FF.utils;

  const GROUP_ORDER = ['Overview', 'Training', 'Nutrition', 'Progress', 'Tools', 'Other'];

  function applyTheme() {
    const settings = FF.store.get('settings', {});
    const theme = settings.theme || 'system';
    if (theme === 'system') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = theme;
    }
  }

  function renderNav() {
    const nav = U.qs('#nav');
    if (!nav) return;
    const groups = U.groupBy(FF.router.navRoutes(), function (r) { return r.group || 'Other'; });
    const names = Object.keys(groups).sort(function (a, b) {
      return GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b);
    });
    nav.innerHTML = names.map(function (g) {
      return '<div class="nav-group"><div class="nav-group-title">' + U.esc(g) + '</div>' +
        groups[g].map(function (r) {
          const label = typeof r.title === 'function' ? r.title({}) : r.title;
          return '<a class="nav-link" href="#' + r.pattern + '" data-path="' + r.pattern + '">' +
            '<span class="nav-icon">' + (r.icon || '•') + '</span><span>' + U.esc(r.navLabel || label) + '</span></a>';
        }).join('') + '</div>';
    }).join('');
  }

  function highlightNav(route) {
    const path = route.path || '';
    let best = null;
    U.qsa('#nav .nav-link').forEach(function (a) {
      a.classList.remove('active');
      const p = a.dataset.path;
      if (path === p || path.indexOf(p + '/') === 0) {
        if (!best || p.length > best.dataset.path.length) best = a;
      }
    });
    if (best) best.classList.add('active');
    const titleEl = U.qs('#topbar-title');
    if (titleEl) titleEl.textContent = document.title.replace(/ · FitFuel$/, '').replace(/^FitFuel$/, 'FitFuel');
    U.qs('#app').classList.remove('nav-open');
  }

  function bindShell() {
    const app = U.qs('#app');
    U.qs('#menu-btn').addEventListener('click', function () { app.classList.toggle('nav-open'); });
    U.qs('#sidebar-backdrop').addEventListener('click', function () { app.classList.remove('nav-open'); });
    U.qs('#theme-btn').addEventListener('click', function () {
      const s = FF.store.get('settings', {});
      const dark = document.documentElement.dataset.theme === 'dark' ||
        (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      s.theme = dark ? 'light' : 'dark';
      FF.store.set('settings', s);
    });
    U.qs('#quick-btn').addEventListener('click', quickAdd);
  }

  function quickAdd() {
    FF.ui.modal({
      title: 'Quick add',
      size: 'sm',
      body: '<div class="stack">' +
        '<a class="btn btn-block" href="#/nutrition">🍽️ Log food</a>' +
        '<a class="btn btn-block" href="#/workouts/new">🏋️ Start workout</a>' +
        '<a class="btn btn-block" href="#/water">💧 Add water</a>' +
        '<a class="btn btn-block" href="#/progress">⚖️ Log weight</a>' +
        '<a class="btn btn-block" href="#/timer">⏱️ Timer</a></div>'
    });
  }

  // Keyboard shortcuts: g + key to jump around.
  const SHORTCUTS = { d: '/dashboard', w: '/workouts', e: '/exercises', n: '/nutrition', f: '/foods', r: '/recipes', p: '/progress', t: '/timer', s: '/settings', m: '/meal-plan', g: '/goals' };
  let pendingG = false;
  function bindShortcuts() {
    document.addEventListener('keydown', function (e) {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (pendingG && SHORTCUTS[e.key]) {
        FF.router.navigate(SHORTCUTS[e.key]);
        pendingG = false;
        return;
      }
      pendingG = e.key === 'g';
      if (pendingG) setTimeout(function () { pendingG = false; }, 1000);
      if (e.key === '?') showShortcuts();
    });
  }

  function showShortcuts() {
    FF.ui.modal({
      title: 'Keyboard shortcuts',
      size: 'sm',
      body: '<table class="table"><tbody>' + Object.keys(SHORTCUTS).map(function (k) {
        return '<tr><td><span class="kbd">g</span> then <span class="kbd">' + k + '</span></td><td>' + U.esc(SHORTCUTS[k].slice(1)) + '</td></tr>';
      }).join('') + '<tr><td><span class="kbd">?</span></td><td>this help</td></tr><tr><td><span class="kbd">Esc</span></td><td>close dialog</td></tr></tbody></table>'
    });
  }

  function boot() {
    applyTheme();
    FF.store.subscribe('settings', applyTheme);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { FF.router.refresh(); });
    renderNav();
    bindShell();
    bindShortcuts();
    FF.router.onChange(highlightNav);
    // First visit with no profile → onboarding (if that page is registered).
    if (!FF.store.get('profile', null) && !window.location.hash &&
        FF.router.routes().some(function (r) { return r.pattern === '/onboarding'; })) {
      window.location.hash = '/onboarding';
    }
    FF.router.start(U.qs('#view'));
    const year = U.qs('#year');
    if (year) year.textContent = new Date().getFullYear();
    if (!FF.store.persistent) FF.ui.toast('Browser storage is unavailable — data will not be saved.', 'warn');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
