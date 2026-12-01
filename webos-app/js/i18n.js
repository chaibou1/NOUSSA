/* Translation layer / surcouche de traduction.
   Add a language by adding an entry to STRINGS. RTL languages go in RTL set. */
(function (global) {
  'use strict';

  var STRINGS = {
    fr: {
      _label: 'Français',
      splash_loading: 'Chargement…',
      setup_title: 'Configurer la source',
      setup_tab_m3u: 'Playlist M3U',
      setup_tab_xtream: 'Xtream Codes',
      setup_m3u_url: 'URL de la playlist (.m3u / .m3u8)',
      setup_x_host: 'Adresse du serveur',
      setup_x_user: 'Identifiant',
      setup_x_pass: 'Mot de passe',
      setup_lang: 'Langue',
      setup_load: 'Charger',
      setup_loading: 'Chargement de la playlist…',
      setup_err_empty: 'Renseignez une URL de playlist.',
      setup_err_xtream: 'Renseignez serveur, identifiant et mot de passe.',
      setup_err_load: 'Impossible de charger la source. Vérifiez l’adresse.',
      setup_err_none: 'Aucune chaîne trouvée dans cette source.',
      nav_settings: 'Réglages',
      browse_all: 'Toutes',
      browse_empty: 'Aucune chaîne.',
      browse_hint: 'OK : lire · ◀ ▶ : catégories · Retour : quitter',
      player_hint: '▲▼ : changer de chaîne · Retour : liste',
      player_err: 'Lecture impossible pour cette chaîne.'
    },
    en: {
      _label: 'English',
      splash_loading: 'Loading…',
      setup_title: 'Set up source',
      setup_tab_m3u: 'M3U playlist',
      setup_tab_xtream: 'Xtream Codes',
      setup_m3u_url: 'Playlist URL (.m3u / .m3u8)',
      setup_x_host: 'Server address',
      setup_x_user: 'Username',
      setup_x_pass: 'Password',
      setup_lang: 'Language',
      setup_load: 'Load',
      setup_loading: 'Loading playlist…',
      setup_err_empty: 'Enter a playlist URL.',
      setup_err_xtream: 'Enter server, username and password.',
      setup_err_load: 'Could not load the source. Check the address.',
      setup_err_none: 'No channels found in this source.',
      nav_settings: 'Settings',
      browse_all: 'All',
      browse_empty: 'No channels.',
      browse_hint: 'OK: play · ◀ ▶: categories · Back: exit',
      player_hint: '▲▼: change channel · Back: list',
      player_err: 'Cannot play this channel.'
    },
    ar: {
      _label: 'العربية',
      splash_loading: 'جارٍ التحميل…',
      setup_title: 'إعداد المصدر',
      setup_tab_m3u: 'قائمة M3U',
      setup_tab_xtream: 'Xtream Codes',
      setup_m3u_url: 'رابط القائمة (.m3u / .m3u8)',
      setup_x_host: 'عنوان الخادم',
      setup_x_user: 'اسم المستخدم',
      setup_x_pass: 'كلمة المرور',
      setup_lang: 'اللغة',
      setup_load: 'تحميل',
      setup_loading: 'جارٍ تحميل القائمة…',
      setup_err_empty: 'أدخل رابط القائمة.',
      setup_err_xtream: 'أدخل الخادم واسم المستخدم وكلمة المرور.',
      setup_err_load: 'تعذّر تحميل المصدر. تحقّق من العنوان.',
      setup_err_none: 'لا توجد قنوات في هذا المصدر.',
      nav_settings: 'الإعدادات',
      browse_all: 'الكل',
      browse_empty: 'لا توجد قنوات.',
      browse_hint: 'موافق: تشغيل · ◀ ▶: الفئات · رجوع: خروج',
      player_hint: '▲▼: تغيير القناة · رجوع: القائمة',
      player_err: 'تعذّر تشغيل هذه القناة.'
    }
  };

  var RTL = { ar: true };
  var current = 'fr';

  var I18n = {
    languages: function () {
      return Object.keys(STRINGS).map(function (code) {
        return { code: code, label: STRINGS[code]._label };
      });
    },
    get: function () { return current; },
    isRTL: function (code) { return !!RTL[code || current]; },
    t: function (key) {
      var lang = STRINGS[current] || STRINGS.fr;
      if (lang[key] != null) return lang[key];
      return (STRINGS.fr[key] != null) ? STRINGS.fr[key] : key;
    },
    set: function (code) {
      if (!STRINGS[code]) return;
      current = code;
      document.documentElement.lang = code;
      document.documentElement.dir = RTL[code] ? 'rtl' : 'ltr';
      I18n.apply();
    },
    // Replace text/title of every [data-i18n] / [data-i18n-title] node.
    apply: function (root) {
      root = root || document;
      var nodes = root.querySelectorAll('[data-i18n]');
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].textContent = I18n.t(nodes[i].getAttribute('data-i18n'));
      }
      var titled = root.querySelectorAll('[data-i18n-title]');
      for (var j = 0; j < titled.length; j++) {
        titled[j].setAttribute('title', I18n.t(titled[j].getAttribute('data-i18n-title')));
      }
    }
  };

  global.I18n = I18n;
})(window);
