/*
  ROUND 2 — MOTION LAB (shared script)

  Loaded synchronously in <head>, on purpose. The first block runs before first
  paint and sets the theme, the transition style, the speed and the reduced-
  motion flag from localStorage / the URL. If it ran late the page would flash
  the default palette and the cross-document transition would start from the
  wrong state. The rest waits for DOMContentLoaded.

  Everything here is progressive: with JS off, content is simply visible, the
  palette is the default, and the CSS-only pieces (lock-on, buttons, typed line,
  cross-document route transition) still work.

  Verification aid (not a feature): ?demo=page|lab|theme&at=0.5 starts that
  transition on load and pauses every transition animation at that fraction, so
  a still screenshot can show a mid-transition frame. ?boot=1&bootstep=N shows
  the first N boot lines and stops. ?still=1 skips the scroll-triggered reveal
  (headless Chromium never fires IntersectionObserver, so screenshots need it).
*/
(function () {
  'use strict';
  var root = document.documentElement;
  var qs = new URLSearchParams(location.search);
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('r2m-' + k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('r2m-' + k, v); } catch (e) { /* private mode */ } }
  };
  var mq = matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return root.hasAttribute('data-reduce'); };
  var $ = function (id) { return document.getElementById(id); };

  /* ── pre-paint ─────────────────────────────────────────────────────── */
  root.dataset.theme = qs.get('theme') || store.get('theme', 'cyberpunk-2077');
  root.dataset.vt = qs.get('vt') || store.get('vt', 'wipe');
  var spd = parseFloat(qs.get('speed') || store.get('speed', '1'));
  root.style.setProperty('--speed', String(isFinite(spd) && spd > 0 ? Math.min(3, Math.max(0.25, spd)) : 1));
  if (mq.matches || store.get('reduce', '') === '1' || qs.has('reduce')) root.setAttribute('data-reduce', '');
  root.classList.add('js');
  var booted = false;
  try { booted = sessionStorage.getItem('r2m-booted') === '1'; } catch (e) { /* ignore */ }
  if (root.dataset.page === 'home' && !reduced() && qs.get('boot') !== '0' && (qs.get('boot') === '1' || !booted)) {
    root.classList.add('booting');
  }

  /* The palette circle grows from where you clicked to the FARTHEST corner, so
     it finishes exactly when it covers the viewport instead of long before. */
  function setOrigin(x, y) {
    var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--vt-x', x + 'px');
    root.style.setProperty('--vt-y', y + 'px');
    root.style.setProperty('--vt-r', Math.ceil(r) + 'px');
  }

  /* ── same-document transition helper ───────────────────────────────── */
  function run(kind, change, after) {
    if (!document.startViewTransition || reduced()) { change(); return null; }
    root.dataset.vtRun = kind;
    var tr = document.startViewTransition(change);
    if (after) after(tr);
    tr.finished.finally(function () { delete root.dataset.vtRun; });
    return tr;
  }
  function freezeAt(at) {
    return function (tr) {
      tr.ready.then(function () {
        document.getAnimations().forEach(function (a) {
          var pe = a.effect && a.effect.pseudoElement;
          if (!pe || pe.indexOf('::view-transition') !== 0) return;   // not the caret / status-dot loops
          a.pause();
          a.currentTime = a.effect.getComputedTiming().endTime * at;
        });
      });
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var io = null;

    /* ── scan reveal ─────────────────────────────────────────────────── */
    var rv = [].slice.call(document.querySelectorAll('.rv'));
    rv.forEach(function (el) {                     // stagger: index among .rv siblings
      var sibs = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains('rv'); });
      el.style.setProperty('--i', sibs.indexOf(el));
    });
    document.addEventListener('animationend', function (e) {
      if (e.animationName === 'scan') e.target.classList.add('done');
    });
    function startReveal() {
      if (reduced() || qs.has('still') || !('IntersectionObserver' in window)) {
        rv.forEach(function (el) { el.classList.add('in', 'done'); });
        return;
      }
      if (io) io.disconnect();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      rv.forEach(function (el) { io.observe(el); });
    }
    function replayReveal() {
      rv.forEach(function (el) { el.classList.remove('in', 'done'); });
      void document.body.offsetWidth;              // restart the animation, not just re-add the class
      startReveal();
    }

    /* ── section counter ─────────────────────────────────────────────── */
    var secs = [].slice.call(document.querySelectorAll('[data-sec]'));
    var counter = $('counter');
    function updateCounter() {
      if (!counter || !secs.length) return;
      var cur = 0;
      secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      // the hero is section 00, matching the labels on the page
      counter.innerHTML = '// <b>' + pad(cur) + '</b> / ' + pad(secs.length - 1);
    }
    var tick = 0;
    addEventListener('scroll', function () {
      if (!tick) tick = requestAnimationFrame(function () { tick = 0; updateCounter(); });
    }, { passive: true });
    updateCounter();

    /* ── control bar ─────────────────────────────────────────────────── */
    var themeSel = $('theme'), vtSel = $('vt'), spdIn = $('speed'), spdOut = $('speedv'), rmIn = $('rm');
    themeSel.value = root.dataset.theme;
    vtSel.value = root.dataset.vt;
    spdIn.value = getComputedStyle(root).getPropertyValue('--speed').trim() || '1';
    spdOut.textContent = parseFloat(spdIn.value).toFixed(2) + '×';
    rmIn.checked = reduced();

    function applyTheme(t) { root.dataset.theme = t; store.set('theme', t); }
    themeSel.addEventListener('change', function () {
      var r = themeSel.getBoundingClientRect();
      setOrigin(r.left + r.width / 2, r.top + r.height / 2);
      run('theme', function () { applyTheme(themeSel.value); });
    });
    vtSel.addEventListener('change', function () { root.dataset.vt = vtSel.value; store.set('vt', vtSel.value); });
    spdIn.addEventListener('input', function () {
      root.style.setProperty('--speed', spdIn.value); store.set('speed', spdIn.value);
      spdOut.textContent = parseFloat(spdIn.value).toFixed(2) + '×';
    });
    rmIn.addEventListener('change', function () {
      root.toggleAttribute('data-reduce', rmIn.checked); store.set('reduce', rmIn.checked ? '1' : '');
      if (rmIn.checked) rv.forEach(function (el) { el.classList.add('in', 'done'); });
    });
    var rb = $('replay'); if (rb) rb.addEventListener('click', replayReveal);

    /* ── transition lab (home only) ──────────────────────────────────── */
    var labA = $('labA'), labB = $('labB');
    function swapLab(after) {
      return run('lab', function () { labA.hidden = !labA.hidden; labB.hidden = !labB.hidden; }, after);
    }
    function previewPage(after) {
      return run('page', function () { root.toggleAttribute('data-alt'); }, after);
    }
    var sw = $('swap'); if (sw) sw.addEventListener('click', function () { swapLab(); });
    var pp = $('previewPage'); if (pp) pp.addEventListener('click', function () { previewPage(); });
    var ht = $('httpNote');
    if (ht && location.protocol === 'file:') ht.hidden = false;

    /* ── boot sequence (home, once per session) ──────────────────────── */
    var bootEl = $('boot'), bootTimer = 0;
    function endBoot() {
      clearTimeout(bootTimer);
      try { sessionStorage.setItem('r2m-booted', '1'); } catch (e) { /* ignore */ }
      if (!bootEl) return;
      bootEl.classList.add('out');
      setTimeout(function () { root.classList.remove('booting'); bootEl.classList.remove('out'); }, 260 * parseFloat(getComputedStyle(root).getPropertyValue('--speed') || 1));
    }
    function boot() {
      if (!bootEl) return;
      var pre = bootEl.querySelector('pre');
      var lines = ['> ralvarez.dev', '> palette : ' + root.dataset.theme,
                   '> routes  : home · projects · about', '> ready'];
      root.classList.add('booting'); bootEl.classList.remove('out'); pre.textContent = '';
      var step = qs.has('bootstep') ? parseInt(qs.get('bootstep'), 10) : null;
      if (step !== null) { pre.textContent = lines.slice(0, step).join('\n'); return; }
      var sp = parseFloat(getComputedStyle(root).getPropertyValue('--speed')) || 1;
      var li = 0, ci = 0;
      (function type() {
        if (li >= lines.length) { bootTimer = setTimeout(endBoot, 320 * sp); return; }
        ci++;
        pre.textContent = lines.slice(0, li).join('\n') + (li ? '\n' : '') + lines[li].slice(0, ci);
        if (ci >= lines[li].length) { li++; ci = 0; bootTimer = setTimeout(type, 140 * sp); }
        else bootTimer = setTimeout(type, 16 * sp);
      })();
    }
    if (root.classList.contains('booting')) {
      boot();
      var skip = function () { endBoot(); removeEventListener('keydown', skip); };
      addEventListener('keydown', skip); if (bootEl) bootEl.addEventListener('click', skip);
    }
    var rbo = $('replayBoot');
    if (rbo) rbo.addEventListener('click', function () {
      if (reduced()) return;
      boot();
      var skip2 = function () { endBoot(); removeEventListener('keydown', skip2); };
      addEventListener('keydown', skip2);
    });

    startReveal();

    /* ── verification hooks ──────────────────────────────────────────── */
    var demo = qs.get('demo'), at = parseFloat(qs.get('at') || '0.5');
    if (demo) addEventListener('load', function () {
      if (demo === 'page') previewPage(freezeAt(at));
      else if (demo === 'lab') swapLab(freezeAt(at));
      else if (demo === 'theme') {
        var t = qs.get('to') || 'blade-runner';
        setOrigin(innerWidth * 0.2, innerHeight - 24);   // roughly where the bar's select sits
        run('theme', function () { applyTheme(t); themeSel.value = t; }, freezeAt(at));
      }
    });
  });
})();
