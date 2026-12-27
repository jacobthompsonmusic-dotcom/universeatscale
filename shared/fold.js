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
    x.addEventListener('click', e => { e.stopPropagation(); set(true); });
    x.addEventListener('pointerdown', e => e.stopPropagation());
    tab.addEventListener('click', e => { e.stopPropagation(); set(false); if (opts.group) opened(opts.group, it); });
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
  // the info card's facts, as <dt>/<dd> pairs. Phones: two short facts share a line (a later short one moves up beside an earlier one); long ones keep a whole line
  const plain = v => String(v).replace(/<[^>]*>/g, ''), short = r => plain(r[0]).length <= 12 && plain(r[1]).length <= 14;
  function facts(rows) {
    const one = ([k, v], c) => `<dt${c ? ` class="${c}"` : ''}>${k}</dt><dd${c ? ` class="${c}"` : ''}>${v}</dd>`;
    if (innerWidth > 760) return rows.map(r => one(r)).join('');
    const left = rows.slice(); let h = '';
    while (left.length) { const r = left.shift(), i = short(r) ? left.findIndex(short) : -1;
      h += i < 0 ? one(r) : one(r, 'half') + one(left.splice(i, 1)[0], 'half'); }
    return h;
  }
  window.UAS_FOLD = { foldable, foldAll, phone, join, opened, facts };
})();
