/* Xtream Codes client: builds the live-channel list via player_api.php.
   Produces the same channel shape as the M3U parser. */
(function (global) {
  'use strict';

  function base(host) {
    host = String(host).trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(host)) host = 'http://' + host;
    return host;
  }

  function api(host, user, pass, params) {
    var u = base(host) + '/player_api.php?username=' +
      encodeURIComponent(user) + '&password=' + encodeURIComponent(pass);
    if (params) u += '&' + params;
    return u;
  }

  function getJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  // Returns a Promise resolving to {channels, groups}
  function load(host, user, pass) {
    var h = base(host);
    var catUrl = api(h, user, pass, 'action=get_live_categories');
    var chUrl = api(h, user, pass, 'action=get_live_streams');

    return Promise.all([getJSON(catUrl), getJSON(chUrl)]).then(function (res) {
      var cats = res[0] || [];
      var streams = res[1] || [];
      var catName = {};
      cats.forEach(function (c) { catName[String(c.category_id)] = c.category_name; });

      var groupSet = {};
      var channels = streams.map(function (s, idx) {
        var g = catName[String(s.category_id)] || '';
        if (g) groupSet[g] = true;
        return {
          name: s.name || 'Chaîne',
          logo: s.stream_icon || '',
          group: g,
          num: s.num || (idx + 1),
          url: h + '/live/' + encodeURIComponent(user) + '/' +
               encodeURIComponent(pass) + '/' + s.stream_id + '.m3u8'
        };
      });

      return { channels: channels, groups: Object.keys(groupSet) };
    });
  }

  global.Xtream = { load: load };
})(window);
