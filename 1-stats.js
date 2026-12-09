/* هاتريك — عدّاد الزوار: مجاني بالكامل، من غير أي حساب ومن غير كوكيز */
(function () {
  try {
    var NS = 'hattrick-kora.github.io';
    var API = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
    var KNOWN = ['EG','SA','AE','KW','QA','MA','DZ','TN','JO'];
    var LS = null, SS = null;
    try { LS = window.localStorage; } catch (e) {}
    try { SS = window.sessionStorage; } catch (e) {}

    function hit(k) {
      try { fetch(API + k, { cache: 'no-store' }).catch(function () {}); } catch (e) {}
    }
    function today() {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }

    /* كل فتحة للتطبيق */
    hit('views');

    /* جهاز جديد أول مرة */
    try {
      if (LS && !LS.getItem('htk_seen')) { LS.setItem('htk_seen', '1'); hit('devices'); }
    } catch (e) {}

    /* زيارة واحدة لكل جهاز في اليوم */
    var day = today();
    try {
      if (LS && LS.getItem('htk_day') !== day) { LS.setItem('htk_day', day); hit('day-' + day); }
    } catch (e) {}

    /* البلد */
    try {
      var cc = SS ? SS.getItem('htk_cc') : null;
      if (cc) hit('cty-' + cc);
      else fetch('https://api.country.is/', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var code = (j && j.country) || 'OTHER';
          if (KNOWN.indexOf(code) < 0) code = 'OTHER';
          try { if (SS) SS.setItem('htk_cc', code); } catch (e) {}
          hit('cty-' + code);
        }).catch(function () {});
    } catch (e) {}

    /* الشاشات */
    var seen = {};
    try { seen = JSON.parse((SS && SS.getItem('htk_scr')) || '{}') || {}; } catch (e) { seen = {}; }
    function screen(name) {
      if (!name || seen[name]) return;
      seen[name] = 1;
      try { if (SS) SS.setItem('htk_scr', JSON.stringify(seen)); } catch (e) {}
      hit('scr-' + name);
    }

    var st = window.setTab;
    if (typeof st === 'function') {
      window.setTab = function (t) { try { screen('tab-' + t); } catch (e) {} return st.apply(this, arguments); };
    }
    function wrap(fn, label) {
      var o = window[fn];
      if (typeof o !== 'function') return;
      window[fn] = function () { try { screen(label); } catch (e) {} return o.apply(this, arguments); };
    }
    wrap('openMatch', 'match');
    wrap('openStandings', 'standings');
    wrap('openArticle', 'article');

    try {
      var cur = (typeof S !== 'undefined' && S && S.tab) ? S.tab : 'matches';
      screen('tab-' + cur);
    } catch (e) { screen('tab-matches'); }
  } catch (e) {}
})();
