/* Arabic / English toggle for the inner pages.
   Order: ?lang= in the link, then a #section of one language, then the
   visitor's last choice, then the browser's language. */
(function () {
  var root = document.documentElement;
  var KEY = "mushaf-lang";

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function remember(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }
  function langOfHash(hash) {
    if (!hash || hash.length < 2) return null;
    var el = document.getElementById(decodeURIComponent(hash.slice(1)));
    var box = el && el.closest ? el.closest("[data-lang]") : null;
    return box ? box.getAttribute("data-lang") : null;
  }
  function apply(lang) {
    lang = lang === "en" ? "en" : "ar";
    root.classList.remove("lang-ar", "lang-en");
    root.classList.add("lang-" + lang);
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    var title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;
    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-set-lang") === lang ? "true" : "false");
    }
    return lang;
  }

  var query = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  var browser = (navigator.language || "ar").toLowerCase().indexOf("ar") === 0 ? "ar" : "en";
  var start = query || null;
  document.addEventListener("DOMContentLoaded", function () {
    var lang = apply(start || langOfHash(location.hash) || stored() || browser);
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        target.scrollIntoView();
        // Web fonts change the text's height; land on the section again.
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(function () { target.scrollIntoView(); });
        }
      }
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-set-lang]");
      if (btn) {
        e.preventDefault();
        lang = apply(btn.getAttribute("data-set-lang"));
        remember(lang);
        // Keep the reader at the same part of the page in the other language.
        var pair = btn.getAttribute("data-set-lang") === "en" ? "data-pair-en" : "data-pair-ar";
        if (location.hash) {
          var cur = document.getElementById(location.hash.slice(1));
          var to = cur && cur.getAttribute(pair);
          if (to) { history.replaceState(null, "", "#" + to); document.getElementById(to).scrollIntoView(); }
        }
        return;
      }
      // An in-page link to a section of the other language switches to it.
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a) {
        var want = langOfHash(a.getAttribute("href"));
        if (want && want !== lang) { lang = apply(want); }
      }
    });
    window.addEventListener("hashchange", function () {
      var want = langOfHash(location.hash);
      if (want && want !== lang) lang = apply(want);
    });
  });
  // Before first paint, so the page never flashes both languages.
  apply(start || stored() || browser);
})();
