// Unhooked – content script. Körs på www.youtube.com och m.youtube.com (iPhone).
(function () {
  var settings = Object.assign({}, YTF_DEFAULTS);
  var root = document.documentElement;
  var CLASS_KEYS = ["hideHome", "hideRelated", "hideShorts", "hideEndscreen",
                    "hideComments", "hideExplore", "hideSearchSuggestions"];

  function applyClasses() {
    CLASS_KEYS.forEach(function (k) {
      root.classList.toggle("ytf-" + k, !!(settings.enabled && settings[k]));
    });
    root.classList.toggle("ytf-on", !!settings.enabled);
  }

  function isHome(path) {
    return path === "/" || path === "" || path === "/index" || path === "/feed/home";
  }

  function checkRedirect() {
    if (!settings.enabled) return;
    var loc = window.location;
    var path = loc.pathname;

    if (settings.redirectHome && isHome(path)) {
      loc.replace("/feed/subscriptions");
      return;
    }
    if (settings.hideExplore && /^\/feed\/(explore|trending)/.test(path)) {
      loc.replace("/feed/subscriptions");
      return;
    }
    if (settings.redirectShorts) {
      var m = path.match(/^\/shorts\/([A-Za-z0-9_-]{6,})/);
      if (m) {
        loc.replace("/watch?v=" + m[1]);
        return;
      }
    }
  }

  // Stäng av autoplay till nästa video när det går (desktop-knapp).
  function disableAutoplay() {
    if (!settings.enabled || !settings.hideEndscreen) return;
    var btn = document.querySelector('.ytp-autonav-toggle-button[aria-checked="true"]');
    if (btn) btn.click();
    var mBtn = document.querySelector('.ytm-autonav-toggle-button-container[aria-pressed="true"]');
    if (mBtn) mBtn.click();
  }

  // YouTube är en SPA: URL:en ändras utan ny sidladdning. Bevaka ändringar.
  var lastUrl = "";
  function onTick() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      checkRedirect();
      setTimeout(disableAutoplay, 1500);
    }
  }

  applyClasses();
  checkRedirect(); // tidigt, med standardvärden, så startsidan aldrig hinner synas

  ytfLoad().then(function (s) {
    settings = Object.assign({}, YTF_DEFAULTS, s);
    applyClasses();
    checkRedirect();
  });

  api.storage.onChanged.addListener(function (changes, area) {
    if (area !== "local") return;
    Object.keys(changes).forEach(function (k) { settings[k] = changes[k].newValue; });
    applyClasses();
    checkRedirect();
  });

  window.addEventListener("popstate", onTick);
  window.addEventListener("yt-navigate-finish", onTick); // desktop-event
  document.addEventListener("state-navigateend", onTick); // mobil-event
  setInterval(onTick, 400); // reservlösning, billig
})();
