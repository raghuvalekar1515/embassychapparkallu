/*
 * The map (OpenStreetMap or Google Maps) on the home and location pages.
 *
 * A placeholder (.map-embed, with the place and an "Open in …" link)
 * is in the page; the map itself is added only once the visitor has scrolled,
 * moved the pointer, touched or typed, and the map is within 300px of the
 * screen. So a page load alone never fetches the map, which keeps the
 * PageSpeed score, and a visitor who scrolls to the map finds it there. The
 * "Show the map" button loads it at once.
 */
(function () {
  'use strict';
  var maps = Array.prototype.slice.call(document.querySelectorAll('[data-map-src]'));
  if (!maps.length) return;
  var EVENTS = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchstart', 'keydown'];
  var opts = { passive: true };
  var armed = false;

  function load(el) {
    if (el.getAttribute('data-map-loaded')) return;
    el.setAttribute('data-map-loaded', '1');
    var frame = document.createElement('iframe');
    frame.className = 'sx-map_frame';
    frame.src = el.getAttribute('data-map-src');
    frame.title = el.getAttribute('data-map-title') || 'Map';
    frame.setAttribute('loading', 'lazy');
    frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    frame.setAttribute('allowfullscreen', '');
    el.appendChild(frame);
  }

  function arm() {
    if (armed) return;
    armed = true;
    EVENTS.forEach(function (t) { window.removeEventListener(t, arm, opts); });
    if (!('IntersectionObserver' in window)) { maps.forEach(load); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }
      });
    }, { rootMargin: '300px 0px' });
    maps.forEach(function (m) { io.observe(m); });
  }

  EVENTS.forEach(function (t) { window.addEventListener(t, arm, opts); });
  maps.forEach(function (m) {
    var btn = m.querySelector('[data-map-show]');
    if (!btn) return;
    btn.hidden = false;
    btn.addEventListener('click', function () { arm(); load(m); });
  });
})();
