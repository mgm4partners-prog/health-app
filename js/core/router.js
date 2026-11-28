/* FitFuel — hash router (FF.router) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const routes = [];
  let container = null;
  let cleanup = null;
  let currentRoute = { path: '', params: {}, query: {} };
  const hooks = { change: [] };

  function compile(pattern) {
    const keys = [];
    const re = pattern
      .replace(/\/+$/, '')
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\/:(\w+)/g, function (_, k) {
        keys.push(k);
        return '/([^/]+)';
      });
    return { re: new RegExp('^' + (re || '') + '/?$'), keys: keys };
  }

  function register(pattern, def) {
    const c = compile(pattern);
    routes.push(Object.assign({ pattern: pattern, nav: false, order: 100, group: 'Other' }, def, c));
  }

  function match(path) {
    for (let i = 0; i < routes.length; i++) {
      const r = routes[i];
      const m = r.re.exec(path);
      if (m) {
        const params = {};
        r.keys.forEach(function (k, idx) { params[k] = decodeURIComponent(m[idx + 1]); });
        return { route: r, params: params };
      }
    }
    return null;
  }

  function parseHash() {
    const hash = window.location.hash.replace(/^#/, '') || '';
    const qi = hash.indexOf('?');
    const path = (qi === -1 ? hash : hash.slice(0, qi)) || defaultPath();
    const query = FF.utils.parseQuery(qi === -1 ? '' : hash.slice(qi + 1));
    return { path: path.replace(/\/+$/, '') || defaultPath(), query: query };
  }

  function defaultPath() {
    return '/dashboard';
  }

  function runCleanup() {
    if (typeof cleanup === 'function') {
      try { cleanup(); } catch (e) { console.error(e); }
    }
    cleanup = null;
  }

  function render() {
    if (!container) return;
    const loc = parseHash();
    const found = match(loc.path);
    runCleanup();
    if (FF.ui && FF.ui.closeAllModals) FF.ui.closeAllModals();
    container.scrollTop = 0;
    window.scrollTo(0, 0);

    if (!found) {
      currentRoute = { path: loc.path, params: {}, query: loc.query, route: null };
      container.innerHTML = FF.ui.empty('🧭', 'Page not found', 'The page "' + loc.path + '" does not exist.',
        '<a class="btn btn-primary" href="#/dashboard">Go to dashboard</a>');
      document.title = 'Not found · FitFuel';
      emit();
      return;
    }

    currentRoute = { path: loc.path, params: found.params, query: loc.query, route: found.route };
    const title = typeof found.route.title === 'function' ? found.route.title(found.params) : found.route.title;
    document.title = (title ? title + ' · ' : '') + 'FitFuel';
    container.innerHTML = '';
    const page = document.createElement('div');
    page.className = 'page page-enter';
    container.appendChild(page);
    try {
      cleanup = found.route.render(page, found.params, loc.query) || null;
    } catch (err) {
      console.error(err);
      page.innerHTML = FF.ui.empty('💥', 'Something went wrong', String(err && err.message || err),
        '<button class="btn" onclick="location.reload()">Reload</button>');
    }
    requestAnimationFrame(function () { page.classList.remove('page-enter'); });
    emit();
  }

  function emit() {
    hooks.change.forEach(function (cb) {
      try { cb(currentRoute); } catch (e) { console.error(e); }
    });
  }

  function navigate(path, opts) {
    const target = '#' + path;
    if (window.location.hash === target) {
      render();
    } else if (opts && opts.replace) {
      history.replaceState(null, '', target);
      render();
    } else {
      window.location.hash = path;
    }
  }

  /** Update query parameters of the current route without adding history noise. */
  function setQuery(patch, opts) {
    const q = Object.assign({}, currentRoute.query, patch);
    const target = '#' + currentRoute.path + FF.utils.buildQuery(q);
    if (opts && opts.silent) {
      history.replaceState(null, '', target);
      currentRoute.query = q;
    } else {
      history.replaceState(null, '', target);
      render();
    }
  }

  function navRoutes() {
    return FF.utils.sortBy(routes.filter(function (r) { return r.nav; }), 'order');
  }

  function start(el) {
    container = el;
    window.addEventListener('hashchange', render);
    render();
  }

  FF.router = {
    register: register,
    navigate: navigate,
    setQuery: setQuery,
    refresh: render,
    start: start,
    routes: function () { return routes.slice(); },
    navRoutes: navRoutes,
    current: function () { return currentRoute; },
    onChange: function (cb) { hooks.change.push(cb); }
  };
})();
