/* Online catalogue viewer. Reads ?c=<slug> and assets/data/catalogues.json. */
(function () {
  var params = new URLSearchParams(location.search);
  var slug = params.get('c') || 'oven-2026';
  var root = document.getElementById('cv-root');
  if (!root) return;

  fetch('assets/data/catalogues.json').then(function (r) { return r.json(); }).then(function (data) {
    var cat = (data.catalogues || []).filter(function (c) { return c.slug === slug; })[0];
    if (!cat) { showMissing(); return; }

    document.title = cat.title + ' — KITCHENWAY';
    var h1 = document.getElementById('cv-h1');
    if (h1) h1.textContent = cat.title;
    var bar = document.getElementById('cvbar-title');
    if (bar) bar.textContent = cat.title;
    var meta = document.getElementById('cv-meta');
    if (meta) {
      var bits = [cat.pages.length + ' page' + (cat.pages.length === 1 ? '' : 's')];
      if (cat.pdf && cat.size) bits.push(cat.size + ' MB PDF');
      meta.textContent = bits.join(' · ');
    }
    var dl = document.getElementById('cv-pdf');
    if (dl) {
      if (cat.pdf) { dl.href = cat.pdf; dl.style.display = ''; } else { dl.style.display = 'none'; }
    }

    var frag = document.createDocumentFragment();
    cat.pages.forEach(function (src, i) {
      var fig = document.createElement('figure');
      fig.className = 'cvpage';
      var img = document.createElement('img');
      img.src = src;
      img.alt = cat.title + ' — page ' + (i + 1);
      img.loading = i < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.width = 1600; img.height = 1130;
      var cap = document.createElement('figcaption');
      cap.textContent = 'Page ' + (i + 1) + ' / ' + cat.pages.length;
      fig.appendChild(img);
      fig.appendChild(cap);
      frag.appendChild(fig);
    });
    var pages = document.getElementById('cv-pages');
    pages.innerHTML = '';
    pages.appendChild(frag);
  }).catch(function () { showMissing(); });

  function showMissing() {
    root.innerHTML = '<div class="container" style="padding:56px 0"><div class="empty"><p>This catalogue could not be loaded.</p><a class="btn btn--line" href="resources.html">All catalogues</a></div></div>';
  }
})();
