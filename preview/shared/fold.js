// shared/fold.js — every menu can be put away.
// Each panel registered here gets a × that folds it down to a small tab in its corner (click the tab to open it again).
// On a phone they start folded, and a tap on the map folds them all. Used by both views (solar-system/ and milky-way/).
(function () {
  const phone = matchMedia('(max-width: 760px), (max-height: 620px)');
  const items = [];
  const css = document.createElement('style');
  css.textContent = [
    '.uas-fold { display: block; position: absolute; top: 3px; right: 5px; z-index: 3; width: 28px; height: 28px; border: 0; background: none; color: rgba(236,228,206,0.6); font: 19px/28px Georgia, serif; cursor: pointer; padding: 0; }',
    '.uas-fold:hover, .uas-fold:focus-visible { color: #ffcf6e; outline: none; }',
    '.uas-tab { display: none; }',
    '.uas-foldable-pad { padding-top: 34px !important; }',
    '.uas-folded.uas-folded { padding: 0 !important; width: auto !important; min-width: 0 !important; max-height: none !important; overflow: visible !important; }',
    '.uas-folded > :not(.uas-tab) { display: none !important; }',
    '.uas-folded > .uas-tab { display: block; border: 0; background: none; color: #f3e7c6; font: italic 15px "IM Fell English", Georgia, serif; letter-spacing: 0.02em; padding: 8px 14px; cursor: pointer; white-space: nowrap; max-width: 62vw; overflow: hidden; text-overflow: ellipsis; }',
    '.uas-folded > .uas-tab:hover, .uas-folded > .uas-tab:focus-visible { color: #ffcf6e; outline: none; }',
    '.uas-home { right: 16px; bottom: 62px; z-index: 3; box-sizing: border-box; width: 42px; height: 42px; padding: 0; display: flex; align-items: center; justify-content: center; color: #f3e7c6; cursor: pointer; }',
    '@media (max-width: 760px), (max-height: 620px) {',
    '  .uas-fold { width: 34px; height: 34px; font-size: 22px; line-height: 34px; }',
    '  .uas-foldable-pad { padding-top: 36px !important; }',
    '  .uas-folded > .uas-tab { padding: 9px 15px; }',
    '}'
  ].join('\n');
  document.head.appendChild(css);
  function foldable(el, opts) {
    opts = opts || {};
    if (!el || el.dataset.uasFold) return null;
    el.dataset.uasFold = '1';
    // opts.closeBtn: the panel's own × folds it instead (the info card keeps its selection; the tab, named after it, reopens it)
    const x = opts.closeBtn || document.createElement('button'); if (!opts.closeBtn) { x.type = 'button'; x.className = 'uas-fold'; x.setAttribute('aria-label', 'Put away'); x.textContent = '×'; } else x.onclick = null;
    const tab = document.createElement('button'); tab.type = 'button'; tab.className = 'uas-tab';
    if (!opts.closeBtn) el.prepend(x); el.prepend(tab);
    if (!opts.closeBtn) el.classList.add('uas-foldable-pad');
    const label = () => (typeof opts.title === 'function' ? opts.title() : opts.title) || 'Menu';
    const arrow = opts.arrow || '▴';   // which way the panel opens from its tab
    const set = f => { if (f) tab.textContent = label() + ' ' + arrow; else el.scrollTop = 0;   // reopened at the top, title showing
      el.classList.toggle('uas-folded', !!f); if (opts.onToggle) opts.onToggle(!!f); };
    x.addEventListener('click', e => { e.stopPropagation(); set(true); if (opts.sync) syncSend(opts.sync, true); });
    x.addEventListener('pointerdown', e => e.stopPropagation());
    tab.addEventListener('click', e => { e.stopPropagation(); set(false); if (opts.group) opened(opts.group, it); if (opts.sync) syncSend(opts.sync, false);
      if (opts.focus && !phone.matches) { const f = el.querySelector(opts.focus); if (f) setTimeout(() => f.focus({ preventScroll: true }), 0); } });   // opts.focus: opening it puts the cursor there (the search box), not on phones, where it would pop the keyboard up
    tab.addEventListener('pointerdown', e => e.stopPropagation());
    const it = { el, set, opts, folded: () => el.classList.contains('uas-folded'), relabel: () => { if (el.classList.contains('uas-folded')) tab.textContent = label() + ' ' + arrow; } };
    items.push(it); if (opts.group) join(opts.group, it);
    if (phone.matches && opts.startFolded !== false) set(true);
    return it;
  }
  // a tap on the map puts every open menu away
  function foldAll() { if (!phone.matches) return; for (const it of items) if (!it.opts.keep && !it.el.classList.contains('uas-folded')) it.set(true); }   // (opts.keep: only its own × folds it)
  // phones: panels in one group (e.g. 'top': the search/planets panel, the zodiac wheel, the Scale list, the tools) open one at a time,
  // across the joined page and both maps — opening one by its tab puts the others away (they overlapped). Desktop: no change
  const groups = {};
  function join(g, m) { (groups[g] = groups[g] || []).push(m); }
  function foldGroup(g, except) { for (const m of groups[g] || []) if (m !== except && !m.folded()) m.set(true); }
  const kids = () => { const a = []; for (let i = 0; i < window.frames.length; i++) a.push(window.frames[i]); return a; };
  const send = (w, d) => { try { w.postMessage(d, '*'); } catch (e) {} };
  function opened(g, m) { if (!phone.matches) return; foldGroup(g, m); const d = { uasFoldOpen: g };
    if (parent !== window) send(parent, d); for (const k of kids()) send(k, d); }
  addEventListener('message', e => { const g = e.data && e.data.uasFoldOpen; if (!g || typeof g !== 'string' || !phone.matches) return; foldGroup(g);
    const ks = kids(); if (ks.includes(e.source)) { for (const k of ks) if (k !== e.source) send(k, e.data); } });   // from one map: pass it on to the other
  // phones: Home as a house icon on its own, just above the Layers tab; it moves up above whatever is open in that corner
  const HOUSE = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5M6 9.6V20h4.2v-5.6h3.6V20H18V9.6"/></svg>';   // the house icon, also used for the desktop Home button in each map's zoom panel
  function homeButton(btn, panels) {
    btn.className = 'panel uas-home';
    btn.innerHTML = HOUSE;
    btn.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(btn);
    const SIZE = 42, BASE = 62, GAP = 8; let queued = false;
    const place = () => { queued = false; let b = BASE;
      const rs = panels.map(p => p.getBoundingClientRect()).filter(r => r.width && r.height && r.right > innerWidth - 16 - SIZE).sort((x, y) => y.bottom - x.bottom);
      for (const r of rs) if (r.top < innerHeight - b + GAP && r.bottom > innerHeight - b - SIZE - GAP) b = Math.max(b, innerHeight - r.top + GAP);
      btn.style.bottom = b + 'px'; };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };
    const mo = new MutationObserver(queue), ro = new ResizeObserver(queue);
    for (const p of panels) { mo.observe(p, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); ro.observe(p); }
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); addEventListener('resize', queue); queue();
  }
  // opts.sync (Dec 2026, Jacob): the same panel in both maps (the Search panel) keeps one state on the joined page. Put it away in the
  // Solar System and it's still away when the view hands over to the galaxy map, and the other way round; only your own click opens it
  function syncSend(key, folded) { const d = { uasFoldSync: key, folded }; if (parent !== window) send(parent, d); for (const k of kids()) send(k, d); }
  addEventListener('message', e => { const d = e.data; if (!d || typeof d.uasFoldSync !== 'string') return;
    for (const it of items) if (it.opts.sync === d.uasFoldSync && it.folded() !== !!d.folded) it.set(!!d.folded);
    const ks = kids(); if (ks.includes(e.source)) { for (const k of ks) if (k !== e.source) send(k, d); } });   // from one map: pass it on to the other
  // an edge pointer ('→ Sun', '↑ Galactic centre'): the free spot nearest to where it wants to be — never off the screen, never on a panel.
  // (x, y) is the left end and middle line of a pill bw wide; rects are the panels on screen
  function pin(x, y, bw, rects, W, H) {
    const R = rects.concat([...document.querySelectorAll('.uas-home, .homelink, #helixpanel, #orbpanel, #datepick, #scale')].map(e => e.getBoundingClientRect())).filter(r => r.right > r.left && r.bottom > r.top);
    const ok = (a, b) => a >= 6 && a + bw <= W - 6 && b >= 18 && b <= H - 18 && !R.some(r => a + bw > r.left - 4 && a < r.right + 4 && b + 14 > r.top - 4 && b - 14 < r.bottom + 4);
    x = Math.min(W - bw - 8, Math.max(8, x)); y = Math.min(H - 20, Math.max(20, y)); if (ok(x, y)) return [x, y];
    const xs = [x], ys = [y]; for (const r of R) { xs.push(r.right + 10, r.left - bw - 10); ys.push(r.bottom + 20, r.top - 20); }
    let best = null, bd = 1e9; for (const a of xs) for (const b of ys) { const d = Math.hypot(a - x, b - y); if (d < bd && ok(a, b)) { bd = d; best = [a, b]; } }
    return best || [x, y];
  }
  // tablets and narrow windows (761–1100 px): the search panel and the info card share the top of the screen, so opening one puts the other away
  function oneAtATime(list) {
    const open = el => !el.classList.contains('uas-folded') && getComputedStyle(el).display !== 'none', was = new Map();
    const mo = new MutationObserver(() => { if (innerWidth > 760 && innerWidth <= 1100) for (const it of list) if (open(it.el) && !was.get(it.el)) for (const o of list) if (o !== it && open(o.el)) o.set(true);
      for (const it of list) was.set(it.el, open(it.el)); });
    for (const it of list) { was.set(it.el, open(it.el)); mo.observe(it.el, { attributes: true, attributeFilter: ['class', 'style'] }); }
  }
  window.UAS_FOLD = { pin, oneAtATime, foldable, foldAll, phone, join, opened, homeButton, HOUSE };
})();
