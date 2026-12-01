/* Persistent settings via localStorage (survives app restart on webOS). */
(function (global) {
  'use strict';
  var KEY = 'noussa.tv.config.v1';

  var Store = {
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    save: function (cfg) {
      try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
    },
    clear: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
    }
  };

  global.Store = Store;
})(window);
