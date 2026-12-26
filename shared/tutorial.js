// shared/tutorial.js — "Show me around": a guided tour of the controls, started from the How to explore card on the home page.
// It runs in the home page and reaches into the joined map (universe/) and its Solar System frame (all one origin): each step
// lights up the real button with a glowing ring, a pointer taps it, a short note explains it, and some steps show the feature
// working (TOP/SIDE VIEW, a layer switched off and on, the clock speeding up, galactic motion). The map stays live throughout.
// Order: the zoom/views buttons bottom right → Scale list → Layers → the clock → galactic motion → the tools → the Journey.
(() => {
  'use strict';
  const uni = document.getElementById('uni'); if (!uni) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  const narrow = () => innerWidth <= 760 || innerHeight <= 620;
  const UW = () => { try { return uni.contentWindow; } catch (e) { return null; } };
  const UD = () => { try { return uni.contentDocument; } catch (e) { return null; } };
  const SD = () => { try { const f = UD() && UD().getElementById('ss'); return f && f.contentDocument; } catch (e) { return null; } };
  const ssOn = () => { const f = UD() && UD().getElementById('ss'); return !!f && f.style.pointerEvents !== 'none'; };   // the Solar System is the view on screen (not the galaxy map)
  const MD = () => { try { const f = UD() && UD().getElementById('mw'); return f && f.contentDocument; } catch (e) { return null; } };
  const u = q => { const d = UD(); return d && d.querySelector(q); }, s = q => { const d = ssOn() && SD(); return d && d.querySelector(q); }, m = q => { const d = !ssOn() && MD(); return d && d.querySelector(q); };
  const gt = (n, p) => { try { window.gtag && gtag('event', n, p || {}); } catch (e) {} };

  // where an element sits on this page, through the frames it lives in
  function rectOf(el) {
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    let x = r.left, y = r.top, win = el.ownerDocument.defaultView;
    while (win && win !== window) { const fe = win.frameElement; if (!fe) return null; const fr = fe.getBoundingClientRect(); x += fr.left + fe.clientLeft; y += fr.top + fe.clientTop; win = fe.ownerDocument.defaultView; }
    const cs = el.ownerDocument.defaultView.getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) return null;
    return { x, y, w: r.width, h: r.height };
  }
  function area(els) {   // the box round every element of a step that is on screen
    let a = null; for (const el of els) { const r = rectOf(el); if (!r) continue;
      if (!a) a = { ...r }; else { const x1 = Math.min(a.x, r.x), y1 = Math.min(a.y, r.y); a = { x: x1, y: y1, w: Math.max(a.x + a.w, r.x + r.w) - x1, h: Math.max(a.y + a.h, r.y + r.h) - y1 }; } }
    return a;
  }
  function unfold(el) {   // a panel put away behind its tab (shared/fold.js): open it
    for (let e = el; e; e = e.parentElement) if (e.classList && e.classList.contains('uas-folded')) { const t = e.querySelector(':scope > .uas-tab'); if (t) t.click(); return; }
  }
  const tools = () => { const w = UW(); try { if (w && w.TOOLM && w.TOOLM.folded()) { w.TOOLM.set(false); w.UAS_FOLD && w.UAS_FOLD.opened('top', w.TOOLM); } } catch (e) {} };
  const reMore = () => { const c = s('#controls'), m = s('#p-more'); if (STATE.more && c && m && !c.classList.contains('more')) m.click(); };   // a view button shuts the phone's ⋯ menu: open it again
  const press = el => { if (el) { el.click(); pulse(); } };
  const isOn = k => { const b = s(`#legend .tg[data-k="${k}"]`); return !!(b && b.classList.contains('on')); };
  const playing = () => { const b = s('#play'); return !!(b && /❚/.test(b.textContent)); };

  // ---------- the steps ----------
  const M = touch ? 'Tap' : 'Click';
  const PHONE = matchMedia('(max-width: 760px)').matches || (touch && matchMedia('(max-height: 620px)').matches);   // no zoom panel there: pinch, and the view buttons sit in Layers
  const STEPS = [
    { t: 'Let’s look around', center: true, next: 'Begin',
      p: 'A one-minute tour of the controls. Everything stays live, so try each one as we go.' },
    { t: 'Zoom in and out', k: 'Navigation', dim: 0.42, center: PHONE, el: () => [s('#zin'), s('#zout')], wait: 25000,
      p: (PHONE ? 'Pinch with two fingers. ' : touch ? 'The same as pinching. ' : 'The same as your scroll wheel. ') +
         'Keep zooming out past Neptune and you leave the Solar System behind: the nearest stars, then the Milky Way, then the whole observable universe.' },
    { t: 'Change your angle', k: 'Navigation', dim: 0.12, el: () => [s('#p-top'), s('#p-edge')],
      prep: () => { try { SD().defaultView.UAS_KEEPMORE = true; STATE.keepMore = true; } catch (e) {}
        if (!rectOf(s('#p-top')) && !STATE.more) { const mb = s('#p-more'); if (mb) { mb.click(); STATE.more = true; } } },   // phones: TOP/SIDE VIEW live behind ⋯ (open it once)
      p: '<b>TOP VIEW</b> looks straight down on the planets’ orbits; <b>SIDE VIEW</b> looks along them. Watch.',
      demo: [[1100, () => { press(s('#p-top')); reMore(); }], [5200, () => { press(s('#p-edge')); reMore(); }]] },
    { t: 'Jump between scales', k: 'Navigation', dim: 0.42, el: () => [u('#ladder')],
      p: 'The <b>Scale</b> list leaps straight to any level, from Earth out to the whole universe. The lit name shows where you are now. Watch: off to the Milky Way.',
      demo: [[1600, () => { const g = u('#ladder button[data-go="milky-way"]'); if (g) { g.click(); pulse(); } }]] },
    { t: 'Home', k: 'Navigation', dim: 0.42, el: () => [ssOn() ? s('#p-home') : m('#gohome')], wait: 20000,
      p: 'Lost? <b>HOME</b>, ' + (PHONE ? 'in the Layers menu' : 'always at the foot of this column') + ', flies you back to Earth from anywhere, even from the edge of the universe. Watch it bring us home.',
      demo: [[2200, () => press(ssOn() ? s('#p-home') : m('#gohome'))]] },
    { t: 'Layers', k: 'Layers', dim: 0.15, el: () => [s('#legend .toggles')], wait: 45000,
      p: 'Switch parts of the picture on and off: orbits, names, the stars behind, magnetic fields. ' +
         'New layers appear as you zoom out, like the Milky Way’s spiral arms, the cosmic web and the afterglow of the Big Bang.',
      demo: [[1300, () => { if (isOn('orbits')) { press(s('#legend .tg[data-k="orbits"]')); STATE.orbitsOff = true; } }],
             [2900, () => { if (STATE.orbitsOff && !isOn('orbits')) press(s('#legend .tg[data-k="orbits"]')); STATE.orbitsOff = false; }]] },
    { t: 'Set the planets moving', k: 'The clock', dim: 0.12, el: () => [s('#play'), s('#slower'), s('#speed'), s('#faster')],
      p: '<b>▶</b> starts time' + (touch ? '' : ' (so does the space bar)') + '. <b>−</b> and <b>+</b> change the speed, from real time up to two years a second. Watch the planets go round.',
      demo: [[1000, () => { if (!playing()) press(s('#play')); }],
             ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => [1000 + i * 650, () => { const r = s('#spd'); if (!r || !/yr/.test(r.textContent)) press(s('#faster')); }])] },
    { t: 'Visit any moment', k: 'The clock', dim: 0.42, el: () => [s('#dprev'), s('#date'), s('#dnext'), s('#now')],
      p: M + ' the date to jump to any day from 1800 to 2050 (your birthday, say), or to watch an eclipse. <b>−</b> and <b>+</b> step a month; <b>Now</b> brings you back to today.' },
    { t: 'Stand on Earth', k: 'The clock', dim: 0.42, el: () => [s('#skybtn')],
      p: '<b>See the sky</b> puts you on the ground under that moment’s sky, with the planets, the constellations and a live zodiac chart. ' + M + ' a planet up there to fly to it.' },
    { t: 'Galactic motion', k: 'Layers', dim: 0.1, el: () => [s('#legend .tg[data-k="helix"]')], helix: 1200,
      p: 'The Sun isn’t standing still. It carries every planet around the Milky Way at about 250 km a second, so their paths through space are really spirals. Watch.' },
    { t: 'Through the galaxy', k: 'Galactic motion', dim: 0.1, el: () => [s('#helixpanel')], helix: 0,
      p: 'Slide to slow the Sun down or speed it up, or press <b>True speed</b> to see it as it really is. ' +
         'Out on the galaxy map, the same switch draws the Sun’s 230-million-year orbit around the Milky Way.' },
    { t: 'Soundtrack', k: 'Tools', dim: 0.42, el: () => [u('.uas-mu-btn')], prep: tools,
      p: '<b>♪</b> opens the music.' },
    { t: 'Take a picture', k: 'Tools', dim: 0.42, el: () => [u('#snapbtn')], prep: tools,
      p: 'Saves a clean picture of whatever you’re looking at, without the menus or names.' },
    { t: 'Spacewalk', k: 'Tools', dim: 0.42, el: () => [u('#walkbtn')], prep: tools,
      p: 'Hides every panel and button: just you and the universe. Press it again' + (touch ? '' : ' (or Esc)') + ' to bring everything back.' },
    { t: 'Help, and tidying up', k: 'Tools', dim: 0.42, el: () => [u('#helpbtn'), u('#toolsx')], prep: tools,
      p: '<b>?</b> brings back the tips, and this tour, any time. <b>×</b> tucks the tools away into a small tab.' },
    { t: 'Take the Journey', k: 'Last thing', dim: 0.42, el: () => [u('#tourbtn')], prep: tools, final: true,
      p: 'For the full experience, sit back for a five-minute guided flight from Earth to the edge of the observable universe: past Saturn’s rings, ' +
         'into the black hole at the heart of the Milky Way, and out to the oldest light there is.' },
  ];
  const STATE = { keepMore: false, i: -1, on: false, timers: [], helixMine: false, orbitsOff: false, raf: 0, area: null, tries: 0, t0: 0 };

  // ---------- the overlay ----------
  const css = document.createElement('style');
  css.textContent = `
  #tut { position: fixed; inset: 0; z-index: 7; pointer-events: none; }
  #tut[hidden] { display: none; }
  #tut .dim { position: absolute; inset: 0; background: rgba(2,3,8,var(--d,0.42)); transition: opacity .4s ease, background .5s ease; }
  #tut.lit .dim { opacity: 0; }
  #tut .spot { position: absolute; border-radius: 14px; border: 2px solid rgba(255,205,130,0.95); opacity: 0;
    box-shadow: 0 0 0 200vmax rgba(2,3,8,var(--d,0.42)), 0 0 18px 4px rgba(240,181,106,0.65), inset 0 0 14px rgba(240,181,106,0.35);
    transition: left .5s cubic-bezier(.3,0,.2,1), top .5s cubic-bezier(.3,0,.2,1), width .5s cubic-bezier(.3,0,.2,1), height .5s cubic-bezier(.3,0,.2,1), opacity .35s ease, box-shadow .5s ease;
    animation: tutglow 1.9s ease-in-out infinite; }
  #tut.lit .spot { opacity: 1; }
  @keyframes tutglow { 50% { border-color: rgba(255,226,170,1); box-shadow: 0 0 0 200vmax rgba(2,3,8,var(--d,0.42)), 0 0 30px 9px rgba(240,181,106,0.85), inset 0 0 18px rgba(240,181,106,0.5); } }
  #tut .ptr { position: absolute; left: 0; top: 0; width: 30px; height: 34px; opacity: 0; transition: transform .55s cubic-bezier(.3,0,.2,1), opacity .3s ease;
    filter: drop-shadow(0 0 6px rgba(240,181,106,0.95)) drop-shadow(0 0 14px rgba(240,181,106,0.6)); }
  #tut.lit .ptr { opacity: 1; }
  #tut .ptr svg { width: 100%; height: 100%; display: block; animation: tuttap 1.6s ease-in-out infinite; transform-origin: 0 0; }
  #tut .ptr.fx svg { transform: scaleX(-1); transform-origin: 0 0; animation-name: tuttapx; }
  #tut .ptr.fy svg { animation-name: tuttapy; } #tut .ptr.fx.fy svg { animation-name: tuttapxy; }
  @keyframes tuttap { 0%,100% { transform: translate(7px,7px); } 45% { transform: translate(0,0) scale(.9); } }
  @keyframes tuttapx { 0%,100% { transform: scaleX(-1) translate(7px,7px); } 45% { transform: scaleX(-1) scale(.9); } }
  @keyframes tuttapy { 0%,100% { transform: scaleY(-1) translate(7px,7px); } 45% { transform: scaleY(-1) scale(.9); } }
  @keyframes tuttapxy { 0%,100% { transform: scale(-1,-1) translate(7px,7px); } 45% { transform: scale(-.9,-.9); } }
  #tut .ptr.touch { width: 26px; height: 26px; border-radius: 50%; background: rgba(255,214,150,0.55); border: 2px solid #ffd896; }
  #tut .ptr.touch::after { content: ''; position: absolute; inset: -2px; border-radius: 50%; border: 2px solid #ffd896; animation: tutring 1.6s ease-out infinite; }
  @keyframes tutring { 0% { transform: scale(1); opacity: .9; } 100% { transform: scale(2.6); opacity: 0; } }
  #tut .ptr.tap svg, #tut .ptr.tap { animation: none; }
  #tut .tip { position: absolute; left: 0; top: 0; width: min(360px, calc(100vw - 24px)); pointer-events: auto; background: rgba(12,13,20,0.97);
    border: 1px solid rgba(240,181,106,0.38); border-radius: 14px; padding: 16px 18px 14px; box-shadow: 0 14px 50px rgba(0,0,0,0.65);
    color: #ece7dd; font: 400 15px/1.5 var(--body); transition: transform .5s cubic-bezier(.3,0,.2,1), opacity .3s ease; opacity: 0; }
  #tut .tip.on { opacity: 1; }
  #tut .tip .kk { font: 500 11px/1 var(--mono); letter-spacing: 0.16em; text-transform: uppercase; color: var(--amber); margin: 0 26px 9px 0; display: flex; gap: 10px; }
  #tut .tip .kk span:last-child { color: #8f887c; }
  #tut .tip h3 { margin: 0 0 6px; font: 400 27px/1.1 var(--display); color: #f6efe0; }
  #tut .tip p { margin: 0; color: #d9d2c3; } #tut .tip p b { color: #f3ecdd; font-weight: 600; }
  #tut .tip .row { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
  #tut .tip .row .sp { flex: 1; }
  #tut .tip.fin { width: min(400px, calc(100vw - 24px)); } #tut .tip.fin .row { flex-wrap: wrap; } #tut .tip.fin .bk { order: 0; } #tut .tip.fin .sp { display: none; } #tut .tip.fin .alt { margin-left: auto; }
  #tut .tip button { font: 500 14px/1 var(--body); cursor: pointer; border-radius: 999px; padding: 9px 16px; }
  #tut .tip .nx { background: var(--amber); color: #16110a; border: 0; } #tut .tip .nx:hover, #tut .tip .nx:focus-visible { background: #f6c886; outline: none; }
  #tut .tip .bk, #tut .tip .alt { background: none; color: #cfc7b7; border: 1px solid rgba(236,231,221,0.22); }
  #tut .tip .bk:hover, #tut .tip .alt:hover { color: #fff; border-color: rgba(240,181,106,0.6); }
  #tut .tip .x { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; padding: 0; border: 0; background: none; color: #948e84; font: 20px/30px Georgia, serif; }
  #tut .tip .x:hover { color: #ffcf6e; }
  #tut .tip .dots { display: flex; gap: 4px; } #tut .tip .dots i { width: 5px; height: 5px; border-radius: 50%; background: rgba(236,231,221,0.2); }
  #tut .tip .dots i.on { background: var(--amber); }
  #tut .tip .wt { display: none; font-style: italic; color: #948e84; margin-top: 8px; } #tut .tip.waiting .wt { display: block; }
  @media (max-width: 760px) { #tut .tip { padding: 13px 15px 12px; font-size: 14px; } #tut .tip h3 { font-size: 23px; } #tut .tip .dots { display: none; } }
  @media (prefers-reduced-motion: reduce) { #tut .spot, #tut .ptr svg, #tut .ptr.touch::after { animation: none; } }`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'tut'; root.hidden = true;
  root.innerHTML = `<div class="dim"></div><div class="spot"></div>
    <div class="ptr${touch ? ' touch' : ''}">${touch ? '' : '<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M2 2 L2 26 L8.4 20.4 L12.6 30.4 L17 28.6 L12.8 18.8 L21.6 18.6 Z" fill="#fff4dd" stroke="#16110a" stroke-width="1.6" stroke-linejoin="round"/></svg>'}</div>
    <div class="tip" role="dialog" aria-live="polite" aria-label="Guided tour"><button class="x" type="button" aria-label="End the tour" title="End the tour">×</button>
      <div class="kk"><span class="kc"></span><span class="kn"></span></div><h3></h3><p></p><p class="wt">Flying back to the Solar System…</p>
      <div class="row"><button class="bk" type="button">Back</button><span class="sp"></span><span class="dots"></span><button class="alt" type="button" hidden>Explore on my own</button><button class="nx" type="button">Next</button></div></div>`;
  document.body.appendChild(root);
  const $ = q => root.querySelector(q), spot = $('.spot'), ptr = $('.ptr'), tip = $('.tip');
  $('.dots').innerHTML = STEPS.slice(1).map(() => '<i></i>').join('');
  $('.x').onclick = () => end('closed');
  $('.bk').onclick = () => show(STATE.i - 1, -1);
  $('.nx').onclick = () => { if (STEPS[STATE.i].final) { end('journey'); journey(); } else show(STATE.i + 1, 1); };
  $('.alt').onclick = () => end('done');
  addEventListener('keydown', e => { if (!STATE.on) return;
    if (e.key === 'Escape') { e.preventDefault(); end('closed'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); $('.nx').click(); }
    else if (e.key === 'ArrowLeft' && STATE.i > 0) { e.preventDefault(); show(STATE.i - 1, -1); } });

  function pulse() { ptr.classList.add('tap'); setTimeout(() => ptr.classList.remove('tap'), 180); }
  function journey() { const b = u('#tourbtn'); if (b) b.click(); }

  // ---------- running a step ----------
  function clearTimers() { STATE.timers.forEach(clearTimeout); STATE.timers = []; }
  function helixWant(on, delay) {   // galactic motion: switched on for its two steps, off again after (only if the tour turned it on)
    const b = s('#legend .tg[data-k="helix"]'); if (!b) return;
    if (on && !isOn('helix')) { STATE.timers.push(setTimeout(() => { if (!isOn('helix')) { unfold(b); press(b); STATE.helixMine = true; } }, delay || 0)); }
    if (!on && STATE.helixMine && isOn('helix')) { b.click(); STATE.helixMine = false;   // and back out to the whole Solar System it swung in from
      STATE.timers.push(setTimeout(() => { const g = u('#ladder button[data-go="solar-system"]'); if (g) g.click(); }, 250)); }
  }
  function show(i, dir) {
    if (i < 0 || i >= STEPS.length) return;
    clearTimers(); keepMoreOff(); STATE.i = i; STATE.tries = 0; STATE.t0 = performance.now(); STATE.dir = dir || 1;
    const st = STEPS[i];
    if (STATE.orbitsOff && !isOn('orbits')) { const b = s('#legend .tg[data-k="orbits"]'); b && b.click(); } STATE.orbitsOff = false;
    helixWant(st.helix !== undefined, st.helix);
    $('.kc').textContent = st.k || 'Guided tour'; $('.kn').textContent = i ? i + ' of ' + (STEPS.length - 1) : '';
    $('h3').textContent = st.t; tip.querySelector('p').innerHTML = st.p;
    $('.bk').style.visibility = i ? 'visible' : 'hidden';
    $('.nx').textContent = st.final ? 'Start the journey' : (st.next || 'Next'); $('.alt').hidden = !st.final; $('.dots').style.display = st.final ? 'none' : ''; tip.classList.toggle('fin', !!st.final);
    [...$('.dots').children].forEach((d, j) => d.classList.toggle('on', j === i - 1));
    root.style.setProperty('--d', st.dim != null ? st.dim : 0.42);
    STATE.area = null; root.classList.remove('lit'); tip.classList.remove('waiting');
    STATE.more = false; if (st.prep) try { st.prep(); } catch (e) {} { const e0 = stepEls()[0]; if (e0) unfold(e0); }   // its panel opened (a folded tab only shows the tab)
    if (st.center) { place(null); }
    gt('tutorial_step', { step: i, name: st.t });
    try { $('.nx').focus({ preventScroll: true }); } catch (e) {}
  }
  function keepMoreOff() { if (!STATE.keepMore) return; STATE.keepMore = false;
    try { const d = SD(); d.defaultView.UAS_KEEPMORE = false; const c = d.getElementById('controls'), mb = d.getElementById('p-more'); if (c) c.classList.remove('more'); if (mb) mb.setAttribute('aria-expanded', false); } catch (e) {} }
  function stepEls() { const st = STEPS[STATE.i]; return st && st.el ? st.el().filter(Boolean) : []; }
  function tick() {
    if (!STATE.on) return; STATE.raf = requestAnimationFrame(tick);
    const st = STEPS[STATE.i]; if (!st || st.center) return;
    let a = area(stepEls());
    if (!a && root.classList.contains('lit') && STATE.area) {   // it was here and went (a menu shut, a panel folded): hold the ring and open it again
      if (STATE.tries++ % 30 === 29) { if (st.prep) try { st.prep(); } catch (e) {} reMore(); const el = stepEls()[0]; if (el) unfold(el); } return; }
    if (!a) {   // not on screen yet: open its panel, or wait for the map to get there; give up on it after a while
      const el = stepEls()[0], age = performance.now() - STATE.t0;
      if (STATE.tries++ % 30 === 29) { if (st.prep) try { st.prep(); } catch (e) {} if (el) unfold(el); }
      if (age > 700) tip.classList.toggle('waiting', !!st.wait);
      if (age > (st.wait || 2600)) show(STATE.i + STATE.dir, STATE.dir);
      return;
    }
    if (!root.classList.contains('lit')) {   // it's here: light it up and start its little show
      if (st.prep) try { st.prep(); } catch (e) {}
      a = area(stepEls()) || a; root.classList.add('lit'); tip.classList.remove('waiting');
      for (const [t, f] of st.demo || []) STATE.timers.push(setTimeout(() => { if (STATE.on && STEPS[STATE.i] === st) try { f(); } catch (e) {} }, t));
    }
    const p = 7, b = { x: a.x - p, y: a.y - p, w: a.w + 2 * p, h: a.h + 2 * p };
    const o = STATE.area; if (!o || Math.abs(o.x - b.x) + Math.abs(o.y - b.y) + Math.abs(o.w - b.w) + Math.abs(o.h - b.h) > 3) { STATE.area = b; place(b); }
  }
  function place(b) {
    const W = innerWidth, H = innerHeight, m = 12;
    if (!b) {   // no button to point at: the note in the middle, everything dimmed
      spot.style.cssText = `left:${W / 2}px;top:${H / 2}px;width:0;height:0`;
      tip.style.transform = `translate(${Math.round((W - tip.offsetWidth) / 2)}px, ${Math.round((H - tip.offsetHeight) / 2)}px)`; tip.classList.add('on'); return; }
    spot.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;
    // the pointer: its tip on the (first) button, leaning away from the nearest screen edges
    const f = rectOf(stepEls()[0]) || { x: b.x, y: b.y, w: b.w, h: b.h };
    const fx = f.x + f.w / 2 > W - 80, fy = f.y + f.h / 2 > H - 90;
    const px = f.x + f.w * (fx ? 0.38 : 0.62), py = f.y + f.h * (fy ? 0.35 : 0.62);
    ptr.classList.toggle('fx', fx && !touch); ptr.classList.toggle('fy', fy && !touch);
    ptr.style.transform = touch ? `translate(${px - 13}px, ${py - 13}px)` : `translate(${px}px, ${py}px)`;
    // the note: beside the lit area where there's room — above or below it on a phone, else left, right, above, below
    const tw = tip.offsetWidth, th = tip.offsetHeight, g = 18;
    const fit = (x, y) => x >= m && y >= m && x + tw <= W - m && y + th <= H - m;
    const cx = Math.min(Math.max(b.x + b.w / 2 - tw / 2, m), W - m - tw), cy = Math.min(Math.max(b.y + b.h / 2 - th / 2, m), H - m - th);
    // phones: pinned to the top or bottom edge (the far one from the lit button first), over the tabs and panels there rather than the map's middle
    const clear = (oy) => oy + th + g <= b.y || oy >= b.y + b.h + g, edges = b.y + b.h / 2 > H / 2 ? [m, H - m - th] : [H - m - th, m];
    const opts = narrow() ? edges.filter(clear).map(oy => [cx, oy]).concat([[cx, b.y - g - th], [cx, b.y + b.h + g]]) : [[b.x - g - tw, cy], [b.x + b.w + g, cy], [cx, b.y - g - th], [cx, b.y + b.h + g]];
    let x, y; for (const [ox, oy] of opts) if (fit(ox, oy)) { x = ox; y = oy; break; }
    if (x === undefined) { x = cx; y = b.y + b.h / 2 > H / 2 ? m : H - m - th; }   // nowhere free: the far side of the screen
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; tip.classList.add('on');
  }
  addEventListener('resize', () => { STATE.area = null; if (STATE.on && STEPS[STATE.i] && STEPS[STATE.i].center) place(null); });

  // ---------- start and finish ----------
  function start() {
    if (STATE.on) return;
    const w = UW(); if (!w) return;
    try { const d = SD(); if (d && d.body.classList.contains('sky')) { const x = d.getElementById('sky-exit'); x && x.click(); } } catch (e) {}
    try { w.UAS_TUTPREP && w.UAS_TUTPREP(); } catch (e) {}   // journey/spacewalk off, tools out, and over to the whole Solar System
    STATE.on = true; STATE.helixMine = false; root.hidden = false; tip.classList.remove('on');
    show(0, 1); requestAnimationFrame(() => place(null)); cancelAnimationFrame(STATE.raf); tick();
    gt('tutorial_start');
  }
  function end(how) {
    if (!STATE.on) return; STATE.on = false; clearTimers(); keepMoreOff(); cancelAnimationFrame(STATE.raf);
    helixWant(false); if (STATE.orbitsOff && !isOn('orbits')) { const b = s('#legend .tg[data-k="orbits"]'); b && b.click(); }
    root.hidden = true; root.classList.remove('lit'); tip.classList.remove('on');
    gt('tutorial_end', { how, step: STATE.i });
    try { uni.focus(); } catch (e) {}
  }
  window.UAS_TUTORIAL = start;
})();
