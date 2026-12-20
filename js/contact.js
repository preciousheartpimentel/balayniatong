(function () {
  var $ = BNA.$, form = $('#contact-form'), msg = $('#c-msg');
  var about = BNA.param('about');
  if (about) $('#c-text').value = 'Hello! I am asking about: ' + about + '\n\n';
  BNA.auth.profile && BNA.live && BNA.auth.profile().then(function (p) {
    if (!p) return;
    if (!$('#c-name').value) $('#c-name').value = p.full_name || '';
    if (!$('#c-email').value) $('#c-email').value = p.email || '';
  }).catch(function () {});

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    msg.innerHTML = '';
    var f = { name: $('#c-name').value.trim(), email: $('#c-email').value.trim(), phone: $('#c-phone').value.trim(), message: $('#c-text').value.trim() };
    if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email) || !f.message) {
      msg.innerHTML = '<div class="form-error">Please fill in your name, a valid email and a message.</div>'; return;
    }
    if (!BNA.live) { msg.innerHTML = '<div class="form-error">Preview mode: connect Supabase in js/config.js to send inquiries.</div>'; return; }
    var btn = form.querySelector('button'); btn.disabled = true;
    try {
      await BNA.sendInquiry(f);
      form.reset();
      msg.innerHTML = '<div class="form-ok">Thank you — your message was sent. We will reply by email.</div>';
    } catch (err) {
      msg.innerHTML = '<div class="form-error">' + BNA.esc(BNA.errMsg(err)) + '</div>';
    }
    btn.disabled = false;
  });
})();
