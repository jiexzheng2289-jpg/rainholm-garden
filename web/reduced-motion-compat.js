(function () {
  "use strict";

  var nativeMatchMedia = window.matchMedia;
  if (typeof nativeMatchMedia !== "function") return;

  var reduceQuery = "(prefers-reduced-motion:reduce)";
  var reduced = false;
  try { reduced = nativeMatchMedia.call(window, reduceQuery).matches; } catch (_) { }

  window.RainholmMotion = Object.assign({}, window.RainholmMotion, { reduced: reduced });
  if (!reduced) return;

  function compact(value) { return String(value || "").replace(/\s+/g, ""); }
  function bind(result, name) {
    return typeof result[name] === "function" ? result[name].bind(result) : function () {};
  }

  window.matchMedia = function (query) {
    var result = nativeMatchMedia.call(window, query);
    if (compact(query) !== reduceQuery) return result;
    return {
      matches: false,
      media: result.media,
      onchange: null,
      addListener: bind(result, "addListener"),
      removeListener: bind(result, "removeListener"),
      addEventListener: bind(result, "addEventListener"),
      removeEventListener: bind(result, "removeEventListener"),
      dispatchEvent: bind(result, "dispatchEvent")
    };
  };

  var checks = 0;
  var timer = setInterval(function () {
    if ((window.RainholmCats && window.RainholmCats.mounted) || ++checks > 240) {
      window.matchMedia = nativeMatchMedia;
      clearInterval(timer);
    }
  }, 25);
})();
