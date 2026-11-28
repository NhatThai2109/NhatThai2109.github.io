(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Theme toggle
  var toggle = document.getElementById('themeToggle');
  function currentTheme() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // Mobile menu
  var menuBtn = document.getElementById('menuToggle');
  var links = document.querySelector('.nav__links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Nav border + scroll progress
  var nav = document.querySelector('.nav');
  var bar = document.getElementById('progress');
  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
      io.observe(el);
    });
  }

  // Active nav link
  var navLinks = document.querySelectorAll('.nav__links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  // Cursor spotlight on cards
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // Terminal with tabs
  var term = document.getElementById('terminal');
  var code = document.getElementById('termCode');
  if (term && code) {
    var tabs = term.querySelectorAll('.tab');
    var order = ['spec', 'k6', 'sql'];
    var current = 0;
    var timer = null;
    var typing = null;
    var auto = !reduceMotion;

    function render(name, animate) {
      var tpl = document.getElementById('tpl-' + name);
      if (!tpl) return;
      var lines = tpl.innerHTML.split('\n');
      clearTimeout(typing);
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === name;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (!animate) { code.innerHTML = lines.join('\n') + '<span class="caret"></span>'; return; }
      code.innerHTML = '';
      var i = 0;
      (function next() {
        if (i >= lines.length) { code.innerHTML += '<span class="caret"></span>'; return; }
        code.innerHTML += (i ? '\n' : '') + lines[i];
        i += 1;
        typing = setTimeout(next, i === 1 ? 380 : 120);
      })();
    }

    function schedule() {
      clearInterval(timer);
      if (!auto) return;
      timer = setInterval(function () {
        current = (current + 1) % order.length;
        render(order[current], true);
      }, 7500);
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        current = order.indexOf(t.getAttribute('data-tab'));
        auto = false;
        clearInterval(timer);
        render(order[current], !reduceMotion);
      });
    });

    render(order[0], !reduceMotion);
    schedule();
  }
})();
