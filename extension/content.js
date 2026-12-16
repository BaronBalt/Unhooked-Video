// Unhooked – content script. Runs on www.youtube.com and m.youtube.com (iPhone).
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
    if (settings.enabled && settings.hideComments) scanComments(document.body);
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

  // ---- Comments ----
  // YouTube renames its comment elements often, so instead of relying only on
  // exact selectors, hide any YouTube element whose tag name contains "comment".
  // The class is only effective while html.ytf-hideComments is set (see CSS).
  var COMMENT_CONTAINERS = [
    "ytm-item-section-renderer",
    "ytm-engagement-panel-section-list-renderer",
    "ytm-engagement-panel",
    "ytd-item-section-renderer",
    "ytd-engagement-panel-section-list-renderer"
  ].join(",");

  function isCommentElement(el) {
    var n = el.localName;
    return n && n.indexOf("comment") !== -1 && /^(ytm|ytd|yt)-/.test(n);
  }

  function hideComment(el) {
    var target = el.closest(COMMENT_CONTAINERS) || el;
    // Never hide the whole watch page / feed by accident.
    if (target.querySelector("video, ytm-slim-video-metadata-section-renderer, ytm-slim-video-information-renderer")) {
      target = el;
    }
    target.classList.add("ytf-comment-hidden");
  }

  function scanComments(node) {
    if (!node || node.nodeType !== 1) return;
    if (isCommentElement(node)) hideComment(node);
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);
    var el;
    while ((el = walker.nextNode())) {
      if (isCommentElement(el)) hideComment(el);
    }
  }

  var observer = new MutationObserver(function (mutations) {
    if (!settings.enabled || !settings.hideComments) return;
    for (var i = 0; i < mutations.length; i++) {
      var added = mutations[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType !== 1) continue;
        if (isCommentElement(n)) hideComment(n);
        else if (n.firstElementChild) scanComments(n);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true });

  // ---- Autoplay ----
  // Turn off autoplay of the next video where a toggle exists.
  function disableAutoplay() {
    if (!settings.enabled || !settings.hideEndscreen) return;
    var btn = document.querySelector('.ytp-autonav-toggle-button[aria-checked="true"]');
    if (btn) btn.click();
    var mBtn = document.querySelector('.ytm-autonav-toggle-button-container[aria-pressed="true"]');
    if (mBtn) mBtn.click();
  }

  // ---- Navigation ----
  // YouTube is a single-page app: the URL changes without a page load.
  var lastUrl = "";
  function onTick() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      checkRedirect();
      setTimeout(disableAutoplay, 1500);
    }
  }

  applyClasses();
  checkRedirect(); // early, with defaults, so the home feed never flashes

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
  window.addEventListener("yt-navigate-finish", onTick); // desktop event
  document.addEventListener("state-navigateend", onTick); // mobile event
  setInterval(onTick, 400); // cheap fallback
})();
