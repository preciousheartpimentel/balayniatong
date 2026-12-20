/* Balay ni Atong — Sales statistics + demand forecast (owner only).
   Reads the same orders the store already saves (orders + order_items) and works out:
     • which textile / category / weave pattern sells the most
     • how demand is trending
     • how many units of each design are likely to sell next, and how much to weave/restock.
   Used by the Inventory app ("Sales & forecast" tab) and by admin.html → Sales statistics.
   Needs: BNA (api.js + ui.js). No external libraries.

   FORECAST METHOD (explainable on purpose):
     Sales are grouped into 30-day periods. For each design we take its last 3 periods (a, b, c = newest):
         weighted average  = (1a + 2b + 3c) / 6          ← recent months count more
         trend             = (c − a) / 2                 ← are sales rising or falling?
         forecast          = weighted average + ½ × trend   (never below 0)
     Suggested restock = forecast × months to cover × 1.2 safety buffer − stock now.
     Confidence depends on how many periods actually had sales and how steady they were. */
(function () {
  'use strict';
  var BNA = window.BNA, esc = BNA.esc, peso = function (n) { return BNA.peso(n).replace(/\.00$/, ''); }, DAY = 864e5, PERIOD = 30 * DAY;
  var SAFETY = 1.2;

  /* ---------- helpers ---------- */
  var PATTERNS = [['Binakul', /binakul/i], ['Kusikos', /kusikos/i], ['Inuritan', /inuritan/i], ['Sinan-sabong', /sabong/i], ['Sinan-pinggan', /pinggan/i]];
  function pattern(name) { for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i][1].test(name)) return PATTERNS[i][0]; return 'Other designs'; }
  function sum(a) { return a.reduce(function (n, x) { return n + x; }, 0); }
  function round1(n) { return Math.round(n * 10) / 10; }
  function mfmt(d) { return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }); }
  function seeded(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 7; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  /* ---------- sample history (for preview / demonstrations only — always labelled) ---------- */
  function sampleOrders(products) {
    var now = Date.now(), events = [];
    products.forEach(function (p, i) {
      var rnd = seeded(hash(p.name)), base = Math.max(.7, (Number(p.sold) || 6) / 9), growth = .7 + rnd() * .8;
      for (var m = 11; m >= 0; m--) {
        var mo = new Date(now - (m * 30 + 15) * DAY).getMonth(), season = (mo === 10 || mo === 11) ? 1.35 : (mo === 0 || mo === 1) ? .85 : 1;
        var lvl = base * (1 + (growth - 1) * (11 - m) / 11) * season * (.75 + rnd() * .5), n = Math.round(lvl + (rnd() < (lvl % 1) ? 0 : 0));
        for (var k = 0; k < n; k++) events.push({ t: now - (m * 30 + rnd() * 29.5) * DAY, p: p, qty: rnd() < .15 ? 2 : 1 });
      }
    });
    events.sort(function (a, b) { return a.t - b.t; });
    var orders = [], rnd2 = seeded(99), cur = null;
    events.forEach(function (e) {
      if (cur && rnd2() < .3 && Math.abs(e.t - cur.t) < DAY) { cur.items.push(e); return; }
      cur = { t: e.t, items: [e] }; orders.push(cur);
    });
    return orders.map(function (o, i) {
      var items = o.items.map(function (e) { return { product_id: e.p.id, name: e.p.name, qty: e.qty, price: e.p.price }; });
      return { id: 'sample-' + i, created_at: new Date(o.t).toISOString(), status: 'completed', total: sum(items.map(function (x) { return x.qty * x.price; })), order_items: items };
    });
  }

  /* ---------- forecast maths ---------- */
  function forecast(series) {                      // series oldest → newest, units per 30-day period
    var s = series.slice(-3);
    if (s.length < 3) { var m = s.length ? sum(s) / s.length : 0; while (s.length < 3) s.unshift(m); }
    var a = s[0], b = s[1], c = s[2];
    var wma = (a + 2 * b + 3 * c) / 6, trend = (c - a) / 2;
    return Math.max(0, wma + .5 * trend);
  }
  function confidence(series) {
    var recent = series.slice(-6), active = recent.filter(function (x) { return x > 0; }).length;
    if (active < 2) return 'Low';
    var mean = sum(recent) / recent.length, sd = Math.sqrt(sum(recent.map(function (x) { return (x - mean) * (x - mean); })) / recent.length), cv = mean ? sd / mean : 9;
    return (active >= 5 && cv < .7) ? 'High' : (active >= 3 ? 'Medium' : 'Low');
  }

  /* ---------- crunch the numbers ---------- */
  function analyse(orders, products, cats, opt) {
    var now = Date.now(), byId = {}, byName = {};
    products.forEach(function (p) { byId[String(p.id)] = p; byName[p.name] = p; });
    function catOf(p) {
      if (!p || !p.category) return 'Uncategorized';
      var par = cats.filter(function (c) { return c.id === p.category.parent_id; })[0];
      return par ? par.name : p.category.name;
    }
    var lines = [];
    orders.forEach(function (o) {
      if (o.status === 'cancelled') return;
      var t = new Date(o.created_at).getTime();
      (o.order_items || []).forEach(function (i) {
        var pid = String(i.product_id), p = byId[pid] || byName[i.name];
        lines.push({ t: t, oid: o.id, pid: p ? String(p.id) : pid, name: p ? p.name : i.name, qty: Number(i.qty) || 0, rev: (Number(i.qty) || 0) * (Number(i.price) || 0), cat: catOf(p), pat: pattern(p ? p.name : i.name) });
      });
    });
    var oldest = lines.length ? Math.min.apply(null, lines.map(function (l) { return l.t; })) : now;
    var nPeriods = Math.max(3, Math.min(12, Math.ceil((now - oldest) / PERIOD) || 1));

    // per-product series
    var P = {};
    products.forEach(function (p) { P[String(p.id)] = { p: p, id: String(p.id), name: p.name, cat: catOf(p), pat: pattern(p.name), series: new Array(nPeriods).fill(0), units: 0, rev: 0 }; });
    lines.forEach(function (l) {
      var o = P[l.pid] || (P[l.pid] = { p: null, id: l.pid, name: l.name, cat: l.cat, pat: l.pat, series: new Array(nPeriods).fill(0), units: 0, rev: 0 });
      var k = Math.floor((now - l.t) / PERIOD); if (k < nPeriods) o.series[nPeriods - 1 - k] += l.qty;
    });

    // selected period + previous period (for growth %)
    var days = opt.days, from = days ? now - days * DAY : 0, pFrom = days ? now - 2 * days * DAY : 0;
    var cur = lines.filter(function (l) { return l.t >= from; }), prev = days ? lines.filter(function (l) { return l.t >= pFrom && l.t < from; }) : [];
    function tot(ls) { var oids = {}; ls.forEach(function (l) { oids[l.oid] = 1; }); var u = sum(ls.map(function (l) { return l.qty; })), r = sum(ls.map(function (l) { return l.rev; })), n = Object.keys(oids).length; return { units: u, rev: r, orders: n, aov: n ? r / n : 0 }; }
    var T = tot(cur), TP = tot(prev);
    function group(key) {
      var g = {}; cur.forEach(function (l) { var x = g[l[key]] || (g[l[key]] = { name: l[key], units: 0, rev: 0 }); x.units += l.qty; x.rev += l.rev; });
      return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.units - a.units; });
    }
    var perProduct = {}; cur.forEach(function (l) { var x = perProduct[l.pid] || (perProduct[l.pid] = { units: 0, rev: 0 }); x.units += l.qty; x.rev += l.rev; });
    var prevPer = {}; prev.forEach(function (l) { prevPer[l.pid] = (prevPer[l.pid] || 0) + l.qty; });
    var top = Object.keys(perProduct).map(function (id) { var q = P[id]; return { id: id, name: q.name, cat: q.cat, p: q.p, units: perProduct[id].units, rev: perProduct[id].rev, prev: prevPer[id] || 0 }; }).sort(function (a, b) { return b.units - a.units || b.rev - a.rev; });

    // forecast per product (next 30 days)
    var F = Object.keys(P).map(function (id) {
      var q = P[id], f = forecast(q.series), last3 = q.series.slice(-3), avg3 = sum(last3) / 3, stock = q.p ? Number(q.p.stock) || 0 : 0;
      var ratio = avg3 ? f / avg3 : (f > 0 ? 2 : 1);
      return { id: id, p: q.p, name: q.name, cat: q.cat, series: q.series, last: q.series[nPeriods - 1], f: f, stock: stock, active: q.p ? q.p.is_active : false,
        trend: ratio > 1.15 ? 'up' : ratio < .85 ? 'down' : 'flat', conf: confidence(q.series), price: q.p ? Number(q.p.price) : 0, total: sum(q.series) };
    }).filter(function (x) { return x.p && x.active; });
    F.forEach(function (x) {
      var perDay = x.f / 30; x.cover = perDay > 0 ? x.stock / perDay : Infinity;
      if (x.stock <= 0 && x.f > 0) x.act = 'out';
      else if (x.f > 0 && x.cover <= 14) x.act = 'now';
      else if (x.f > 0 && x.cover <= 30) x.act = 'soon';
      else if (x.total === 0 || x.f < .2) x.act = x.stock > 0 ? 'slow' : 'none';
      else if (x.cover > 90) x.act = 'over';
      else x.act = 'ok';
    });

    // overall demand series + 3 forecast periods
    var total = new Array(nPeriods).fill(0);
    Object.keys(P).forEach(function (id) { P[id].series.forEach(function (v, i) { total[i] += v; }); });
    var fut = total.slice(); for (var k = 0; k < 3; k++) fut.push(forecast(fut));
    return { lines: lines, T: T, TP: TP, top: top, cats: group('cat'), pats: group('pat'), F: F, total: total, future: fut.slice(nPeriods), nPeriods: nPeriods, now: now, days: days };
  }

  /* ---------- tiny renderers ---------- */
  function delta(a, b, days) {
    if (!days) return '';
    if (!b) return a ? '<em class="ins-d up">new</em>' : '';
    var p = Math.round((a - b) / b * 100);
    return '<em class="ins-d ' + (p > 0 ? 'up' : p < 0 ? 'down' : '') + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '• ') + Math.abs(p) + '% vs previous</em>';
  }
  function bars(items, cls, max) {
    max = max || Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    return items.length ? items.map(function (i) {
      return '<div class="bar-row"><span class="lbl" title="' + esc(i.l) + '">' + esc(i.l) + '</span><div class="track"><div class="fill ' + (cls || '') + '" style="width:' + Math.max(2, i.v / max * 100) + '%"></div></div><span class="val">' + esc(i.t) + '</span></div>';
    }).join('') : '<p class="muted">No sales in this period yet.</p>';
  }
  function spark(series) {
    var w = 84, h = 26, n = series.length, max = Math.max.apply(null, series.concat([1]));
    var pts = series.map(function (v, i) { return (i / Math.max(1, n - 1) * (w - 4) + 2).toFixed(1) + ',' + (h - 3 - v / max * (h - 6)).toFixed(1); }).join(' ');
    return '<svg class="ins-spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + pts.split(' ').pop().split(',')[0] + '" cy="' + pts.split(' ').pop().split(',')[1] + '" r="2.4" fill="currentColor"/></svg>';
  }
  function trendChart(A) {
    var act = A.total, fut = A.future, all = act.concat(fut), W = 760, H = 250, L = 34, B = 28, T = 16, n = all.length, bw = (W - L) / n, max = Math.max.apply(null, all.concat([1])) * 1.12;
    var g = '', i, y;
    for (i = 0; i <= 4; i++) { y = T + (H - T - B) * (1 - i / 4); g += '<line x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="ins-grid"/><text x="' + (L - 6) + '" y="' + (y + 3) + '" text-anchor="end" class="ins-ax">' + Math.round(max * i / 4) + '</text>'; }
    all.forEach(function (v, i) {
      var isF = i >= act.length, h = (H - T - B) * v / max, x = L + i * bw + bw * .16, w = bw * .68, yy = H - B - h;
      var endT = A.now - (act.length - 1 - i) * PERIOD, lab = isF ? '+' + (i - act.length + 1) : mfmt(new Date(endT));
      g += '<rect x="' + x.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="3" class="' + (isF ? 'ins-bar-f' : 'ins-bar') + '"><title>' + (isF ? 'Forecast: ' : '') + round1(v) + ' units</title></rect>';
      g += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (yy - 5).toFixed(1) + '" text-anchor="middle" class="ins-val">' + Math.round(v) + '</text>';
      if (n <= 10 || i % 2 === (n - 1) % 2) g += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle" class="ins-ax">' + (isF ? 'next ' + lab.slice(1) : lab) + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="ins-chart" role="img" aria-label="Units sold per 30-day period with a three-period forecast"><defs><pattern id="insHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="ins-hatch-bg"/><rect width="3" height="6" class="ins-hatch"/></pattern></defs>' + g + '</svg>';
  }
  var ACT = { out: ['Sold out — restock', 'bad', 0], now: ['Restock now', 'bad', 1], soon: ['Plan restock', 'warn', 2], ok: ['OK', 'ok', 4], over: ['Well stocked', 'info', 5], slow: ['Slow mover', 'muted', 3], none: ['No demand', 'muted', 6] };

  /* ---------- the screen ---------- */
  function mount(el, opt) {
    opt = opt || {};
    var S = { days: 90, horizon: 1, filter: 'all', q: '', sample: !BNA.live, orders: null, A: null, products: opt.products || [], cats: opt.cats || [] };
    el.classList.add('ins');
    el.innerHTML = '<p class="muted" style="padding:2rem;text-align:center">Loading sales data…</p>';
    load();

    async function load() {
      try {
        if (!S.products.length) S.products = await BNA.getProducts({ admin: true });
        if (!S.cats.length) S.cats = await BNA.getCategories();
        S.real = BNA.live ? await BNA.admin.orders(1000) : [];
        S.orders = S.real;
        if (!S.real.length) S.sample = true;
        draw();
      } catch (e) { el.innerHTML = '<div class="form-error">' + esc(BNA.errMsg(e)) + '</div>'; }
    }
    function data() { return S.sample ? sampleOrders(S.products) : S.real; }
    var cache = null;
    function analyseNow() { if (!cache || cache.sample !== S.sample) cache = { sample: S.sample, orders: data() }; return analyse(cache.orders, S.products, S.cats, { days: S.days }); }

    function draw() {
      var A = S.A = analyseNow(), T = A.T, TP = A.TP, best = A.top[0];
      var rangeLbl = { 30: 'last 30 days', 90: 'last 3 months', 180: 'last 6 months', 365: 'last 12 months', 0: 'all time' }[S.days];
      var nextUnits = sum(A.F.map(function (x) { return x.f; })), nextRev = sum(A.F.map(function (x) { return x.f * x.price; }));
      var need = A.F.filter(function (x) { return x.act === 'out' || x.act === 'now'; }).length;
      var slow = A.F.filter(function (x) { return x.act === 'slow' && x.stock > 0; }).sort(function (a, b) { return b.stock - a.stock; }).slice(0, 6);

      el.innerHTML =
        '<div class="ins-head"><div><h2>Sales &amp; demand forecast</h2><p class="muted">What sells, what is likely to sell next, and what to restock or weave.</p></div>' +
        '<div class="ins-ctl"><label class="muted" for="ins-days">Period</label><select class="inp" id="ins-days">' + [[30, 'Last 30 days'], [90, 'Last 3 months'], [180, 'Last 6 months'], [365, 'Last 12 months'], [0, 'All time']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === S.days ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
        '<button class="btn ghost sm" id="ins-csv">Export forecast (CSV)</button></div></div>' +
        (S.sample ? '<div class="inv-note ins-sample"><strong>Sample data.</strong> ' + (S.real && S.real.length ? 'You are viewing generated sample history, not your real orders. ' : 'No customer orders are recorded yet, so a generated 12-month sample is shown to demonstrate the report. ') + (S.real && S.real.length ? '<button class="btn ghost sm" id="ins-real">Show my real orders</button>' : 'It switches to real data automatically once orders exist.') + '</div>' : (BNA.live && !S.real.length ? '' : (S.real && S.real.length && opt.allowSample !== false ? '<p class="ins-toggle"><button class="linkbtn" id="ins-samp">Preview with sample data</button></p>' : ''))) +

        '<div class="kpis">' +
        kpi(peso(T.rev), 'Revenue', delta(T.rev, TP.rev, S.days)) + kpi(T.units, 'Units sold', delta(T.units, TP.units, S.days)) +
        kpi(T.orders, 'Orders', delta(T.orders, TP.orders, S.days)) + kpi(peso(T.aov), 'Average order value', delta(T.aov, TP.aov, S.days)) + '</div>' +

        (best ? '<div class="chart-card ins-best"><img src="' + esc(best.p ? BNA.img(best.p) : BNA.art(best.name)) + '" alt=""><div><p class="eyebrow">BEST-SELLING TEXTILE · ' + rangeLbl.toUpperCase() + '</p><h3>' + esc(best.name) + '</h3>' +
          '<p><strong>' + best.units + '</strong> units · <strong>' + peso(best.rev) + '</strong> · ' + Math.round(best.units / Math.max(1, T.units) * 100) + '% of all units sold. <span class="muted">' + esc(best.cat) + '</span></p>' +
          '<p class="muted ins-runners">Next: ' + A.top.slice(1, 4).map(function (x, i) { return (i + 2) + '. ' + esc(x.name) + ' (' + x.units + ')'; }).join(' · ') + '</p></div></div>' : '') +

        '<div class="cols2"><div class="chart-card"><h3>Top-selling designs</h3>' + bars(A.top.slice(0, 8).map(function (x) { return { l: x.name, v: x.units, t: x.units + ' sold' }; })) + '</div>' +
        '<div class="chart-card"><h3>Sales by category</h3>' + bars(A.cats.map(function (x) { return { l: x.name, v: x.units, t: x.units + ' · ' + peso(x.rev) }; }), 'ochre') +
        '<h3 style="margin-top:1.2rem">Sales by weave pattern</h3>' + bars(A.pats.map(function (x) { return { l: x.name, v: x.units, t: x.units + ' sold' }; }), 'red') + '</div></div>' +

        '<div class="chart-card"><div class="ins-sub"><h3>Demand trend &amp; forecast</h3><span class="muted">Units per 30-day period · hatched bars are forecast</span></div>' + trendChart(A) +
        '<p class="ins-sum">Expected next 30 days: <strong>~' + Math.round(nextUnits) + ' units</strong> (about ' + peso(nextRev) + ') · ' + (need ? '<strong class="neg">' + need + ' design' + (need === 1 ? '' : 's') + ' need restocking</strong>' : 'no urgent restocking') + '.</p></div>' +

        '<div class="chart-card"><div class="ins-sub"><h3>Demand forecast &amp; restock plan</h3><span class="muted">Per design, next 30 days</span></div>' +
        '<div class="ins-filters"><div class="tabs ins-tabs" id="ins-chips">' + [['all', 'All'], ['urgent', 'Restock now'], ['soon', 'Plan soon'], ['slow', 'Slow movers']].map(function (c) { return '<button type="button" data-f="' + c[0] + '" class="' + (S.filter === c[0] ? 'on' : '') + '">' + c[1] + '</button>'; }).join('') + '</div>' +
        '<input class="inp" id="ins-q" type="search" placeholder="Search design" value="' + esc(S.q) + '"><label class="muted" for="ins-h">Cover</label><select class="inp" id="ins-h">' + [[1, '1 month'], [2, '2 months'], [3, '3 months']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === S.horizon ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="tbl-wrap"><table class="tbl ins-tbl"><thead><tr><th>Design</th><th>Trend</th><th class="r">Last 30 d</th><th class="r">Forecast</th><th class="r">In stock</th><th class="r">Days left</th><th class="r">Suggested restock</th><th>Status</th></tr></thead><tbody id="ins-rows"></tbody></table></div></div>' +

        (slow.length ? '<div class="chart-card"><h3>Slow movers <small class="muted">(in stock, little demand — consider promoting)</small></h3><ul class="sold-list">' + slow.map(function (x) { return '<li><span><strong>' + esc(x.name) + '</strong><br><small class="muted">' + esc(x.cat) + '</small></span><span class="muted">' + x.stock + ' in stock · ' + x.total + ' sold in ' + A.nPeriods + ' mo</span></li>'; }).join('') + '</ul></div>' : '') +

        '<details class="chart-card ins-how"><summary>How is the forecast calculated?</summary><p>Orders are grouped into 30-day periods (cancelled orders are ignored). For each design the last three periods are averaged with the newest counting most, then nudged up or down by the recent trend. Suggested restock = forecast × months to cover × 1.2 safety buffer − stock on hand.</p>' +
        '<p class="muted"><strong>Limits:</strong> the forecast is an estimate from past online orders only. It does not know about walk-in sales, promotions, holidays or weaving lead time, and it does not count physical stock automatically — stock levels are only as accurate as the entries your staff record. Confidence is <em>Low</em> when a design has sold in fewer than 3 periods.</p></details>';

      drawRows();
      var $ = function (s) { return el.querySelector(s); };
      $('#ins-days').onchange = function () { S.days = Number(this.value); draw(); };
      $('#ins-h').onchange = function () { S.horizon = Number(this.value); drawRows(); };
      $('#ins-q').oninput = function () { S.q = this.value; drawRows(); };
      $('#ins-chips').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; S.filter = b.dataset.f; el.querySelectorAll('#ins-chips button').forEach(function (x) { x.classList.toggle('on', x === b); }); drawRows(); };
      $('#ins-csv').onclick = exportCsv;
      if ($('#ins-real')) $('#ins-real').onclick = function () { S.sample = false; draw(); };
      if ($('#ins-samp')) $('#ins-samp').onclick = function () { S.sample = true; draw(); };
    }
    function kpi(v, l, d) { return '<div class="kpi"><b>' + v + '</b><span>' + l + '</span>' + (d || '') + '</div>'; }
    function plan(x) { return Math.max(0, Math.ceil(x.f * S.horizon * SAFETY - x.stock)); }
    function drawRows() {
      var q = S.q.toLowerCase(), list = S.A.F.filter(function (x) {
        if (q && x.name.toLowerCase().indexOf(q) === -1) return false;
        if (S.filter === 'urgent') return x.act === 'out' || x.act === 'now';
        if (S.filter === 'soon') return x.act === 'soon';
        if (S.filter === 'slow') return x.act === 'slow' || x.act === 'over';
        return true;
      }).sort(function (a, b) { return (ACT[a.act][2] - ACT[b.act][2]) || (b.f - a.f); });
      el.querySelector('#ins-rows').innerHTML = list.length ? list.map(function (x) {
        var a = ACT[x.act], arrow = x.trend === 'up' ? '<span class="pos" title="Rising">▲</span>' : x.trend === 'down' ? '<span class="neg" title="Falling">▼</span>' : '<span class="muted" title="Steady">▬</span>';
        return '<tr><td class="nm"><div class="ins-prod"><img src="' + esc(BNA.img(x.p)) + '" alt=""><div><strong>' + esc(x.name) + '</strong><br><small class="muted">' + esc(x.cat) + '</small></div></div></td>' +
          '<td class="ins-tr">' + spark(x.series) + arrow + '</td><td class="r">' + x.last + '</td><td class="r"><strong>' + round1(x.f) + '</strong><br><small class="muted">' + x.conf + ' confidence</small></td>' +
          '<td class="r">' + x.stock + '</td><td class="r">' + (isFinite(x.cover) ? (x.cover > 365 ? '365+' : Math.round(x.cover)) : '—') + '</td>' +
          '<td class="r">' + (plan(x) ? '<strong>+' + plan(x) + '</strong>' : '<span class="muted">0</span>') + '</td><td><span class="ins-pill ' + a[1] + '">' + a[0] + '</span></td></tr>';
      }).join('') : '<tr><td colspan="8" class="muted" style="text-align:center;padding:1.6rem">Nothing matches.</td></tr>';
    }
    function exportCsv() {
      var rows = [['Design', 'Category', 'Units last 30 days', 'Forecast next 30 days', 'Confidence', 'In stock', 'Days of stock left', 'Months to cover', 'Suggested restock', 'Status']];
      S.A.F.forEach(function (x) { rows.push([x.name, x.cat, x.last, round1(x.f), x.conf, x.stock, isFinite(x.cover) ? Math.round(x.cover) : '', S.horizon, plan(x), ACT[x.act][0]]); });
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'balay-ni-atong-forecast-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }
  }

  BNA.insights = { mount: mount, analyse: analyse, forecast: forecast, sampleOrders: sampleOrders };
})();
