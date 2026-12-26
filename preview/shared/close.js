// shared/close.js — every × that closes or puts something away looks the same: one size, one soft gold, on phones and desktop.
// Only the look lives here; each panel still places its own ×. Loaded by the home page, the joined page and both maps.
(function () {
  const X = ':is(.uas-fold, #info .close, #timex, #howto-x, #snapbox .x, #tut .tip .x, .uas-mu-toast .no, .uas-mu-pop .x)';
  const css = document.createElement('style');
  css.textContent = [
    X + ' { box-sizing: border-box !important; width: 34px !important; height: 34px !important; min-width: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 50% !important; background: none !important; color: #ffcf6e !important; font: 400 26px/34px Georgia, serif !important; text-align: center; cursor: pointer; }',
    X + ':is(:hover, :focus-visible) { color: #fff0cc !important; background: rgba(255,207,110,0.14) !important; outline: none; }',
    '#howto-x, #snapbox .x { background: #14151d !important; }',   // these two sit over text or a picture: a solid disc behind them
    '#toolsx { color: #ffcf6e !important; font: 400 26px/1 Georgia, serif !important; padding: 0 !important; }',   // in the row of tools: the row sets its box
    '@media (pointer: coarse) { ' + X + '::after { content: ""; position: absolute; inset: -5px; } }'   // a full fingertip to hit, without a bigger ×
  ].join('\n');
  document.head.appendChild(css);
})();
