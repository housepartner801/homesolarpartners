// Meta Pixel for the ad pages only (/call and /thanks). Sends page views, plus one Lead per homeowner who submits the form.
// Nothing typed into the form is sent. Not loaded for visitors whose browser sends a Global Privacy Control signal.
(function () {
  'use strict';
  var ID = '1167530289082186';
  if (navigator.globalPrivacyControl) return;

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
})();
