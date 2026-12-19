/* Data layer. Talks to Supabase when js/config.js is filled in;
   otherwise serves read-only sample data so the storefront can still be previewed. */
(function () {
  var cfg = window.BNA_CONFIG || {};
  var configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && !/YOUR-/i.test(cfg.SUPABASE_URL + cfg.SUPABASE_ANON_KEY);
  var sb = null;
  if (configured && window.supabase && window.supabase.createClient) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
  var BNA = (window.BNA = window.BNA || {});
  BNA.sb = sb;
  BNA.live = !!sb;
  BNA.cfg = cfg;

  function ok(res) { if (res.error) throw res.error; return res.data; }
  function slugify(s) {
    return String(s).toLowerCase().replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  BNA.slugify = slugify;

  /* ---------- demo data (no Supabase) ---------- */
  function demoCats() {
    return window.BNA_DEMO.categories.map(function (c) {
      return { id: c.slug, slug: c.slug, name: c.name, parent_id: c.parent || null, sort: c.sort };
    });
  }
  function demoProducts() {
    var cats = demoCats(), by = {};
    cats.forEach(function (c) { by[c.slug] = c; });
    var n = window.BNA_DEMO.products.length;
    return window.BNA_DEMO.products.map(function (p, i) {
      var c = by[p.cat];
      return {
        id: 'demo-' + i, slug: slugify(p.name), name: p.name, description: p.desc, price: p.price,
        stock: p.stock, sold: p.sold, image_url: null, is_active: true,
        created_at: new Date(Date.now() - (n - i) * 86400000).toISOString(),
        category: { id: c.id, name: c.name, slug: c.slug, parent_id: c.parent_id }
      };
    });
  }

  /* ---------- catalogue ---------- */
  BNA.getCategories = async function () {
    if (!sb) return demoCats();
    return ok(await sb.from('categories').select('*').order('sort'));
  };

  // opts.admin = true → include hidden products (RLS only lets staff see them)
  BNA.getProducts = async function (opts) {
    opts = opts || {};
    if (!sb) return demoProducts();
    var q = sb.from('products').select('*, category:categories(id,name,slug,parent_id)').order('created_at', { ascending: false });
    if (!opts.admin) q = q.eq('is_active', true);
    return ok(await q);
  };

  BNA.getProduct = async function (slug) {
    var list = await BNA.getProducts();
    return list.filter(function (p) { return p.slug === slug; })[0] || null;
  };

  // product belongs to category `slug` directly or through its parent
  BNA.inCategory = function (p, slug, cats) {
    if (!slug) return true;
    if (!p.category) return false;
    if (p.category.slug === slug) return true;
    var parent = cats.filter(function (c) { return c.id === p.category.parent_id; })[0];
    return !!(parent && parent.slug === slug);
  };

  /* ---------- auth ---------- */
  BNA.auth = {
    session: async function () {
      if (!sb) return null;
      var r = await sb.auth.getSession();
      return r.data && r.data.session;
    },
    profile: async function () {
      var s = await BNA.auth.session();
      if (!s) return null;
      var r = await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
      if (r.error) throw r.error;
      return r.data || { id: s.user.id, email: s.user.email, full_name: '', role: 'customer' };
    },
    signIn: async function (email, password) { return ok(await sb.auth.signInWithPassword({ email: email, password: password })); },
    signUp: async function (email, password, name) {
      return ok(await sb.auth.signUp({ email: email, password: password, options: { data: { full_name: name } } }));
    },
    signOut: async function () { await sb.auth.signOut(); }
  };

  /* ---------- customer actions ---------- */
  BNA.placeOrder = async function (f, items) {
    var id = ok(await sb.rpc('place_order', {
      p_name: f.name, p_email: f.email, p_phone: f.phone || '', p_address: f.address,
      p_payment: f.payment, p_notes: f.notes || '',
      p_items: items.map(function (i) { return { product_id: i.id, qty: i.qty }; })
    }));
    return id;
  };
  BNA.myOrders = async function () {
    return ok(await sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }));
  };
  BNA.sendInquiry = async function (f) {
    var r = await sb.from('inquiries').insert({ name: f.name, email: f.email, phone: f.phone || null, message: f.message });
    if (r.error) throw r.error;
  };

  /* ---------- staff / owner ---------- */
  BNA.admin = {
    saveProduct: async function (id, fields) {
      if (id) return ok(await sb.from('products').update(fields).eq('id', id).select().single());
      return ok(await sb.from('products').insert(fields).select().single());
    },
    deleteProduct: async function (id) {
      var r = await sb.from('products').delete().eq('id', id);
      if (r.error) throw r.error;
    },
    adjustStock: async function (id, change, reason, note) {
      return ok(await sb.rpc('adjust_stock', { p_product: id, p_change: change, p_reason: reason, p_note: note || null }));
    },
    movements: async function (id) {
      return ok(await sb.from('stock_movements').select('*').eq('product_id', id).order('created_at', { ascending: false }).limit(15));
    },
    uploadImage: async function (file) {
      var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      var name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      var r = await sb.storage.from('product-images').upload(name, file, { cacheControl: '31536000', contentType: file.type });
      if (r.error) throw r.error;
      return sb.storage.from('product-images').getPublicUrl(name).data.publicUrl;
    },
    orders: async function (limit) {
      return ok(await sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(limit || 300));
    },
    setOrderStatus: async function (id, status) {
      var r = await sb.rpc('update_order_status', { p_order: id, p_status: status });
      if (r.error) throw r.error;
    },
    stats: async function () { return ok(await sb.rpc('sales_stats')); },
    profiles: async function () {
      return ok(await sb.from('profiles').select('*').order('created_at', { ascending: false }));
    },
    setRole: async function (id, role) {
      var r = await sb.from('profiles').update({ role: role }).eq('id', id);
      if (r.error) throw r.error;
    },
    inquiries: async function () {
      return ok(await sb.from('inquiries').select('*').order('created_at', { ascending: false }).limit(200));
    },
    setInquiryHandled: async function (id, handled) {
      var r = await sb.from('inquiries').update({ handled: handled }).eq('id', id);
      if (r.error) throw r.error;
    }
  };
})();
