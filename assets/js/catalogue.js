/* Online catalogue pager. Reads ?c=<slug> and assets/data/catalogues.json. */
(function () {
  var params = new URLSearchParams(location.search);
  var slug = params.get('c') || 'oven-2026';
  var root = document.getElementById('cv-root');
  if (!root) return;
  var LANG = (document.documentElement.lang || 'en').slice(0, 2);
  var IS_EN = LANG === 'en';
  var PREFIX = IS_EN ? '' : '../';
  var TEXTS = {"en":{"missing":"This catalogue could not be loaded.","all":"All catalogues","pageOf":"Page {n} / {total}","page":"Page {n}","goTo":"Go to page {n}","pageCount":"{n} pages","titles":{}},"es":{"missing":"No se pudo cargar este catálogo.","all":"Todos los catálogos","pageOf":"Página {n} / {total}","page":"Página {n}","goTo":"Ir a la página {n}","pageCount":"{n} páginas","titles":{"HongDao Oven Catalogue 2026":"Catálogo de hornos HongDao 2026","Kitchenway Catalogue 2024":"Catálogo de Kitchenway 2024","AIKAI Catering Product Catalog 2025":"Catálogo de productos de hostelería AIKAI 2025","JIETESI Warewashing Catalog 2025":"Catálogo de lavado de vajilla JIETESI 2025","Product Catalogue":"Catálogo de productos","OUTE Kitchen Equipment Factory":"Fábrica de equipos de cocina OUTE","Haode Cool Refrigerator":"Frigorífico Haode Cool"}},"ar":{"missing":"تعذّر تحميل هذا الكتالوج.","all":"جميع الكتالوجات","pageOf":"الصفحة {n} / {total}","page":"الصفحة {n}","goTo":"الانتقال إلى الصفحة {n}","pageCount":"{n} صفحة","titles":{"HongDao Oven Catalogue 2026":"كتالوج أفران هونغداو 2026","Kitchenway Catalogue 2024":"كتالوج Kitchenway لعام 2024","AIKAI Catering Product Catalog 2025":"كتالوج منتجات AIKAI للتموين 2025","JIETESI Warewashing Catalog 2025":"كتالوج JIETESI لغسل الأواني 2025","Product Catalogue":"كتالوج المنتجات","OUTE Kitchen Equipment Factory":"مصنع معدات المطابخ OUTE","Haode Cool Refrigerator":"ثلاجة Haode Cool"}},"ru":{"missing":"Не удалось загрузить этот каталог.","all":"Все каталоги","pageOf":"Страница {n} / {total}","page":"Страница {n}","goTo":"Перейти к странице {n}","pageCount":"{n} страниц","titles":{"HongDao Oven Catalogue 2026":"Каталог печей HongDao 2026","Kitchenway Catalogue 2024":"Каталог Kitchenway 2024","AIKAI Catering Product Catalog 2025":"Каталог кейтеринговой продукции AIKAI 2025","JIETESI Warewashing Catalog 2025":"Каталог посудомоечного оборудования JIETESI 2025","Product Catalogue":"Каталог продукции","OUTE Kitchen Equipment Factory":"Завод кухонного оборудования OUTE","Haode Cool Refrigerator":"Холодильник Haode Cool"}},"zh":{"missing":"无法加载这本图册。","all":"全部图册","pageOf":"第 {n} / {total} 页","page":"第 {n} 页","goTo":"跳转到第 {n} 页","pageCount":"{n} 页","titles":{"HongDao Oven Catalogue 2026":"HongDao 烘道产品图册 2026","Kitchenway Catalogue 2024":"Kitchenway 产品图册 2024","AIKAI Catering Product Catalog 2025":"AIKAI 餐饮产品图册 2025","JIETESI Warewashing Catalog 2025":"JIETESI 洗碗设备图册 2025","Product Catalogue":"产品图册","OUTE Kitchen Equipment Factory":"OUTE 厨房设备工厂","Haode Cool Refrigerator":"Haode 冷柜"}}};
  var T = TEXTS[LANG] || TEXTS.en;

  function set(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
  function missing() {
    root.innerHTML = '<div class="container" style="padding:56px 0"><div class="empty"><p>' + T.missing + '</p><a class="btn btn--line" href="resources.html">' + T.all + '</a></div></div>';
  }

  fetch(PREFIX + 'assets/data/catalogues.json').then(function (r) { return r.json(); }).then(function (data) {
    var cat = (data.catalogues || []).filter(function (c) { return c.slug === slug; })[0];
    if (!cat || !cat.pages.length) { missing(); return; }
    var ctitle = (T.titles && T.titles[cat.title]) || cat.title;
    cat.pages = cat.pages.map(function (p) { return PREFIX + p; });
    if (cat.pdf) cat.pdf = PREFIX + cat.pdf;
    document.title = ctitle + ' — KITCHENWAY';
    set('cv-h1', ctitle);
    set('cvbar-title', ctitle);
    var bits = [T.pageCount.replace('{n}', String(cat.pages.length))];
    if (cat.pdf && cat.size) bits.push(cat.size + ' MB PDF');
    set('cv-meta', bits.join(' · '));

    var dl = document.getElementById('cv-pdf');
    if (dl) { if (cat.pdf) { dl.href = cat.pdf; dl.style.display = ''; } else { dl.style.display = 'none'; } }

    var img = document.getElementById('cv-img');
    var cap = document.getElementById('cv-cap');
    var prev = document.getElementById('cv-prev');
    var next = document.getElementById('cv-next');
    var thumbs = document.getElementById('cv-thumbs');
    var idx = 0;

    function preload(i) { if (i >= 0 && i < cat.pages.length) { var im = new Image(); im.src = cat.pages[i]; } }
    function show(i) {
      idx = Math.max(0, Math.min(cat.pages.length - 1, i));
      img.src = cat.pages[idx];
      img.alt = ctitle + ' — ' + T.page.replace('{n}', String(idx + 1));
      cap.textContent = T.pageOf.replace('{n}', String(idx + 1)).replace('{total}', String(cat.pages.length));
      prev.disabled = idx === 0;
      next.disabled = idx === cat.pages.length - 1;
      var on = thumbs.querySelector('.is-on');
      if (on) on.classList.remove('is-on');
      var th = thumbs.children[idx];
      if (th) {
        th.classList.add('is-on');
        if (th.scrollIntoView) th.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
      preload(idx + 1);
      preload(idx - 1);
    }

    cat.pages.forEach(function (src, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cvthumb'; b.title = T.page.replace('{n}', String(i + 1));
      b.setAttribute('aria-label', T.goTo.replace('{n}', String(i + 1)));
      var im = document.createElement('img');
      im.src = src; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      b.appendChild(im);
      b.addEventListener('click', function () { show(i); });
      thumbs.appendChild(b);
    });

    prev.addEventListener('click', function () { show(idx - 1); });
    next.addEventListener('click', function () { show(idx + 1); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { show(idx - 1); }
      else if (e.key === 'ArrowRight') { show(idx + 1); }
      else if (e.key === 'Home') { e.preventDefault(); show(0); }
      else if (e.key === 'End') { e.preventDefault(); show(cat.pages.length - 1); }
    });

    var viewer = document.getElementById('cv-viewer');
    if (viewer) {
      var sx = null;
      viewer.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
      viewer.addEventListener('touchend', function (e) {
        if (sx === null) return;
        var dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 50) { if (dx < 0) show(idx + 1); else show(idx - 1); }
        sx = null;
      }, { passive: true });
    }

    show(0);
  }).catch(missing);
})();
