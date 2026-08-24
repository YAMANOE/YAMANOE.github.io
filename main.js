/* ==========================================================================
   Yaman Khaled Obaidat — portfolio

   Five jobs: remember the chosen language, drive the progress rule, mark the
   current section in the sticky index, reveal blocks on entry, and load owner
   mode when the URL asks for it.

   None of it is required to read the page. Reveal targets are visible until
   this script opts them into the hidden state, so a JavaScript-free visit
   renders in full.
   ========================================================================== */

(function () {
  'use strict';

  var LANG_KEY = 'yko.lang';
  var root = document.documentElement;
  var pageLang = root.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Language memory ---------------------------------------------------
     Storage is a convenience, never a dependency: Safari private mode and
     blocked third-party storage both throw on access, and the page must carry
     on regardless. */

  function readLang() {
    try {
      return window.localStorage.getItem(LANG_KEY);
    } catch (err) {
      return null;
    }
  }

  function writeLang(value) {
    try {
      window.localStorage.setItem(LANG_KEY, value);
    } catch (err) {
      /* No storage available. Language memory is lost; nothing else is. */
    }
  }

  /* The Arabic tree mirrors the English one exactly, so the counterpart of any
     page is a prefix swap. Returning a path rather than a bare '/ar/' is what
     keeps a remembered choice from dumping a visitor on the home page when
     they asked for a case study. */
  function arabicCounterpart(path) {
    if (path === '/' || path === '/index.html') return '/ar/';
    if (path.indexOf('/ar/') === 0) return path;
    return '/ar' + path;
  }

  /* A returning visitor who previously chose Arabic is sent to the Arabic
     equivalent of the page they asked for — from an English page only, and only
     on a stored choice. Browser language is never consulted, so a first visit
     always lands where the link pointed.

     Only the switcher writes the stored value. Merely arriving on an Arabic
     page — from a search result, say — is not a choice, and must not lock a
     visitor out of the English page they typed in afterwards. */
  function redirectOnStoredChoice() {
    if (pageLang !== 'en' || readLang() !== 'ar') return false;
    var target = arabicCounterpart(window.location.pathname);
    if (target === window.location.pathname) return false;
    window.location.replace(target + window.location.search + window.location.hash);
    return true;
  }

  /* The switcher records its target before navigating. Without this the English
     page would read the stored 'ar' and bounce the visitor straight back, which
     is an infinite loop rather than a language choice. */
  function bindSwitcher() {
    var link = document.querySelector('[data-lang-target]');
    if (!link) return;
    link.addEventListener('click', function () {
      writeLang(link.getAttribute('data-lang-target'));
    });
  }

  /* --- One rAF-throttled scroll pass drives both the rule and the index --- */

  function bindScroll() {
    var bar = document.querySelector('[data-progress]');
    var links = Array.prototype.slice.call(document.querySelectorAll('[data-spy]'));

    var sections = links
      .map(function (link) {
        var el = document.getElementById(link.getAttribute('data-spy'));
        return el ? { link: link, el: el } : null;
      })
      .filter(Boolean);

    if (!bar && !sections.length) return;

    var current = null;
    var queued = false;

    function paintProgress() {
      if (!bar || prefersReducedMotion) return;
      var scrollable = root.scrollHeight - root.clientHeight;
      var ratio = scrollable > 0 ? window.pageYOffset / scrollable : 0;
      if (ratio < 0) ratio = 0;
      if (ratio > 1) ratio = 1;
      bar.style.transform = 'scaleX(' + ratio + ')';
    }

    /* The last section whose top has passed under the sticky bar is the one
       being read. Comparing against a line rather than intersection ratios
       keeps a very short section from being skipped and a very tall one from
       holding the mark after it has scrolled away. */
    function paintSpy() {
      if (!sections.length) return;

      var line = 80;
      var active = sections[0];
      for (var i = 0; i < sections.length; i += 1) {
        if (sections[i].el.getBoundingClientRect().top <= line) active = sections[i];
      }

      /* At the very bottom the final section wins outright, since a short last
         section may never cross the line on a tall viewport. */
      if (window.pageYOffset + root.clientHeight >= root.scrollHeight - 2) {
        active = sections[sections.length - 1];
      }

      if (active === current) return;
      if (current) current.link.removeAttribute('aria-current');
      active.link.setAttribute('aria-current', 'true');
      current = active;
    }

    function paint() {
      queued = false;
      paintProgress();
      paintSpy();
    }

    function request() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(paint);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    paint();
  }

  /* --- Reveal on entry ---------------------------------------------------- */

  function bindReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    var targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    /* Opting in only now means the hidden state never exists unless something
       is around to undo it. */
    root.classList.add('js');

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('is-in');
            observer.unobserve(entries[i].target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 }
    );

    for (var i = 0; i < targets.length; i += 1) observer.observe(targets[i]);

    /* Keyboard focus can reach a block before scrolling reveals it. Focus must
       never land on invisible text. */
    document.addEventListener('focusin', function (event) {
      var block = event.target.closest ? event.target.closest('.reveal') : null;
      if (block) block.classList.add('is-in');
    });
  }

  /* --- Owner mode --------------------------------------------------------
     edit.js is fetched only when the URL asks for it, so a normal visitor
     never downloads it. It can still do nothing without a token. */

  function maybeLoadEditor() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('edit') !== '1') return;
    var script = document.createElement('script');
    script.type = 'module';
    script.src = '/edit.js';
    document.body.appendChild(script);
  }

  /* --- Boot -------------------------------------------------------------- */

  if (redirectOnStoredChoice()) return;
  bindSwitcher();
  bindScroll();
  bindReveal();
  maybeLoadEditor();
})();
