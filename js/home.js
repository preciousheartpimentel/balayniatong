
/* ==========================================
   BALAY NI ATONG - MAIN HOMEPAGE
   Supabase products + category images
========================================== */
(function () {
  'use strict';

  var BNA = window.BNA;

  if (!BNA) {
    console.error('Balay ni Atong UI is not loaded.');
    return;
  }

  var $ = function (selector) {
    return document.querySelector(selector);
  };

  function esc(value) {
    return BNA.esc(value == null ? '' : value);
  }

  function fallbackArt(label, size) {
    return BNA.art(label || 'Balay ni Atong textile', size || 'square');
  }

  function image(url, alt, className) {
    var src = url || fallbackArt(alt, 'square');

    return '<img class="' + (className || '') +
      '" src="' + esc(src) +
      '" alt="' + esc(alt || 'Textile design') +
      '" loading="lazy" onerror="this.onerror=null;this.src=\'' +
      esc(fallbackArt(alt, 'square')) + '\'">';
  }

  function loadHero() {
    var hero = $('#hero-3d');
    if (!hero) return;

    if (typeof BNA.viewer3d === 'function') {
      hero.innerHTML = '';
      BNA.viewer3d(hero, {
        front: fallbackArt('Balay ni Atong hero front', 'wide'),
        back: fallbackArt('Balay ni Atong hero back', 'wide')
      });
    } else {
      hero.innerHTML = image(
        null,
        'Balay ni Atong textile collection',
        'hm-hero-image'
      );
    }
  }

  async function loadProducts() {
    var grid = $('#latest');
    if (!grid) return;

    try {
      var products = await BNA.getProducts();

      products = (products || []).filter(function (p) {
        return p.is_active !== false;
      });

      products = products.slice(0, 4);

      if (!products.length) {
        grid.innerHTML =
          '<p class="muted">No featured products available yet.</p>';
        return;
      }

      grid.innerHTML = products.map(function (p) {
        return typeof BNA.card === 'function'
          ? BNA.card(p)
          : '<article class="product-card">' +
              image(p.image_url, p.name, 'product-image') +
              '<h3>' + esc(p.name) + '</h3>' +
              '<p>' + esc(BNA.peso(p.price)) + '</p>' +
            '</article>';
      }).join('');

    } catch (error) {
      console.error('Homepage products failed to load:', error);
      grid.innerHTML =
        '<p class="muted">Products could not be loaded. Please try again.</p>';
    }
  }

  async function loadCategories() {
    var tiles = $('#tiles');
    if (!tiles) return;

    try {
      var categories = await BNA.getCategories();

      if (!categories || !categories.length) {
        tiles.innerHTML =
          '<p class="muted">Explore our textile collections.</p>';
        return;
      }

      tiles.innerHTML = categories.slice(0, 6).map(function (cat) {
        var artwork = fallbackArt(cat.name, 'square');

        return '<a class="hm-tile" href="shop.html?category=' +
          encodeURIComponent(cat.slug || cat.id) + '">' +
          '<img src="' + esc(artwork) +
          '" alt="' + esc(cat.name) + '" loading="lazy">' +
          '<span>' + esc(cat.name) + '</span>' +
          '</a>';
      }).join('');

    } catch (error) {
      console.error('Homepage categories failed to load:', error);
      tiles.innerHTML =
        '<p class="muted">Categories could not be loaded.</p>';
    }
  }

  function loadPatterns() {
    var container = $('#hm-patterns');
    if (!container) return;

    var patterns = [
      'Traditional Filipino textile',
      'Geometric woven textile',
      'Elegant floral textile',
      'Modern woven pattern'
    ];

    container.innerHTML = patterns.map(function (name) {
      return '<a class="hm-pat" href="shop.html">' +
        '<img src="' + esc(fallbackArt(name, 'square')) +
        '" alt="' + esc(name) + '" loading="lazy">' +
        '<span>' + esc(name) + '</span>' +
        '</a>';
    }).join('');
  }

  function loadStoryImage() {
    var story = $('#story-img');
    if (!story) return;

    story.src = fallbackArt('Balay ni Atong textile collection', 'wide');
    story.onerror = function () {
      this.onerror = null;
      this.src = fallbackArt('Balay ni Atong', 'wide');
    };
  }

  function start() {
    loadHero();
    loadStoryImage();
    loadPatterns();

    loadCategories();
    loadProducts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

})();
