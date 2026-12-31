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


  /* Inquiry form: posts to the Java API (POST /api/rfq), then uploads attachments
     (POST /api/rfq/{refNo}/files). Falls back to mailto when the API is unreachable. */
  var qf = document.getElementById('qform');
  if (qf) {
    var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    var statusEl = document.getElementById('qform-status');
    var T = {
      en: { sending: 'Sending…', ok: 'Thank you — your request is in.', ref: 'Reference:', fallback: 'The request service is unreachable right now. Opening your email app instead…' },
      es: { sending: 'Enviando…', ok: 'Gracias — hemos recibido tu solicitud.', ref: 'Referencia:', fallback: 'El servicio de solicitudes no responde en este momento. Abrimos tu aplicación de correo…' },
      ar: { sending: 'جارٍ الإرسال…', ok: 'شكرًا — تم استلام طلبك.', ref: 'المرجع:', fallback: 'خدمة الطلبات غير متاحة الآن. سيتم فتح تطبيق البريد الإلكتروني…' },
      ru: { sending: 'Отправка…', ok: 'Спасибо — запрос получен.', ref: 'Номер:', fallback: 'Сервис запросов сейчас недоступен. Открываем почтовое приложение…' },
      zh: { sending: '提交中…', ok: '谢谢，询盘已收到。', ref: '询盘编号：', fallback: '询盘服务暂时不可用，正在打开邮件客户端…' }
    }[lang] || { sending: 'Sending…', ok: 'Thank you — your request is in.', ref: 'Reference:', fallback: 'The request service is unreachable right now. Opening your email app instead…' };

    var scriptEl = document.currentScript;
    var base = scriptEl && scriptEl.src ? scriptEl.src.replace(/assets\/js\/site(\.min)?\.js.*$/, '') : (/(^|\/)(es|ar|ru|zh)\//.test(location.pathname) ? '../' : '');
    var API = base + 'api';

    function setStatus(msg, kind) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'form-status' + (kind ? ' is-' + kind : '');
    }

    /* Prefill ?product=SKU from product page links */
    try {
      var pq = new URLSearchParams(location.search).get('product');
      var pi = qf.querySelector('[name="product"]');
      if (pq && pi && !pi.value) pi.value = pq;
    } catch (e) { /* older browsers */ }

    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (qf.reportValidity && !qf.reportValidity()) return;
      var f = new FormData(qf);
      var get = function (k) { return String(f.get(k) || '').trim(); };
      var req = get('requirements');
      if (get('cert')) req += (req ? '\n' : '') + 'Certification needed: ' + get('cert');
      var payload = {
        name: get('name'), company: get('company'), email: get('email'), phone: get('phone'),
        product: get('product'), quantity: get('quantity'), market: get('market'),
        requirements: req, lang: lang || 'en', source: 'website', source_url: location.href,
        kw_website: get('kw_website')
      };
      var btn = qf.querySelector('button[type="submit"]');
      var filesInput = qf.querySelector('[name="files"]');
      var files = filesInput && filesInput.files ? Array.prototype.slice.call(filesInput.files).slice(0, 3) : [];
      if (btn) btn.disabled = true;
      setStatus(T.sending, 'info');

      fetch(API + '/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res || !res.success) {
          setStatus((res && res.message) || T.fallback, 'error');
          if (btn) btn.disabled = false;
          return;
        }
        var chain = Promise.resolve();
        files.forEach(function (file) {
          chain = chain.then(function () {
            var fd = new FormData();
            fd.append('file', file);
            return fetch(API + '/rfq/' + encodeURIComponent(res.ref_no) + '/files?email=' + encodeURIComponent(payload.email), { method: 'POST', body: fd })
              .then(function (r) { return r.json(); }).catch(function () { /* attachment failure is non-fatal */ });
          });
        });
        return chain.then(function () {
          setStatus((res.message || T.ok) + ' ' + T.ref + ' ' + res.ref_no, 'ok');
          qf.reset();
          if (btn) btn.disabled = false;
        });
      }).catch(function () {
        /* API unreachable (e.g. GitHub Pages preview): fall back to mailto */
        if (btn) btn.disabled = false;
        setStatus(T.fallback, 'info');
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
    });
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
