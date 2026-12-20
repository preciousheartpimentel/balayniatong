(async function () {
  var $ = BNA.$, esc = BNA.esc, root = $('#cart-root');
  var products = [];
  try { products = await BNA.getProducts(); }
  catch (e) { root.innerHTML = '<p class="form-error" style="margin-top:2rem">' + esc(BNA.errMsg(e)) + '</p>'; return; }
  var byId = {}; products.forEach(function (p) { byId[p.id] = p; });

  // keep the cart honest: drop vanished products, clamp quantities to stock
  function sync() {
    BNA.cart.get().forEach(function (l) {
      var p = byId[l.id];
      if (!p || p.stock <= 0) BNA.cart.remove(l.id);
      else if (l.qty > p.stock) BNA.cart.set(l.id, p.stock);
    });
    return BNA.cart.get().map(function (l) { return { p: byId[l.id], qty: l.qty, size: l.size || '' }; });
  }

  var profile = null;
  if (BNA.live) { try { profile = await BNA.auth.profile(); } catch (e) {} }

  // what the customer has typed so far survives +/- and Remove clicks
  var form = { name: profile && profile.full_name || '', email: profile && profile.email || '', phone: '', address: '', pay: 'PayPal', notes: '' };
  function saveForm() {
    var f = $('#co'); if (!f) return;
    form.name = $('#f-name').value; form.email = $('#f-email').value; form.phone = $('#f-phone').value;
    form.address = $('#f-addr').value; form.notes = $('#f-notes').value;
    var r = f.querySelector('input[name=pay]:checked'); if (r) form.pay = r.value;
  }

  function steps(n) {
    var t = ['Review cart', 'Your details', 'Done'];
    return '<div class="progress" id="progress" aria-label="Checkout steps">' + t.map(function (x, i) {
      var cls = i + 1 === n ? 'on' : (i + 1 < n ? 'done' : '');
      return '<span class="' + cls + '"><b>' + (i + 1 < n ? BNA.icon('check').replace('class="i"', 'class="i" style="width:15px;height:15px;stroke-width:3"') : (i + 1)) + '</b>' + x + '</span>' + (i < 2 ? '<span class="sep' + (i + 1 < n ? ' fill' : '') + '"></span>' : '');
    }).join('') + '</div>';
  }
  function setStep(n) {            // used while the customer moves from the list down to the form
    var el = $('#progress'); if (!el) return;
    el.outerHTML = steps(n);
  }
  var curStep = 1;
  function field(id, label, inner, opt) {
    return '<div class="field" data-f="' + id + '"><label for="f-' + id + '">' + label + (opt ? ' <small>(optional)</small>' : '') + '</label>' + inner + '<span class="err" id="e-' + id + '" role="alert"></span></div>';
  }

  var shownTotal = null, first = true;
  var PAY = [['PayPal', 'P', 'Pay online'], ['GCash', 'G', 'Mobile wallet'], ['Bank transfer', 'B', 'Deposit or transfer'], ['Cash on pickup', '₱', 'Pay when you collect']];

  function countUp(el, from, to) {              // animates the peso amount smoothly
    if (!el || from === to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (el) el.textContent = BNA.peso(to); return; }
    var t0 = performance.now(), dur = 450;
    (function tick(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = BNA.peso(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  function draw(done, opt) {
    opt = opt || {};
    root.classList.toggle('no-anim', !first);
    if (done) {
      root.innerHTML = steps(3).replace('class="on"', 'class="done"').replace(/<span class="sep"><\/span>/g, '<span class="sep fill"></span>') + '<div class="narrow" style="margin-top:2rem"><div class="panel thanks"><div class="tick">' + BNA.icon('check') + '</div><h2>Thank you!</h2>' +
        '<p>Your order <strong>#' + esc(done) + '</strong> has been received.</p>' +
        '<p class="muted">We will email you to confirm availability and send payment instructions.' + (profile ? ' You can follow its status in your account.' : ' Keep this order number for reference.') + '</p>' +
        '<div class="cta-row" style="justify-content:center"><a class="btn" href="shop.html">Keep shopping</a>' + (profile ? '<a class="btn ghost" href="account.html">My orders</a>' : '') + '</div></div></div>';
      return;
    }
    var lines = sync();
    $('.page-head h1').textContent = lines.length ? 'Your cart (' + lines.reduce(function (n, l) { return n + l.qty; }, 0) + ')' : 'Your cart';
    if (!lines.length) {
      shownTotal = null;
      root.innerHTML = '<div class="cart-empty"><div class="ico">' + BNA.icon('bag') + '</div><h2 style="font-size:1.5rem">Your cart is empty</h2><p class="muted">Find a design you love and it will wait for you here.</p><a class="btn" href="shop.html">Browse the shop</a></div>';
      return;
    }
    var count = lines.reduce(function (n, l) { return n + l.qty; }, 0);
    var total = lines.reduce(function (s, l) { return s + l.p.price * l.qty; }, 0);
    var prevTotal = shownTotal == null ? total : shownTotal;

    function sizeSel(p, cur) {
      var o = BNA.sizeOptions(p); if (!o) return '';
      return '<label class="line-size' + (cur ? '' : ' need') + '">Size <select data-size-for="' + esc(p.id) + '"' + '><option value=""' + (cur ? '' : ' selected') + ' disabled>Choose…</option>' +
        o.map(function (n) { return '<option' + (n === cur ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>';
    }
    var lineHTML = lines.map(function (l, i) {
      var p = l.p, href = 'product.html?s=' + encodeURIComponent(p.slug), atMax = l.qty >= p.stock;
      return '<article class="line" data-id="' + esc(p.id) + '" style="--i:' + i + '">' +
        '<a class="line-img" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + esc(BNA.img(p)) + '" alt=""></a>' +
        '<div class="line-main"><p class="line-cat">' + esc(p.category ? p.category.name : 'Inabel') + '</p>' +
        '<h3><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
        '<p class="line-unit">' + BNA.peso(p.price) + ' each</p>' + sizeSel(p, l.size) +
        '<div class="line-ctrl"><div class="qty" role="group" aria-label="Quantity for ' + esc(p.name) + '">' +
        '<button type="button" data-act="dec" aria-label="One less"' + (l.qty <= 1 ? ' disabled' : '') + '>' + BNA.icon('minus').replace('class="i"', 'class="i" style="width:16px;height:16px"') + '</button>' +
        '<input value="' + l.qty + '" readonly aria-label="Quantity" class="' + (opt.bump === p.id ? 'bump' : '') + '">' +
        '<button type="button" data-act="inc" aria-label="One more"' + (atMax ? ' disabled' : '') + '>' + BNA.icon('plus').replace('class="i"', 'class="i" style="width:16px;height:16px"') + '</button></div>' +
        '<button type="button" class="rm-btn" data-act="rm">' + BNA.icon('trash') + 'Remove</button></div>' +
        (atMax ? '<p class="warn">Maximum available: ' + p.stock + '</p>' : (p.stock <= BNA.LOW ? '<p class="warn">Only ' + p.stock + ' left</p>' : '')) + '</div>' +
        '<div class="line-total"><p class="price' + (opt.bump === p.id ? ' flash' : '') + '">' + BNA.peso(p.price * l.qty) + '</p></div></article>';
    }).join('');

    root.innerHTML = steps(curStep) + '<div class="cart-grid"><div class="cart-main">' +
      '<section class="card-box" aria-labelledby="h-items"><div class="box-head"><h2 id="h-items">Your items</h2><small>' + count + ' item' + (count === 1 ? '' : 's') + '</small></div>' +
      '<div id="lines">' + lineHTML + '</div><div class="cart-foot"><a href="shop.html">← Continue shopping</a><span class="muted">Handwoven to order</span></div></section>' +
      '<form id="co" novalidate><section class="card-box" aria-labelledby="h-det"><div class="box-head"><h2 id="h-det">Your details</h2><small>' + (profile ? 'Signed in' : 'Guest checkout') + '</small></div><div class="box-body">' +
      field('name', 'Full name', '<input id="f-name" required autocomplete="name" value="' + esc(form.name) + '">') +
      '<div class="row2">' + field('email', 'Email', '<input id="f-email" type="email" required autocomplete="email" inputmode="email" value="' + esc(form.email) + '">') +
      field('phone', 'Phone', '<input id="f-phone" type="tel" autocomplete="tel" value="' + esc(form.phone) + '">', true) + '</div>' +
      field('addr', 'Delivery address', '<textarea id="f-addr" rows="3" required autocomplete="street-address">' + esc(form.address) + '</textarea>') +
      '<fieldset class="pay"><legend>Preferred payment</legend><div class="pay-grid">' +
      PAY.map(function (m) {
        return '<label class="pay-opt"><input type="radio" name="pay" value="' + m[0] + '"' + (form.pay === m[0] ? ' checked' : '') + '><span><i class="pay-ico">' + m[1] + '</i><b>' + m[0] + '<small>' + m[2] + '</small></b></span></label>';
      }).join('') + '</div></fieldset>' +
      field('notes', 'Notes', '<textarea id="f-notes" rows="2" placeholder="Colour, size or delivery notes">' + esc(form.notes) + '</textarea>', true) +
      '</div></section></form></div>' +
      '<aside class="summary" aria-label="Order summary"><h2>Order summary</h2>' +
      '<div class="sum-row"><span>Items (' + count + ')</span><span>' + BNA.peso(total) + '</span></div>' +
      '<div class="sum-row muted"><span>Shipping</span><span>Confirmed by email</span></div>' +
      '<div class="tot"><span>Estimated total</span><span id="sum-total">' + BNA.peso(prevTotal) + '</span></div>' +
      '<div id="co-msg" role="alert"></div>' +
      '<button class="btn lg block" type="submit" form="co">Place order</button>' +
      (profile ? '' : '<p class="muted" style="margin:.8rem 0 0;text-align:center"><small>Have an account? <a href="account.html">Log in</a> to track your orders.</small></p>') +
      '<ul class="sum-notes"><li>' + BNA.icon('lock') + 'You will not be charged now.</li><li>' + BNA.icon('mail') + 'We email you to confirm availability and payment details.</li><li>' + BNA.icon('truck') + 'Shipping is quoted after you order.</li></ul></aside></div>';
    countUp($('#sum-total'), prevTotal, total);
    shownTotal = total; first = false;
  }

  function setErr(id, msg) {
    var f = root.querySelector('[data-f="' + id + '"]'); if (!f) return;
    f.classList.toggle('has-err', !!msg); $('#e-' + id).textContent = msg || '';
  }
  function validate() {
    var ok = true, first = null;
    function chk(id, bad, msg) { setErr(id, bad ? msg : ''); if (bad) { ok = false; first = first || $('#f-' + id); } }
    chk('name', !$('#f-name').value.trim(), 'Please enter your full name.');
    chk('email', !/^\S+@\S+\.\S+$/.test($('#f-email').value.trim()), 'Please enter a valid email, like name@email.com.');
    chk('addr', !$('#f-addr').value.trim(), 'Please enter where we should deliver.');
    if (first) first.focus();
    return ok;
  }

  root.addEventListener('input', saveForm);
  root.addEventListener('change', saveForm);
  root.addEventListener('focusout', function (e) {
    if (e.target.id === 'f-name') setErr('name', e.target.value.trim() ? '' : 'Please enter your full name.');
    if (e.target.id === 'f-email') setErr('email', /^\S+@\S+\.\S+$/.test(e.target.value.trim()) ? '' : 'Please enter a valid email, like name@email.com.');
    if (e.target.id === 'f-addr') setErr('addr', e.target.value.trim() ? '' : 'Please enter where we should deliver.');
  });

  // moving down into the form lights up step 2; scrolling back to the items returns to step 1
  root.addEventListener('focusin', function (e) {
    if (e.target.closest && e.target.closest('#co') && curStep !== 2) { curStep = 2; setStep(2); }
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var line = b.closest('.line'), id = line.dataset.id, cur = BNA.cart.get().filter(function (i) { return i.id === id; })[0];
    if (!cur) return;
    saveForm();
    if (b.dataset.act === 'rm') {
      b.disabled = true; line.classList.add('removing');
      var name = byId[id] ? byId[id].name : 'Item';
      setTimeout(function () { BNA.cart.remove(id); BNA.toast(name + ' removed'); draw(); }, 280);
      return;
    }
    if (b.dataset.act === 'dec') BNA.cart.set(id, cur.qty - 1);
    if (b.dataset.act === 'inc') BNA.cart.set(id, Math.min(cur.qty + 1, byId[id].stock));
    draw(false, { bump: id });
    var again = root.querySelector('.line[data-id="' + id + '"] [data-act="' + b.dataset.act + '"]');   // keep keyboard focus on the same button
    if (again && !again.disabled) again.focus();
  });

  root.addEventListener('change', function (e) {
    var sel = e.target.closest && e.target.closest('[data-size-for]'); if (!sel) return;
    saveForm(); BNA.cart.setSize(sel.dataset.sizeFor, sel.value); draw(false, {});
  });

  root.addEventListener('submit', async function (e) {
    if (e.target.id !== 'co') return;
    e.preventDefault();
    var msg = $('#co-msg'); msg.innerHTML = '';
    var missing = sync().filter(function (l) { return BNA.sizeOptions(l.p) && !l.size; })[0];
    if (missing) { BNA.toast('Please choose a size for ' + missing.p.name + '.', 'err'); var sl = root.querySelector('[data-size-for="' + missing.p.id + '"]'); if (sl) { sl.scrollIntoView({ behavior: 'smooth', block: 'center' }); sl.focus(); } return; }
    if (!validate()) { BNA.toast('Please check the highlighted fields.', 'err'); return; }
    saveForm();
    var f = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim(), payment: form.pay, notes: form.notes.trim() };
    var sizeNote = sync().filter(function (l) { return l.size; }).map(function (l) { return l.p.name + ' — size ' + l.size + ' (x' + l.qty + ')'; }).join('; ');
    if (sizeNote) f.notes = (f.notes ? f.notes + '\n' : '') + 'Sizes: ' + sizeNote;
    if (!BNA.live) { msg.innerHTML = '<div class="form-error">Preview mode: connect Supabase in js/config.js to place orders.</div>'; return; }
    var btn = $('.summary button[type=submit]'), label = btn.textContent;
    btn.disabled = true; btn.classList.add('is-loading');
    try {
      var id = await BNA.placeOrder(f, sync().map(function (l) { return { id: l.p.id, qty: l.qty }; }));
      BNA.cart.clear();
      draw(BNA.shortId(id));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      msg.innerHTML = '<div class="form-error">' + esc(BNA.errMsg(err)) + '</div>';
      btn.disabled = false; btn.classList.remove('is-loading');
      try { products = await BNA.getProducts(); byId = {}; products.forEach(function (p) { byId[p.id] = p; }); } catch (x) {}
    }
  });

  draw();
})();
