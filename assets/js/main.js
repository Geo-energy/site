/* Energy and Environmental Geomechanics Group — site script
   ------------------------------------------------------------
   EDIT THE "LAST UPDATED" DATE HERE (the only place it appears).
   It is shown in the footer of every page, in English and French.
   ------------------------------------------------------------ */
var LAST_UPDATED = {
  en: 'Last updated: 27 November 2026',
  fr: 'Dernière mise à jour : 27 novembre 2026'
};

(function () {
  'use strict';
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasObserver = 'IntersectionObserver' in window;
  var MOBILE_MAX = 860;
  function lastUpdated() {
    var lang = document.documentElement.lang === 'fr' ? 'fr' : 'en';
    [].slice.call(document.querySelectorAll('[data-last-updated]')).forEach(function (el) {
      el.textContent = LAST_UPDATED[lang];
    });
  }
  function navHeight() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var bar = nav.querySelector('.nav__bar');
    var set = function () {
      var h = (window.innerWidth <= MOBILE_MAX && bar) ? bar.offsetHeight : nav.offsetHeight;
      document.documentElement.style.setProperty('--nav-h', h + 'px');
    };
    set(); window.addEventListener('resize', set); window.addEventListener('load', set);
  }
  function mobileMenu() {
    var toggle = document.querySelector('.nav__toggle');
    var menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.nav')) setOpen(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > MOBILE_MAX) setOpen(false); });
  }
  function profileCard() {
    var card = document.querySelector('.profile');
    var toggle = card && card.querySelector('.profile__toggle');
    if (!card || !toggle) return;
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      card.classList.toggle('is-open', open);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > MOBILE_MAX) { toggle.setAttribute('aria-expanded', 'false'); card.classList.remove('is-open'); }
    });
  }
  function photoFallback() {
    function swap(img) {
      if (!img.parentNode || img.dataset.swapped) return;
      img.dataset.swapped = '1';
      var box = document.createElement('div');
      box.className = (img.className ? img.className + ' ' : '') + 'avatar';
      box.setAttribute('aria-hidden', 'true');
      box.textContent = img.getAttribute('data-initials') || '';
      img.parentNode.replaceChild(box, img);
    }
    [].slice.call(document.querySelectorAll('img[data-initials]')).forEach(function (img) {
      img.addEventListener('error', function () { swap(img); });
      if (img.complete && img.naturalWidth === 0) swap(img);
    });
  }
  function reveal() {
    var items = [].slice.call(document.querySelectorAll('[data-reveal],[data-stagger],[data-pop]'));
    if (!hasObserver || prefersReducedMotion) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }
  function timelines() {
    var lists = [].slice.call(document.querySelectorAll('.timeline'));
    if (!lists.length) return;
    function show(list) {
      list.style.setProperty('--fill', '100%');
      [].slice.call(list.querySelectorAll('.timeline__item')).forEach(function (i) { i.classList.add('is-on'); });
    }
    if (!hasObserver || prefersReducedMotion) { lists.forEach(show); return; }
    function update(list) {
      var r = list.getBoundingClientRect();
      var seen = Math.min(Math.max(window.innerHeight - r.top, 0), r.height || 1);
      list.style.setProperty('--fill', (seen / (r.height || 1) * 100) + '%');
      [].slice.call(list.querySelectorAll('.timeline__item')).forEach(function (i) {
        if (i.getBoundingClientRect().top < window.innerHeight * 0.9) i.classList.add('is-on');
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) update(e.target); });
    }, { threshold: 0.15 });
    lists.forEach(function (l) { io.observe(l); });
    window.addEventListener('scroll', function () { lists.forEach(update); }, { passive: true });
  }
  function publicationFilter() {
    var input = document.getElementById('pub-filter');
    if (!input) return;
    var items = [].slice.call(document.querySelectorAll('.refs li'));
    var groups = [].slice.call(document.querySelectorAll('.pub-year'));
    var none = document.getElementById('pub-none');
    var count = document.getElementById('pub-count');
    var fr = document.documentElement.lang === 'fr';
    var label = fr ? 'publications affichées' : 'publications shown';
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase(); var shown = 0;
      items.forEach(function (li) {
        var hide = q && li.textContent.toLowerCase().indexOf(q) === -1;
        li.hidden = !!hide; if (!hide) shown++;
      });
      groups.forEach(function (g) {
        g.hidden = ![].slice.call(g.querySelectorAll('li')).some(function (li) { return !li.hidden; });
      });
      if (none) none.hidden = shown !== 0;
      if (count) { count.textContent = q ? shown + ' / ' + items.length + ' ' + label : ''; count.hidden = !q; }
    });
  }
  function scrollEffects() {
    if (prefersReducedMotion) return;
    var nav = document.querySelector('.nav');
    var bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.pageYOffset || document.documentElement.scrollTop;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
      if (nav) nav.classList.toggle('is-scrolled', y > 10);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
  function staggerDelays() {
    if (prefersReducedMotion) return;
    [].slice.call(document.querySelectorAll('[data-stagger]')).forEach(function (list) {
      [].slice.call(list.children).forEach(function (child, i) {
        child.style.transitionDelay = Math.min(i, 8) * 70 + 'ms';
      });
    });
  }
  function backToTop() {
    var fr = document.documentElement.lang === 'fr';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', fr ? 'Retour en haut de la page' : 'Back to top');
    btn.setAttribute('title', fr ? 'Retour en haut' : 'Back to top');
    document.body.appendChild(btn);
    var ticking = false;
    function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      btn.classList.toggle('is-visible', y > 600);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    update();
  }
  lastUpdated(); navHeight(); mobileMenu(); profileCard(); photoFallback(); reveal(); timelines(); publicationFilter(); scrollEffects(); staggerDelays(); backToTop();
})();
