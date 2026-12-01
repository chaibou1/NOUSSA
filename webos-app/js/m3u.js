/* Minimal, dependency-free M3U / M3U8 (extended) parser.
   Returns { channels: [{name, url, logo, group, num}], groups: [..] } */
(function (global) {
  'use strict';

  function attr(line, name) {
    var re = new RegExp(name + '="([^"]*)"', 'i');
    var m = line.match(re);
    return m ? m[1] : '';
  }

  function parse(text) {
    var lines = String(text).replace(/\r/g, '').split('\n');
    var channels = [];
    var pending = null;
    var groupSet = {};

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;

      if (line.indexOf('#EXTINF') === 0) {
        var comma = line.indexOf(',');
        var name = comma >= 0 ? line.slice(comma + 1).trim() : '';
        pending = {
          name: name || attr(line, 'tvg-name') || 'Chaîne',
          logo: attr(line, 'tvg-logo'),
          group: attr(line, 'group-title') || '',
          tvgId: attr(line, 'tvg-id')
        };
      } else if (line.charAt(0) === '#') {
        // #EXTGRP: sets the group for the next entry.
        if (line.indexOf('#EXTGRP:') === 0 && pending) {
          pending.group = line.slice(8).trim();
        }
        // other directives ignored
      } else {
        // URL line
        var url = line;
        var ch = pending || { name: 'Chaîne', logo: '', group: '' };
        ch.url = url;
        ch.num = channels.length + 1;
        if (ch.group) groupSet[ch.group] = true;
        channels.push(ch);
        pending = null;
      }
    }

    return { channels: channels, groups: Object.keys(groupSet) };
  }

  global.M3U = { parse: parse };
})(window);
