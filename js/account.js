(async function () {
  var $ = BNA.$, esc = BNA.esc, root = $('#acct-root');

  if (!BNA.live) {
    root.innerHTML = '<div class="narrow"><div class="notice"><strong>Accounts need Supabase.</strong><br>Add your project URL and anon key in <code>js/config.js</code>, then reload.</div></div>';
    return;
  }

  async function show() {
    var profile;
    try { profile = await BNA.auth.profile(); } catch (e) { root.innerHTML = '<div class="narrow"><div class="form-error">' + esc(BNA.errMsg(e)) + '</div></div>'; return; }
    if (profile) return signedIn(profile);
    signedOut();
  }

  function signedOut(tab, note) {
    tab = tab || 'in';
    root.innerHTML = '<div class="narrow"><div class="panel"><div class="tabs" role="tablist">' +
      '<button class="' + (tab === 'in' ? 'on' : '') + '" data-tab="in">Log in</button><button class="' + (tab === 'up' ? 'on' : '') + '" data-tab="up">Create account</button></div>' +
      '<div id="a-msg">' + (note || '') + '</div><form id="auth-form" novalidate>' +
      (tab === 'up' ? '<div class="field"><label for="a-name">Full name</label><input id="a-name" autocomplete="name" required></div>' : '') +
      '<div class="field"><label for="a-email">Email</label><input id="a-email" type="email" autocomplete="email" required></div>' +
      '<div class="field"><label for="a-pass">Password</label><input id="a-pass" type="password" minlength="6" autocomplete="' + (tab === 'up' ? 'new-password' : 'current-password') + '" required>' +
      (tab === 'up' ? '<small>At least 6 characters.</small>' : '') + '</div>' +
      '<button class="btn" style="width:100%" type="submit">' + (tab === 'up' ? 'Create account' : 'Log in') + '</button></form>' +
      '<p class="muted" style="margin:1rem 0 0"><small>Staff and owner? Use the same login, then open the <a href="admin.html">dashboard</a>.</small></p></div></div>';

    BNA.$$('[data-tab]').forEach(function (b) { b.onclick = function () { signedOut(b.dataset.tab); }; });
    $('#auth-form').onsubmit = async function (e) {
      e.preventDefault();
      var email = $('#a-email').value.trim(), pass = $('#a-pass').value, msg = $('#a-msg');
      if (!/^\S+@\S+\.\S+$/.test(email) || pass.length < 6) { msg.innerHTML = '<div class="form-error">Enter a valid email and a password of at least 6 characters.</div>'; return; }
      var btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        if (tab === 'up') {
          var name = $('#a-name').value.trim();
          if (!name) throw new Error('Please enter your name.');
          var r = await BNA.auth.signUp(email, pass, name);
          if (!r.session) { signedOut('in', '<div class="form-ok">Account created. Check your email to confirm it, then log in.</div>'); return; }
        } else {
          await BNA.auth.signIn(email, pass);
        }
        show();
      } catch (err) {
        msg.innerHTML = '<div class="form-error">' + esc(BNA.errMsg(err)) + '</div>';
        btn.disabled = false;
      }
    };
  }

  async function signedIn(profile) {
    var staff = profile.role === 'staff' || profile.role === 'owner';
    root.innerHTML = '<div class="page-head"><div class="wrap"><h1>Hello, ' + esc((profile.full_name || profile.email || '').split(' ')[0]) + '</h1>' +
      '<p class="muted">' + esc(profile.email || '') + (staff ? ' · <span class="status confirmed">' + esc(profile.role) + '</span>' : '') + '</p>' +
      '<div class="cta-row" style="margin-top:.8rem">' + (staff ? '<a class="btn dark sm" href="admin.html">Open dashboard</a>' : '') + '<button class="btn ghost sm" id="out">Log out</button></div></div></div>' +
      '<div class="wrap" style="padding:2rem 0 4rem"><h2 style="font-size:1.4rem">My orders</h2><div id="orders"><p class="muted">Loading…</p></div></div>';
    $('#out').onclick = async function () { await BNA.auth.signOut(); location.reload(); };
    try {
      var orders = await BNA.myOrders();
      $('#orders').innerHTML = orders.length ? orders.map(function (o) {
        return '<div class="order-card"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><strong>#' + BNA.shortId(o.id) + '</strong>' +
          '<span class="muted">' + BNA.fmtDate(o.created_at) + '</span><span class="status ' + esc(o.status) + '">' + esc(o.status) + '</span></div>' +
          '<ul style="margin:.6rem 0;padding-left:1.1rem">' + o.order_items.map(function (i) { return '<li>' + i.qty + ' × ' + esc(i.name) + '</li>'; }).join('') + '</ul>' +
          '<strong>' + BNA.peso(o.total) + '</strong></div>';
      }).join('') : '<div class="empty">No orders yet. <a href="shop.html">Start shopping</a></div>';
    } catch (e) { $('#orders').innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; }
  }

  show();
})();
