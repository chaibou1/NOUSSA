/* Geometry-based spatial focus for D-pad remotes.
   Works on any set of elements carrying the .focusable class. */
(function (global) {
  'use strict';

  var KEY = {
    LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40,
    ENTER: 13,
    BACK: 461,        // webOS remote Back
    BACK_TIZEN: 10009,
    BACKSPACE: 8,
    ESC: 27,
    CH_UP: 427, CH_DOWN: 428,
    MEDIA_PLAY: 415, MEDIA_PAUSE: 19, MEDIA_PLAY_PAUSE: 463, MEDIA_STOP: 413
  };

  function isBack(code) {
    return code === KEY.BACK || code === KEY.BACK_TIZEN ||
           code === KEY.BACKSPACE || code === KEY.ESC;
  }

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r };
  }

  function focusList(container) {
    var list = container.querySelectorAll('.focusable');
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (visible(list[i]) && !list[i].disabled) out.push(list[i]);
    }
    return out;
  }

  // Find the best candidate in a direction from `from` among `items`.
  function nextInDirection(from, items, dir) {
    var fc = center(from);
    var best = null, bestScore = Infinity;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      if (el === from) continue;
      var c = center(el);
      var dx = c.x - fc.x, dy = c.y - fc.y;
      var primary, cross;
      if (dir === KEY.LEFT)      { if (dx >= -1) continue; primary = -dx; cross = Math.abs(dy); }
      else if (dir === KEY.RIGHT){ if (dx <= 1) continue;  primary = dx;  cross = Math.abs(dy); }
      else if (dir === KEY.UP)   { if (dy >= -1) continue; primary = -dy; cross = Math.abs(dx); }
      else                       { if (dy <= 1) continue;  primary = dy;  cross = Math.abs(dx); }
      // Favour aligned items: cross-axis distance weighs heavily.
      var score = primary + cross * 3;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    return best;
  }

  function focus(el) {
    if (!el) return;
    el.focus({ preventScroll: true });
    try {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    } catch (e) {
      el.scrollIntoView(false);
    }
  }

  global.Spatial = {
    KEY: KEY,
    isBack: isBack,
    focusList: focusList,
    nextInDirection: nextInDirection,
    focus: focus
  };
})(window);
