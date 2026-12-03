// Meta Pixel for the ad pages only (/call and /thanks), loaded only after the visitor clicks "Accept" in the notice.
// Sends page views, plus one Lead per homeowner who submits the form. Nothing typed into the form is sent.
// Never loaded, and no notice shown, when the browser sends a Global Privacy Control or Do Not Track signal.
(function () {
  'use strict';
  var ID = '1167530289082186';
  var KEY = 'adCookies'; // 'yes' or 'no', kept in this browser only
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function loadPixel() {
    if (loaded) return;
    loaded = true;
    // Meta's standard loader
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, ID); // no automatic button or form tracking
    fbq('init', ID);
    fbq('track', 'PageView');
    // call.html sets this after a homeowner's lead is saved; clearing it stops a refresh from counting twice
    try {
      if (location.pathname.indexOf('/thanks') === 0 && sessionStorage.getItem('newLead')) {
        sessionStorage.removeItem('newLead');
        fbq('track', 'Lead');
      }
    } catch (e) {}
  }

  // Stops the pixel on this page and deletes Meta's cookies
  function stopPixel() {
    if (window.fbq) fbq('consent', 'revoke');
    ['_fbp', '_fbc'].forEach(function (name) {
      [location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + domain;
      });
      document.cookie = name + '=; Max-Age=0; path=/';
    });
  }

  var notice;
  function showNotice() {
    if (notice) return;
    var style = document.createElement('style');
    style.textContent =
      '.ad-notice{position:fixed;left:12px;right:12px;bottom:12px;z-index:300;max-width:640px;margin:0 auto;padding:18px 20px;' +
      'background:#0B2341;color:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-size:.95rem;line-height:1.5}' +
      '.ad-notice p{margin:0 0 14px}.ad-notice a{color:#F5B50A}' +
      '.ad-notice-buttons{display:flex;gap:10px}.ad-notice button{flex:1;min-height:46px;border-radius:999px;font:600 1rem var(--font-head,sans-serif);cursor:pointer}' +
      '.ad-notice .ad-yes{background:#F5B50A;color:#0B2341;border:2px solid #F5B50A}.ad-notice .ad-no{background:transparent;color:#fff;border:2px solid #fff}' +
      'body.has-ad-notice{padding-bottom:190px}';
    document.head.appendChild(style);
    notice = document.createElement('div');
    notice.className = 'ad-notice';
    notice.setAttribute('role', 'region');
    notice.setAttribute('aria-label', 'Ad cookie choice');
    notice.innerHTML = '<p>With your OK, we use Meta (Facebook and Instagram) cookies on this page to measure our ads. ' +
      'We never send Meta what you type into the form. <a href="/privacy">Privacy Policy</a></p>' +
      '<div class="ad-notice-buttons"><button type="button" class="ad-yes">Accept</button><button type="button" class="ad-no">Decline</button></div>';
    notice.querySelector('.ad-yes').addEventListener('click', function () { setChoice('yes'); hideNotice(); loadPixel(); });
    notice.querySelector('.ad-no').addEventListener('click', function () { setChoice('no'); hideNotice(); stopPixel(); });
    document.body.appendChild(notice);
    document.body.classList.add('has-ad-notice');
  }
  function hideNotice() {
    if (!notice) return;
    notice.remove();
    notice = null;
    document.body.classList.remove('has-ad-notice');
  }

  // "Ad cookie choices" links let visitors change their answer
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('[data-ad-choices]');
    if (!link) return;
    e.preventDefault();
    showNotice();
    notice.querySelector(getChoice() === 'yes' ? '.ad-no' : '.ad-yes').focus();
  });

  function start() {
    var choice = getChoice();
    if (choice === 'yes') loadPixel();
    else if (choice !== 'no') showNotice();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
