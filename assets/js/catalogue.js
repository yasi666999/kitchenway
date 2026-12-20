/* Online catalogue pager. Reads ?c=<slug> and assets/data/catalogues.json. */
(function () {
  var params = new URLSearchParams(location.search);
  var slug = params.get('c') || 'oven-2026';
  var root = document.getElementById('cv-root');
  if (!root) return;

  function set(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
  function missing() {
    root.innerHTML = '<div class="container" style="padding:56px 0"><div class="empty"><p>This catalogue could not be loaded.</p><a class="btn btn--line" href="resources.html">All catalogues</a></div></div>';
  }

  fetch('assets/data/catalogues.json').then(function (r) { return r.json(); }).then(function (data) {
    var cat = (data.catalogues || []).filter(function (c) { return c.slug === slug; })[0];
    if (!cat || !cat.pages.length) { missing(); return; }

    document.title = cat.title + ' — KITCHENWAY';
    set('cv-h1', cat.title);
    set('cvbar-title', cat.title);
    var bits = [cat.pages.length + ' page' + (cat.pages.length === 1 ? '' : 's')];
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
      img.alt = cat.title + ' — page ' + (idx + 1);
      cap.textContent = 'Page ' + (idx + 1) + ' / ' + cat.pages.length;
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
      b.type = 'button'; b.className = 'cvthumb'; b.title = 'Page ' + (i + 1);
      b.setAttribute('aria-label', 'Go to page ' + (i + 1));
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
