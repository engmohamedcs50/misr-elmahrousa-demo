/* =========================================================
   مصر المحروسة للسياحة — demo site motion
   GSAP 3 + ScrollTrigger
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- helpers ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toArabic(str) {
    return String(str).replace(/[0-9]/g, function (d) { return AR[+d]; }).replace('.', '٫');
  }

  /* ---------- header ---------- */
  var header = document.getElementById('header');
  var progress = document.querySelector('.scroll-progress i');
  var lastY = window.scrollY;

  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-stuck', y > 40);
      if (y > 320 && y > lastY + 6) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 320) header.classList.remove('is-hidden');
    }
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        document.body.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- smooth anchor scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  if (!hasGSAP) return;

  /* ---------- counters ---------- */
  function buildCounters() {
    document.querySelectorAll('.count').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-to'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var obj = { v: 0 };
      function render() {
        var n = dec ? obj.v.toFixed(dec) : Math.round(obj.v).toString();
        el.textContent = toArabic(n) + suffix;
      }
      render();
      if (reduce) { obj.v = to; render(); return; }
      gsap.to(obj, {
        v: to,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: render,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }
  buildCounters();

  if (!hasST) return;

  /* ---------- reduced motion: reveal everything ---------- */
  if (reduce) {
    gsap.set('.reveal-up, .hero-title .word', { clearProps: 'all' });
  }

  /* ---------- hero intro ---------- */
  if (!reduce) {
    var heroImg = document.querySelector('.hero-media img');
    var words = document.querySelectorAll('.hero-title .word');

    gsap.set('.hero .reveal-up', { y: 26, opacity: 0 });
    gsap.set(words, { yPercent: 118, opacity: 0 });

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 });

    if (heroImg) {
      tl.fromTo(heroImg, { scale: 1.14 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0);
    }
    tl.to(words, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.09 }, 0.25)
      .to('.hero .eyebrow', { y: 0, opacity: 1, duration: 0.9 }, 0.55)
      .to('.hero-lead', { y: 0, opacity: 1, duration: 0.9 }, 0.7)
      .to('.hero-actions', { y: 0, opacity: 1, duration: 0.9 }, 0.82)
      .to('.hero-foot', { y: 0, opacity: 1, duration: 0.9 }, 0.94);

    /* hero parallax on scroll */
    gsap.to('.hero-media img', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-inner', {
      yPercent: 8,
      opacity: 0.25,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- reveal on scroll ---------- */
  gsap.utils.toArray('.reveal-up').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.fromTo(el, { y: 34, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* ---------- image parallax ---------- */
  gsap.utils.toArray('[data-speed]').forEach(function (el) {
    var sp = parseFloat(el.getAttribute('data-speed')) || 0.1;
    var img = el.querySelector('img') || el;
    gsap.fromTo(img, { yPercent: -sp * 40 }, {
      yPercent: sp * 40,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- marquee ---------- */
  var track = document.querySelector('.marquee-track');
  if (track && !reduce) {
    gsap.to(track, { xPercent: 50, duration: 34, ease: 'none', repeat: -1 });
  }

  /* ---------- gallery horizontal scroll ---------- */
  var gTrack = document.getElementById('galleryTrack');
  var gSection = document.getElementById('gallery');
  if (gTrack && gSection) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1025px)', function () {
      var getDistance = function () {
        return Math.max(0, gTrack.scrollWidth - window.innerWidth + 64);
      };
      var tween = gsap.to(gTrack, {
        x: getDistance,
        ease: 'none',
        scrollTrigger: {
          trigger: gSection,
          start: 'top top',
          end: function () { return '+=' + (getDistance() + window.innerHeight * 0.4); },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      });
      return function () { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); };
    });
  }

  /* ---------- program cards hover lift (subtle) ---------- */
  document.querySelectorAll('.program').forEach(function (card) {
    if (reduce) return;
    card.addEventListener('mouseenter', function () {
      gsap.to(card.querySelector('.program-media img'), { scale: 1.045, duration: 1.1, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', function () {
      gsap.to(card.querySelector('.program-media img'), { scale: 1, duration: 1.1, ease: 'power2.out' });
    });
  });

  /* ---------- refresh after images load ---------- */
  window.addEventListener('load', function () {
    if (hasST) ScrollTrigger.refresh();
  });
})();
