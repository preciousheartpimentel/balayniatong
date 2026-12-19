(async function () {
  BNA.viewer3d('#hero-3d', { front: BNA.art('Balay ni Atong hero'), back: BNA.art('Balay ni Atong hero', undefined, 'back', 'Handwoven Inabel'), alt: 'Handwoven inabel cloth', compact: true });
  BNA.$('#story-img').src = BNA.art('inabel story', 'wide');
  BNA.$('#latest').innerHTML = BNA.skeletons(4);
  try {
    var res = await Promise.all([BNA.getCategories(), BNA.getProducts()]);
    var cats = res[0], products = res[1];
    var parents = cats.filter(function (c) { return !c.parent_id; });
    BNA.$('#tiles').innerHTML = parents.map(function (p) {
      var n = products.filter(function (x) { return BNA.inCategory(x, p.slug, cats); }).length;
      return '<a class="tile" href="shop.html?c=' + p.slug + '"><img loading="lazy" alt="" src="' + BNA.esc(BNA.art(p.name)) + '"><span>' + BNA.esc(p.name) + '<small>' + n + ' design' + (n === 1 ? '' : 's') + '</small></span></a>';
    }).join('');
    var latest = products.slice(0, 8);
    BNA.$('#latest').innerHTML = latest.length ? latest.map(BNA.card).join('') : '<p class="empty" style="grid-column:1/-1">No products yet.</p>';
  } catch (e) {
    BNA.$('#latest').innerHTML = '<p class="form-error" style="grid-column:1/-1">Could not load products: ' + BNA.esc(BNA.errMsg(e)) + '</p>';
  }
})();
