(async function () {
  var $ = BNA.$, esc = BNA.esc;
  var slug = BNA.param('c') || '';
  var PAGE = 12, shown = PAGE, products = [], cats = [], timer;

  function num(v) { var n = parseFloat(v); return isNaN(n) || n < 0 ? null : n; }
  var savedView = ''; try { savedView = localStorage.getItem('bna_view') || ''; } catch (e) {}
  var state = {
    q: (BNA.param('q') || '').trim(),
    sort: BNA.param('sort') || 'new',
    min: num(BNA.param('min')), max: num(BNA.param('max')),
    out: BNA.param('out') === '1', saved: BNA.param('saved') === '1',
    view: BNA.param('view') || savedView || 'grid'
  };
  function money(n) { return '₱' + Number(n).toLocaleString('en-PH'); }

  $('#results').innerHTML = BNA.skeletons(8);
  try {
    var res = await Promise.all([BNA.getCategories(), BNA.getProducts()]);
    cats = res[0]; products = res[1];
  } catch (e) {
    $('#results').innerHTML = '<p class="form-error" style="grid-column:1/-1">Could not load products: ' + esc(BNA.errMsg(e)) + '</p>';
    return;
  }

  var current = cats.filter(function (c) { return c.slug === slug; })[0] || null;
  var parent = current && current.parent_id ? cats.filter(function (c) { return c.id === current.parent_id; })[0] : null;
  var topSlug = parent ? parent.slug : slug;
  var parents = cats.filter(function (c) { return !c.parent_id; });
  var topCat = parents.filter(function (c) { return c.slug === topSlug; })[0] || null;

  /* ---------- price bounds + friendly presets ---------- */
  var prices = products.map(function (p) { return Number(p.price) || 0; });
  var pmin = prices.length ? Math.min.apply(null, prices) : 0, pmax = prices.length ? Math.max.apply(null, prices) : 0;
  function nice(n) { var m = n >= 2000 ? 500 : n >= 500 ? 100 : 50; return Math.round(n / m) * m; }
  var b1 = nice(pmin + (pmax - pmin) / 3), b2 = nice(pmin + 2 * (pmax - pmin) / 3);
  var presets = (pmax > pmin && b1 > 0 && b2 > b1) ? [
    { l: 'Under ' + money(b1), min: null, max: b1 },
    { l: money(b1) + ' – ' + money(b2), min: b1, max: b2 },
    { l: 'Over ' + money(b2), min: b2, max: null }
  ] : [];

  /* ---------- filters panel (sidebar on desktop, bottom sheet on phones) ---------- */
  function buildFilters() {
    var h = '<div class="f-head"><h3>Filters</h3><button type="button" class="f-close" id="f-close" aria-label="Close filters">' + BNA.icon('close') + '</button></div>';
    h += '<section class="f-sec"><h4>Collections</h4><a href="shop.html"' + (!slug ? ' class="on"' : '') + '>All products</a>';
    parents.forEach(function (p) {
      h += '<a href="shop.html?c=' + p.slug + '"' + (slug === p.slug ? ' class="on"' : '') + '>' + esc(p.name) + '</a>';
      if (p.slug === topSlug) {
        h += '<div class="kids">' + cats.filter(function (c) { return c.parent_id === p.id; }).map(function (k) {
          return '<a href="shop.html?c=' + k.slug + '"' + (slug === k.slug ? ' class="on"' : '') + '>' + esc(k.name) + '</a>';
        }).join('') + '</div>';
      }
    });
    h += '</section>';
    h += '<section class="f-sec"><h4>Price</h4>' +
      (presets.length ? '<div class="presets">' + presets.map(function (p, i) { return '<button type="button" class="pre" data-pre="' + i + '">' + p.l + '</button>'; }).join('') + '</div>' : '') +
      '<div class="price-in"><label><span class="sr">Lowest price</span><i>₱</i><input id="pmin" type="number" min="0" inputmode="numeric" placeholder="Min"></label><span>to</span>' +
      '<label><span class="sr">Highest price</span><i>₱</i><input id="pmax" type="number" min="0" inputmode="numeric" placeholder="Max"></label></div></section>';
    h += '<section class="f-sec"><h4>Availability</h4>' +
      '<label class="sw"><span class="switch"><input type="checkbox" id="hide-out"><i></i></span> Hide sold out</label>' +
      '<label class="sw"><span class="switch"><input type="checkbox" id="only-saved"><i></i></span> Only my favorites</label></section>';
    h += '<div class="f-foot"><button type="button" class="btn ghost" id="f-clear">Clear all</button><button type="button" class="btn" id="f-apply">Show results</button></div>';
    $('#filters').innerHTML = h;
  }
  buildFilters();

  // mobile: horizontal row of collections for one-thumb browsing
  (function () {
    var list = [{ slug: '', name: 'All' }].concat(parents.map(function (p) { return { slug: p.slug, name: p.name }; }));
    var h = list.map(function (c) { return '<a href="shop.html' + (c.slug ? '?c=' + c.slug : '') + '"' + (c.slug === topSlug ? ' class="on"' : '') + '>' + esc(c.name) + '</a>'; }).join('');
    if (topCat) {
      h += '<span class="cr-sep"></span>' + cats.filter(function (c) { return c.parent_id === topCat.id; }).map(function (k) {
        return '<a class="sub' + (k.slug === slug ? ' on' : '') + '" href="shop.html?c=' + k.slug + '">' + esc(k.name) + '</a>';
      }).join('');
    }
    $('#cats-row').innerHTML = h;
    var on = $('#cats-row a.on:last-of-type'); if (on && on.scrollIntoView) { try { on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (x) {} }
  })();

  /* ---------- heading + breadcrumbs ---------- */
  var base = current ? (parent ? parent.name + ' — ' : '') + current.name : 'All products';
  $('#crumbs').innerHTML = '<a href="index.html">Home</a> / <a href="shop.html">Shop</a>' +
    (parent ? ' / <a href="shop.html?c=' + parent.slug + '">' + esc(parent.name) + '</a>' : '') + (current ? ' / ' + esc(current.name) : '');
  function head() {
    var t = state.q ? 'Results for “' + state.q + '”' : base;
    $('#shop-title').textContent = t;
    document.title = t + ' — ' + (BNA.cfg.STORE_NAME || 'Balay ni Atong');
  }

  /* ---------- filtering ---------- */
  function lohi() {
    var lo = state.min, hi = state.max;
    if (lo != null && hi != null && lo > hi) { var t = lo; lo = hi; hi = t; }
    return [lo, hi];
  }
  function filtered() {
    var list = products.filter(function (p) { return BNA.inCategory(p, slug, cats); });
    if (state.q) {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter(function (p) {
        var hay = (p.name + ' ' + (p.description || '') + ' ' + (p.category ? p.category.name : '')).toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      });
    }
    var r = lohi();
    if (r[0] != null) list = list.filter(function (p) { return p.price >= r[0]; });
    if (r[1] != null) list = list.filter(function (p) { return p.price <= r[1]; });
    if (state.out) list = list.filter(function (p) { return p.stock > 0; });
    if (state.saved) { var w = BNA.wish.all(); list = list.filter(function (p) { return w.indexOf(p.id) !== -1; }); }
    var s = state.sort;
    return list.slice().sort(function (a, b) {
      if (s === 'plow') return a.price - b.price;
      if (s === 'phigh') return b.price - a.price;
      if (s === 'name') return a.name.localeCompare(b.name);
      if (s === 'best') return (b.sold || 0) - (a.sold || 0);
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }

  function syncUrl() {
    var u = new URLSearchParams();
    if (slug) u.set('c', slug);
    if (state.q) u.set('q', state.q);
    if (state.sort !== 'new') u.set('sort', state.sort);
    if (state.min != null) u.set('min', state.min);
    if (state.max != null) u.set('max', state.max);
    if (state.out) u.set('out', '1');
    if (state.saved) u.set('saved', '1');
    var s = u.toString();
    try { history.replaceState(null, '', 'shop.html' + (s ? '?' + s : '')); } catch (e) {}
  }

  function activeCount() {
    return (state.min != null || state.max != null ? 1 : 0) + (state.out ? 1 : 0) + (state.saved ? 1 : 0);
  }
  function clearAll(keepQ) {
    state.min = state.max = null; state.out = state.saved = false; if (!keepQ) state.q = '';
    shown = PAGE; syncControls(); render();
  }

  function syncControls() {
    $('#pmin').value = state.min == null ? '' : state.min;
    $('#pmax').value = state.max == null ? '' : state.max;
    $('#hide-out').checked = state.out; $('#only-saved').checked = state.saved;
    $('#sort').value = state.sort;
    $('#shop-q').value = state.q; $('#shop-q-clear').hidden = !state.q;
    var qi = document.querySelector('.search input'); if (qi) qi.value = state.q;
    var r = lohi();
    BNA.$$('.pre').forEach(function (b) {
      var p = presets[b.dataset.pre];
      b.classList.toggle('on', p.min === r[0] && p.max === r[1]);
    });
    $('#v-grid').setAttribute('aria-pressed', state.view !== 'list');
    $('#v-list').setAttribute('aria-pressed', state.view === 'list');
  }

  /* ---------- render ---------- */
  function render() {
    head(); syncUrl();
    var list = filtered(), total = list.length;
    var page = list.slice(0, shown);
    var grid = $('#results');
    grid.classList.toggle('list', state.view === 'list');
    $('#shop-count').textContent = total + ' product' + (total === 1 ? '' : 's');
    $('#res-count').innerHTML = total ? 'Showing <b>' + page.length + '</b> of <b>' + total + '</b> design' + (total === 1 ? '' : 's') : 'No designs found';
    var n = activeCount(), fc = $('#fcount'); fc.hidden = !n; fc.textContent = n;
    $('#f-apply').textContent = total ? 'Show ' + total + ' result' + (total === 1 ? '' : 's') : 'No results';

    var r = lohi(), chips = '';
    if (state.q) chips += chip('q', 'Search: ' + state.q);
    if (r[0] != null || r[1] != null) chips += chip('price', r[0] != null && r[1] != null ? money(r[0]) + ' – ' + money(r[1]) : r[0] != null ? 'Over ' + money(r[0]) : 'Under ' + money(r[1]));
    if (state.out) chips += chip('out', 'Hiding sold out');
    if (state.saved) chips += chip('saved', 'My favorites');
    if (chips && (n + (state.q ? 1 : 0)) > 1) chips += '<button type="button" class="link-btn" data-clear="all">Clear all</button>';
    $('#chips').innerHTML = chips;

    if (total) {
      grid.innerHTML = page.map(BNA.card).join('');
    } else {
      var why = state.saved && !BNA.wish.all().length ? 'You have not saved any favorites yet. Tap the heart on a design to keep it here.' : 'Try a different word, widen the price range, or pick another collection.';
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><p><strong>No designs match.</strong></p><p>' + why + '</p>' +
        '<p><button type="button" class="btn" data-clear="all">Clear filters</button> <a class="btn ghost" href="contact.html">Ask about a custom piece</a></p></div>';
    }
    var more = $('#more'); more.hidden = total <= shown;
    $('#more-note').textContent = 'Showing ' + page.length + ' of ' + total;
    more.querySelector('button').textContent = 'Show ' + Math.min(PAGE, total - shown) + ' more';
  }
  function chip(k, t) { return '<span class="chip-x">' + esc(t) + ' <button type="button" data-clear="' + k + '" aria-label="Remove filter: ' + esc(t) + '">×</button></span>'; }

  /* ---------- events ---------- */
  function change(fn) { fn(); shown = PAGE; syncControls(); render(); }

  $('#shop-q').addEventListener('input', function (e) {
    var v = e.target.value; $('#shop-q-clear').hidden = !v;
    clearTimeout(timer); timer = setTimeout(function () { state.q = v.trim(); shown = PAGE; render(); }, 180);
  });
  $('#shop-q-clear').addEventListener('click', function () { change(function () { state.q = ''; }); $('#shop-q').focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); $('#shop-q').focus(); }
  });

  $('#sort').addEventListener('change', function (e) { change(function () { state.sort = e.target.value; }); });
  $('#hide-out').addEventListener('change', function (e) { change(function () { state.out = e.target.checked; }); });
  $('#only-saved').addEventListener('change', function (e) { change(function () { state.saved = e.target.checked; }); });
  function priceIn() {
    clearTimeout(timer);
    timer = setTimeout(function () { state.min = num($('#pmin').value); state.max = num($('#pmax').value); shown = PAGE; BNA.$$('.pre').forEach(function (b) { var p = presets[b.dataset.pre], r = lohi(); b.classList.toggle('on', p.min === r[0] && p.max === r[1]); }); render(); }, 300);
  }
  $('#pmin').addEventListener('input', priceIn); $('#pmax').addEventListener('input', priceIn);
  $('#filters').addEventListener('click', function (e) {
    var b = e.target.closest('.pre'); if (!b) return;
    var p = presets[b.dataset.pre], r = lohi(), same = p.min === r[0] && p.max === r[1];
    change(function () { state.min = same ? null : p.min; state.max = same ? null : p.max; });
  });
  $('#f-clear').addEventListener('click', function () { clearAll(true); });

  $('#chips').addEventListener('click', clearHandler);
  $('#results').addEventListener('click', clearHandler);
  function clearHandler(e) {
    var b = e.target.closest('[data-clear]'); if (!b) return;
    var k = b.dataset.clear;
    if (k === 'all') { clearAll(false); return; }
    change(function () {
      if (k === 'q') state.q = ''; if (k === 'price') state.min = state.max = null;
      if (k === 'out') state.out = false; if (k === 'saved') state.saved = false;
    });
  }

  $('#more button').addEventListener('click', function () { shown += PAGE; render(); });

  function setView(v) { state.view = v; try { localStorage.setItem('bna_view', v); } catch (e) {} syncControls(); render(); }
  $('#v-grid').addEventListener('click', function () { setView('grid'); });
  $('#v-list').addEventListener('click', function () { setView('list'); });

  // favorites changed from a heart: refresh when "only favorites" is on
  document.addEventListener('bna:wish', function () { if (state.saved) render(); });

  /* ---------- phone filter sheet ---------- */
  var sheet = $('#filters'), scrim = $('#fscrim'), openBtn = $('#open-filters');
  function sheetOpen(open) {
    sheet.classList.toggle('open', open); scrim.classList.toggle('on', open);
    document.body.classList.toggle('filters-open', open); openBtn.setAttribute('aria-expanded', open);
    if (open) $('#f-close').focus(); else openBtn.focus();
  }
  openBtn.addEventListener('click', function () { sheetOpen(true); });
  $('#f-close').addEventListener('click', function () { sheetOpen(false); });
  $('#f-apply').addEventListener('click', function () { sheetOpen(false); window.scrollTo({ top: $('.shop-top').offsetTop - 90, behavior: 'smooth' }); });
  scrim.addEventListener('click', function () { sheetOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) sheetOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 960 && sheet.classList.contains('open')) sheetOpen(false); });

  syncControls();
  render();
})();
