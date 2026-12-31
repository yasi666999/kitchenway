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

  /* Inquiry list (enquiry basket): shared across pages via localStorage 'kw_rfq_items' */
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var RFQ_KEY = 'kw_rfq_items';
  var RT = {
    en: { list: 'Inquiry list', add: 'Add to inquiry list', added: 'Added ✓', selected: 'Selected models', qty: 'Qty', remove: 'Remove', clear: 'Clear all' },
    es: { list: 'Lista de consulta', add: 'Añadir a la solicitud', added: 'Añadido ✓', selected: 'Modelos seleccionados', qty: 'Cantidad', remove: 'Quitar', clear: 'Vaciar' },
    ar: { list: 'قائمة الطلب', add: 'أضف إلى الطلب', added: 'تمت الإضافة ✓', selected: 'الطرازات المختارة', qty: 'الكمية', remove: 'إزالة', clear: 'مسح الكل' },
    ru: { list: 'Список запроса', add: 'Добавить в запрос', added: 'Добавлено ✓', selected: 'Выбранные модели', qty: 'Кол-во', remove: 'Убрать', clear: 'Очистить' },
    zh: { list: '询价单', add: '加入询价单', added: '已加入 ✓', selected: '已选型号', qty: '数量', remove: '移除', clear: '清空' }
  }[lang] || { list: 'Inquiry list', add: 'Add to inquiry list', added: 'Added ✓', selected: 'Selected models', qty: 'Qty', remove: 'Remove', clear: 'Clear all' };

  function rfqEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rfqList() { try { var a = JSON.parse(localStorage.getItem(RFQ_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function rfqStore(list) { try { localStorage.setItem(RFQ_KEY, JSON.stringify(list)); } catch (e) { } }
  function rfqHas(sku) { return rfqList().some(function (i) { return i.sku === sku; }); }
  function rfqAdd(item) { if (!item || !item.sku || rfqHas(item.sku)) { rfqSync(); return; } var l = rfqList(); l.push(item); rfqStore(l); rfqSync(); }
  function rfqRemove(sku) { rfqStore(rfqList().filter(function (i) { return i.sku !== sku; })); }
  function rfqClear() { try { localStorage.removeItem(RFQ_KEY); } catch (e) { } rfqSync(); }
  function rfqHref() {
    var p = location.pathname;
    var prefix = /\/(products|blog)\/[^/]*$/.test(p) ? '../' : '';
    return prefix + 'request-a-quote.html';
  }
  function rfqSync() {
    var list = rfqList(), n = list.length;
    var fab = document.getElementById('kw-rfq-fab');
    if (n > 0) {
      if (!fab) { fab = document.createElement('a'); fab.id = 'kw-rfq-fab'; fab.className = 'rfq-fab'; document.body.appendChild(fab); }
      fab.href = rfqHref() + '#rfq-selected';
      fab.innerHTML = '<b>' + n + '</b> ' + rfqEsc(RT.list);
      fab.setAttribute('aria-label', RT.list + ' (' + n + ')');
    } else if (fab) { fab.remove(); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-add-rfq]'), function (b) {
      var sku = b.getAttribute('data-sku');
      var inList = list.some(function (i) { return i.sku === sku; });
      if (!b.getAttribute('data-label-add')) b.setAttribute('data-label-add', b.textContent.trim());
      var addLabel = b.getAttribute('data-label-add') || RT.add;
      var addedLabel = b.getAttribute('data-label-added') || RT.added;
      b.classList.toggle('is-added', inList);
      b.setAttribute('aria-pressed', inList ? 'true' : 'false');
      b.textContent = inList ? addedLabel : addLabel;
    });
    renderSelected();
  }
  function renderSelected() {
    var qfEl = document.getElementById('qform');
    var box = document.getElementById('rfq-selected');
    if (!qfEl) return;
    var list = rfqList();
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.id = 'rfq-selected';
      box.className = 'rfq-items';
      qfEl.insertBefore(box, qfEl.firstChild);
    }
    box.innerHTML = '';
    var hd = document.createElement('div');
    hd.className = 'rfq-items__head';
    hd.innerHTML = '<strong>' + rfqEsc(RT.selected) + ' (' + list.length + ')</strong>';
    var clr = document.createElement('button');
    clr.type = 'button'; clr.className = 'rfq-items__clear'; clr.textContent = RT.clear;
    clr.addEventListener('click', function () { rfqClear(); });
    hd.appendChild(clr);
    box.appendChild(hd);
    list.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'rfq-item';
      var nm = document.createElement('div');
      nm.className = 'rfq-item__name';
      nm.innerHTML = '<b>' + rfqEsc(it.sku) + '</b> ' + rfqEsc(it.name || '');
      var qty = document.createElement('input');
      qty.type = 'text'; qty.className = 'rfq-item__qty'; qty.placeholder = RT.qty; qty.value = it.qty || '';
      qty.setAttribute('aria-label', RT.qty + ' ' + (it.sku || ''));
      qty.addEventListener('input', function () {
        var l = rfqList();
        l.forEach(function (x) { if (x.sku === it.sku) x.qty = qty.value.trim(); });
        rfqStore(l);
      });
      var rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'rfq-item__rm'; rm.textContent = '×';
      rm.setAttribute('aria-label', RT.remove + ' ' + (it.sku || ''));
      rm.addEventListener('click', function () { rfqRemove(it.sku); });
      row.appendChild(nm); row.appendChild(qty); row.appendChild(rm);
      box.appendChild(row);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-add-rfq]');
    if (!b) return;
    e.preventDefault();
    var sku = b.getAttribute('data-sku');
    if (!sku) return;
    if (rfqHas(sku)) rfqRemove(sku);
    else rfqAdd({ sku: sku, name: b.getAttribute('data-name') || '', qty: '' });
  });
  window.KW_RFQ = { list: rfqList, has: rfqHas, add: rfqAdd, remove: rfqRemove, clear: rfqClear, sync: rfqSync, labels: RT };
  rfqSync();



  /* Inquiry form: posts to the Java API (POST /api/rfq), then uploads attachments
     (POST /api/rfq/{refNo}/files). Falls back to mailto when the API is unreachable. */
  var qf = document.getElementById('qform');
  if (qf) {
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
      var basket = rfqList().slice(0, 20);
      if (basket.length) {
        payload.items = basket.map(function (i) { return { sku: i.sku, product_name: i.name || i.sku, qty: i.qty || '' }; });
      }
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
          rfqClear();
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

/* ==========================================================================
   Framework layer (2027-01): mega menu, header search overlay, sticky header,
   mobile category links, recently-viewed recorder.
   ========================================================================== */
(function () {
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var scriptEl = document.currentScript;
  var SITE = scriptEl && scriptEl.src ? scriptEl.src.replace(/assets\/js\/site\.js.*$/, '') : (location.origin + '/');
  var LP = lang === 'en' ? '' : lang + '/';
  var T = {
    en: { lines: 'Product lines', apps: 'Shop by application', brands: 'Brands', all: 'All products', search: 'Search', ph: 'Search model, name or spec…', popular: 'Popular searches', close: 'Close', cats: 'Product lines',
      use: { bakery: 'Bakeries & pastry', hotel: 'Hotels & catering', restaurant: 'Restaurants', central: 'Central kitchens', retail: 'Retail & deli' } },
    es: { lines: 'Líneas de producto', apps: 'Comprar por aplicación', brands: 'Marcas', all: 'Todos los productos', search: 'Buscar', ph: 'Buscar modelo, nombre o especificación…', popular: 'Búsquedas frecuentes', close: 'Cerrar', cats: 'Líneas de producto',
      use: { bakery: 'Panaderías y pastelería', hotel: 'Hoteles y catering', restaurant: 'Restaurantes', central: 'Cocinas centrales', retail: 'Comercio y charcutería' } },
    ar: { lines: 'خطوط المنتجات', apps: 'تسوّق حسب الاستخدام', brands: 'العلامات', all: 'كل المنتجات', search: 'بحث', ph: 'ابحث عن طراز أو اسم أو مواصفة…', popular: 'الأكثر بحثًا', close: 'إغلاق', cats: 'خطوط المنتجات',
      use: { bakery: 'المخابز والحلويات', hotel: 'الفنادق والتموين', restaurant: 'المطاعم', central: 'المطابخ المركزية', retail: 'التجزئة والأغذية' } },
    ru: { lines: 'Линейки продукции', apps: 'По применению', brands: 'Бренды', all: 'Вся продукция', search: 'Поиск', ph: 'Модель, название или характеристика…', popular: 'Популярные запросы', close: 'Закрыть', cats: 'Линейки продукции',
      use: { bakery: 'Пекарни и кондитерские', hotel: 'Отели и кейтеринг', restaurant: 'Рестораны', central: 'Центральные кухни', retail: 'Ритейл и деликатесы' } },
    zh: { lines: '产品线', apps: '按应用场景选购', brands: '品牌', all: '全部产品', search: '搜索', ph: '搜索型号、名称或规格…', popular: '热门搜索', close: '关闭', cats: '产品线',
      use: { bakery: '烘焙与糕点', hotel: '酒店与宴会', restaurant: '餐厅', central: '中央厨房', retail: '零售与熟食' } }
  }[lang] || { lines: 'Product lines', apps: 'Shop by application', brands: 'Brands', all: 'All products', search: 'Search', ph: 'Search model, name or spec…', popular: 'Popular searches', close: 'Close', cats: 'Product lines', use: { bakery: 'Bakeries & pastry', hotel: 'Hotels & catering', restaurant: 'Restaurants', central: 'Central kitchens', retail: 'Retail & deli' } };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function imgUrl(p) { return SITE + String(p || '').replace(/^\.\.\//, ''); }

  var dataPromise = null;
  function getData() {
    if (!dataPromise) {
      dataPromise = fetch(SITE + 'assets/data/products' + (lang === 'en' ? '' : '.' + lang) + '.json')
        .then(function (r) { return r.json(); })
        .catch(function () { return { categories: [], brands: [], products: [] }; });
    }
    return dataPromise;
  }

  /* ---------- recently viewed recorder (product pages carry body[data-sku]) ---------- */
  var bodySku = document.body.getAttribute('data-sku');
  if (bodySku) {
    try {
      var rec = JSON.parse(localStorage.getItem('kw_recent') || '[]');
      if (!Array.isArray(rec)) rec = [];
      rec = rec.filter(function (s) { return s && s !== bodySku; });
      rec.unshift(bodySku);
      localStorage.setItem('kw_recent', JSON.stringify(rec.slice(0, 8)));
    } catch (e) { }
  }

  /* ---------- header: sticky shrink ---------- */
  var hdr = document.querySelector('.hdr');
  if (!hdr) return;
  function onScroll() { hdr.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset || 0) > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mega menu ---------- */
  var prodLink = null, brandLink = null;
  Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
    var h = a.getAttribute('href') || '';
    if (/products\.html$/.test(h)) prodLink = a;
    if (/brands\.html$/.test(h)) brandLink = a;
  });
  var mega = document.createElement('div');
  mega.className = 'mega';
  mega.id = 'kw-mega';
  mega.setAttribute('aria-hidden', 'true');
  hdr.appendChild(mega);
  var megaKind = '', closeTimer = null;

  function megaProducts(data) {
    var cats = data.categories || [], brands = data.brands || [];
    var catsHtml = cats.map(function (c) {
      return '<a class="mega__cat" href="' + LP + 'products.html?cat=' + encodeURIComponent(c.slug) + '">' +
        (c.image ? '<img src="' + esc(imgUrl(c.image)) + '" alt="" loading="lazy">' : '') +
        '<span><strong>' + esc(c.name) + '</strong><b>' + esc(c.count) + '</b></span></a>';
    }).join('');
    var useHtml = ['bakery', 'hotel', 'restaurant', 'central', 'retail'].map(function (k) {
      return '<a href="' + LP + 'products.html?use=' + k + '">' + esc(T.use[k] || k) + '</a>';
    }).join('');
    var brandHtml = brands.map(function (b) {
      return '<a href="' + LP + 'products.html?brand=' + encodeURIComponent(b.slug) + '">' + esc(b.name) + '</a>';
    }).join('');
    return '<div class="mega__in">' +
      '<div class="mega__main"><p class="mega__label">' + esc(T.lines) + '</p><div class="mega__grid">' + catsHtml + '</div></div>' +
      '<div class="mega__side"><p class="mega__label">' + esc(T.apps) + '</p><div class="mega__links">' + useHtml + '</div>' +
      '<p class="mega__label">' + esc(T.brands) + '</p><div class="mega__links">' + brandHtml + '</div>' +
      '<a class="mega__all" href="' + LP + 'products.html">' + esc(T.all) + ' <span aria-hidden="true">→</span></a></div></div>';
  }
  function megaBrands(data) {
    var brands = data.brands || [];
    var items = brands.map(function (b) {
      return '<a class="mega__brand" href="' + LP + 'products.html?brand=' + encodeURIComponent(b.slug) + '">' +
        (b.image ? '<img src="' + esc(imgUrl(b.image)) + '" alt="" loading="lazy">' : '') +
        '<span><strong>' + esc(b.name) + '</strong><em>' + esc(b.count) + '</em></span></a>';
    }).join('');
    return '<div class="mega__in"><div class="mega__main"><p class="mega__label">' + esc(T.brands) + '</p><div class="mega__brands">' + items + '</div></div>' +
      '<div class="mega__side"><a class="mega__all" href="' + LP + 'brands.html">' + esc(T.brands) + ' <span aria-hidden="true">→</span></a></div></div>';
  }
  function openMega(kind) {
    if (!kind) return;
    clearTimeout(closeTimer);
    if (megaKind === kind && mega.classList.contains('is-open')) return;
    megaKind = kind;
    if (prodLink) prodLink.setAttribute('aria-expanded', kind === 'products' ? 'true' : 'false');
    if (brandLink) brandLink.setAttribute('aria-expanded', kind === 'brands' ? 'true' : 'false');
    mega.innerHTML = '<div class="mega__in mega__loading">…</div>';
    mega.classList.add('is-open');
    mega.setAttribute('aria-hidden', 'false');
    getData().then(function (data) {
      if (megaKind !== kind) return;
      mega.innerHTML = kind === 'products' ? megaProducts(data) : megaBrands(data);
    });
  }
  function closeMega() {
    mega.classList.remove('is-open');
    mega.setAttribute('aria-hidden', 'true');
    megaKind = '';
    if (prodLink) prodLink.setAttribute('aria-expanded', 'false');
    if (brandLink) brandLink.setAttribute('aria-expanded', 'false');
  }
  function scheduleClose() { clearTimeout(closeTimer); closeTimer = setTimeout(closeMega, 140); }
  [[prodLink, 'products'], [brandLink, 'brands']].forEach(function (pair) {
    var a = pair[0], kind = pair[1];
    if (!a) return;
    a.setAttribute('aria-haspopup', 'true');
    a.setAttribute('aria-expanded', 'false');
    a.setAttribute('aria-controls', 'kw-mega');
    a.addEventListener('mouseenter', function () { openMega(kind); });
    a.addEventListener('focus', function () { openMega(kind); });
    a.addEventListener('mouseleave', scheduleClose);
  });
  mega.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
  mega.addEventListener('mouseleave', scheduleClose);
  mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget)) scheduleClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMega(); });
  document.addEventListener('click', function (e) { if (!mega.contains(e.target) && e.target !== prodLink && e.target !== brandLink) closeMega(); });

  /* ---------- search overlay ---------- */
  var actions = document.querySelector('.hdr__actions');
  if (actions) {
    var sBtn = document.createElement('button');
    sBtn.type = 'button';
    sBtn.className = 'hdr-search-btn';
    sBtn.setAttribute('aria-label', T.search);
    sBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>';
    var langBox = actions.querySelector('.lang');
    if (langBox) actions.insertBefore(sBtn, langBox); else actions.insertBefore(sBtn, actions.firstChild);

    var panel = document.createElement('div');
    panel.className = 'search-panel';
    panel.id = 'kw-search';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', T.search);
    panel.hidden = true;
    panel.innerHTML = '<div class="search-panel__box"><form class="search-panel__form" role="search">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
      '<input type="search" id="kw-search-input" name="q" autocomplete="off" placeholder="' + esc(T.ph) + '" aria-label="' + esc(T.search) + '">' +
      '<button type="submit" class="btn btn--primary btn--sm">' + esc(T.search) + '</button>' +
      '<button type="button" class="search-panel__close" aria-label="' + esc(T.close) + '">×</button></form>' +
      '<div class="search-panel__popular" id="kw-search-popular"></div></div>';
    var hdrWrap = hdr.parentNode || document.body;
    hdrWrap.insertBefore(panel, hdr.nextSibling);
    var sInput = panel.querySelector('#kw-search-input');
    var popular = panel.querySelector('#kw-search-popular');
    function fillPopular(data) {
      var html = '<span class="search-panel__label">' + esc(T.popular) + '</span>';
      (data.categories || []).forEach(function (c) {
        html += '<a href="' + LP + 'products.html?cat=' + encodeURIComponent(c.slug) + '">' + esc(c.name) + '</a>';
      });
      popular.innerHTML = html;
    }
    getData().then(fillPopular);
    function openSearch() {
      panel.hidden = false;
      document.body.classList.add('search-open');
      setTimeout(function () { sInput.focus(); }, 30);
    }
    function closeSearch() { panel.hidden = true; document.body.classList.remove('search-open'); }
    sBtn.addEventListener('click', openSearch);
    panel.querySelector('.search-panel__close').addEventListener('click', closeSearch);
    panel.addEventListener('click', function (e) { if (e.target === panel) closeSearch(); });
    panel.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = sInput.value.trim();
      if (!q) { sInput.focus(); return; }
      location.href = LP + 'products.html?q=' + encodeURIComponent(q);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) closeSearch();
      if (e.key === '/' && panel.hidden && !/input|textarea|select/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); openSearch(); }
    });
  }

  /* ---------- mobile menu: product line links ---------- */
  var mmenuContainer = document.querySelector('.mmenu .container');
  if (mmenuContainer) {
    var mcats = document.createElement('div');
    mcats.className = 'mmenu__cats';
    mcats.id = 'kw-mmenu-cats';
    var langsBox = mmenuContainer.querySelector('.mmenu__langs');
    if (langsBox) mmenuContainer.insertBefore(mcats, langsBox); else mmenuContainer.appendChild(mcats);
    var catsFilled = false;
    function fillMobileCats(data) {
      if (catsFilled) return;
      catsFilled = true;
      var html = '<p class="mega__label">' + esc(T.cats) + '</p><div class="mmenu__catlinks">';
      (data.categories || []).forEach(function (c) {
        html += '<a href="' + LP + 'products.html?cat=' + encodeURIComponent(c.slug) + '">' + esc(c.name) + ' <b>' + esc(c.count) + '</b></a>';
      });
      html += '</div>';
      mcats.innerHTML = html;
    }
    getData().then(fillMobileCats);
  }
})();
