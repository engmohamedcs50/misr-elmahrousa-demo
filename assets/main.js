/* =========================================================
   مصر المحروسة للسياحة — demo site
   Motion (GSAP 3 + ScrollTrigger) · AR/EN toggle · gallery lightbox
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var lang = 'ar';

  function toArabic(str) {
    return String(str).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }).replace('.', '٫');
  }

  /* =========================================================
     1. LANGUAGE
     ========================================================= */
  var i18nEls = [];
  document.querySelectorAll('[data-en]').forEach(function (el) {
    el.setAttribute('data-ar', el.innerHTML);
    i18nEls.push(el);
  });

  var langBtn = document.querySelector('.lang-btn');
  var langLabel = document.querySelector('.lang-btn-label');

  function applyLang(next, persist) {
    lang = next;
    var root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    i18nEls.forEach(function (el) {
      var value = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ar');
      if (value !== null && el.innerHTML !== value) el.innerHTML = value;
    });

    if (langLabel) langLabel.textContent = lang === 'ar' ? 'EN' : 'عربي';
    if (langBtn) {
      langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
      langBtn.setAttribute('title', lang === 'ar' ? 'English version' : 'النسخة العربية');
    }

    renderCounters();
    refreshMotion();
    if (persist) {
      try { localStorage.setItem('mh-lang', lang); } catch (e) {}
    }
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(lang === 'ar' ? 'en' : 'ar', true);
    });
  }

  /* =========================================================
     2. COUNTERS (language aware)
     ========================================================= */
  var counters = [];
  document.querySelectorAll('.count').forEach(function (el) {
    counters.push({
      el: el,
      to: parseFloat(el.getAttribute('data-to')),
      dec: parseInt(el.getAttribute('data-dec') || '0', 10),
      suffixAr: el.getAttribute('data-suffix') || '',
      suffixEn: el.getAttribute('data-suffix-en') || (el.getAttribute('data-suffix') || '').replace(' ألف', 'K'),
      value: null
    });
  });

  function formatCount(item, v) {
    var n = item.dec ? v.toFixed(item.dec) : Math.round(v).toString();
    if (lang === 'ar') return toArabic(n) + item.suffixAr;
    return n + item.suffixEn;
  }

  function renderCounters() {
    counters.forEach(function (item) {
      var v = item.value === null ? item.to : item.value;
      item.el.textContent = formatCount(item, v);
    });
  }

  function animateCounters() {
    if (!hasGSAP) return;
    counters.forEach(function (item) {
      if (reduce) { item.value = item.to; renderCounters(); return; }
      item.value = 0;
      renderCounters();
      var obj = { v: 0 };
      gsap.to(obj, {
        v: item.to,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: function () { item.value = obj.v; item.el.textContent = formatCount(item, obj.v); },
        onComplete: function () { item.value = item.to; renderCounters(); },
        scrollTrigger: { trigger: item.el, start: 'top 88%', once: true }
      });
    });
  }

  /* =========================================================
     3. HEADER / MENU / ANCHORS
     ========================================================= */
  var header = document.getElementById('header');
  var progress = document.querySelector('.scroll-progress i');

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 40);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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

  /* =========================================================
     4. GALLERY LIGHTBOX
     ========================================================= */
  var lb = document.getElementById('lightbox');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var lbImg = lb && lb.querySelector('.lb-stage img');
  var lbCap = lb && lb.querySelector('.lb-stage figcaption');
  var lbIndex = 0;
  var lastFocus = null;

  function lbShow(i) {
    if (!shots.length || !lbImg) return;
    lbIndex = (i + shots.length) % shots.length;
    var img = shots[lbIndex].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    if (lbCap) lbCap.textContent = img.alt || '';
  }

  function lbOpen(i, opener) {
    if (!lb) return;
    lastFocus = opener || null;
    lbShow(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    var closeBtn = lb.querySelector('.lb-close');
    if (closeBtn) closeBtn.focus();
  }

  function lbClose() {
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (lb && shots.length) {
    shots.forEach(function (shot, i) {
      shot.addEventListener('click', function () { lbOpen(i, shot); });
      shot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          lbOpen(i, shot);
        }
      });
    });

    lb.querySelector('.lb-close').addEventListener('click', lbClose);
    lb.querySelector('.lb-prev').addEventListener('click', function () { lbShow(lbIndex - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { lbShow(lbIndex + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb-stage')) lbClose();
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') { lbClose(); return; }
      if (e.key === 'ArrowRight') lbShow(lbIndex + (document.dir === 'rtl' ? -1 : 1));
      if (e.key === 'ArrowLeft') lbShow(lbIndex + (document.dir === 'rtl' ? 1 : -1));
    });
  }

  /* =========================================================
     5. MOTION
     ========================================================= */
  function refreshMotion() {
    if (!hasST) return;
    window.setTimeout(function () { ScrollTrigger.refresh(); }, 120);
  }

  renderCounters();
  try {
    var saved = localStorage.getItem('mh-lang');
    if (saved === 'en') applyLang('en', false);
  } catch (e) {}

  if (!hasGSAP) return;

  animateCounters();

  if (!hasST) return;

  if (reduce) {
    gsap.set('.reveal-up, .hero-title .word', { clearProps: 'all' });
  }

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

  gsap.utils.toArray('.reveal-up').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.fromTo(el, { y: 34, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  gsap.utils.toArray('[data-speed]').forEach(function (el) {
    var sp = parseFloat(el.getAttribute('data-speed')) || 0.1;
    var img = el.querySelector('img') || el;
    gsap.fromTo(img, { yPercent: -sp * 40 }, {
      yPercent: sp * 40,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  var track = document.querySelector('.marquee-track');
  if (track && !reduce) {
    gsap.to(track, { xPercent: 50, duration: 34, ease: 'none', repeat: -1 });
  }

  /* ---------- pinned horizontal gallery (desktop) ---------- */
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
      return function () {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(gTrack, { clearProps: 'x' });
      };
    });
  }

  /* ---------- program hover ---------- */
  document.querySelectorAll('.program').forEach(function (card) {
    if (reduce) return;
    var img = card.querySelector('.program-media img');
    if (!img) return;
    card.addEventListener('mouseenter', function () {
      gsap.to(img, { scale: 1.045, duration: 1.1, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', function () {
      gsap.to(img, { scale: 1, duration: 1.1, ease: 'power2.out' });
    });
  });

  window.addEventListener('load', function () {
    if (hasST) ScrollTrigger.refresh();
  });
})();
