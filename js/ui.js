
/* Shared UI: header, footer, cart, toasts, product cards, generated weave art, 3D cloth viewer. */
(function () {
  'use strict';

  var BNA = (window.BNA = window.BNA || {});
  var cfg = BNA.cfg || {};
  var STORE = cfg.STORE_NAME || 'Balay ni Atong';
  var LOW = cfg.LOW_STOCK_THRESHOLD || 3;
  BNA.LOW = LOW;

  /* ---------- helpers ---------- */
  BNA.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[c];
    });
  };

  var fmt = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: cfg.CURRENCY || 'PHP'
  });

  BNA.peso = function (n) {
    return fmt.format(Number(n) || 0);
  };

  BNA.$ = function (s, r) {
    return (r || document).querySelector(s);
  };

  BNA.$$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };

  BNA.param = function (k) {
    return new URLSearchParams(location.search).get(k);
  };

  BNA.shortId = function (id) {
    return String(id).slice(0, 8).toUpperCase();
  };

  BNA.fmtDate = function (d) {
    return new Date(d).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  BNA.errMsg = function (e) {
    var m = (e && (e.message || e.error_description)) || String(e);

    if (/violates check constraint "products_stock_check"/.test(m)) {
      return 'Not enough stock for that change.';
    }

    return m;
  };

  /* ---------- persistent light / dark appearance ---------- */
  BNA.theme = {
    get: function () {
      try {
        return localStorage.getItem('bna_theme') || 'light';
      } catch (e) {
        return 'light';
      }
    },

    set: function (mode) {
      mode = mode === 'dark' ? 'dark' : 'light';

      document.documentElement.setAttribute('data-theme', mode);

      try {
        localStorage.setItem('bna_theme', mode);
      } catch (e) {}

      BNA.$$('[data-theme-toggle]').forEach(function (b) {
        b.innerHTML = mode === 'dark'
          ? '<span class="tt-ico" aria-hidden="true">☀</span><span class="tt-lbl">Light</span>'
          : '<span class="tt-ico" aria-hidden="true">☾</span><span class="tt-lbl">Dark</span>';

        b.setAttribute(
          'aria-label',
          mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
        );

        b.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      });
    }
  };

  BNA.theme.set(BNA.theme.get());

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-theme-toggle]');

    if (b) {
      BNA.theme.set(BNA.theme.get() === 'dark' ? 'light' : 'dark');
    }
  });

  /* ---------- icons ---------- */
  var ICON = {
    search: '<path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    loom: '<path d="M4 6h16M4 12h16M4 18h16M8 3v18M16 3v18"/>',
    box: '<path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10"/>',
    track: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    drag: '<path d="M8 12h8M8 12l2.5-2.5M8 12l2.5 2.5M16 12l-2.5-2.5M16 12l-2.5 2.5"/>',
    heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    minus: '<path d="M5 12h14"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };

  BNA.icon = function (n) {
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' +
      (ICON[n] || '') +
      '</svg>';
  };

  /* ---------- toast ---------- */
  BNA.toast = function (msg, kind, action) {
    var box = document.getElementById('toasts');

    if (!box) {
      box = document.createElement('div');
      box.id = 'toasts';
      document.body.appendChild(box);
    }

    var t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.setAttribute('role', 'status');

    var s = document.createElement('span');
    s.textContent = msg;
    t.appendChild(s);

    if (action && action.href) {
      var a = document.createElement('a');
      a.href = action.href;
      a.textContent = action.label || 'View';
      t.appendChild(a);
    }

    box.appendChild(t);

    setTimeout(function () {
      t.classList.add('out');

      setTimeout(function () {
        t.remove();
      }, 300);
    }, kind === 'err' ? 6000 : 3800);
  };

  /* ---------- cart ---------- */
  var mem = [];

  function readCart() {
    try {
      return JSON.parse(localStorage.getItem('bna_cart') || '[]');
    } catch (e) {
      return mem;
    }
  }

  function writeCart(c) {
    mem = c;

    try {
      localStorage.setItem('bna_cart', JSON.stringify(c));
    } catch (e) {}

    BNA.updateCartCount();
  }

  /* ---------- sizes ---------- */
  BNA.SIZE_RULES = [
    { re: /baby|travel|throw/i, sizes: null },
    { re: /pillow|cushion/i, sizes: ['14 x 14', '14 x 20', '16 x 16', '18 x 18', '20 x 20', '24 x 24'] },
    { re: /bed runner/i, sizes: ['Single', 'Queen', 'King'] },
    { re: /bed cover|bedcover|blanket/i, sizes: ['Single', 'Full', 'Queen', 'King'] },
    { re: /rug/i, sizes: ['2 x 3 ft', '3 x 5 ft', '4 x 6 ft'] }
  ];

  function productText(p) {
    var par = p.category && p.category.parent_id &&
      (BNA.cats || []).filter(function (c) {
        return c.id === p.category.parent_id;
      })[0];

    return [
      p.name,
      p.category && p.category.name,
      par && par.name
    ].join(' ');
  }

  BNA.sizeOptions = function (p) {
    var t = productText(p);

    for (var i = 0; i < BNA.SIZE_RULES.length; i++) {
      if (BNA.SIZE_RULES[i].re.test(t)) {
        return BNA.SIZE_RULES[i].sizes;
      }
    }

    return null;
  };

  BNA.defaultSize = function (p) {
    var opts = BNA.sizeOptions(p) || [];
    var t = productText(p).toLowerCase().replace(/\s+/g, ' ');

    for (var i = 0; i < opts.length; i++) {
      if (t.indexOf(opts[i].toLowerCase()) > -1) {
        return opts[i];
      }
    }

    return '';
  };

  BNA.cart = {
    get: readCart,

    count: function () {
      return readCart().reduce(function (n, i) {
        return n + i.qty;
      }, 0);
    },

    add: function (id, qty, max, size) {
      var c = readCart();
      var line = c.filter(function (i) {
        return i.id === id;
      })[0];

      if (line) {
        line.qty = Math.min(line.qty + qty, max || 50);
        if (size) line.size = size;
      } else {
        c.push({
          id: id,
          qty: Math.min(qty, max || 50),
          size: size || ''
        });
      }

      writeCart(c);
    },

    set: function (id, qty) {
      var c = readCart().map(function (i) {
        if (i.id === id) i.qty = qty;
        return i;
      }).filter(function (i) {
        return i.qty > 0;
      });

      writeCart(c);
    },

    setSize: function (id, size) {
      var c = readCart();

      c.forEach(function (i) {
        if (i.id === id) i.size = size;
      });

      writeCart(c);
    },

    remove: function (id) {
      writeCart(readCart().filter(function (i) {
        return i.id !== id;
      }));
    },

    clear: function () {
      writeCart([]);
    }
  };

  BNA.updateCartCount = function (bump) {
    var n = BNA.cart.count();

    BNA.$$('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;

      if (bump) {
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      }
    });
  };

  BNA.addToCart = function (id, qty, stock, size) {
    var inCart = (BNA.cart.get().filter(function (i) {
      return i.id === id;
    })[0] || { qty: 0 }).qty;

    if (stock <= 0) {
      BNA.toast('Sorry, that design is sold out.', 'err');
      return false;
    }

    if (inCart + qty > stock) {
      BNA.toast(
        'Only ' + stock + ' available' +
        (inCart ? ' (you already have ' + inCart + ' in your cart)' : '') + '.',
        'err'
      );

      return false;
    }

    BNA.cart.add(id, qty, stock, size);
    BNA.updateCartCount(true);
    BNA.toast('Added to your cart', 'ok', {
      href: 'cart.html',
      label: 'View cart'
    });

    return true;
  };

  /* ---------- generated woven artwork ---------- */
  var FAMILIES = {
    binakul: {
      motif: 'wave',
      pals: [
        ['#1d2b53', '#efe4cc', '#b9442f', '#d6a23a'],
        ['#6b1f2a', '#f2e6d0', '#1f2a4d', '#e0b45a'],
        ['#1f4a4a', '#f0e8d2', '#c9663a', '#e8c26a']
      ]
    },

    kusikos: {
      motif: 'spiral',
      pals: [
        ['#2f4a3a', '#f0e6cd', '#c9663a', '#e0b45a'],
        ['#a63a2b', '#f6ecd6', '#1f2a4d', '#e0b45a'],
        ['#2d3b69', '#f1e6cf', '#d9a441', '#c9663a']
      ]
    },

    inuritan: {
      motif: 'zigzag',
      pals: [
        ['#7a2e22', '#f1e6cf', '#1f2a4d', '#d9a441'],
        ['#1f2a4d', '#f1e6cf', '#a63a2b', '#d9a441'],
        ['#3a2f2a', '#efe0bf', '#c9663a', '#7e8c5a']
      ]
    },

    sabong: {
      motif: 'flower',
      pals: [
        ['#5a2a3f', '#f3e5d0', '#d0843a', '#7e9a5a'],
        ['#1f2a4d', '#f4ead5', '#c95a4a', '#e0b45a'],
        ['#2f4a3a', '#f3e8cf', '#d9a441', '#c9663a']
      ]
    },

    pinggan: {
      motif: 'rings',
      pals: [
        ['#27406b', '#f4ead5', '#c9663a', '#e0b45a'],
        ['#6b1f2a', '#f2e6d0', '#d9a441', '#2f4a3a'],
        ['#2f4a3a', '#f0e6cd', '#a63a2b', '#e0b45a']
      ]
    },

    plaid: {
      motif: 'check',
      pals: [
        ['#3a2f2a', '#ead9b8', '#b5452f', '#7e8c5a'],
        ['#1f2a4d', '#e8dcc3', '#a63a2b', '#c58b2a'],
        ['#5a2a3f', '#efe0c5', '#d0843a', '#27406b']
      ]
    }
  };

  var FAMILY_KEYS = Object.keys(FAMILIES);

  function hash(s) {
    var h = 7;
    s = String(s);

    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) >>> 0;
    }

    return h;
  }

  function familyFor(seed) {
    var t = String(seed).toLowerCase();

    if (/binakul/.test(t)) return 'binakul';
    if (/kusikos/.test(t)) return 'kusikos';
    if (/inuritan/.test(t)) return 'inuritan';
    if (/sabong|flower|floral/.test(t)) return 'sabong';
    if (/pinggan|plate/.test(t)) return 'pinggan';
    if (/tapis|plaid|check/.test(t)) return 'plaid';

    if (/runner/.test(t)) return 'binakul';
    if (/placemat|apron|ornament/.test(t)) return 'sabong';
    if (/napkin/.test(t)) return 'pinggan';
    if (/carabao|stuffed/.test(t)) return 'binakul';
    if (/scarf|cawes|hat|skirt|pants/.test(t)) return 'inuritan';
    if (/shawl|balabal|panuelo|silk/.test(t)) return 'kusikos';
    if (/rug|wall art|tote|bag/.test(t)) return 'plaid';

    return FAMILY_KEYS[hash(t) % FAMILY_KEYS.length];
  }

  function motifSVG(kind, W, H, p, v) {
    var o = '';
    var i, j;
    var dark = p[0];
    var light = p[1];
    var red = p[2];
    var gold = p[3];
    var top = 30;
    var bot = H - 30;
    var span = bot - top;

    if (kind === 'wave') {
      var rows = 6 + v.a % 4;
      var wl = 16 + (v.b % 3) * 8;

      for (i = 0; i < rows; i++) {
        var y = top + span * (i + .5) / rows;
        var amp = 8 + ((i + v.b) % 3) * 6;
        var d = 'M0 ' + y;

        for (var x = 0; x <= W + wl; x += wl) {
          d += ' Q' + (x + wl / 2) + ' ' +
            (y + (((x / wl) % 2) ? amp : -amp)) +
            ' ' + (x + wl) + ' ' + y;
        }

        o += '<path d="' + d + '" fill="none" stroke="' +
          [light, gold, red][(i + v.c) % 3] +
          '" stroke-width="' + (i % 2 ? 4 : 8) +
          '" stroke-linecap="round"/>';
      }

    } else if (kind === 'spiral') {
      var cols = 3 + v.a % 3;
      var step = W / cols;
      var nr = Math.ceil(span / step) + 1;

      for (j = 0; j < nr; j++) {
        for (i = -1; i <= cols; i++) {
          var sx = step * (i + .5) + (j % 2 ? step / 2 : 0);
          var sy = top + step * (j + .5) - step * .25;
          var d2 = '';
          var a, r;
          var turns = 4 + v.b % 3;

          for (a = 0; a < turns * 2.2; a += .35) {
            r = a * step / (turns * 2.2 + 1) *
              .5 * (v.c % 2 ? 1 : 1.15);

            d2 += (a ? 'L' : 'M') +
              (sx + Math.cos(a) * r).toFixed(1) + ' ' +
              (sy + Math.sin(a) * r * (j % 2 ? -1 : 1)).toFixed(1);
          }

          o += '<path d="' + d2 + '" fill="none" stroke="' +
            ((i + j) % 2 ? light : gold) +
            '" stroke-width="' + Math.max(4, Math.round(step / 15)) +
            '" stroke-linecap="round"/>' +
            '<circle cx="' + sx + '" cy="' + sy +
            '" r="5" fill="' + red + '"/>';
        }
      }

    } else if (kind === 'zigzag') {
      var bandH = 34 + v.a % 4 * 8;
      var tw = 24 + v.b % 3 * 14;
      var k = 0;
      var rise = 16 + v.c % 3 * 8;

      for (var by = top - 6; by < bot + bandH; by += bandH, k++) {
        var pts = '';

        for (var zx = 0; zx <= W + tw; zx += tw) {
          pts += zx + ',' + (by + (((zx / tw) % 2) ? 0 : rise)) + ' ';
        }

        o += '<polyline points="' + pts +
          '" fill="none" stroke="' +
          [light, red, gold, light][k % 4] +
          '" stroke-width="' + (k % 2 ? 6 : 12) +
          '" stroke-linejoin="round"/>';
      }

    } else if (kind === 'flower') {
      var gap = 70 + v.a % 3 * 14;
      var petals = 4 + (v.b % 2) * 2;
      var pr = 15 + v.c % 3 * 3;

      for (j = 0; j * gap < span + gap; j++) {
        for (i = -1; i * gap < W + gap; i++) {
          var fx = i * gap + gap / 2 + (j % 2 ? gap / 2 : 0);
          var fy = top + j * gap * .9 + gap * .4;

          for (var q = 0; q < petals; q++) {
            o += '<ellipse cx="' + fx + '" cy="' + (fy - pr) +
              '" rx="' + (pr * .55) + '" ry="' + pr +
              '" transform="rotate(' + (q * 360 / petals) +
              ' ' + fx + ' ' + fy + ')" fill="' +
              (j % 2 ? light : gold) + '"/>';
          }

          o += '<circle cx="' + fx + '" cy="' + fy +
            '" r="6" fill="' + red + '"/>';
        }
      }

    } else if (kind === 'rings') {
      var rr = 38 + v.a % 4 * 8;
      var gp = rr * 2 + 8;

      for (j = 0; j * gp < span + gp; j++) {
        for (i = -1; i * gp < W + gp; i++) {
          var rx = i * gp + gp / 2 + (j % 2 ? gp / 2 : 0);
          var ry = top + j * gp * .86 + rr;

          o += '<circle cx="' + rx + '" cy="' + ry + '" r="' + rr + '" fill="' + light + '"/>' +
            '<circle cx="' + rx + '" cy="' + ry + '" r="' + rr * .78 + '" fill="' + dark + '"/>' +
            '<circle cx="' + rx + '" cy="' + ry + '" r="' + rr * .56 + '" fill="' + red + '"/>' +
            '<circle cx="' + rx + '" cy="' + ry + '" r="' + rr * .3 + '" fill="' + gold + '"/>' +
            '<circle cx="' + rx + '" cy="' + ry + '" r="' + rr * .1 + '" fill="' + dark + '"/>';
        }
      }

    } else {
      var pitch = 36 + v.a % 4 * 8;
      var wide = 14 + v.b % 3 * 6;

      for (i = -1; i * pitch < W + pitch; i++) {
        o += '<rect x="' + (i * pitch) + '" y="0" width="' +
          (i % 3 === 0 ? wide : 6) +
          '" height="' + H + '" fill="' +
          [light, red, gold][(i + v.c + 3) % 3] +
          '" opacity=".55"/>';
      }

      for (j = -1; j * pitch < H + pitch; j++) {
        o += '<rect x="0" y="' + (j * pitch) +
          '" width="' + W + '" height="' +
          (j % 3 === 0 ? wide : 6) +
          '" fill="' + [light, red, gold][(j + v.c + 4) % 3] +
          '" opacity=".55"/>';
      }

      for (i = 0; i * pitch < W; i++) {
        for (j = 0; j * pitch < H; j++) {
          if ((i + j + v.b) % 3 === 0) {
            o += '<rect x="' + (i * pitch + pitch / 2 - 4) +
              '" y="' + (j * pitch + pitch / 2 - 4) +
              '" width="8" height="8" fill="' + dark +
              '" transform="rotate(45 ' +
              (i * pitch + pitch / 2) + ' ' +
              (j * pitch + pitch / 2) + ')"/>';
          }
        }
      }
    }

    return o;
  }

  var BACK_PAIR = {
    wave: 'check',
    check: 'wave',
    spiral: 'flower',
    flower: 'spiral',
    zigzag: 'rings',
    rings: 'zigzag'
  };

  var FAMILY_OF_MOTIF = {};

  FAMILY_KEYS.forEach(function (k) {
    FAMILY_OF_MOTIF[FAMILIES[k].motif] = k;
  });

  function labelLines(name) {
    var words = String(name).replace(/\s+/g, ' ').trim().split(' ');
    var lines = [''];
    var max = 17;

    words.forEach(function (w) {
      var cur = lines[lines.length - 1];

      if ((cur + ' ' + w).trim().length <= max || !cur) {
        lines[lines.length - 1] = (cur + ' ' + w).trim();
      } else if (lines.length < 2) {
        lines.push(w);
      } else {
        lines[1] = (lines[1] + ' ' + w).trim();
      }
    });

    return lines.map(function (l) {
      return l.length > max + 2 ? l.slice(0, max + 1) + '…' : l;
    });
  }

  function labelPatch(W, H, p, name) {
    var cx = W / 2;
    var cy = H / 2;
    var lw = 212;
    var lh = 128;
    var x = cx - lw / 2;
    var y = cy - lh / 2;
    var ln = labelLines(name);
    var o = '';

    o += '<rect x="' + (x + 5) + '" y="' + (y + 7) +
      '" width="' + lw + '" height="' + lh +
      '" rx="6" fill="#000" opacity=".28"/>';

    o += '<rect x="' + x + '" y="' + y +
      '" width="' + lw + '" height="' + lh +
      '" rx="6" fill="#1f2a4d"/>';

    o += '<rect x="' + (x + 7) + '" y="' + (y + 7) +
      '" width="' + (lw - 14) + '" height="' + (lh - 14) +
      '" rx="3" fill="none" stroke="#f1e6cf" stroke-width="1.6" stroke-dasharray="5 3"/>';

    o += '<path d="M' + cx + ' ' + (y + 15) +
      'l9 9-9 9-9-9z" fill="#c58b2a"/>';

    o += '<text x="' + cx + '" y="' + (y + 52) +
      '" text-anchor="middle" font-family="Georgia,serif" font-size="11.5" font-weight="700" letter-spacing="3" fill="#e0b45a">BALAY NI ATONG</text>';

    o += '<line x1="' + (cx - 40) + '" x2="' + (cx + 40) +
      '" y1="' + (y + 60) + '" y2="' + (y + 60) +
      '" stroke="#f1e6cf" stroke-opacity=".5"/>';

    ln.forEach(function (t, i) {
      o += '<text x="' + cx + '" y="' + (y + 80 + i * 17) +
        '" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-style="italic" fill="#f6ecd6">' +
        BNA.esc(t) + '</text>';
    });

    o += '<text x="' + cx + '" y="' + (y + lh - 14) +
      '" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" letter-spacing="1.8" fill="#f1e6cf">ILOCOS · REVERSE SIDE</text>';

    return o;
  }

  BNA.art = function (seed, size, side, label) {
    var h = hash(seed);
    var famKey = familyFor(seed);
    var fam = FAMILIES[famKey];
    var W = 400;
    var H = size === 'wide' ? 300 : 400;
    var back = side === 'back';

    var p = fam.pals[(h >>> 4) % fam.pals.length].slice();

    var v = {
      a: (h >>> 3) & 15,
      b: (h >>> 7) & 15,
      c: (h >>> 11) & 15
    };

    var drawFamily = fam;

    if (back) {
      var bk = FAMILY_OF_MOTIF[BACK_PAIR[fam.motif]];
      var bf = FAMILIES[bk];
      var bp = bf.pals[((h >>> 4) + 1) % bf.pals.length];

      drawFamily = bf;
      p = [bp[1], bp[0], bp[2], bp[3]];

      v = {
        a: (h >>> 13) & 15,
        b: (h >>> 17) & 15,
        c: (h >>> 21) & 15
      };
    }

    var out = '<rect width="' + W + '" height="' + H +
      '" fill="' + p[0] + '"/>';

    out += motifSVG(drawFamily.motif, W, H, p, v);

    if (back) {
      out += labelPatch(W, H, p, label || String(seed));
    }

    [0, H - 26].forEach(function (y, n) {
      out += '<rect y="' + y + '" width="' + W +
        '" height="26" fill="' + p[0] + '"/>' +
        '<rect y="' + (y + 5) + '" width="' + W +
        '" height="4" fill="' + p[1] + '"/>' +
        '<rect y="' + (y + 12) + '" width="' + W +
        '" height="9" fill="' + (n ? p[3] : p[2]) + '"/>';
    });

    out += '<rect width="' + W + '" height="' + H +
      '" fill="url(#g)" opacity="' + (back ? '.22' : '.16') + '"/>' +
      '<rect width="' + W + '" height="' + H +
      '" fill="url(#v)"/>';

    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<pattern id="g" width="3" height="3" patternUnits="userSpaceOnUse">' +
      '<path d="M0 0h3v1H0z" fill="#000"/>' +
      '<path d="M0 0v3h1V0z" fill="#fff" opacity=".4"/>' +
      '</pattern>' +
      '<radialGradient id="v" cx=".5" cy=".5" r=".75">' +
      '<stop offset=".65" stop-color="#000" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000" stop-opacity=".22"/>' +
      '</radialGradient>' +
      '</defs>' + out + '</svg>';

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ---------- FIXED FRONT AND BACK IMAGE FUNCTIONS ---------- */

  BNA.img = function (p, size) {
    var url = p && p.image_url ? String(p.image_url).trim() : '';

    return url || BNA.art(
      p && p.name ? p.name : 'Inabel',
      size
    );
  };

  BNA.backImg = function (p) {
    var front = p && p.image_url
      ? String(p.image_url).trim()
      : '';

    var savedBack = p && p.back_image_url
      ? String(p.back_image_url).trim()
      : '';

    if (savedBack && savedBack !== front) {
      return savedBack;
    }

    var nm = p && p.name ? p.name : 'Inabel';

    return BNA.art(nm, undefined, 'back', nm);
  };

  /* ---------- product cards ---------- */
  BNA.badge = function (p) {
    if (p.stock <= 0) {
      return '<span class="badge soldout">Sold out</span>';
    }

    if (p.stock <= LOW) {
      return '<span class="badge few">Only ' + p.stock + ' left</span>';
    }

    return '';
  };

  var wmem = [];

  function readWish() {
    try {
      return JSON.parse(localStorage.getItem('bna_wish') || '[]');
    } catch (e) {
      return wmem;
    }
  }

  BNA.wish = {
    all: readWish,

    has: function (id) {
      return readWish().indexOf(id) !== -1;
    },

    toggle: function (id) {
      var w = readWish();
      var i = w.indexOf(id);

      if (i === -1) {
        w.push(id);
      } else {
        w.splice(i, 1);
      }

      wmem = w;

      try {
        localStorage.setItem('bna_wish', JSON.stringify(w));
      } catch (e) {}

      return i === -1;
    }
  };

  BNA.pmap = {};

  function catLabel(p) {
    if (!p.category) return '';

    var par = p.category.parent_id &&
      (BNA.cats || []).filter(function (c) {
        return c.id === p.category.parent_id;
      })[0];

    return par
      ? par.name + ' · ' + p.category.name
      : p.category.name;
  }

  function favCount() {
    var n = BNA.wish.all().length;

    BNA.$$('[data-fav-count]').forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  document.addEventListener('bna:wish', favCount);
  document.addEventListener('DOMContentLoaded', favCount);
  setTimeout(favCount, 0);

  BNA.card = function (p) {
    BNA.pmap[p.id] = p;

    var out = p.stock <= 0;
    var href = 'product.html?s=' + encodeURIComponent(p.slug);
    var saved = BNA.wish.has(p.id);
    var nm = BNA.esc(p.name);

    var desc = String(p.description || '').replace(/\s+/g, ' ').trim();

    if (desc.length > 130) {
      desc = desc.slice(0, 127) + '…';
    }

    /*
      FIX:
      Always render the reverse image.
      Previously, cards with an uploaded front image and no uploaded
      back image did not render the generated reverse design.
    */
    var flip =
      '<img class="alt" loading="lazy" src="' +
      BNA.esc(BNA.backImg(p)) +
      '" alt="" aria-hidden="true">' +
      '<span class="card-flip" aria-hidden="true">Back</span>';

    return '<article class="card' + (out ? ' is-soldout' : '') + '">' +

      '<div class="card-img">' +

      '<a class="card-imglink" href="' + href +
      '" tabindex="-1" aria-hidden="true">' +

      '<img class="front" loading="lazy" src="' +
      BNA.esc(BNA.img(p)) +
      '" alt="' + nm + '">' +

      flip +

      '</a>' +

      BNA.badge(p) +

      '<button type="button" class="wish' +
      (saved ? ' on' : '') +
      '" data-wish="' + BNA.esc(p.id) +
      '" aria-pressed="' + saved +
      '" aria-label="Save ' + nm +
      ' to favorites">' +
      BNA.icon('heart') +
      '</button>' +

      '<button type="button" class="card-qv" data-qv="' +
      BNA.esc(p.id) + '">' +
      BNA.icon('eye') + 'Quick view</button>' +

      '</div>' +

      '<a class="card-link" href="' + href + '">' +
      '<div class="card-body">' +
      '<p class="card-cat">' + BNA.esc(catLabel(p)) + '</p>' +
      '<h3>' + nm + '</h3>' +
      (desc ? '<p class="card-desc">' + BNA.esc(desc) + '</p>' : '') +
      '</div></a>' +

      '<div class="card-foot">' +
      '<p class="price">' + BNA.peso(p.price) + '</p>' +

      (out
        ? '<a class="card-ask" href="contact.html?about=' +
          encodeURIComponent(p.name) + '">Ask us</a>'
        : '<button type="button" class="card-add" data-quick-add="' +
          BNA.esc(p.id) + '" data-stock="' + p.stock +
          '" aria-label="Add ' + nm + ' to cart">' +
          BNA.icon('plus') +
          '<span class="lbl">Add</span></button>') +

      '</div></article>';
  };

  BNA.skeletons = function (n) {
    var s = '';

    for (var i = 0; i < (n || 8); i++) {
      s += '<div class="skel card-s" aria-hidden="true"></div>';
    }

    return s;
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-quick-add]');

    if (!b) return;

    e.preventDefault();

    var qp = BNA.pmap[b.dataset.quickAdd];

    if (BNA.addToCart(
      b.dataset.quickAdd,
      1,
      parseInt(b.dataset.stock, 10) || 0,
      qp ? BNA.defaultSize(qp) : ''
    )) {
      var lbl = b.querySelector('.lbl');
      var old = lbl ? lbl.textContent : '';

      b.classList.add('done');

      if (lbl) lbl.textContent = 'Added';

      setTimeout(function () {
        b.classList.remove('done');

        if (lbl) lbl.textContent = old;
      }, 1400);
    }
  });

  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('[data-wish]');

    if (w) {
      e.preventDefault();

      var on = BNA.wish.toggle(w.dataset.wish);

      BNA.$$('[data-wish="' + w.dataset.wish + '"]').forEach(function (b) {
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      });

      BNA.toast(
        on ? 'Saved to your favorites' : 'Removed from favorites',
        on ? 'ok' : ''
      );

      document.dispatchEvent(new CustomEvent('bna:wish'));
      return;
    }

    var q = e.target.closest && e.target.closest('[data-qv]');

    if (q) {
      e.preventDefault();
      BNA.quickView(BNA.pmap[q.dataset.qv]);
    }
  });

  /* ---------- quick view popup ---------- */
  BNA.quickView = function (p) {
    if (!p) return;

    var prev = document.activeElement;
    var out = p.stock <= 0;
    var few = !out && p.stock <= LOW;
    var esc = BNA.esc;

    var stockTxt = out
      ? 'Sold out'
      : (few ? 'Only ' + p.stock + ' left — order soon' : 'In stock');

    var desc = String(
      p.description || 'Handwoven inabel from the Ilocos Region.'
    );

    if (desc.length > 260) {
      desc = desc.slice(0, 257) + '…';
    }

    var saved = BNA.wish.has(p.id);

    var bg = document.createElement('div');
    bg.className = 'qv-bg';

    bg.innerHTML =
      '<div class="qv" role="dialog" aria-modal="true" aria-label="' +
      esc(p.name) + '">' +

      '<button type="button" class="qv-x" aria-label="Close quick view">' +
      BNA.icon('close') + '</button>' +

      '<div class="qv-media" id="qv3d"></div>' +

      '<div class="qv-info">' +
      '<p class="eyebrow">' +
      esc(p.category ? p.category.name : 'Inabel') +
      '</p>' +

      '<h2>' + esc(p.name) + '</h2>' +
      '<p class="price">' + BNA.peso(p.price) + '</p>' +

      '<p class="stock-line"><span class="dot ' +
      (out ? 'out' : few ? 'few' : '') +
      '"></span>' + stockTxt + '</p>' +

      '<p class="qv-desc">' + esc(desc) + '</p>' +

      '<div class="qv-actions">' +

      (out
        ? '<a class="btn" href="contact.html?about=' +
          encodeURIComponent(p.name) +
          '">Ask about this design</a>'
        : '<button type="button" class="btn" id="qv-add">Add to cart</button>') +

      '<button type="button" class="btn ghost" data-wish="' +
      esc(p.id) + '" aria-pressed="' + saved + '">' +
      BNA.icon('heart') + ' <span>Save</span></button>' +

      '</div>' +

      '<a class="qv-more" href="product.html?s=' +
      encodeURIComponent(p.slug) +
      '">View full details →</a>' +

      '</div></div>';

    document.body.appendChild(bg);
    document.body.classList.add('modal-open');

    BNA.viewer3d(bg.querySelector('#qv3d'), {
      front: BNA.img(p),
      back: BNA.backImg(p),
      alt: p.name
    });

    var box = bg.querySelector('.qv');
    var closeBtn = bg.querySelector('.qv-x');

    function close() {
      document.removeEventListener('keydown', onKey);
      bg.remove();
      document.body.classList.remove('modal-open');

      if (prev && prev.focus) {
        prev.focus();
      }
    }

    function onKey(e) {
      if (e.key === 'Escape') {
        close();
        return;
      }

      if (e.key !== 'Tab') return;

      var f = BNA.$$('button, a[href], [tabindex="0"]', box).filter(function (x) {
        return !x.disabled && x.offsetParent !== null;
      });

      if (!f.length) return;

      var first = f[0];
      var last = f[f.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);

    closeBtn.addEventListener('click', close);

    bg.addEventListener('click', function (e) {
      if (e.target === bg) close();
    });

    var add = bg.querySelector('#qv-add');

    if (add) {
      add.addEventListener('click', function () {
        if (BNA.addToCart(p.id, 1, p.stock, BNA.defaultSize(p))) {
          close();
        }
      });
    }

    closeBtn.focus();
  };

  /* ---------- 3D cloth viewer ---------- */
  BNA.viewer3d = function (host, o) {
    host = typeof host === 'string' ? BNA.$(host) : host;

    if (!host) return null;

    o = o || {};

    var esc = BNA.esc;
    var alt = o.alt || 'Woven inabel cloth';

    var reduce = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var hasBack = !!o.back;
    var backSrc = o.back || o.front;

    host.classList.add('v3d');

    if (o.compact) {
      host.classList.add('compact');
    }

    host.innerHTML =
      '<div class="v3d-stage" tabindex="0" role="group" aria-label="' +
      esc(alt) +
      ' — 3D view. Drag, swipe or use the arrow keys to turn it around.">' +

      '<div class="v3d-obj">' +

      '<div class="v3d-face front"><img src="' +
      esc(o.front) + '" alt="' + esc(alt) +
      '" draggable="false"></div>' +

      '<div class="v3d-face back' +
      (hasBack ? '' : ' mirror') +
      '"><img src="' + esc(backSrc) +
      '" alt="Back of ' + esc(alt) +
      '" draggable="false"></div>' +

      '<i class="v3d-edge t"></i>' +
      '<i class="v3d-edge b"></i>' +
      '<i class="v3d-edge l"></i>' +
      '<i class="v3d-edge r"></i>' +

      '</div><div class="v3d-shadow"></div></div>' +

      '<div class="v3d-ui">' +
      '<div class="v3d-seg" role="group" aria-label="Choose a view">' +

      '<button type="button" data-v="front" class="on">' +
      '<img class="th" src="' + esc(o.front) + '" alt="">Front</button>' +

      '<button type="button" data-v="side">Side</button>' +

      '<button type="button" data-v="back">' +
      '<img class="th" src="' + esc(backSrc) + '" alt="">Back</button>' +

      '</div>' +

      '<span class="v3d-hint" aria-live="polite">' +
      BNA.icon('drag') +
      '<span class="v3d-msg">Drag to turn it around</span>' +
      '</span></div>';

    var stage = host.querySelector('.v3d-stage');
    var obj = host.querySelector('.v3d-obj');
    var msg = host.querySelector('.v3d-msg');
    var btns = BNA.$$('.v3d-seg button', host);

    var ry = -22;
    var rx = 6;
    var ty = 0;
    var tx = 4;
    var dragging = false;
    var touched = false;
    var sx = 0;
    var sy = 0;
    var bty = 0;
    var btx = 0;
    var visible = true;
    var view = 'front';

    function clamp(v, a, b) {
      return Math.max(a, Math.min(b, v));
    }

    function norm(a) {
      a = a % 360;
      return a < 0 ? a + 360 : a;
    }

    function whichView() {
      var c = Math.cos(norm(ty) * Math.PI / 180);

      return c > .75 ? 'front' : c < -.75 ? 'back' : 'side';
    }

    function setView(v) {
      if (v === view) return;

      view = v;

      btns.forEach(function (b) {
        b.classList.toggle('on', b.dataset.v === v);
      });

      if (v === 'back' && !hasBack) {
        msg.textContent = 'Back view shows the reverse of the weave (preview)';
      } else if (v === 'back') {
        msg.textContent = 'This is the back of the cloth';
      } else {
        msg.textContent = 'Drag to turn it around';
      }
    }

    function go(v) {
      touched = true;
      tx = 4;

      if (v === 'front') {
        ty = Math.round(ty / 360) * 360;
      } else if (v === 'back') {
        ty = Math.round((ty - 180) / 360) * 360 + 180;
      } else {
        ty = Math.round(ty / 360) * 360 + 65;
      }
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        go(b.dataset.v);
      });
    });

    stage.addEventListener('pointerdown', function (e) {
      dragging = touched = true;

      sx = e.clientX;
      sy = e.clientY;
      bty = ty;
      btx = tx;

      try {
        stage.setPointerCapture(e.pointerId);
      } catch (x) {}
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;

      ty = bty + (e.clientX - sx) * 0.7;
      tx = clamp(btx - (e.clientY - sy) * 0.25, -22, 22);
    });

    function release() {
      if (!dragging) return;

      dragging = false;
      tx = 4;

      var n = norm(ty);
      var near180 = Math.round(n / 180) * 180;

      if (Math.abs(n - near180) < 22) {
        ty += near180 - n;
      }
    }

    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);

    stage.addEventListener('keydown', function (e) {
      var k = e.key;
      var used = true;

      if (k === 'ArrowLeft') {
        ty -= 30;
      } else if (k === 'ArrowRight') {
        ty += 30;
      } else if (k === 'ArrowUp') {
        tx = clamp(tx + 8, -22, 22);
      } else if (k === 'ArrowDown') {
        tx = clamp(tx - 8, -22, 22);
      } else if (k === 'Home') {
        go('front');
      } else if (k === 'End') {
        go('back');
      } else {
        used = false;
      }

      if (used) {
        touched = true;
        e.preventDefault();
      }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
      }).observe(host);
    }

    function frame(t) {
      if (visible && !document.hidden) {
        var sway = (!touched && !reduce)
          ? Math.sin(t / 1300) * 16
          : 0;

        var base = (!touched && !reduce) ? 0 : ty;

        ry += ((base + sway) - ry) * 0.12;
        rx += (tx - rx) * 0.12;

        obj.style.transform =
          'rotateX(' + rx.toFixed(2) +
          'deg) rotateY(' + ry.toFixed(2) + 'deg)';

        if (touched) {
          setView(whichView());
        }
      }

      requestAnimationFrame(frame);
    }

    if (reduce) {
      touched = true;
      ty = -20;
    }

    requestAnimationFrame(frame);

    return { go: go };
  };

  /* ---------- header / footer ---------- */
  var MARK =
    '<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect width="40" height="40" rx="6" fill="#1f2a4d"/>' +
    '<polygon points="20,5 35,20 20,35 5,20" fill="#a63a2b"/>' +
    '<polygon points="20,12 28,20 20,28 12,20" fill="#f1e6cf"/>' +
    '<rect x="17" y="17" width="6" height="6" transform="rotate(45 20 20)" fill="#c58b2a"/>' +
    '</svg>';

  function headerHTML() {
    return '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="announce">Handwoven <em>inabel</em> from the Ilocos Region</div>' +

      '<header class="site-header"><div class="wrap bar">' +

      '<button class="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="nav">' +
      '<span></span><span></span><span></span></button>' +

      '<a class="brand" href="index.html">' +
      MARK + '<span>' + BNA.esc(STORE) + '</span></a>' +

      '<div class="scrim" data-close-nav></div>' +

      '<nav id="nav" class="main-nav" aria-label="Main">' +

      '<form class="search search-m" action="shop.html" role="search">' +
      '<input type="search" name="q" placeholder="Search designs" aria-label="Search designs">' +
      '<button aria-label="Search">' + BNA.icon('search') + '</button></form>' +

      '<a href="index.html" data-nav="home">Home</a>' +
      '<a href="shop.html" data-nav="shop">Shop</a>' +
      '<a href="about.html" data-nav="about">About Us</a>' +
      '<a href="faq.html" data-nav="faq">FAQ</a>' +
      '<a href="contact.html" data-nav="contact">Inquiries</a>' +

      '</nav>' +

      '<form class="search" action="shop.html" role="search">' +
      '<input type="search" name="q" placeholder="Search designs" aria-label="Search designs">' +
      '<button aria-label="Search">' + BNA.icon('search') + '</button></form>' +

      '<button type="button" class="theme-toggle" data-theme-toggle>' +
      '<span class="tt-ico" aria-hidden="true">☾</span>' +
      '<span class="tt-lbl">Dark</span></button>' +

      '<a class="icon-link" href="account.html" id="acct-link" aria-label="Account" title="Account">' +
      BNA.icon('user') + '<span class="lbl" id="acct-label">Log in</span></a>' +

      '<a class="icon-link cart-link fav-link" href="shop.html?saved=1" aria-label="My favorites" title="My favorites">' +
      BNA.icon('heart') + '<span class="lbl">Favorites</span><b data-fav-count hidden>0</b></a>' +

      '<a class="icon-link cart-link" href="cart.html" aria-label="Cart">' +
      BNA.icon('bag') + '<span class="lbl">Cart</span><b data-cart-count hidden>0</b></a>' +

      '</div><div class="weave" aria-hidden="true"></div></header>' +

      '<div id="setup-banner" class="setup" hidden></div>';
  }

  function footerHTML() {
    return '<footer class="site-footer">' +
      '<div class="weave" aria-hidden="true"></div>' +

      '<div class="wrap foot">' +

      '<div><a class="brand light" href="index.html">' +
      MARK + '<span>' + BNA.esc(STORE) + '</span></a>' +

      '<p class="muted">Handwoven Ilocano textiles, made on wooden looms by weavers who keep the inabel tradition alive.</p></div>' +

      '<div><h4>Shop</h4>' +
      '<a href="shop.html">All products</a>' +
      '<a href="shop.html?c=bed-cover">Bed Cover</a>' +
      '<a href="shop.html?c=blanket">Blanket</a>' +
      '<a href="shop.html?c=wear-abel">Wear Abel</a></div>' +

      '<div><h4>Help</h4>' +
      '<a href="about.html">About us</a>' +
      '<a href="faq.html">FAQ</a>' +
      '<a href="contact.html">Inquiries</a>' +
      '<a href="account.html">My account</a></div>' +

      '<div><h4>Team</h4><a href="admin.html">Staff &amp; owner login</a></div>' +

      '</div>' +

      '<div class="wrap legal">© ' +
      new Date().getFullYear() + ' ' +
      BNA.esc(STORE) +
      '</div></footer>';
  }

  BNA.mountChrome = function (active) {
    var h = document.getElementById('site-header');
    var f = document.getElementById('site-footer');

    if (h) h.outerHTML = headerHTML();
    if (f) f.outerHTML = footerHTML();

    BNA.$$('[data-nav]').forEach(function (a) {
      if (a.dataset.nav === active) {
        a.classList.add('active');
      }
    });

    var btn = BNA.$('.menu-btn');
    var nav = BNA.$('#nav');

    function setNav(open) {
      if (!btn || !nav) return;

      nav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);

      btn.setAttribute('aria-expanded', open);
      btn.setAttribute(
        'aria-label',
        open ? 'Close menu' : 'Open menu'
      );
    }

    if (btn && nav) {
      btn.addEventListener('click', function () {
        setNav(!nav.classList.contains('open'));
      });

      var scrim = BNA.$('[data-close-nav]');

      if (scrim) {
        scrim.addEventListener('click', function () {
          setNav(false);
        });
      }

      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          setNav(false);
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          setNav(false);
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 1140) {
          setNav(false);
        }
      });
    }

    BNA.updateCartCount();
    BNA.theme.set(BNA.theme.get());

    if (!BNA.live) {
      var b = BNA.$('#setup-banner');

      if (b) {
        b.hidden = false;

        b.innerHTML =
          '<div class="wrap">Preview mode — showing sample products. Add your Supabase URL and anon key in <code>js/config.js</code> to turn on checkout, accounts and the inventory system.</div>';
      }
    }

    if (typeof BNA.getCategories === 'function') {
      BNA.getCategories()
        .then(function (cats) {
          BNA.cats = cats;
        })
        .catch(function () {});
    }

    if (BNA.live && BNA.auth && BNA.auth.profile) {
      BNA.auth.profile().then(function (p) {
        if (!p) return;

        var full = p.full_name || p.email || 'Account';

        var short = p.full_name
          ? p.full_name.split(' ')[0]
          : (p.email ? p.email.split('@')[0] : 'Account');

        var link = BNA.$('#acct-link');
        var label = BNA.$('#acct-label');

        if (label) {
          label.textContent = short;
        }

        if (link) {
          link.title = full;
          link.setAttribute('aria-label', 'Account: ' + full);
        }
      }).catch(function () {});
    }
  };

})();
