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


  var hv = document.querySelector('.hero__video');
  if (hv) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hv.remove();
    } else {
      var showVideo = function () { hv.classList.add('is-ready'); };
      if (hv.readyState >= 2) showVideo();
      hv.addEventListener('loadeddata', showVideo);
      hv.addEventListener('canplay', showVideo);
      var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {});
    }
  }

  var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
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
