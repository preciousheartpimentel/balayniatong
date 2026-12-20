/* ===== Home page ===== */
.home.reveal-on [data-reveal] { opacity: 0; transform: translateY(22px); transition: opacity .6s var(--ease, ease), transform .6s var(--ease, ease); transition-delay: calc(var(--i, 0) * 70ms); }
.home.reveal-on [data-reveal].in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .home.reveal-on [data-reveal] { opacity: 1; transform: none; transition: none; } }
.home .block .sec-head, .home .tile, .home .step { animation: none; }

/* hero */
.hm-hero { position: relative; background:
  radial-gradient(800px 420px at 85% 10%, rgba(197,139,42,.18), transparent 60%),
  radial-gradient(700px 400px at 0% 100%, rgba(166,58,43,.10), transparent 60%), var(--cream); }
.hm-hero::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background-image: linear-gradient(45deg, transparent 47%, rgba(31,42,77,.06) 48% 52%, transparent 53%), linear-gradient(-45deg, transparent 47%, rgba(31,42,77,.06) 48% 52%, transparent 53%);
  background-size: 34px 34px; -webkit-mask-image: linear-gradient(90deg, transparent 35%, #000 100%); mask-image: linear-gradient(90deg, transparent 35%, #000 100%); }
.hm-hero .wrap { position: relative; padding: 4.2rem 0 4.6rem; }
.hm-hero h1 { font-size: clamp(2.5rem, 5.2vw, 4.1rem); line-height: 1.04; letter-spacing: -.02em; }
.hm-eyebrow { display: inline-flex; align-items: center; gap: .6rem; padding: .35rem .9rem; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); margin-bottom: 1.3rem; }
.hm-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--red); box-shadow: 0 0 0 0 rgba(166,58,43,.5); animation: hmPulse 2s infinite; }
@keyframes hmPulse { 70% { box-shadow: 0 0 0 9px rgba(166,58,43,0); } 100% { box-shadow: 0 0 0 0 rgba(166,58,43,0); } }
.hm-art { position: relative; }
@media (prefers-reduced-motion: reduce) { .hm-dot { animation: none !important; } }

/* collections: bento */
.hm-bento { display: grid; gap: 1rem; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 190px; grid-auto-flow: dense; }
.hm-tile { position: relative; overflow: hidden; border-radius: 16px; color: #fff; text-decoration: none; display: flex; align-items: flex-end; border: 1px solid rgba(0,0,0,.08); box-shadow: var(--shadow); transition: transform .3s, box-shadow .3s; }
.hm-tile.big { grid-column: span 2; grid-row: span 2; }
.hm-tile.fill { grid-column: span 2; }
.hm-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .6s; }
.hm-tile::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 35%, rgba(20,16,12,.82)); }
.hm-tile:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
.hm-tile:hover img { transform: scale(1.08); }
.hm-tile-txt { position: relative; z-index: 1; padding: 1.1rem 1.2rem; display: grid; }
.hm-tile-txt b { font-family: var(--display); font-size: 1.3rem; font-weight: 600; }
.hm-tile.big .hm-tile-txt b { font-size: 2rem; }
.hm-tile-txt small { opacity: .85; font-size: .82rem; }
.hm-go { position: absolute; z-index: 1; top: 14px; right: 14px; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: rgba(255,255,255,.92); color: #1f2a4d; font-style: normal; font-weight: 800; opacity: 0; transform: translate(-6px, 6px); transition: opacity .25s, transform .25s; }
.hm-tile:hover .hm-go, .hm-tile:focus-visible .hm-go { opacity: 1; transform: none; }
@media (hover: none) { .hm-go { opacity: 1; transform: none; } }

/* patterns */
.hm-patterns { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.1rem; }
.hm-pat { display: flex; flex-direction: column; text-decoration: none; color: inherit; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; overflow: hidden; transition: transform .3s, box-shadow .3s, border-color .3s; }
.hm-pat:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); border-color: var(--ochre); }
.hm-pat img { width: 100%; aspect-ratio: 16/10; object-fit: cover; transition: transform .6s; }
.hm-pat:hover img { transform: scale(1.05); }
.hm-pat { overflow: hidden; }
.hm-pat > div { padding: 1.1rem 1.2rem 1.3rem; display: grid; gap: .3rem; background: var(--surface); position: relative; }
.hm-pat h3 { margin: 0; font-size: 1.3rem; }
.hm-pat p { margin: 0; color: var(--muted); font-size: .92rem; }
.hm-pat span { margin-top: .5rem; font-weight: 700; font-size: .88rem; color: var(--red); }

/* story */
.hm-story-img { position: relative; }
.hm-story-img::before { content: ""; position: absolute; inset: 18px -18px -18px 18px; border: 2px solid var(--ochre); border-radius: var(--radius); z-index: 0; }
.hm-story-img img { position: relative; z-index: 1; box-shadow: var(--shadow-lg); }
.hm-badge { position: absolute; z-index: 2; left: -14px; bottom: 28px; background: var(--navy); color: #f2eadc; padding: .7rem 1rem; border-radius: 12px; box-shadow: var(--shadow-lg); font-size: .88rem; max-width: 220px; }
.hm-badge b { font-family: var(--display); color: var(--ochre); font-size: 1.2rem; }

/* steps */
.hm-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.4rem; position: relative; }
.hm-steps::before { content: ""; position: absolute; top: 46px; left: 16%; right: 16%; border-top: 2px dashed var(--line); }
.hm-step { position: relative; text-align: center; padding: 1.4rem 1.3rem 1.6rem; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; transition: transform .3s, box-shadow .3s; }
.hm-step:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
.hm-ico { position: relative; z-index: 1; display: grid; place-items: center; width: 56px; height: 56px; margin: 0 auto .9rem; border-radius: 50%; background: var(--red); color: #fff; box-shadow: 0 0 0 6px var(--paper); }
.hm-ico svg.i { width: 26px; height: 26px; stroke: currentColor; fill: none; stroke-width: 1.8; }
.hm-step h3 { margin: 0 0 .4rem; }
.hm-step p { margin: 0; }

/* closing call to action */
.hm-cta { background: var(--navy); color: #f2eadc; position: relative; overflow: hidden; }
.hm-cta::before { content: ""; position: absolute; inset: 0; opacity: .35; background-image: linear-gradient(45deg, transparent 47%, rgba(197,139,42,.35) 48% 52%, transparent 53%), linear-gradient(-45deg, transparent 47%, rgba(197,139,42,.35) 48% 52%, transparent 53%); background-size: 40px 40px; -webkit-mask-image: linear-gradient(90deg, #000, transparent 70%); mask-image: linear-gradient(90deg, #000, transparent 70%); }
.hm-cta .wrap { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 2rem; padding: 3.6rem 0; flex-wrap: wrap; }
.hm-cta h2 { color: #fff; max-width: 22em; margin: 0 0 .5rem; }
.hm-cta p { margin: 0; color: rgba(242,234,220,.85); }
.hm-cta .eyebrow { color: var(--ochre); }
.hm-cta-btn { background: var(--ochre); color: #231a08; }
.hm-cta-btn:hover { background: #d89c36; }

/* dark mode */
:root[data-theme="dark"] .hm-hero { background: radial-gradient(800px 420px at 85% 10%, rgba(197,139,42,.12), transparent 60%), #20211f; }
:root[data-theme="dark"] .hm-cta { background: #1b2342; }
:root[data-theme="dark"] .hm-ico { box-shadow: 0 0 0 6px var(--paper); }
:root[data-theme="dark"] .hm-badge { background: #1b2342; }
:root[data-theme="dark"] .hm-pat span { color: #ec8b79; }

/* tablet & phone */
@media (max-width: 960px) {
  .hm-bento { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 170px; }
  .hm-patterns { grid-template-columns: repeat(2, 1fr); }
    .hm-steps { grid-template-columns: 1fr; }
  .hm-steps::before { display: none; }
  .hm-story-img { margin: 0 18px 18px 0; }
}
@media (max-width: 560px) {
  .hm-hero .wrap { padding: 2.2rem 0 2.6rem; }
        .hm-bento { grid-auto-rows: 150px; gap: .7rem; }
  .hm-tile.big { grid-column: span 2; grid-row: span 1; }
  .hm-tile.big .hm-tile-txt b { font-size: 1.5rem; }
  .hm-patterns { grid-template-columns: 1fr 1fr; gap: .7rem; }
  .hm-pat > div { padding: .8rem .85rem 1rem; } .hm-pat p { font-size: .82rem; }
    .hm-cta .wrap { padding: 2.6rem 0; } .hm-cta-btn { width: 100%; text-align: center; }
}

/* ===== tidy-up: calmer, more readable, fits one screen ===== */
.hm-hero .wrap { padding: 2.2rem 0 2.8rem; gap: 2.5rem; }
.hm-hero h1 { font-size: clamp(2.3rem, 4.4vw, 3.5rem); margin-bottom: 1rem; }
.hm-hero .lead { font-size: 1.08rem; margin-bottom: 1.6rem; }
.hm-art { width: 100%; max-width: 440px; margin-left: auto; }
.home section.block { padding: 3.4rem 0; }
.home .sec-head { margin-bottom: 1.4rem; }
.home .sec-head h2 { font-size: clamp(1.6rem, 2.6vw, 2.1rem); }

/* collection tiles: quieter artwork, label sits on a clear panel */
.hm-bento { grid-auto-rows: 176px; gap: .9rem; }
.hm-tile img { filter: saturate(.82) brightness(.9); }
.hm-tile::after { background: linear-gradient(180deg, transparent 45%, rgba(16,14,24,.55)); }
.hm-tile-txt { position: absolute; left: .75rem; right: .75rem; bottom: .75rem; padding: .55rem .85rem; border-radius: 10px; background: rgba(251,247,238,.94); color: #241f1a; box-shadow: 0 2px 10px rgba(0,0,0,.18); display: flex; align-items: baseline; justify-content: space-between; gap: .6rem; }
.hm-tile-txt b { font-size: 1.05rem; color: #241f1a; }
.hm-tile.big .hm-tile-txt b { font-size: 1.35rem; }
.hm-tile-txt small { opacity: 1; color: #6f655a; white-space: nowrap; }
.hm-tile.big .hm-tile-txt { padding: .75rem 1.1rem; }
:root[data-theme="dark"] .hm-tile-txt { background: rgba(34,35,33,.94); }
:root[data-theme="dark"] .hm-tile-txt b { color: #f2eadc; }
:root[data-theme="dark"] .hm-tile-txt small { color: #b8ad9e; }

/* pattern cards: same calm treatment */
.hm-pat img { filter: saturate(.85); aspect-ratio: 16/9; }

@media (max-width: 960px) {
  .hm-bento { grid-auto-rows: 150px; }
  .hm-art { margin-inline: auto; }
}
@media (max-width: 560px) {
  .hm-hero .cta-row { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; }
  .hm-hero .cta-row .btn { width: 100%; padding-inline: .6rem; text-align: center; }
  .home section.block { padding: 2.4rem 0; }
  .hm-bento { grid-auto-rows: 130px; gap: .6rem; }
  .hm-tile-txt { left: .5rem; right: .5rem; bottom: .5rem; padding: .4rem .65rem; }
  .hm-tile-txt b { font-size: .92rem; } .hm-tile.big .hm-tile-txt b { font-size: 1.1rem; }
  .hm-tile-txt small { font-size: .72rem; }
  .hm-go { display: none; }
}

/* if an older home.js is still cached, its tiles still fit the grid */
.hm-bento > .tile { aspect-ratio: auto; height: 100%; }

/* ===== final polish ===== */
.hm-hero { border-bottom: 3px solid var(--ochre); }
/* closing banner sits directly on the footer: no cream strip between them */
main.home ~ .site-footer { margin-top: 0; }
.hm-cta .wrap { padding: 3.2rem 0; gap: 2.5rem; }
.hm-cta .eyebrow { margin: 0 0 .7rem; }
.hm-cta h2 { max-width: 28em; margin: 0 0 .6rem; text-wrap: balance; line-height: 1.15; }
.hm-cta p { max-width: 38em; }
.hm-cta-btn { flex: none; box-shadow: 0 8px 20px rgba(0,0,0,.25); }
.hm-pat > div { gap: .35rem; }
.home .eyebrow { margin-bottom: .55rem; }
@media (max-width: 700px) { .hm-cta .wrap { flex-direction: column; align-items: flex-start; } .hm-cta-btn { width: 100%; text-align: center; } }


/* ===== UI refinements (links, collection tiles, pattern cards) ===== */

/* section links: "View all products →", "See everything →", "Browse by pattern →" become pill buttons */
.home .sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.home .sec-head .link-btn { display: inline-flex; align-items: center; gap: .45rem; padding: .6rem 1.15rem; border: 1.5px solid var(--navy); border-radius: 999px; color: var(--navy); font-weight: 600; font-size: .92rem; line-height: 1; text-decoration: none; white-space: nowrap; transition: background .2s, color .2s, transform .2s; }
.home .sec-head .link-btn:hover, .home .sec-head .link-btn:focus-visible { background: var(--navy); color: #fff; transform: translateX(3px); }
.home .sec-head .link-btn:focus-visible { outline: 3px solid rgba(166,58,43,.4); outline-offset: 3px; }
:root[data-theme="dark"] .home .sec-head .link-btn { border-color: #ec8b79; color: #ec8b79; }
:root[data-theme="dark"] .home .sec-head .link-btn:hover { background: #ec8b79; color: #1b1a18; }

/* collection tiles: livelier artwork, crisp label panel, count as a small badge */
.hm-tile { border-radius: 18px; }
.hm-tile img { filter: saturate(1.05) brightness(1); }
.hm-tile::after { background: linear-gradient(180deg, transparent 50%, rgba(16,14,24,.45)); }
.hm-tile-txt { left: .7rem; right: .7rem; bottom: .7rem; padding: .6rem .75rem .6rem 1rem; border-radius: 12px; background: #fbf7ee; border: 1px solid rgba(31,42,77,.08); box-shadow: 0 4px 14px rgba(0,0,0,.2); align-items: center; }
.hm-tile-txt b { font-size: 1.1rem; line-height: 1.2; letter-spacing: -.005em; }
.hm-tile.big .hm-tile-txt b { font-size: 1.45rem; }
.hm-tile-txt small { padding: .22rem .6rem; border-radius: 999px; background: rgba(31,42,77,.08); color: #1f2a4d; font-weight: 600; font-size: .75rem; line-height: 1.2; }
.hm-go { background: #a63a2b; color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,.25); }
:root[data-theme="dark"] .hm-tile-txt { background: #26272a; border-color: rgba(255,255,255,.08); }
:root[data-theme="dark"] .hm-tile-txt small { background: rgba(255,255,255,.1); color: #f2eadc; }

/* pattern cards: "See designs →" becomes a pill that fills on hover */
.hm-pat span { align-self: flex-start; display: inline-flex; align-items: center; gap: .3rem; margin-top: .7rem; padding: .5rem 1rem; border-radius: 999px; background: rgba(166,58,43,.1); color: var(--red); font-weight: 700; font-size: .85rem; line-height: 1; transition: background .2s, color .2s, padding .2s; }
.hm-pat:hover span, .hm-pat:focus-visible span { background: var(--red); color: #fff; padding-right: 1.25rem; }
.hm-pat:focus-visible, .hm-tile:focus-visible { outline: 3px solid rgba(166,58,43,.5); outline-offset: 3px; }
:root[data-theme="dark"] .hm-pat span { background: rgba(236,139,121,.14); color: #ec8b79; }
:root[data-theme="dark"] .hm-pat:hover span { background: #ec8b79; color: #1b1a18; }

@media (max-width: 560px) {
  .home .sec-head .link-btn { padding: .5rem .9rem; font-size: .85rem; }
  .hm-tile-txt { padding: .4rem .5rem .4rem .7rem; }
  .hm-tile-txt small { padding: .15rem .45rem; font-size: .68rem; }
  .hm-pat span { padding: .42rem .8rem; font-size: .8rem; }
}
