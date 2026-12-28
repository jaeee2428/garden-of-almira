/* =====================================================================
   landscape.js - on a phone the garden is always wide (loaded first, straight from index.html)
   The page you open on a phone holds only a frame; the game runs inside it. Held upright, the frame is turned a quarter, so the picture fills the long
   side of the screen; held sideways, it lies as it is. Nothing reloads when you turn the phone. Inside the frame everything is truly wide (sizes, media
   queries, touches), so no other code needs to know.
   At "Magsugod" it also asks for the full screen and holds the phone in landscape, where the browser can (Android; an iPhone has neither, and is turned
   by the frame alone).
   Computers and tablets get the game directly. ?turn=0 switches this off (tests, trying the upright screens).
   window.TURNED: true in the holding page (index.html then starts no game there)
   ===================================================================== */
(() => {
const inside = () => { try { return window.frameElement && window.frameElement.id === 'wide'; } catch (e) { return false; } };
// a page of the game that must leave (the MANGOs login) leaves as a whole, not inside the frame
window.leaveTo = url => (inside() ? window.top : window).location.assign(url);
const phone = matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600;
if (!phone || window.top !== window || /[?&]turn=0/.test(location.search)) return;
window.TURNED = true;

const root = document.documentElement, css = document.createElement('style'); root.classList.add('holds');
css.textContent = `html.holds, html.holds body { position: fixed; inset: 0; margin: 0; overflow: hidden; background: #150c06; overscroll-behavior: none; touch-action: none; }
html.holds body > :not(#wide):not(#notch) { display: none !important; } #wide { position: absolute; left: 0; top: 0; border: 0; display: block; transform-origin: 0 0; background: #150c06; }
#notch { position: fixed; visibility: hidden; pointer-events: none; padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }`;
document.head.appendChild(css);
const f = document.createElement('iframe'), notch = document.createElement('div'); f.id = 'wide'; notch.id = 'notch'; f.title = 'The Garden of Almira'; f.allow = 'autoplay; fullscreen; screen-wake-lock';

let last = '';
function fit() {
  const w = innerWidth, h = innerHeight, up = h > w, s = getComputedStyle(notch), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => s['padding' + k]);
  // turned a quarter clockwise, the top of the phone is the left of the picture
  const safe = up ? { l: t, t: r, r: b, b: l } : { l, t, r, b }, doc = f.contentDocument && f.contentDocument.documentElement;
  if (doc) for (const k of 'ltrb') doc.style.setProperty('--s' + k, safe[k]);                          // the frame cannot see the notch itself: tell it (css/touch.css)
  const now = [w, h].join(); if (now === last) return; last = now;
  f.style.width = Math.max(w, h) + 'px'; f.style.height = Math.min(w, h) + 'px'; f.style.transform = up ? `translateX(${w}px) rotate(90deg)` : 'none'; f.dataset.up = up ? 1 : 0;
}
// the first tap on "begin" may ask for these; a browser that cannot simply says no
async function hold() {
  try { if (!document.fullscreenElement && root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* no full screen here */ }
  try { await screen.orientation.lock('landscape'); } catch (e) { /* the frame keeps it wide */ }
}
f.addEventListener('load', () => { fit(); try { f.contentDocument.addEventListener('click', e => { if (e.target.closest('#begin, #cont')) hold(); }, true); } catch (e) { /* another site is showing */ } });

document.addEventListener('DOMContentLoaded', () => {
  document.body.append(notch, f); f.src = location.pathname + location.search + location.hash; fit();
  const u = new URL(location.href); if (u.searchParams.has('mangos')) { u.searchParams.delete('mangos'); history.replaceState(null, '', u.pathname + u.search + u.hash); }   // the game inside reads it; a refresh should not say it again
});
for (const e of ['resize', 'orientationchange']) addEventListener(e, () => { fit(); setTimeout(fit, 350); });    // some phones report the new size a moment late
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
})();
