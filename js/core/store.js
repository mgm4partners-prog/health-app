/* FitFuel — local persistence (FF.store) */
(function () {
  'use strict';
  window.FF = window.FF || {};

  const PREFIX = 'ff:';
  const listeners = {};
  const memory = {}; // fallback when localStorage is unavailable
  let storageOk = true;

  try {
    const probe = PREFIX + '__probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
  } catch (e) {
    storageOk = false;
  }

  function rawGet(key) {
    if (storageOk) {
      try {
        return window.localStorage.getItem(PREFIX + key);
      } catch (e) {
        return memory[key] == null ? null : memory[key];
      }
    }
    return memory[key] == null ? null : memory[key];
  }

  function rawSet(key, str) {
    memory[key] = str;
    if (!storageOk) return;
    try {
      window.localStorage.setItem(PREFIX + key, str);
    } catch (e) {
      if (FF.ui && FF.ui.toast) FF.ui.toast('Storage is full — data kept only for this session.', 'error');
    }
  }

  function rawRemove(key) {
    delete memory[key];
    if (!storageOk) return;
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch (e) { /* ignore */ }
  }

  function clone(v) {
    return v == null ? v : JSON.parse(JSON.stringify(v));
  }

  function emit(key, value) {
    (listeners[key] || []).slice().forEach(function (cb) {
      try { cb(value, key); } catch (e) { console.error(e); }
    });
    (listeners['*'] || []).slice().forEach(function (cb) {
      try { cb(value, key); } catch (e) { console.error(e); }
    });
  }

  function get(key, fallback) {
    const raw = rawGet(key);
    if (raw == null) return clone(fallback);
    try {
      return JSON.parse(raw);
    } catch (e) {
      return clone(fallback);
    }
  }

  function set(key, value) {
    rawSet(key, JSON.stringify(value));
    emit(key, value);
    return value;
  }

  function update(key, fn, fallback) {
    return set(key, fn(get(key, fallback)));
  }

  function remove(key) {
    rawRemove(key);
    emit(key, undefined);
  }

  function subscribe(key, cb) {
    (listeners[key] = listeners[key] || []).push(cb);
    return function () {
      listeners[key] = (listeners[key] || []).filter(function (x) { return x !== cb; });
    };
  }

  function keys() {
    const out = [];
    if (storageOk) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) out.push(k.slice(PREFIX.length));
      }
    } else {
      Object.keys(memory).forEach(function (k) { out.push(k); });
    }
    return out;
  }

  function exportAll() {
    const out = { app: 'FitFuel', version: 1, exportedAt: new Date().toISOString(), data: {} };
    keys().forEach(function (k) { out.data[k] = get(k, null); });
    return out;
  }

  function importAll(obj) {
    if (!obj || typeof obj !== 'object' || !obj.data) throw new Error('Not a FitFuel backup file');
    Object.keys(obj.data).forEach(function (k) { set(k, obj.data[k]); });
  }

  function clearAll() {
    keys().forEach(function (k) { rawRemove(k); });
    emit('*', undefined);
  }

  function collection(name) {
    function all() {
      return get(name, []);
    }
    function save(list) {
      set(name, list);
    }
    return {
      name: name,
      all: all,
      get: function (id) {
        return all().find(function (x) { return x.id === id; }) || null;
      },
      add: function (obj) {
        const list = all();
        const item = Object.assign({}, obj, {
          id: obj.id || FF.utils.uid(),
          createdAt: obj.createdAt || new Date().toISOString()
        });
        list.push(item);
        save(list);
        return item;
      },
      addMany: function (items) {
        const list = all();
        const now = new Date().toISOString();
        const added = items.map(function (obj) {
          return Object.assign({}, obj, { id: obj.id || FF.utils.uid(), createdAt: obj.createdAt || now });
        });
        save(list.concat(added));
        return added;
      },
      update: function (id, patch) {
        let updated = null;
        const list = all().map(function (x) {
          if (x.id !== id) return x;
          updated = Object.assign({}, x, patch, { id: id, updatedAt: new Date().toISOString() });
          return updated;
        });
        if (updated) save(list);
        return updated;
      },
      upsert: function (obj) {
        if (obj.id && this.get(obj.id)) return this.update(obj.id, obj);
        return this.add(obj);
      },
      remove: function (id) {
        const list = all();
        const next = list.filter(function (x) { return x.id !== id; });
        if (next.length !== list.length) save(next);
        return next.length !== list.length;
      },
      where: function (fn) {
        return all().filter(fn);
      },
      count: function (fn) {
        return fn ? all().filter(fn).length : all().length;
      },
      clear: function () {
        save([]);
      },
      subscribe: function (cb) {
        return subscribe(name, cb);
      }
    };
  }

  // Cross-tab sync: re-emit changes made in other tabs.
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf(PREFIX) !== 0) return;
    const key = e.key.slice(PREFIX.length);
    emit(key, get(key, null));
  });

  FF.store = {
    get: get,
    set: set,
    update: update,
    remove: remove,
    subscribe: subscribe,
    keys: keys,
    exportAll: exportAll,
    importAll: importAll,
    clearAll: clearAll,
    collection: collection,
    persistent: storageOk
  };
})();
