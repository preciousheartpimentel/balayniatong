/* Staff & owner dashboard. UI gating is for convenience only —
   the real access control is Row Level Security + role checks in supabase/schema.sql. */
(function () {
  var $ = BNA.$, esc = BNA.esc, LOW = BNA.LOW, root = $('#admin');
  var S = { profile: null, cats: [], products: [], tab: 'inventory', f: { q: '', cat: '', status: '' }, orders: null, orderFilter: 'all' };
  var STATUSES = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];

  function isOwner() { return S.profile && S.profile.role === 'owner'; }
  function fail(e) { BNA.toast(BNA.errMsg(e), 'err'); }
  function stat(p) { return !p.is_active ? 'off' : p.stock <= 0 ? 'out' : p.stock <= LOW ? 'low' : 'in'; }
  var STAT_LABEL = { in: 'In stock', low: 'Low', out: 'Sold out', off: 'Hidden' };

  /* ---------------- boot / auth screens ---------------- */
  async function boot() {
    if (!BNA.live) {
      root.innerHTML = '<div class="narrow"><div class="notice"><strong>Supabase is not connected yet.</strong><br>Run <code>supabase/schema.sql</code> in your project, then put the project URL and anon key in <code>js/config.js</code>. See README.md.</div></div>';
      return;
    }
    try { S.profile = await BNA.auth.profile(); } catch (e) { root.innerHTML = '<div class="narrow"><div class="form-error">' + esc(BNA.errMsg(e)) + '</div></div>'; return; }
    if (!S.profile) return loginView();
    if (S.profile.role !== 'staff' && S.profile.role !== 'owner') return deniedView();
    try {
      var r = await Promise.all([BNA.getCategories(), BNA.getProducts({ admin: true })]);
      S.cats = r[0]; S.products = r[1];
    } catch (e) { root.innerHTML = '<div class="narrow"><div class="form-error">' + esc(BNA.errMsg(e)) + '</div></div>'; return; }
    shell();
  }

  function loginView(msg) {
    root.innerHTML = '<div class="narrow"><div class="panel"><p class="eyebrow">Staff &amp; owner</p><h2>Dashboard login</h2>' + (msg || '') +
      '<form id="lf" novalidate><div class="field"><label for="l-e">Email</label><input id="l-e" type="email" autocomplete="email" required></div>' +
      '<div class="field"><label for="l-p">Password</label><input id="l-p" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn" style="width:100%" type="submit">Log in</button></form>' +
      '<p class="muted" style="margin:1rem 0 0"><small>No account yet? <a href="account.html">Create one</a>, then ask the owner to give you the staff role. <a href="index.html">Back to the store</a></small></p></div></div>';
    $('#lf').onsubmit = async function (e) {
      e.preventDefault();
      var b = e.target.querySelector('button'); b.disabled = true;
      try { await BNA.auth.signIn($('#l-e').value.trim(), $('#l-p').value); boot(); }
      catch (err) { loginView('<div class="form-error">' + esc(BNA.errMsg(err)) + '</div>'); }
    };
  }
  function deniedView() {
    root.innerHTML = '<div class="narrow"><div class="panel"><h2>No access</h2><p>This area is for staff and the owner. Your account (<strong>' + esc(S.profile.email || '') + '</strong>) is a customer account.</p>' +
      '<p class="muted">Ask the owner to give you the staff role, then log in again.</p><div class="cta-row"><a class="btn" href="index.html">Back to the store</a><button class="btn ghost" id="so">Log out</button></div></div></div>';
    $('#so').onclick = async function () { await BNA.auth.signOut(); location.reload(); };
  }

  /* ---------------- shell + tabs ---------------- */
  function shell() {
    var tabs = [['inventory', 'Inventory'], ['orders', 'Orders'], ['inquiries', 'Inquiries']];
    if (isOwner()) tabs.push(['stats', 'Sales & forecast'], ['users', 'Users & roles']);
    root.innerHTML =
      '<div class="adm-top"><div class="wrap"><a class="brand" href="index.html">' + esc(BNA.cfg.STORE_NAME || 'Balay ni Atong') + '</a><span class="role-chip">' + esc(S.profile.role) + '</span><span class="sp"></span>' +
      '<span>' + esc(S.profile.full_name || S.profile.email) + '</span><a href="index.html">View store</a><button class="link" id="install" hidden>Install app</button><button class="link" id="out">Log out</button></div></div>' +
      '<div class="adm-tabs"><div class="wrap"><div class="tabs" id="tabs">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div></div>' +
      '<main class="wrap adm-main" id="panel"></main><div id="modal"></div>';
    if (typeof installEvt !== 'undefined' && installEvt) $('#install').hidden = false;
    $('#out').onclick = async function () { await BNA.auth.signOut(); location.reload(); };
    $('#tabs').onclick = function (e) { var b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
    go(S.tab);
  }
  function go(tab) {
    S.tab = tab;
    BNA.$$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    $('#panel').innerHTML = '<p class="muted">Loading…</p>';
    ({ inventory: viewInventory, orders: viewOrders, inquiries: viewInquiries, stats: viewStats, users: viewUsers })[tab]();
  }

  /* ---------------- modal helper ---------------- */
  function modal(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal">' + html + '</div></div>';
    var bg = m.firstChild;
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) closeModal(); });
    document.addEventListener('keydown', escClose);
    var first = bg.querySelector('input:not([type=file]),select,textarea'); if (first) first.focus();
    return bg;
  }
  function escClose(e) { if (e.key === 'Escape') closeModal(); }
  function closeModal() { $('#modal').innerHTML = ''; document.removeEventListener('keydown', escClose); }

  async function reloadProducts() { S.products = await BNA.getProducts({ admin: true }); }

  function catOptions(selected, allLabel) {
    var parents = S.cats.filter(function (c) { return !c.parent_id; }), h = allLabel ? '<option value="">' + allLabel + '</option>' : '<option value="">Choose a category…</option>';
    parents.forEach(function (p) {
      var kids = S.cats.filter(function (c) { return c.parent_id === p.id; });
      if (allLabel) {   // filter mode: slugs, parent selectable
        h += '<optgroup label="' + esc(p.name) + '"><option value="' + p.slug + '"' + (selected === p.slug ? ' selected' : '') + '>All ' + esc(p.name) + '</option>' +
          kids.map(function (k) { return '<option value="' + k.slug + '"' + (selected === k.slug ? ' selected' : '') + '>' + esc(k.name) + '</option>'; }).join('') + '</optgroup>';
      } else {          // form mode: ids
        h += '<optgroup label="' + esc(p.name) + '">' + (kids.length ? kids : [p]).map(function (k) {
          return '<option value="' + k.id + '"' + (selected === k.id ? ' selected' : '') + '>' + esc(kids.length ? p.name + ' › ' + k.name : p.name) + '</option>';
        }).join('') + '</optgroup>';
      }
    });
    return h;
  }
  function catLabel(p) {
    if (!p.category) return '—';
    var par = S.cats.filter(function (c) { return c.id === p.category.parent_id; })[0];
    return par ? esc(par.name) + ' › ' + esc(p.category.name) : esc(p.category.name);
  }

  /* ================= INVENTORY ================= */
  function viewInventory() {
    $('#panel').innerHTML = '<div class="kpis" id="kpis"></div>' +
      '<div class="adm-bar"><input class="inp grow" id="f-q" type="search" placeholder="Search designs…" aria-label="Search designs" value="' + esc(S.f.q) + '">' +
      '<select class="inp" id="f-cat" aria-label="Category">' + catOptions(S.f.cat, 'All categories') + '</select>' +
      '<select class="inp" id="f-st" aria-label="Status"><option value="">All status</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Sold out</option><option value="off">Hidden</option></select>' +
      '<button class="btn" id="add">+ Add new design</button></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Design</th><th>Category</th><th>Price</th><th>In stock</th><th>Sold</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>';
    $('#f-st').value = S.f.status;
    $('#f-q').oninput = function (e) { S.f.q = e.target.value; drawInv(); };
    $('#f-cat').onchange = function (e) { S.f.cat = e.target.value; drawInv(); };
    $('#f-st').onchange = function (e) { S.f.status = e.target.value; drawInv(); };
    $('#add').onclick = function () { productModal(null); };
    $('#kpis').onclick = function (e) {
      var k = e.target.closest('[data-st]'); if (!k) return;
      S.f.status = k.dataset.st; $('#f-st').value = S.f.status; drawInv();
    };
    $('#rows').onclick = rowClick;
    drawInv();
  }

  function drawInv() {
    var all = S.products, active = all.filter(function (p) { return p.is_active; });
    var units = all.reduce(function (n, p) { return n + p.stock; }, 0);
    var out = active.filter(function (p) { return p.stock <= 0; }).length;
    var low = active.filter(function (p) { return p.stock > 0 && p.stock <= LOW; }).length;
    var hidden = all.length - active.length;
    $('#kpis').innerHTML =
      '<div class="kpi click" data-st=""><b>' + all.length + '</b><span>Designs</span></div>' +
      '<div class="kpi"><b>' + units + '</b><span>Units in stock</span></div>' +
      '<div class="kpi click alert" data-st="out"><b>' + out + '</b><span>Sold out</span></div>' +
      '<div class="kpi click warn" data-st="low"><b>' + low + '</b><span>Low stock (≤ ' + LOW + ')</span></div>' +
      (hidden ? '<div class="kpi click" data-st="off"><b>' + hidden + '</b><span>Hidden</span></div>' : '');

    var t = S.f.q.trim().toLowerCase();
    var list = all.filter(function (p) {
      return (!t || (p.name + ' ' + (p.category ? p.category.name : '')).toLowerCase().indexOf(t) !== -1) &&
        BNA.inCategory(p, S.f.cat, S.cats) && (!S.f.status || stat(p) === S.f.status);
    });
    $('#rows').innerHTML = list.length ? list.map(function (p) {
      var s = stat(p);
      return '<tr class="' + (s === 'off' ? 'hidden-row' : '') + '" data-id="' + esc(p.id) + '">' +
        '<td><img class="thumb" src="' + esc(BNA.img(p)) + '" alt=""></td>' +
        '<td><div class="nm">' + esc(p.name) + '</div></td><td>' + catLabel(p) + '</td><td>' + BNA.peso(p.price) + '</td>' +
        '<td><span class="stock-ctl"><button data-a="dec" aria-label="Remove one" ' + (p.stock <= 0 ? 'disabled' : '') + '>−</button><b>' + p.stock + '</b><button data-a="inc" aria-label="Add one">+</button></span></td>' +
        '<td>' + p.sold + '</td><td><span class="chip ' + s + '">' + STAT_LABEL[s] + '</span></td>' +
        '<td><div class="row-actions"><button class="btn ghost sm" data-a="adj">Adjust</button><button class="btn dark sm" data-a="edit">Edit</button></div></td></tr>';
    }).join('') : '<tr><td colspan="8" class="muted" style="text-align:center;padding:2rem">No designs match. Try clearing the filters or add a new design.</td></tr>';
  }

  async function rowClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var id = b.closest('tr').dataset.id, p = S.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    if (b.dataset.a === 'edit') return productModal(p);
    if (b.dataset.a === 'adj') return adjustModal(p);
    var d = b.dataset.a === 'inc' ? 1 : -1;
    b.disabled = true;
    try {
      p.stock = await BNA.admin.adjustStock(p.id, d, 'quick adjust', null);
      drawInv();
    } catch (err) { fail(err); b.disabled = false; }
  }

  /* ----- add / edit design ----- */
  async function productModal(p) {
    var isNew = !p, removed = false, file = null, backFile = null, backRemoved = false;
    var bg = modal('<h2>' + (isNew ? 'Add a new design' : 'Edit design') + '</h2><div id="pm-err"></div>' +
      '<form id="pm" novalidate>' +
      '<div class="field"><label for="pm-name">Name</label><input id="pm-name" required maxlength="140" value="' + esc(p ? p.name : '') + '" placeholder="e.g. Binakul Queen Bed Cover"></div>' +
      '<div class="row2"><div class="field"><label for="pm-cat">Category</label><select id="pm-cat">' + catOptions(p && p.category_id) + '</select></div>' +
      '<div class="field"><label for="pm-price">Price (₱)</label><input id="pm-price" type="number" min="0" step="0.01" required value="' + (p ? p.price : '') + '"></div></div>' +
      '<div class="field"><label for="pm-desc">Description</label><textarea id="pm-desc" rows="3">' + esc(p ? p.description || '' : '') + '</textarea></div>' +
      '<div class="row2"><div class="field"><label>Front design image</label><div class="img-row"><img class="img-prev" id="pm-prev" alt="Front design preview" src="' + esc(p ? BNA.img(p) : BNA.art('new design')) + '">' +
      '<div><input type="file" id="pm-file" accept="image/*"><br><button type="button" class="link-btn" id="pm-rm">Remove front image</button></div></div></div>' +
      '<div class="field"><label>Back design image</label><div class="img-row"><img class="img-prev" id="pm-back-prev" alt="Back design preview" src="' + esc(p ? BNA.backImg(p) : BNA.art('new design', undefined, 'back', 'New design')) + '">' +
      '<div><input type="file" id="pm-back-file" accept="image/*"><br><button type="button" class="link-btn" id="pm-back-rm">Use generated back</button><br><small class="muted">Upload a different image for the reverse side.</small></div></div></div></div>' +
      '<div class="row2">' + (isNew
        ? '<div class="field"><label for="pm-stock">Starting stock</label><input id="pm-stock" type="number" min="0" step="1" value="0"></div>'
        : '<div class="field"><label>Current stock</label><input value="' + p.stock + '" disabled><small>Use “Adjust” in the list to change stock so it is logged.</small></div>') +
      '<div class="field"><label>&nbsp;</label><label style="font-weight:500"><input type="checkbox" id="pm-active" ' + (!p || p.is_active ? 'checked' : '') + '> Visible in the store</label></div></div>' +
      '<div class="modal-foot">' + (!isNew && isOwner() ? '<button type="button" class="btn danger" id="pm-del" style="margin-right:auto">Delete</button>' : '') +
      '<button type="button" class="btn ghost" id="pm-cancel">Cancel</button><button class="btn" type="submit">' + (isNew ? 'Add design' : 'Save changes') + '</button></div></form>' +
      (isNew ? '' : '<div class="hist" id="hist"><strong>Recent stock history</strong><p class="muted">Loading…</p></div>'));

    $('#pm-cancel').onclick = closeModal;
    $('#pm-file').onchange = function (e) {
      file = e.target.files[0] || null; removed = false;
      if (file) $('#pm-prev').src = URL.createObjectURL(file);
    };
    $('#pm-rm').onclick = function () { removed = true; file = null; $('#pm-file').value = ''; $('#pm-prev').src = BNA.art($('#pm-name').value || 'new design'); };
    $('#pm-back-file').onchange = function (e) { backFile = e.target.files[0] || null; backRemoved = false; if (backFile) $('#pm-back-prev').src = URL.createObjectURL(backFile); };
    $('#pm-back-rm').onclick = function () { backRemoved = true; backFile = null; $('#pm-back-file').value = ''; $('#pm-back-prev').src = BNA.art(($('#pm-name').value || 'new design'), undefined, 'back', ($('#pm-name').value || 'New design')); };

    if (!isNew) {
      BNA.admin.movements(p.id).then(function (rows) {
        $('#hist').innerHTML = '<strong>Recent stock history</strong>' + (rows.length ? '<ul>' + rows.map(function (m) {
          return '<li><span>' + BNA.fmtDate(m.created_at) + ' · ' + esc(m.reason || '') + (m.note ? ' (' + esc(m.note) + ')' : '') + '</span><span><span class="' + (m.change > 0 ? 'pos' : 'neg') + '">' + (m.change > 0 ? '+' : '') + m.change + '</span> → ' + m.stock_after + '</span></li>';
        }).join('') + '</ul>' : '<p class="muted">No movements yet.</p>');
      }).catch(function () { $('#hist').innerHTML = ''; });
      var del = $('#pm-del');
      if (del) del.onclick = async function () {
        if (!confirm('Delete “' + p.name + '” permanently? Past orders keep their line items. (Tip: untick “Visible in the store” to hide it instead.)')) return;
        try { await BNA.admin.deleteProduct(p.id); await reloadProducts(); closeModal(); drawInv(); BNA.toast('Design deleted', 'ok'); } catch (err) { fail(err); }
      };
    }

    $('#pm').onsubmit = async function (e) {
      e.preventDefault();
      var err = $('#pm-err'); err.innerHTML = '';
      var name = $('#pm-name').value.trim(), price = parseFloat($('#pm-price').value), cat = $('#pm-cat').value;
      var stock = isNew ? parseInt($('#pm-stock').value, 10) : null;
      var problem = !name ? 'Please enter a name.' : !cat ? 'Please choose a category.' : isNaN(price) || price < 0 ? 'Enter a valid price.' : (isNew && (isNaN(stock) || stock < 0)) ? 'Starting stock must be 0 or more.' : '';
      if (problem) { err.innerHTML = '<div class="form-error">' + problem + '</div>'; return; }
      var btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Saving…';
      try {
        var fields = { name: name, category_id: cat, price: price, description: $('#pm-desc').value.trim() || null, is_active: $('#pm-active').checked };
        if (file) fields.image_url = await BNA.admin.uploadImage(file);
        else if (removed) fields.image_url = null;
        if (backFile) fields.back_image_url = await BNA.admin.uploadImage(backFile);
        else if (backRemoved) fields.back_image_url = null;
        if (isNew) { fields.stock = stock; fields.slug = (BNA.slugify(name) || 'design') + '-' + Math.random().toString(36).slice(2, 6); }
        await BNA.admin.saveProduct(p && p.id, fields);
        await reloadProducts(); closeModal(); drawInv();
        BNA.toast(isNew ? 'Design added' : 'Changes saved', 'ok');
      } catch (ex) {
        err.innerHTML = '<div class="form-error">' + esc(BNA.errMsg(ex)) + '</div>';
        btn.disabled = false; btn.textContent = isNew ? 'Add design' : 'Save changes';
      }
    };
  }

  /* ----- adjust stock ----- */
  function adjustModal(p) {
    modal('<h2>Adjust stock</h2><p><strong>' + esc(p.name) + '</strong><br><span class="muted">Currently ' + p.stock + ' in stock</span></p><div id="aj-err"></div>' +
      '<form id="aj" novalidate><div class="row2"><div class="field"><label for="aj-mode">Method</label><select id="aj-mode"><option value="delta">Add / remove</option><option value="set">Set exact count</option></select></div>' +
      '<div class="field"><label for="aj-n" id="aj-l">Change by (use − to remove)</label><input id="aj-n" type="number" step="1" value="1"></div></div>' +
      '<div class="field"><label for="aj-reason">Reason</label><select id="aj-reason"><option>restock / new batch</option><option>damaged or lost</option><option>stock count correction</option><option>customer return</option><option>other</option></select></div>' +
      '<div class="field"><label for="aj-note">Note <small>(optional)</small></label><input id="aj-note" maxlength="200"></div>' +
      '<p id="aj-prev" class="muted"></p><div class="modal-foot"><button type="button" class="btn ghost" id="aj-cancel">Cancel</button><button class="btn" type="submit">Update stock</button></div></form>');
    function calc() {
      var n = parseInt($('#aj-n').value, 10); if (isNaN(n)) return null;
      var delta = $('#aj-mode').value === 'set' ? n - p.stock : n;
      return { delta: delta, after: p.stock + delta };
    }
    function preview() {
      $('#aj-l').textContent = $('#aj-mode').value === 'set' ? 'New count' : 'Change by (use − to remove)';
      var c = calc();
      $('#aj-prev').innerHTML = c ? (c.after < 0 ? '<span class="neg">That would go below zero.</span>' : 'New stock will be <strong>' + c.after + '</strong>' + (c.delta ? ' (' + (c.delta > 0 ? '+' : '') + c.delta + ')' : '')) : '';
    }
    $('#aj-mode').onchange = function () { $('#aj-n').value = $('#aj-mode').value === 'set' ? p.stock : 1; preview(); };
    $('#aj-n').oninput = preview; preview();
    $('#aj-cancel').onclick = closeModal;
    $('#aj').onsubmit = async function (e) {
      e.preventDefault();
      var c = calc();
      if (!c || c.after < 0) { $('#aj-err').innerHTML = '<div class="form-error">Enter a number that keeps stock at 0 or more.</div>'; return; }
      if (c.delta === 0) return closeModal();
      try {
        p.stock = await BNA.admin.adjustStock(p.id, c.delta, $('#aj-reason').value, $('#aj-note').value.trim());
        closeModal(); drawInv(); BNA.toast('Stock updated to ' + p.stock, 'ok');
      } catch (err) { $('#aj-err').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(err)) + '</div>'; }
    };
  }

  /* ================= ORDERS ================= */
  async function viewOrders() {
    try { S.orders = await BNA.admin.orders(); } catch (e) { $('#panel').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; return; }
    drawOrders();
  }
  function drawOrders() {
    var all = S.orders, f = S.orderFilter;
    var counts = { all: all.length }; STATUSES.forEach(function (s) { counts[s] = all.filter(function (o) { return o.status === s; }).length; });
    var list = f === 'all' ? all : all.filter(function (o) { return o.status === f; });
    $('#panel').innerHTML = '<div class="tabs" id="of">' + ['all'].concat(STATUSES).map(function (s) {
      return '<button data-f="' + s + '" class="' + (f === s ? 'on' : '') + '" style="text-transform:capitalize">' + s + ' (' + counts[s] + ')</button>';
    }).join('') + '</div>' + (list.length ? list.map(function (o) {
      return '<div class="order-card" data-id="' + esc(o.id) + '"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center">' +
        '<div><strong>#' + BNA.shortId(o.id) + '</strong> <span class="muted">· ' + BNA.fmtDate(o.created_at) + '</span></div>' +
        '<label>Status <select class="inp" data-status ' + (o.status === 'cancelled' ? 'disabled' : '') + ' style="width:auto">' +
        STATUSES.map(function (s) { return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="cols2" style="margin-top:.8rem"><div><strong>' + esc(o.customer_name) + '</strong><br><a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a>' + (o.phone ? '<br>' + esc(o.phone) : '') +
        '<br><span class="muted">' + esc(o.address) + '</span>' + (o.notes ? '<br><em>“' + esc(o.notes) + '”</em>' : '') + '<br><small class="muted">Payment: ' + esc(o.payment_method || '—') + '</small></div>' +
        '<div><ul style="margin:0;padding-left:1.1rem">' + o.order_items.map(function (i) { return '<li>' + i.qty + ' × ' + esc(i.name) + ' <span class="muted">(' + BNA.peso(i.price) + ')</span></li>'; }).join('') + '</ul>' +
        '<p style="margin:.6rem 0 0"><strong>Total ' + BNA.peso(o.total) + '</strong></p></div></div></div>';
    }).join('') : '<div class="empty">No orders here yet.</div>');

    $('#of').onclick = function (e) { var b = e.target.closest('[data-f]'); if (b) { S.orderFilter = b.dataset.f; drawOrders(); } };
    BNA.$$('[data-status]').forEach(function (sel) {
      sel.onchange = async function () {
        var id = sel.closest('.order-card').dataset.id, to = sel.value;
        if (to === 'cancelled' && !confirm('Cancel this order? The items go back into stock and this cannot be undone.')) { drawOrders(); return; }
        try { await BNA.admin.setOrderStatus(id, to); S.orders = await BNA.admin.orders(); await reloadProducts(); BNA.toast('Order updated', 'ok'); }
        catch (err) { fail(err); }
        drawOrders();
      };
    });
  }

  /* ================= INQUIRIES ================= */
  async function viewInquiries() {
    var rows;
    try { rows = await BNA.admin.inquiries(); } catch (e) { $('#panel').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; return; }
    rows.sort(function (a, b) { return a.handled - b.handled; });
    $('#panel').innerHTML = rows.length ? rows.map(function (q) {
      return '<div class="order-card" data-id="' + esc(q.id) + '" style="' + (q.handled ? 'opacity:.6' : '') + '"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><div><strong>' + esc(q.name) + '</strong> · <a href="mailto:' + esc(q.email) + '">' + esc(q.email) + '</a>' + (q.phone ? ' · ' + esc(q.phone) : '') + '</div><span class="muted">' + BNA.fmtDate(q.created_at) + '</span></div>' +
        '<p style="white-space:pre-wrap;margin:.6rem 0">' + esc(q.message) + '</p><button class="btn ' + (q.handled ? 'ghost' : 'dark') + ' sm" data-h="' + (q.handled ? 0 : 1) + '">' + (q.handled ? 'Reopen' : 'Mark handled') + '</button></div>';
    }).join('') : '<div class="empty">No inquiries yet.</div>';
    $('#panel').onclick = async function (e) {
      var b = e.target.closest('[data-h]'); if (!b) return;
      try { await BNA.admin.setInquiryHandled(b.closest('.order-card').dataset.id, b.dataset.h === '1'); viewInquiries(); } catch (err) { fail(err); }
    };
  }

  /* ================= SALES STATS (owner) ================= */
  function bars(items, cls) {
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    return items.length ? items.map(function (i) {
      return '<div class="bar-row"><span class="lbl" title="' + esc(i.l) + '">' + esc(i.l) + '</span><div class="track"><div class="fill ' + (cls || '') + '" style="width:' + Math.max(2, i.v / max * 100) + '%"></div></div><span class="val">' + esc(i.t) + '</span></div>';
    }).join('') : '<p class="muted">Nothing to show yet.</p>';
  }
  async function viewStats() {
    var d;
    try { d = await BNA.admin.stats(); } catch (e) { $('#panel').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; return; }
    var P = d.products || [], M = d.months || [];
    var units = P.reduce(function (n, p) { return n + p.units_sold; }, 0);
    var revenue = M.reduce(function (n, m) { return n + Number(m.revenue); }, 0);
    var orders = M.reduce(function (n, m) { return n + m.orders; }, 0);
    var act = P.filter(function (p) { return p.is_active; });
    var soldOut = act.filter(function (p) { return p.stock <= 0; }).sort(function (a, b) { return b.units_sold - a.units_sold; });

    var byCat = {};
    act.forEach(function (p) {
      var k = p.parent_category || p.category || 'Uncategorized';
      var c = byCat[k] || (byCat[k] = { name: k, units: 0, designs: 0, out: 0 });
      c.units += p.units_sold; c.designs++; if (p.stock <= 0) c.out++;
    });
    var cats = Object.keys(byCat).map(function (k) { return byCat[k]; });
    var top = P.filter(function (p) { return p.units_sold > 0; }).slice(0, 8);

    $('#panel').innerHTML =
      '<div class="kpis"><div class="kpi"><b>' + BNA.peso(revenue) + '</b><span>Online order revenue</span></div><div class="kpi"><b>' + units + '</b><span>Units sold (all time)</span></div>' +
      '<div class="kpi"><b>' + orders + '</b><span>Online orders</span></div><div class="kpi alert"><b>' + soldOut.length + '</b><span>Designs sold out now</span></div></div>' +
      '<div class="cols2"><div class="chart-card"><h3>Best sellers</h3>' + bars(top.map(function (p) { return { l: p.name, v: p.units_sold, t: p.units_sold + ' sold' }; })) + '</div>' +
      '<div class="chart-card"><h3>Units sold by category</h3>' + bars(cats.sort(function (a, b) { return b.units - a.units; }).map(function (c) { return { l: c.name, v: c.units, t: c.units }; }), 'ochre') + '</div></div>' +
      '<div class="cols2"><div class="chart-card"><h3>Sold-out items <small class="muted">(most popular first)</small></h3>' +
      (soldOut.length ? '<ul class="sold-list">' + soldOut.map(function (p) { return '<li><span><strong>' + esc(p.name) + '</strong><br><small class="muted">' + esc((p.parent_category ? p.parent_category + ' › ' : '') + (p.category || 'Uncategorized')) + '</small></span><span>' + p.units_sold + ' sold</span></li>'; }).join('') + '</ul>' : '<p class="muted">Nothing is sold out. 🎉</p>') + '</div>' +
      '<div class="chart-card"><h3>Which categories sell out most</h3><p class="muted"><small>Share of designs that are currently sold out.</small></p>' +
      bars(cats.filter(function (c) { return c.designs; }).map(function (c) { return { l: c.name, v: c.out / c.designs, t: c.out + '/' + c.designs }; }).sort(function (a, b) { return b.v - a.v; }), 'red') + '</div></div>' +
      '<div class="chart-card"><h3>Online order revenue by month</h3>' + bars(M.map(function (m) { return { l: m.month, v: Number(m.revenue), t: BNA.peso(m.revenue) }; })) + '</div>' +
      '<div id="ins-host" style="margin-top:2rem"></div>';
    if (BNA.insights) BNA.insights.mount($('#ins-host'), { products: S.products, cats: S.cats });
  }

  /* ================= USERS (owner) ================= */
  async function viewUsers() {
    var rows;
    try { rows = await BNA.admin.profiles(); } catch (e) { $('#panel').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; return; }
    $('#panel').innerHTML = '<p class="muted">New people must first create an account on the store’s <a href="account.html">Account</a> page; then you can give them the <strong>staff</strong> role here. Staff can manage inventory and orders; only owners see statistics and users.</p>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th></tr></thead><tbody>' + rows.map(function (u) {
        var me = u.id === S.profile.id;
        return '<tr data-id="' + esc(u.id) + '"><td class="nm">' + esc(u.full_name || '—') + (me ? ' <span class="muted">(you)</span>' : '') + '</td><td>' + esc(u.email || '') + '</td><td>' + BNA.fmtDate(u.created_at) + '</td>' +
          '<td><select class="inp" data-role style="width:auto" ' + (me ? 'disabled' : '') + '>' + ['customer', 'staff', 'owner'].map(function (r) { return '<option' + (r === u.role ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></td></tr>';
      }).join('') + '</tbody></table></div>';
    BNA.$$('[data-role]').forEach(function (sel) {
      sel.onchange = async function () {
        var tr = sel.closest('tr');
        if (sel.value === 'owner' && !confirm('Give this person full owner access?')) { viewUsers(); return; }
        try { await BNA.admin.setRole(tr.dataset.id, sel.value); BNA.toast('Role updated', 'ok'); } catch (err) { fail(err); viewUsers(); }
      };
    });
  }

  /* "Install app" — shows only when the browser says the admin can be installed */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; var b = $('#install'); if (b) b.hidden = false; });
  document.addEventListener('click', async function (e) {
    if (!e.target.closest || !e.target.closest('#install') || !installEvt) return;
    installEvt.prompt(); await installEvt.userChoice; installEvt = null; e.target.closest('#install').hidden = true;
  });

  boot();
})();
