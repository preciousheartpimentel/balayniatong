/* Sample catalogue. Used (1) as read-only preview data when Supabase is not configured,
   and (2) by tools/make-seed.js to generate supabase/seed.sql. Prices/stock are SAMPLE values. */
window.BNA_DEMO = {
  categories: [
    { slug: 'bed-cover', name: 'Bed Cover', parent: null, sort: 1 },
    { slug: 'bed-cover-single', name: 'Single', parent: 'bed-cover', sort: 1 },
    { slug: 'bed-cover-full', name: 'Full', parent: 'bed-cover', sort: 2 },
    { slug: 'bed-cover-queen', name: 'Queen', parent: 'bed-cover', sort: 3 },
    { slug: 'bed-cover-king', name: 'King', parent: 'bed-cover', sort: 4 },
    { slug: 'bed-cover-art', name: 'Art', parent: 'bed-cover', sort: 5 },

    { slug: 'blanket', name: 'Blanket', parent: null, sort: 2 },
    { slug: 'blanket-single', name: 'Single', parent: 'blanket', sort: 1 },
    { slug: 'blanket-full', name: 'Full', parent: 'blanket', sort: 2 },
    { slug: 'blanket-queen', name: 'Queen', parent: 'blanket', sort: 3 },
    { slug: 'blanket-king', name: 'King', parent: 'blanket', sort: 4 },
    { slug: 'blanket-baby', name: 'Baby Blanket', parent: 'blanket', sort: 5 },
    { slug: 'blanket-travel', name: 'Travel Blanket', parent: 'blanket', sort: 6 },
    { slug: 'blanket-throw', name: 'Throw', parent: 'blanket', sort: 7 },

    { slug: 'pillow-cover', name: 'Pillow Cover', parent: null, sort: 3 },
    { slug: 'pillow-16x16', name: '16 x 16', parent: 'pillow-cover', sort: 1 },
    { slug: 'pillow-14x20', name: '14 x 20', parent: 'pillow-cover', sort: 2 },
    { slug: 'pillow-18x18', name: '18 x 18', parent: 'pillow-cover', sort: 3 },
    { slug: 'pillow-20x20', name: '20 x 20', parent: 'pillow-cover', sort: 4 },
    { slug: 'pillow-24x24', name: '24 x 24', parent: 'pillow-cover', sort: 5 },

    { slug: 'bed-runner', name: 'Bed Runner', parent: null, sort: 4 },
    { slug: 'bed-runner-single', name: 'Single', parent: 'bed-runner', sort: 1 },
    { slug: 'bed-runner-queen', name: 'Queen', parent: 'bed-runner', sort: 2 },
    { slug: 'bed-runner-king', name: 'King', parent: 'bed-runner', sort: 3 },

    { slug: 'home-abel', name: 'Home Abel', parent: null, sort: 5 },
    { slug: 'home-apron', name: 'Apron', parent: 'home-abel', sort: 1 },
    { slug: 'home-bread-napkins', name: 'Bread Napkins', parent: 'home-abel', sort: 2 },
    { slug: 'home-placemats', name: 'Placemats', parent: 'home-abel', sort: 3 },
    { slug: 'home-rug', name: 'Rug', parent: 'home-abel', sort: 4 },
    { slug: 'home-table-napkins', name: 'Table Napkins', parent: 'home-abel', sort: 5 },
    { slug: 'home-table-runner', name: 'Table Runner', parent: 'home-abel', sort: 6 },

    { slug: 'wear-abel', name: 'Wear Abel', parent: null, sort: 6 },
    { slug: 'wear-cawes', name: 'Cawes / Scarf', parent: 'wear-abel', sort: 1 },
    { slug: 'wear-balabal', name: 'Balabal', parent: 'wear-abel', sort: 2 },
    { slug: 'wear-skirt', name: 'Skirt', parent: 'wear-abel', sort: 3 },
    { slug: 'wear-tapis', name: 'Tapis', parent: 'wear-abel', sort: 4 },
    { slug: 'wear-pants', name: 'Pants', parent: 'wear-abel', sort: 5 },
    { slug: 'wear-panuelo', name: 'Panuelo', parent: 'wear-abel', sort: 6 },
    { slug: 'wear-clothing', name: 'Clothing', parent: 'wear-abel', sort: 7 },
    { slug: 'wear-bucket-hat', name: 'Bucket Hat', parent: 'wear-abel', sort: 8 },

    { slug: 'silk', name: 'Silk', parent: null, sort: 7 },
    { slug: 'silk-shawl', name: 'Shawl', parent: 'silk', sort: 1 },
    { slug: 'silk-panuelo', name: 'Panuelo', parent: 'silk', sort: 2 },
    { slug: 'silk-wrap-skirt', name: 'Wrap Around Skirt', parent: 'silk', sort: 3 },
    { slug: 'silk-bag', name: 'Bag', parent: 'silk', sort: 4 },

    { slug: 'novelty-items', name: 'Novelty Items', parent: null, sort: 8 },
    { slug: 'novelty-bag', name: 'Bag', parent: 'novelty-items', sort: 1 },
    { slug: 'novelty-stuffed', name: 'Stuffed Animals', parent: 'novelty-items', sort: 2 },
    { slug: 'novelty-christmas', name: 'Christmas', parent: 'novelty-items', sort: 3 }
  ],
  products: [
    { name: 'Binakul Queen Bed Cover', cat: 'bed-cover-queen', price: 6800, stock: 4, sold: 11, desc: 'Hand-woven in the swirling binakul pattern, said to ward off evil spirits. Cotton, loomed on a traditional wooden loom.' },
    { name: 'Kusikos Queen Bed Cover', cat: 'bed-cover-queen', price: 7200, stock: 0, sold: 14, desc: 'The spiral kusikos design in deep indigo and cream. Currently sold out; made to order on request.' },
    { name: 'Inuritan King Bed Cover', cat: 'bed-cover-king', price: 8900, stock: 2, sold: 6, desc: 'Inuritan weave with bold geometric stripes. Generous king size.' },
    { name: 'Sinan-sabong Full Bed Cover', cat: 'bed-cover-full', price: 5900, stock: 3, sold: 5, desc: 'Flower-motif sinan-sabong pattern in warm earth tones.' },
    { name: 'Inabel Wall Art Panel', cat: 'bed-cover-art', price: 3400, stock: 1, sold: 2, desc: 'A framed-ready inabel panel for walls and gallery displays.' },

    { name: 'Binakul Throw Blanket', cat: 'blanket-throw', price: 2850, stock: 9, sold: 18, desc: 'A light throw for the sofa or the foot of the bed.' },
    { name: 'Kusikos Baby Blanket', cat: 'blanket-baby', price: 1650, stock: 0, sold: 21, desc: 'Soft, washed cotton baby blanket. Best seller — currently sold out.' },
    { name: 'Travel Blanket in Sinan-sabong', cat: 'blanket-travel', price: 1950, stock: 7, sold: 9, desc: 'Compact blanket sized for flights and road trips.' },

    { name: 'Binakul Pillow Cover 18 x 18', cat: 'pillow-18x18', price: 780, stock: 15, sold: 32, desc: 'Square cushion cover with zipper closure.' },
    { name: 'Inuritan Pillow Cover 14 x 20', cat: 'pillow-14x20', price: 820, stock: 6, sold: 12, desc: 'Lumbar-size cover in bold stripes.' },
    { name: 'Kusikos Pillow Cover 20 x 20', cat: 'pillow-20x20', price: 880, stock: 0, sold: 16, desc: 'Spiral kusikos motif. Sold out — restock in progress.' },

    { name: 'Binakul Bed Runner Queen', cat: 'bed-runner-queen', price: 2600, stock: 5, sold: 7, desc: 'Finishes the foot of a queen bed.' },

    { name: 'Inabel Table Runner', cat: 'home-table-runner', price: 1450, stock: 11, sold: 19, desc: 'Dress the dining table with a hand-woven runner.' },
    { name: 'Placemat Set of 4', cat: 'home-placemats', price: 1100, stock: 8, sold: 13, desc: 'Four matching placemats in assorted traditional patterns.' },
    { name: 'Table Napkins Set of 6', cat: 'home-table-napkins', price: 980, stock: 0, sold: 10, desc: 'Cotton napkins with woven border. Sold out.' },
    { name: 'Weaver\u2019s Apron', cat: 'home-apron', price: 1350, stock: 6, sold: 4, desc: 'Sturdy kitchen apron in inabel cotton.' },
    { name: 'Inabel Floor Rug', cat: 'home-rug', price: 2400, stock: 3, sold: 3, desc: 'Thick woven rug made from recycled cotton strips.' },

    { name: 'Cawes Scarf in Indigo', cat: 'wear-cawes', price: 1250, stock: 12, sold: 22, desc: 'Lightweight scarf with fringed ends.' },
    { name: 'Balabal Shawl', cat: 'wear-balabal', price: 1850, stock: 4, sold: 8, desc: 'Traditional balabal shoulder cloth.' },
    { name: 'Tapis Wrap Skirt', cat: 'wear-tapis', price: 2100, stock: 2, sold: 5, desc: 'Adjustable wrap skirt in woven cotton.' },
    { name: 'Woven Bucket Hat', cat: 'wear-bucket-hat', price: 950, stock: 0, sold: 17, desc: 'Reversible bucket hat. Sold out.' },

    { name: 'Silk Shawl in Ochre', cat: 'silk-shawl', price: 4200, stock: 3, sold: 4, desc: 'Silk blend shawl with a soft drape.' },
    { name: 'Silk Panuelo', cat: 'silk-panuelo', price: 3600, stock: 2, sold: 3, desc: 'A silk panuelo to wear over a terno or a blouse.' },

    { name: 'Inabel Tote Bag', cat: 'novelty-bag', price: 1150, stock: 10, sold: 15, desc: 'Reinforced handles, lined interior.' },
    { name: 'Woven Stuffed Carabao', cat: 'novelty-stuffed', price: 650, stock: 5, sold: 9, desc: 'A soft toy carabao stitched from inabel offcuts.' },
    { name: 'Christmas Ornament Set', cat: 'novelty-christmas', price: 520, stock: 20, sold: 6, desc: 'Set of six woven ornaments.' }
  ]
};
