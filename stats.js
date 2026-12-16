// Click stats for every clickable (Dan, 16 Dec). One copy of each page; the student's code rides on the link (?k=xxxx).
// The code is kept on the device, so a plain link opened later still counts for that student. No names here: codes only.
// Sends two notes per visit to Dan's private Google Sheet: "open" when the page loads, "leave" when it is closed or hidden
// (seconds on the page, taps, furthest counter reached such as 7 / 15, whether the end was reached). build_index.py copies
// this file to the site root and adds it to every page.
(function () {
  var URL = '';
  if (URL.indexOf('https://') !== 0) return;
  var q = new URLSearchParams(location.search), k = (q.get('k') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  try { if (k) localStorage.setItem('pp_k', k); else k = localStorage.getItem('pp_k') || ''; } catch (e) {}
  var page = location.pathname.replace(/^\/+|\/+$/g, '').replace(/\/index\.html$/, '').replace(/\.html$/, '') || 'home';
  var t0 = Date.now(), taps = 0, best = 0, total = 0, sent = false;
  var dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'phone' : 'computer';
  function send(ev) {
    var b = JSON.stringify({ k: k || '-', page: page, ev: ev, secs: Math.round((Date.now() - t0) / 1000), taps: taps,
      reached: best ? best + ' / ' + total : '', done: best && best === total ? 'yes' : '', dev: dev });
    try { if (navigator.sendBeacon && navigator.sendBeacon(URL, new Blob([b], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: b }); } catch (e) {}
  }
  function scan() {
    var els = document.querySelectorAll('body *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length) continue;
      var m = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(el.textContent);
      if (m && el.offsetParent !== null) { var n = +m[1], N = +m[2]; if (n > best || (n === best && N > total)) { best = n; total = N; } }
    }
  }
  function leave() { if (sent) return; sent = true; scan(); send('leave'); }
  document.addEventListener('click', function () { taps++; setTimeout(scan, 80); }, true);
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else if (sent) { sent = false; t0 = Date.now(); taps = 0; send('back'); } });
  if (page !== 'home' || k) send('open');
})();
