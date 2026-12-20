(async function () {
  var $ = BNA.$, esc = BNA.esc, root = $('#main');
  var slug = BNA.param('s');
  var p;
  try { p = slug ? await BNA.getProduct(slug) : null; }
  catch (e) { root.innerHTML = '<p class="form-error" style="margin-top:2rem">' + esc(BNA.errMsg(e)) + '</p>'; return; }
  if (!p) {
    root.innerHTML = '<div class="empty" style="margin:3rem 0"><p><strong>We could not find that product.</strong></p><a class="btn" href="shop.html">Back to the shop</a></div>';
    return;
  }
  document.title = p.name + ' — ' + (BNA.cfg.STORE_NAME || 'Balay ni Atong');

  var cats = BNA.cats || await BNA.getCategories();
  var parent = p.category && cats.filter(function (c) { return c.id === p.category.parent_id; })[0];
  /* ---- sizes (rules live in BNA.SIZE_RULES, js/ui.js) ---- */
  var sizeOpts = BNA.sizeOptions(p), chosen = BNA.defaultSize(p), sizeBox = '';
  function dims(n) { var m = String(n).match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i); return m ? [parseFloat(m[1]), parseFloat(m[2])] : null; }
  if (sizeOpts && sizeOpts.length) {
    var big = Math.max.apply(null, sizeOpts.map(function (n) { var d = dims(n); return d ? Math.max(d[0], d[1]) : 0; }).concat([1]));
    sizeBox = '<div class="sizes" id="sizes" role="radiogroup" aria-label="Choose a size"><p class="sizes-label"><span>Size</span><strong id="size-now">' + esc(chosen || 'Choose a size') + '</strong></p><div class="size-grid">' +
      sizeOpts.map(function (n) {
        var d = dims(n), shape = d ? '<i class="size-shape" style="width:' + Math.max(8, Math.round(d[0] * 26 / big)) + 'px;height:' + Math.max(8, Math.round(d[1] * 26 / big)) + 'px"></i>' : '';
        return '<button type="button" class="size' + (n === chosen ? ' on' : '') + '" role="radio" aria-checked="' + (n === chosen) + '" data-size="' + esc(n) + '">' + shape + '<b>' + esc(n) + '</b></button>';
      }).join('') + '</div><p class="sizes-note" id="size-err" role="alert"></p><p class="sizes-note">Need a size that is not listed? <a href="contact.html?about=' + encodeURIComponent(p.name) + '">Send us an inquiry</a>.</p></div>';
  }
  var out = p.stock <= 0, few = !out && p.stock <= BNA.LOW;
  var stockTxt = out ? 'Sold out' : (few ? 'Only ' + p.stock + ' left — order soon' : 'In stock');

  root.innerHTML =
    '<p class="crumbs" style="margin-top:1.4rem"><a href="index.html">Home</a> / <a href="shop.html">Shop</a>' +
    (parent ? ' / <a href="shop.html?c=' + parent.slug + '">' + esc(parent.name) + '</a>' : '') +
    (p.category ? ' / <a href="shop.html?c=' + p.category.slug + '">' + esc(p.category.name) + '</a>' : '') + '</p>' +
    '<div class="pdp"><div class="pdp-media"><div id="p3d"></div></div>' +
    '<div class="pdp-info"><p class="eyebrow">' + esc(p.category ? p.category.name : 'Inabel') + '</p><h1>' + esc(p.name) + '</h1>' +
    '<p class="price">' + BNA.peso(p.price) + '</p>' +
    '<p class="stock-line"><span class="dot ' + (out ? 'out' : few ? 'few' : '') + '"></span>' + stockTxt + '</p>' +
    sizeBox +
    '<div class="buy-row">' +
    (out ? '<a class="btn grow" href="contact.html?about=' + encodeURIComponent(p.name) + '">Ask about this design</a>'
         : '<div class="qty"><button type="button" id="q-minus" aria-label="Less">−</button><input id="q" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" id="q-plus" aria-label="More">+</button></div>' +
           '<button class="btn grow lg" id="add">Add to cart</button>') + '</div>' +
    '<p class="muted" id="added" role="status" style="min-height:1.5em"></p>' +
    '<ul class="perks"><li>' + BNA.icon('loom') + 'Handwoven on a wooden loom in Ilocos</li><li>' + BNA.icon('box') + 'Order as a guest or with an account</li><li>' + BNA.icon('track') + 'Follow your order status online</li></ul>' +
    '<div class="acc">' +
    '<details open><summary>About this piece</summary><div class="acc-body"><p>' + esc(p.description || 'Handwoven inabel from the Ilocos Region.').replace(/\n/g, '<br>') + '</p>' +
    '<p class="muted"><small>Handwoven, so slight variations in colour and pattern are part of the charm.</small></p></div></details>' +
    '<details><summary>Shipping &amp; payment</summary><div class="acc-body"><p>Shipping is calculated and confirmed with you by email after you order.</p><p>You can choose PayPal, GCash, bank transfer or cash on pickup at checkout. We send payment instructions once we confirm availability.</p></div></details>' +
    '<details><summary>Questions about this design?</summary><div class="acc-body"><p>Need another size or colour? <a href="contact.html?about=' + encodeURIComponent(p.name) + '">Send us an inquiry</a> and we will reply by email.</p></div></details>' +
    '</div>' +
    '<div class="share"><button class="btn ghost sm" id="copy">Copy link</button><button class="btn ghost sm" id="share" hidden>Share</button></div>' +
    '</div></div>' +
    '<section class="related" id="related" hidden><div class="sec-head"><h2>You may also like</h2></div><div class="grid" id="rel-grid"></div></section>' +
    (out ? '' : '<div class="buybar" id="buybar"><div><p class="price" style="margin:0">' + BNA.peso(p.price) + '</p><small class="muted">' + stockTxt + '</small></div><button class="btn" id="add2">Add to cart</button></div>');

  if (!out) document.body.classList.add('has-buybar');

  // 3D viewer: uses the product photo; if the product has a back photo (p.back_image_url) it is used for the Back view
  BNA.viewer3d('#p3d', { front: BNA.img(p), back: BNA.backImg(p), alt: p.name });

  var q = $('#q');
  function qty() { var n = parseInt(q.value, 10); return isNaN(n) ? 1 : Math.max(1, Math.min(n, p.stock)); }
  if (q) {
    $('#q-minus').onclick = function () { q.value = Math.max(1, qty() - 1); };
    $('#q-plus').onclick = function () { q.value = Math.min(p.stock, qty() + 1); };
    q.onchange = function () { q.value = qty(); };
  }
  function add() {
    if (out) return;
    if (sizeOpts && !chosen) { var er = $('#size-err'); er.textContent = 'Please choose a size first.'; er.className = 'sizes-note bad'; $('#sizes').classList.remove('shake'); void $('#sizes').offsetWidth; $('#sizes').classList.add('shake'); $('#sizes').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (BNA.addToCart(p.id, qty(), p.stock, chosen)) $('#added').innerHTML = 'Added to your cart. <a href="cart.html">View cart</a>';
  }
  if ($('#sizes')) $('#sizes').addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (!b) return;
    chosen = b.dataset.size; $('#size-now').textContent = chosen; $('#size-err').textContent = ''; $('#size-err').className = 'sizes-note';
    BNA.$$('#sizes .size').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  });
  if ($('#add')) $('#add').onclick = add;
  if ($('#add2')) $('#add2').onclick = add;

  $('#copy').onclick = function () {
    var done = function () { BNA.toast('Link copied', 'ok'); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function () { prompt('Copy this link', location.href); });
    else prompt('Copy this link', location.href);
  };
  if (navigator.share) {
    $('#share').hidden = false;
    $('#share').onclick = function () { navigator.share({ title: p.name, url: location.href }).catch(function () {}); };
  }

  // related designs from the same collection
  try {
    var all = await BNA.getProducts();
    var rel = all.filter(function (x) { return x.id !== p.id && x.category && p.category && x.category.slug === p.category.slug; })
      .sort(function (a, b) { return (b.stock > 0) - (a.stock > 0); }).slice(0, 4);
    if (rel.length) { $('#rel-grid').innerHTML = rel.map(BNA.card).join(''); $('#related').hidden = false; }
  } catch (e) { /* optional section */ }
})();
