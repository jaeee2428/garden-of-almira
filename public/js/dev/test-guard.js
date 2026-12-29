/* =====================================================================
   dev/test-guard.js - only with ?perftest or ?assets: a test never changes the player's save or settings
   Everything the game wants to remember under "almira." stays in this page; the tests keep their own results under "almira.test.".
   Loaded before every other module (boot.js).
   ===================================================================== */
(() => {
const own = k => !/^almira\./.test(k) || /^almira\.test\./.test(k), set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) { if (own(k)) set.call(this, k, v); };
Storage.prototype.removeItem = function (k) { if (own(k)) del.call(this, k); };
const css = document.createElement('style');                     // the look shared by both test pages: plain, readable, over the garden
css.textContent = `body.testing > *:not(canvas):not(.test):not(#loading):not(#trouble):not(script){display:none!important}
.test{position:fixed;z-index:40;background:#fffdf7;color:#1d2a20;font:15px/1.45 system-ui,sans-serif;box-shadow:0 6px 30px #0006;border-radius:10px;padding:18px 20px;overflow:auto;-webkit-user-select:text;user-select:text}
.test h2{font:700 21px/1.2 system-ui,sans-serif;margin:0 0 6px}.test h3{font:700 15px/1.3 system-ui,sans-serif;margin:14px 0 4px}.test p{margin:6px 0}
.test button,.test select,.test input[type=text]{font:15px system-ui,sans-serif;color:#1d2a20;background:#fff;border:1px solid #b9c4b8;border-radius:7px;min-height:40px;padding:6px 12px}
.test button{cursor:pointer}.test button.go{background:#1e5b3a;color:#fff;border-color:#1e5b3a;font-weight:700}.test button:disabled{opacity:.45}.test :focus-visible{outline:3px solid #e0a020;outline-offset:1px}
.test .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.test table{border-collapse:collapse;width:100%;font-size:14px}.test th,.test td{border-bottom:1px solid #dde3da;padding:5px 8px 5px 0;text-align:left;vertical-align:top}
.test .ok{color:#176b35;font-weight:700}.test .no{color:#a3231c;font-weight:700}.test .mut{color:#5b665d}`;
document.head.appendChild(css); document.body.classList.add('testing');
})();
