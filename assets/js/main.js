(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var heroMedia = document.querySelector('.hero-media');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-scrolled', y > 60);
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    if (!reduced && heroMedia) {
      heroMedia.style.transform = 'translateY(' + Math.min(y * 0.25, 160) + 'px)';
    }
    ticking = false;
  }
  document.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  function isInViewport(el) {
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.9 && r.bottom > 0;
  }

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      // Some environments delay the observer's first callback until after a
      // paint/scroll tick, which leaves above-the-fold content invisible on
      // a page nobody has scrolled yet — so check synchronously first.
      if (isInViewport(el)) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  var chapterButtons = Array.prototype.slice.call(document.querySelectorAll('#chapterNav button'));
  var sections = chapterButtons.map(function (b) { return document.getElementById(b.getAttribute('data-target')); });
  chapterButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      if (sections[i]) sections[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var idx = sections.indexOf(entry.target);
        if (idx === -1) return;
        if (entry.isIntersecting) {
          chapterButtons.forEach(function (b) { b.classList.remove('active'); });
          chapterButtons[idx].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navToggle.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  var filterChips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var filterCards = Array.prototype.slice.call(document.querySelectorAll('[data-tags]'));
  if (filterChips.length && filterCards.length) {
    filterChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        filterChips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        var filter = chip.getAttribute('data-filter');
        filterCards.forEach(function (card) {
          var tags = (card.getAttribute('data-tags') || '').split(',');
          card.style.display = (filter === 'all' || tags.indexOf(filter) !== -1) ? '' : 'none';
        });
      });
    });
  }
})();
