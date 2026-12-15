/* Shina Fashugba's Chambers — interactions & animation */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero / page-entry ---------- */
  var entering = root.classList.contains('is-entering');
  function ready() { root.classList.add('is-ready'); }
  if (entering) {
    setTimeout(ready, 520);
    setTimeout(function () { root.classList.remove('is-entering'); }, 1000);
  } else {
    requestAnimationFrame(function () { requestAnimationFrame(ready); });
  }

  /* ---------- Sticky header ---------- */
  var header = d.querySelector('.header');
  var toTop = d.querySelector('.to-top');
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    if (header) header.classList.toggle('is-solid', y > 40);
    if (toTop) toTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Mobile menu & dropdown ---------- */
  var burger = d.querySelector('.burger');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    body.style.overflow = open ? 'hidden' : '';
    if (burger) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setMenu(false);
      d.querySelectorAll('.has-drop.open').forEach(function (li) {
        li.classList.remove('open');
        var b = li.querySelector('.sub-toggle'); if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  });
  d.querySelectorAll('.sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var li = btn.closest('.has-drop');
      var open = !li.classList.contains('open');
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  d.addEventListener('click', function (e) {
    if (!e.target.closest('.has-drop')) {
      d.querySelectorAll('.has-drop.open').forEach(function (li) {
        li.classList.remove('open');
        var b = li.querySelector('.sub-toggle'); if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  });
  d.querySelectorAll('.nav>ul>li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* ---------- Scroll reveal ---------- */
  d.querySelectorAll('[data-stagger]').forEach(function (group) {
    var step = parseFloat(group.getAttribute('data-stagger')) || 0.09;
    var kind = group.getAttribute('data-stagger-kind') || '';
    Array.prototype.forEach.call(group.children, function (child, i) {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', kind);
      child.style.setProperty('--d', (i * step).toFixed(2) + 's');
    });
  });

  /* ---------- Counters ---------- */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1900, start = null;
    function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
    function render(n) { el.innerHTML = fmt(n) + (suffix ? '<sup>' + suffix + '</sup>' : ''); }
    if (reduce) { render(target); return; }
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      render(target * eased);
      if (p < 1) requestAnimationFrame(tick); else render(target);
    }
    requestAnimationFrame(tick);
  }

  var targets = d.querySelectorAll('[data-reveal],[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-reveal')) el.classList.add('in');
        if (el.hasAttribute('data-count') && !el.__counted) { el.__counted = true; runCounter(el); }
        io.unobserve(el);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) {
      t.classList.add('in');
      if (t.hasAttribute('data-count')) runCounter(t);
    });
  }

  /* ---------- Page transitions ---------- */
  function isInternal(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    var h = a.getAttribute('href') || '';
    if (!h || h.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(h)) return false;
    if (a.protocol !== location.protocol || a.host !== location.host) return false;
    if (a.pathname === location.pathname && a.search === location.search) return false;
    return true;
  }
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a');
    if (!isInternal(a)) return;
    e.preventDefault();
    var url = a.href;
    try { sessionStorage.setItem('pt', '1'); } catch (err) {}
    setMenu(false);
    if (reduce) { location.href = url; return; }
    root.classList.add('is-leaving');
    setTimeout(function () { location.href = url; }, 560);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { root.classList.remove('is-leaving'); root.classList.remove('is-entering'); ready(); }
  });

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = d.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var subject = 'Enquiry: ' + (f.get('area') || 'General') + ' — ' + (f.get('name') || '');
      var lines = [
        'Name: ' + (f.get('name') || ''),
        'Email: ' + (f.get('email') || ''),
        'Phone: ' + (f.get('phone') || ''),
        'Area of enquiry: ' + (f.get('area') || ''),
        '',
        f.get('message') || ''
      ];
      var to = form.getAttribute('data-to');
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var note = d.getElementById('form-status');
      if (note) note.textContent = 'Thank you. Your email app should open with your message ready to send. If it does not, please email or call us directly using the details alongside.';
    });
  }
})();
