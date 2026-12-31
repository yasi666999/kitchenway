/* Product catalogue explorer. Data: assets/data/products.json */
(function () {
  var grid = document.getElementById('grid');
  if (!grid) return;

  var CONTACT_EMAIL = 'sales@kitchenway.example';
  var WHATSAPP = '8613800000000';
  var SPEC_ORDER = ['model','capacity','power','voltage','dimensions','weight','material','packaging','moq','certification','lead_time','hs_code','applications'];
  var LANG = (document.documentElement.lang || 'en').slice(0, 2);
  var IS_EN = LANG === 'en';
  var PREFIX = IS_EN ? '' : '../';
  var TEXTS = {"en":{"viewFull":"View full page","quickView":"Quick view","photoOnRequest":"Photo on request","photoOnRequestSheet":"Photo on request — ask us for the model sheet","requestQuote":"Request a quotation","prev":"← Previous","next":"Next →","copyLink":"Copy link","copied":"Link copied","all":"All","allBrands":"All brands","result":" of {total} models","loadError":"The catalogue data could not be loaded. Please use the contact page and we will send the catalogue directly.","specLabels":{"model":"Model","capacity":"Capacity","power":"Power","voltage":"Voltage","dimensions":"Dimensions","weight":"Weight","material":"Material","packaging":"Packaging","moq":"MOQ","certification":"Certification","lead_time":"Lead time","hs_code":"HS code","applications":"Applications"}},"es":{"viewFull":"Ver página completa","quickView":"Vista rápida","photoOnRequest":"Foto a consulta","photoOnRequestSheet":"Foto a consulta — pide la ficha del modelo","requestQuote":"Solicitar cotización","prev":"← Anterior","next":"Siguiente →","copyLink":"Copiar enlace","copied":"Enlace copiado","all":"Todos","allBrands":"Todas las marcas","result":" de {total} modelos","loadError":"No se pudieron cargar los datos del catálogo. Escríbenos desde la página de contacto y te enviaremos el catálogo.","specLabels":{"model":"Modelo","capacity":"Capacidad","power":"Potencia","voltage":"Tensión","dimensions":"Dimensiones","weight":"Peso","material":"Material","packaging":"Embalaje","moq":"MOQ","certification":"Certificación","lead_time":"Plazo de entrega","hs_code":"Código HS","applications":"Aplicaciones"}},"ar":{"viewFull":"عرض الصفحة الكاملة","quickView":"عرض سريع","photoOnRequest":"الصورة عند الطلب","photoOnRequestSheet":"الصورة عند الطلب — اطلب نشرة الطراز","requestQuote":"اطلب عرض سعر","prev":"السابق →","next":"→ التالي","copyLink":"نسخ الرابط","copied":"تم نسخ الرابط","all":"الكل","allBrands":"كل العلامات","result":" من {total} طرازًا","loadError":"تعذّر تحميل بيانات الكتالوج. تواصل معنا من صفحة الاتصال وسنرسل لك الكتالوج.","specLabels":{"model":"الطراز","capacity":"السعة","power":"الطاقة","voltage":"الجهد الكهربائي","dimensions":"الأبعاد","weight":"الوزن","material":"المادة","packaging":"التغليف","moq":"MOQ","certification":"الشهادات","lead_time":"مدة التسليم","hs_code":"رمز HS","applications":"الاستخدامات"}},"ru":{"viewFull":"Открыть страницу","quickView":"Быстрый просмотр","photoOnRequest":"Фото по запросу","photoOnRequestSheet":"Фото по запросу — запросите описание модели","requestQuote":"Запросить предложение","prev":"← Назад","next":"Далее →","copyLink":"Копировать ссылку","copied":"Ссылка скопирована","all":"Все","allBrands":"Все бренды","result":" из {total} моделей","loadError":"Не удалось загрузить данные каталога. Напишите нам через страницу контактов, и мы пришлём каталог.","specLabels":{"model":"Модель","capacity":"Объём","power":"Мощность","voltage":"Напряжение","dimensions":"Габариты","weight":"Вес","material":"Материал","packaging":"Упаковка","moq":"MOQ","certification":"Сертификация","lead_time":"Срок поставки","hs_code":"Код ТН ВЭД","applications":"Применение"}},"zh":{"viewFull":"查看完整页面","quickView":"快速查看","photoOnRequest":"图片可索取","photoOnRequestSheet":"图片可索取 — 可向我们索取型号资料","requestQuote":"索取报价","prev":"← 上一个","next":"下一个 →","copyLink":"复制链接","copied":"链接已复制","all":"全部","allBrands":"全部品牌","result":" / {total} 个型号","loadError":"无法加载目录数据。请通过联系页面联系我们，我们会直接把目录发给你。","specLabels":{"model":"型号","capacity":"容量","power":"功率","voltage":"电压","dimensions":"外形尺寸","weight":"重量","material":"材质","packaging":"包装","moq":"起订量","certification":"认证","lead_time":"交期","hs_code":"HS 编码","applications":"应用场景"}}};
  var EXTRA = {
    en: { addInquiry: 'Add to inquiry', addedInquiry: 'In inquiry ✓', compare: 'Compare', compareOn: '✓ Compare', compareTitle: 'Compare models', compareClear: 'Clear', compareClose: 'Close', compareOpen: 'Compare ({n})', useAll: 'All applications', recent: 'Recently viewed', use: { bakery: 'Bakeries & pastry', hotel: 'Hotels & catering', restaurant: 'Restaurants', central: 'Central kitchens', retail: 'Retail & deli' } },
    es: { addInquiry: 'Añadir a consulta', addedInquiry: 'En consulta ✓', compare: 'Comparar', compareOn: '✓ Comparar', compareTitle: 'Comparar modelos', compareClear: 'Vaciar', compareClose: 'Cerrar', compareOpen: 'Comparar ({n})', useAll: 'Todas las aplicaciones', recent: 'Vistos recientemente', use: { bakery: 'Panaderías y pastelería', hotel: 'Hoteles y catering', restaurant: 'Restaurantes', central: 'Cocinas centrales', retail: 'Comercio y charcutería' } },
    ar: { addInquiry: 'أضف إلى الطلب', addedInquiry: 'في الطلب ✓', compare: 'مقارنة', compareOn: '✓ مقارنة', compareTitle: 'مقارنة الطرازات', compareClear: 'مسح', compareClose: 'إغلاق', compareOpen: 'مقارنة ({n})', useAll: 'كل الاستخدامات', recent: 'شوهدت مؤخرًا', use: { bakery: 'المخابز والحلويات', hotel: 'الفنادق والتموين', restaurant: 'المطاعم', central: 'المطابخ المركزية', retail: 'التجزئة والأغذية' } },
    ru: { addInquiry: 'Добавить в запрос', addedInquiry: 'В запросе ✓', compare: 'Сравнить', compareOn: '✓ Сравнить', compareTitle: 'Сравнение моделей', compareClear: 'Очистить', compareClose: 'Закрыть', compareOpen: 'Сравнить ({n})', useAll: 'Все применения', recent: 'Недавно просмотренные', use: { bakery: 'Пекарни и кондитерские', hotel: 'Отели и кейтеринг', restaurant: 'Рестораны', central: 'Центральные кухни', retail: 'Ритейл и деликатесы' } },
    zh: { addInquiry: '加入询价单', addedInquiry: '已在询价单 ✓', compare: '对比', compareOn: '✓ 对比', compareTitle: '型号对比', compareClear: '清空', compareClose: '关闭', compareOpen: '对比 ({n})', useAll: '全部应用场景', recent: '最近浏览', use: { bakery: '烘焙与糕点', hotel: '酒店与宴会', restaurant: '餐厅', central: '中央厨房', retail: '零售与熟食' } }
  };
  if (TEXTS[LANG] && EXTRA[LANG]) Object.keys(EXTRA[LANG]).forEach(function (k) { TEXTS[LANG][k] = EXTRA[LANG][k]; });
  var T = TEXTS[LANG] || TEXTS.en;
  var SPEC_LABELS = T.specLabels;

  var state = { q:'', cat:'', brand:'', use:'', sort:'cat' };
  var data = null, bySku = {}, currentSku = '';

  var catChips = document.getElementById('cat-chips');
  var brandChips = document.getElementById('brand-chips');
  var useChips = document.getElementById('use-chips');
  var qInput = document.getElementById('q');
  var sortSel = document.getElementById('sort');
  var countEl = document.getElementById('result-count');
  var emptyEl = document.getElementById('empty');
  var dlg = document.getElementById('pmodal');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function hashState() {
    var p = new URLSearchParams();
    if (state.brand) p.set('brand', state.brand);
    if (state.cat) p.set('cat', state.cat);
    if (state.use) p.set('use', state.use);
    if (state.q) p.set('q', state.q);
    if (state.sort && state.sort !== 'cat') p.set('sort', state.sort);
    return p;
  }
  function syncUrl() {
    var qs = hashState().toString();
    var hash = location.hash || '';
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + hash); } catch (e) {}
  }

  function matches(p) {
    if (state.cat && p.cat !== state.cat) return false;
    if (state.brand && p.brand !== state.brand) return false;
    if (state.use && (p.use || []).indexOf(state.use) === -1) return false;
    if (state.q) {
      var q = state.q.toLowerCase();
      var hay = [p.sku, p.name, p.brandName, p.catName].concat(Object.keys(p.specs).map(function (k) { return p.specs[k]; })).join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function sortList(list) {
    var arr = list.slice();
    if (state.sort === 'name') arr.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (state.sort === 'name-desc') arr.sort(function (a, b) { return b.name.localeCompare(a.name); });
    else if (state.sort === 'brand') arr.sort(function (a, b) { return (a.brandName + a.name).localeCompare(b.brandName + b.name); });
    else {
      var order = {};
      data.categories.forEach(function (c, i) { order[c.slug] = i; });
      arr.sort(function (a, b) { return ((order[a.cat] != null ? order[a.cat] : 99) - (order[b.cat] != null ? order[b.cat] : 99)) || a.name.localeCompare(b.name); });
    }
    return arr;
  }

  function specLine(p) {
    var out = [];
    ['capacity','power','voltage','dimensions'].forEach(function (k) {
      if (p.specs[k]) out.push(p.specs[k]);
    });
    return out.slice(0, 3);
  }

  function card(p) {
    var art = el('article', 'pcard' + (p.image ? '' : ' pcard--noimg'));
    var a = el('a', 'pcard__link');
    a.href = 'products/' + p.slug + '.html';
    a.setAttribute('data-sku', p.sku);

    var media = el('div', 'pcard__media');
    if (p.image) {
      var img = document.createElement('img');
      img.src = p.image; img.alt = p.name; img.loading = 'lazy'; img.decoding = 'async';
      if (p.w && p.h) { img.width = p.w; img.height = p.h; }
      media.appendChild(img);
    } else {
      var ph = el('div', 'pcard__ph');
      ph.appendChild(el('b', null, p.sku));
      ph.appendChild(el('span', null, T.photoOnRequest));
      media.appendChild(ph);
    }
    a.appendChild(media);

    var body = el('div', 'pcard__body');
    var meta = el('span', 'pcard__meta');
    var b = el('b', null, p.brandName);
    meta.appendChild(b);
    meta.appendChild(document.createTextNode(' · ' + p.catName));
    body.appendChild(meta);
    body.appendChild(el('h3', null, p.name));

    var specs = specLine(p);
    if (specs.length) {
      var sp = el('div', 'pcard__specs');
      specs.forEach(function (s) { sp.appendChild(el('span', null, s)); });
      body.appendChild(sp);
    }
    var go = el('span', 'pcard__go');
    go.appendChild(document.createTextNode(T.viewFull + ' '));
    go.appendChild(el('span', 'ar', '→'));
    body.appendChild(go);
    a.appendChild(body);
    art.appendChild(a);

    var qb = el('button', 'pcard__quick', T.quickView);
    qb.type = 'button'; qb.setAttribute('data-quick', p.sku);
    art.appendChild(qb);

    var tools = el('div', 'pcard__tools');
    var tInq = el('button', 'pcard__tool', T.addInquiry);
    tInq.type = 'button'; tInq.setAttribute('data-inq-sku', p.sku);
    var tCmp = el('button', 'pcard__tool', T.compare);
    tCmp.type = 'button'; tCmp.setAttribute('data-compare', p.sku);
    tools.appendChild(tInq); tools.appendChild(tCmp);
    art.appendChild(tools);
    return art;
  }

  function render() {
    var list = sortList(data.products.filter(matches));
    grid.innerHTML = '';
    var frag = document.createDocumentFragment();
    list.forEach(function (p) { frag.appendChild(card(p)); });
    grid.appendChild(frag);
    if (countEl) countEl.innerHTML = '';
    if (countEl) {
      countEl.appendChild(el('b', null, String(list.length)));
      countEl.appendChild(document.createTextNode(T.result.replace('{total}', String(data.products.length))));
    }
    if (emptyEl) emptyEl.hidden = list.length !== 0;
  }

  function renderRecent() {
    var rbEl = document.querySelector('.explorer .resultbar');
    var container = rbEl ? rbEl.parentNode : null;
    if (!container) return;
    var rec = [];
    try { rec = JSON.parse(localStorage.getItem('kw_recent') || '[]'); } catch (e) { }
    if (!Array.isArray(rec)) rec = [];
    var items = rec.map(function (s) { return bySku[s]; }).filter(Boolean).slice(0, 6);
    var box = document.getElementById('kw-recent');
    if (!items.length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.id = 'kw-recent';
      box.className = 'recent';
      var rb = container.querySelector('.resultbar');
      container.insertBefore(box, rb || container.firstChild);
    }
    box.innerHTML = '';
    box.appendChild(el('p', 'recent__title', T.recent));
    var rail = el('div', 'recent__rail');
    items.forEach(function (p) {
      var a = el('a', 'recent__card');
      a.href = 'products/' + p.slug + '.html';
      if (p.image) { var img = document.createElement('img'); img.src = p.image; img.alt = p.name; img.loading = 'lazy'; a.appendChild(img); }
      a.appendChild(el('span', 'recent__name', p.name));
      a.appendChild(el('span', 'recent__meta', p.sku + ' · ' + p.brandName));
      rail.appendChild(a);
    });
    box.appendChild(rail);
  }

  function buildChips() {
    if (catChips) {
      catChips.innerHTML = '';
      var all = el('button', 'chip' + (state.cat === '' ? ' is-on' : ''), T.all);
      all.type = 'button'; all.dataset.cat = '';
      catChips.appendChild(all);
      data.categories.forEach(function (c) {
        var btn = el('button', 'chip' + (state.cat === c.slug ? ' is-on' : ''), c.name);
        btn.type = 'button'; btn.dataset.cat = c.slug;
        var n = el('b', null, String(c.count));
        btn.appendChild(n);
        catChips.appendChild(btn);
      });
    }
    if (brandChips) {
      brandChips.innerHTML = '';
      var allb = el('button', 'chip chip--brand' + (state.brand === '' ? ' is-on' : ''), T.allBrands);
      allb.type = 'button'; allb.dataset.brand = '';
      brandChips.appendChild(allb);
      data.brands.forEach(function (b) {
        var btn = el('button', 'chip chip--brand' + (state.brand === b.slug ? ' is-on' : ''), b.name);
        btn.type = 'button'; btn.dataset.brand = b.slug;
        var n = el('b', null, String(b.count));
        btn.appendChild(n);
        brandChips.appendChild(btn);
      });
    }
    if (useChips) {
      useChips.innerHTML = '';
      var allu = el('button', 'chip' + (state.use === '' ? ' is-on' : ''), T.useAll);
      allu.type = 'button'; allu.dataset.use = '';
      useChips.appendChild(allu);
      ['bakery', 'hotel', 'restaurant', 'central', 'retail'].forEach(function (k) {
        var n = 0;
        data.products.forEach(function (p) { if ((p.use || []).indexOf(k) !== -1) n++; });
        if (!n) return;
        var btn = el('button', 'chip' + (state.use === k ? ' is-on' : ''), (T.use && T.use[k]) || k);
        btn.type = 'button'; btn.dataset.use = k;
        btn.appendChild(el('b', null, String(n)));
        useChips.appendChild(btn);
      });
    }
  }

  function openProduct(sku) {
    var p = bySku[sku];
    if (!p) return;
    var inner = document.getElementById('pmodal-content');
    inner.innerHTML = '';

    var media = el('div', 'pmodal__media');
    if (p.image) {
      var img = document.createElement('img'); img.src = p.image; img.alt = p.name;
      media.appendChild(img);
    } else {
      var ph = el('div', 'pmodal__ph');
      ph.appendChild(el('b', null, p.sku));
      ph.appendChild(el('span', null, T.photoOnRequestSheet));
      media.appendChild(ph);
    }
    inner.appendChild(media);

    var body = el('div', 'pmodal__body');
    body.id = 'pmodal-body';
    var kick = el('p', 'kick');
    kick.appendChild(el('b', null, p.brandName));
    kick.appendChild(document.createTextNode(p.catName));
    body.appendChild(kick);
    var h2 = el('h2', null, p.name); h2.id = 'pm-title';
    body.appendChild(h2);
    body.appendChild(el('div', 'pmodal__sku', p.sku + ' · ' + p.brandName));
    if (p.desc) body.appendChild(el('p', 'pmodal__desc', p.desc));

    var table = document.createElement('table');
    table.className = 'spectable';
    var tbody = document.createElement('tbody');
    var rows = 0;
    SPEC_ORDER.forEach(function (k) {
      if (p.specs[k]) {
        var tr = document.createElement('tr');
        var th = document.createElement('th'); th.scope = 'row';
        th.textContent = SPEC_LABELS[k] || k;
        var td = document.createElement('td'); td.textContent = p.specs[k];
        tr.appendChild(th); tr.appendChild(td); tbody.appendChild(tr); rows++;
      }
    });
    table.appendChild(tbody);
    if (rows) body.appendChild(table);

    var actions = el('div', 'pmodal__actions');
    var subject = 'Quotation request — ' + p.sku + ' ' + p.name;
    var bodyText = 'Hello Kitchenway,\n\nPlease quote for:\n- Model: ' + p.sku + ' — ' + p.name + '\n- Quantity: \n- Destination market: \n- Voltage / plug: \n- Certifications required: \n\nThanks,\n';
    var mail = el('a', 'btn btn--primary', T.requestQuote);
    mail.href = PREFIX + 'request-a-quote.html?product=' + encodeURIComponent(p.sku);
    actions.appendChild(mail);
    var wa = el('a', 'btn btn--line', 'WhatsApp');
    wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hello, I would like a quotation for ' + p.sku + ' — ' + p.name + '.');
    wa.target = '_blank'; wa.rel = 'noopener';
    actions.appendChild(wa);
    var addInq = el('button', 'btn btn--line', T.addInquiry);
    addInq.type = 'button'; addInq.setAttribute('data-inq-sku', p.sku);
    addInq.addEventListener('click', function () { inqToggle(p); });
    actions.appendChild(addInq);
    var cmpBtn = el('button', 'btn btn--line', T.compare);
    cmpBtn.type = 'button'; cmpBtn.setAttribute('data-compare', p.sku);
    cmpBtn.addEventListener('click', function () { cmpToggle(p.sku); });
    actions.appendChild(cmpBtn);
    body.appendChild(actions);

    var more = el('div', 'pmodal__more');
    var prevBtn = el('button', 'btn btn--line', T.prev); prevBtn.type = 'button';
    var nextBtn = el('button', 'btn btn--line', T.next); nextBtn.type = 'button';
    var copyBtn = el('button', 'btn btn--line', T.copyLink); copyBtn.type = 'button';
    prevBtn.addEventListener('click', function () { stepProduct(-1); });
    nextBtn.addEventListener('click', function () { stepProduct(1); });
    copyBtn.addEventListener('click', function () {
      var url = location.href;
      var done = function () { copyBtn.textContent = T.copied; setTimeout(function () { copyBtn.textContent = T.copyLink; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        var ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove(); done();
      }
    });
    more.appendChild(prevBtn); more.appendChild(nextBtn); more.appendChild(copyBtn);
    body.appendChild(more);
    inner.appendChild(body);

    currentSku = sku;
    var h = '#sku=' + encodeURIComponent(sku);
    if (location.hash !== h) { try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) {} }
    if (!dlg.open) dlg.showModal();
    syncTools();
    syncUrl();
  }

  /* ---------- compare + inquiry list tools ---------- */
  var CMP_KEY = 'kw_compare';
  var cmpDlg = null;
  function cmpList() { try { var a = JSON.parse(localStorage.getItem(CMP_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function cmpStore(l) { try { localStorage.setItem(CMP_KEY, JSON.stringify(l)); } catch (e) {} }
  function cmpToggle(sku) {
    var l = cmpList(), i = l.indexOf(sku);
    if (i > -1) l.splice(i, 1);
    else { if (l.length >= 4) l.shift(); l.push(sku); }
    cmpStore(l); syncTools();
  }
  function inqToggle(p) {
    if (!window.KW_RFQ) return;
    if (window.KW_RFQ.has(p.sku)) window.KW_RFQ.remove(p.sku);
    else window.KW_RFQ.add({ sku: p.sku, name: p.name, qty: '' });
    syncTools();
  }
  function syncTools() {
    var cmp = cmpList();
    var rq = window.KW_RFQ ? window.KW_RFQ.list() : [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-compare]'), function (b) {
      var on = cmp.indexOf(b.getAttribute('data-compare')) !== -1;
      b.classList.toggle('is-on', on);
      b.textContent = on ? T.compareOn : T.compare;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-inq-sku]'), function (b) {
      var on = rq.some(function (x) { return x.sku === b.getAttribute('data-inq-sku'); });
      b.classList.toggle('is-on', on);
      b.textContent = on ? T.addedInquiry : T.addInquiry;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var bar = document.getElementById('cmp-bar');
    if (cmp.length >= 2) {
      if (!bar) { bar = document.createElement('div'); bar.id = 'cmp-bar'; bar.className = 'cmp-bar'; document.body.appendChild(bar); }
      bar.innerHTML = '';
      var open = el('button', 'btn btn--primary btn--sm', T.compareOpen.replace('{n}', String(cmp.length)));
      open.type = 'button';
      open.addEventListener('click', openCompare);
      var clr = el('button', 'cmp-bar__clear', T.compareClear);
      clr.type = 'button';
      clr.addEventListener('click', function () { cmpStore([]); syncTools(); });
      bar.appendChild(open); bar.appendChild(clr);
      bar.hidden = false;
    } else if (bar) { bar.hidden = true; }
    if (cmpDlg && cmpDlg.open) renderCompare();
  }
  function openCompare() {
    if (!cmpDlg) {
      cmpDlg = document.createElement('dialog');
      cmpDlg.className = 'pmodal cmpmodal';
      cmpDlg.id = 'cmp-modal';
      cmpDlg.innerHTML = '<div class="pmodal__body cmpmodal__body"><div class="cmpmodal__head"><h2 id="cmp-title"></h2><button class="pmodal__close" type="button" id="cmp-close" aria-label="' + T.compareClose + '">×</button></div><div class="cmp-wrap" id="cmp-wrap"></div></div>';
      document.body.appendChild(cmpDlg);
      cmpDlg.addEventListener('click', function (e) { if (e.target === cmpDlg) cmpDlg.close(); });
      cmpDlg.querySelector('#cmp-close').addEventListener('click', function () { cmpDlg.close(); });
    }
    renderCompare();
    if (!cmpDlg.open) cmpDlg.showModal();
  }
  function renderCompare() {
    var ps = cmpList().map(function (s) { return bySku[s]; }).filter(Boolean);
    cmpDlg.querySelector('#cmp-title').textContent = T.compareTitle + ' (' + ps.length + ')';
    var wrap = cmpDlg.querySelector('#cmp-wrap');
    wrap.innerHTML = '';
    if (!ps.length) { wrap.appendChild(el('p', 'pmodal__desc', T.useAll)); return; }
    var table = document.createElement('table');
    table.className = 'cmp-table';
    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    hr.appendChild(el('th', 'cmp-table__label', ''));
    ps.forEach(function (p) {
      var th = document.createElement('th');
      var box = el('div', 'cmp-head');
      if (p.image) { var img = document.createElement('img'); img.src = p.image; img.alt = p.name; img.loading = 'lazy'; box.appendChild(img); }
      box.appendChild(el('span', 'cmp-head__meta', p.brandName + ' · ' + p.catName));
      box.appendChild(el('strong', null, p.name));
      box.appendChild(el('span', 'cmp-head__sku', p.sku));
      var links = el('div', 'cmp-head__links');
      var a = el('a', 'cmp-head__link', T.viewFull); a.href = 'products/' + p.slug + '.html'; links.appendChild(a);
      var rm = el('button', 'cmp-head__rm', T.remove);
      rm.type = 'button';
      rm.addEventListener('click', function () { cmpToggle(p.sku); });
      links.appendChild(rm);
      box.appendChild(links);
      th.appendChild(box);
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    SPEC_ORDER.forEach(function (k) {
      if (!ps.some(function (p) { return p.specs[k]; })) return;
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.scope = 'row';
      th.textContent = SPEC_LABELS[k] || k;
      tr.appendChild(th);
      ps.forEach(function (p) { tr.appendChild(el('td', null, p.specs[k] || '—')); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
  }

  function closeModal() {
    if (dlg && dlg.open) dlg.close();
  }

  function stepProduct(dir) {
    var list = sortList(data.products.filter(matches));
    if (!list.length) return;
    var idx = -1;
    for (var i = 0; i < list.length; i++) { if (list[i].sku === currentSku) { idx = i; break; } }
    idx = idx < 0 ? 0 : (idx + dir + list.length) % list.length;
    openProduct(list[idx].sku);
  }

  function clearFilters() {
    state = { q:'', cat:'', brand:'', use:'', sort:'cat' };
    if (qInput) qInput.value = '';
    if (sortSel) sortSel.value = 'cat';
    buildChips(); render(); syncUrl();
  }

  function bind() {
    if (catChips) catChips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.cat = b.dataset.cat || '';
      buildChips(); render(); syncUrl();
    });
    if (brandChips) brandChips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.brand = b.dataset.brand || '';
      buildChips(); render(); syncUrl();
    });
    if (useChips) useChips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.use = b.dataset.use || '';
      buildChips(); render(); syncUrl();
    });
    if (qInput) {
      var timer = null;
      qInput.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () { state.q = qInput.value.trim(); render(); syncUrl(); }, 120);
      });
    }
    if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); syncUrl(); });
    var clear = document.getElementById('clear-filters');
    if (clear) clear.addEventListener('click', clearFilters);
    grid.addEventListener('click', function (e) {
      var q = e.target.closest('[data-quick]');
      if (q) { e.preventDefault(); openProduct(q.getAttribute('data-quick')); return; }
      var ci = e.target.closest('[data-inq-sku]');
      if (ci) { e.preventDefault(); var pi = bySku[ci.getAttribute('data-inq-sku')]; if (pi) inqToggle(pi); return; }
      var cb = e.target.closest('[data-compare]');
      if (cb) { e.preventDefault(); cmpToggle(cb.getAttribute('data-compare')); }
    });
    var closeBtn = document.getElementById('pmodal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (!dlg || !dlg.open) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepProduct(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepProduct(1); }
    });
    if (dlg) {
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeModal(); });
      dlg.addEventListener('close', function () {
        if (location.hash.indexOf('#sku=') === 0) {
          try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        }
      });
    }
    window.addEventListener('hashchange', function () {
      var m = location.hash.match(/^#sku=(.+)$/);
      if (m) openProduct(decodeURIComponent(m[1])); else closeModal();
    });
  }

  fetch(PREFIX + 'assets/data/products' + (IS_EN ? '' : '.' + LANG) + '.json').then(function (r) { return r.json(); }).then(function (json) {
    data = json;
    data.products.forEach(function (p) { bySku[p.sku] = p; });

    var params = new URLSearchParams(location.search);
    state.cat = params.get('cat') || '';
    state.brand = params.get('brand') || '';
    state.use = params.get('use') || '';
    state.q = params.get('q') || '';
    state.sort = params.get('sort') || 'cat';
    if (qInput) qInput.value = state.q;
    if (sortSel) sortSel.value = state.sort;

    var total = document.getElementById('total-models');
    if (total) total.textContent = String(data.products.length);

    buildChips(); render(); bind();
    if (window.KW_RFQ) window.KW_RFQ.sync();
    syncTools();
    renderRecent();

    var m = location.hash.match(/^#sku=(.+)$/);
    if (m) openProduct(decodeURIComponent(m[1]));
  }).catch(function (err) {
    grid.innerHTML = '';
    var msg = el('div', 'empty');
    msg.appendChild(el('p', null, T.loadError));
    grid.appendChild(msg);
    console.error(err);
  });
})();
