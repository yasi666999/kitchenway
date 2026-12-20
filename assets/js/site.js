/* KITCHENWAY static site — navigation, disclosure and reveal. */
(function () {
  document.documentElement.classList.add('js');

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  var body = document.body;
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('mobile-menu');
  var close = document.querySelector('.mmenu__close');

  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (menu) menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  if (close) close.addEventListener('click', function () { setMenu(false); if (burger) burger.focus(); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false); });


  var qf = document.getElementById('qform');
  if (qf) qf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (qf.reportValidity && !qf.reportValidity()) return;
    var f = new FormData(qf);
    var get = function (k) { return String(f.get(k) || '').trim(); };
    var subject = 'Quotation request — ' + (get('product') || 'Kitchenway equipment');
    var lines = [
      'Hello Kitchenway,', '',
      'Please quote for the following:', '',
      'Model / product family: ' + get('product'),
      'Quantity: ' + get('quantity'),
      'Destination market: ' + get('market'),
      'Certification needed: ' + get('cert'),
      'Requirements: ' + get('requirements'), '',
      'Name: ' + get('name'),
      'Company: ' + get('company'),
      'Email: ' + get('email'),
      'Phone / WhatsApp: ' + get('phone'), ''
    ];
    window.location.href = 'mailto:sales@kitchenway.example?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
  });


  var hv = document.querySelector('.hero__video'); if (hv) { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { hv.remove(); } else { var showVideo = function () { hv.classList.add('is-ready'); }; hv.addEventListener('loadeddata', showVideo); hv.addEventListener('canplay', showVideo); var conn = navigator.connection || {}; var slowConn = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''); var loadHeroVideo = function () { if (slowConn) return; var s = hv.querySelector('source[data-src]'); if (s) { s.setAttribute('src', s.getAttribute('data-src')); s.removeAttribute('data-src'); hv.load(); } var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {}); }; var kickHero = function () { if ('requestIdleCallback' in window) { requestIdleCallback(loadHeroVideo, { timeout: 2500 }); } else { setTimeout(loadHeroVideo, 700); } }; if (document.readyState === 'complete') kickHero(); else window.addEventListener('load', kickHero); } } var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (els.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      els.forEach(function (el) { io.observe(el); });
    } else {
      els.forEach(function (el) { el.classList.add('is-in'); });
    }
  }
})();

/* v3 interactions: scroll UI, section nav, spotlight tabs, featured rail */
(function () {
  // scroll progress bar + back-to-top
  var sb = document.createElement('div');
  sb.className = 'scrollbar'; sb.setAttribute('aria-hidden', 'true');
  document.body.appendChild(sb);
  var tt = document.createElement('button');
  tt.type = 'button'; tt.className = 'totop'; tt.setAttribute('aria-label', 'Back to top'); tt.textContent = '↑';
  document.body.appendChild(tt);
  tt.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  function onScroll() {
    var doc = document.documentElement;
    var h = doc.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.pageYOffset / h)) : 0;
    sb.style.transform = 'scaleX(' + p + ')';
    tt.classList.toggle('is-on', window.pageYOffset > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // section nav scrollspy
  var secnav = document.getElementById('secnav');
  if (secnav) {
    var links = Array.prototype.slice.call(secnav.querySelectorAll('a[href^="#"]'));
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (document.getElementById(id)) map[id] = a;
    });
    var ids = Object.keys(map);
    var spy = function () {
      var hdr = document.querySelector('.hdr');
      var y = window.pageYOffset + (hdr ? hdr.offsetHeight : 72) + 60;
      var current = ids[0];
      ids.forEach(function (id) { var el = document.getElementById(id); if (el && el.offsetTop <= y) current = id; });
      links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + current); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  // spotlight tabs
  Array.prototype.forEach.call(document.querySelectorAll('[data-spot]'), function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-spot-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-spot-panel]'));
    function activate(i) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p, k) {
        if (k === i) { p.hidden = false; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
        else { p.hidden = true; }
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          tabs[n].focus(); activate(n);
        }
      });
    });
  });

  // featured product rail
  Array.prototype.forEach.call(document.querySelectorAll('[data-rail]'), function (root) {
    var track = root.querySelector('[data-rail-track]');
    var prev = root.querySelector('[data-rail-prev]');
    var next = root.querySelector('[data-rail-next]');
    if (!track) return;
    function step(dir) {
      var card = track.querySelector('.pcard');
      var w = card ? card.getBoundingClientRect().width + 14 : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: 'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    function upd() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  });
})();


/* Lazy film videos: load only when the player is near the viewport. */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy-video]'));
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var slow = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  function init(v) {
    var srcs = v.querySelectorAll('source[data-src]');
    for (var i = 0; i < srcs.length; i++) { srcs[i].setAttribute('src', srcs[i].getAttribute('data-src')); srcs[i].removeAttribute('data-src'); }
    if (!srcs.length) return;
    v.load();
    if (!reduce && !slow) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  if (!('IntersectionObserver' in window)) { vids.forEach(init); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); init(en.target); } });
  }, { rootMargin: '300px 0px' });
  vids.forEach(function (v) { io.observe(v); });
})();
