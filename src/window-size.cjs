"use strict";
/* THE WINDOW'S SIZE AGAINST THE SCREENS IT HAS (sense pass 3, item 33). Studio's minimum is
 * 900x560 and it opens at 1280x880, in DIPs; a 1080p screen at 200 per cent has a work area 492
 * DIPs tall, so the minimum alone put the window's foot below the screen. Where every screen has
 * room nothing changes; where one has less, the window may shrink to that one's work area.
 * The width also follows the person's size: the page is laid out for no less than PAGE_MIN_W of its own pixels.
 * CommonJS so that shell/main.js can require it.
 */
const MIN_W = 900, MIN_H = 560, OPEN_W = 1280, OPEN_H = 880, PAGE_MIN_W = 720;

/** `displays` is Electron's screen.getAllDisplays(), `primary` its getPrimaryDisplay(). */
function roomFor(displays, primary) {
  const areas = (displays || []).map(d => d && d.workAreaSize).filter(a => a && a.height > 0);
  const least = areas.length ? Math.min.apply(null, areas.map(a => a.height)) : MIN_H;
  const home = (primary && primary.workAreaSize) || { width: OPEN_W, height: OPEN_H };
  return {
    minWidth: MIN_W,
    minHeight: Math.min(MIN_H, least),
    width: Math.max(MIN_W, Math.min(OPEN_W, home.width)),
    height: Math.max(Math.min(MIN_H, least), Math.min(OPEN_H, home.height)),
  };
}

/** The least width of a window whose page is zoomed by `zoom`, never over the width of `area`, the work area it is on. */
function leastWidth(zoom, area) {
  const least = Math.max(MIN_W, Math.round(PAGE_MIN_W * zoom));
  return area && area.width > 0 ? Math.min(least, area.width) : least;
}

/** `bounds` widened to `least`, moved left only as far as keeps it on `area`; null where it is wide enough. */
function widened(bounds, least, area) {
  if (bounds.width >= least) return null;
  const x = area ? Math.max(area.x, Math.min(bounds.x, area.x + area.width - least)) : bounds.x;
  return { x, y: bounds.y, width: least, height: bounds.height };
}

module.exports = { roomFor, leastWidth, widened, MIN_W, MIN_H, OPEN_W, OPEN_H };
