// Unhooked – content script. Runs on www.youtube.com and m.youtube.com (iPhone).
(function () {
  var settings = Object.assign({}, YTF_DEFAULTS);
  var root = document.documentElement;
  var CLASS_KEYS = ["hideHome", "hideRelated", "hideShorts", "hideEndscreen",
                    "hideComments", "hideExplore", "hideSearchSuggestions", "hideAI"];

  function applyClasses() {
    CLASS_KEYS.forEach(function (k) {
      root.classList.toggle("ytf-" + k, !!(settings.enabled && settings[k]));
    });
    root.classList.toggle("ytf-on", !!settings.enabled);
    scan(document.body);
    updateScrollLock();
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

  // ---- Dynamic hiding (comments, AI) ----
  // YouTube renames its elements often, so besides the CSS selectors we scan
  // new elements and tag matches with a class. The classes only take effect
  // while the matching html.ytf-* class is set (see content.css).
  var COMMENT_CONTAINERS = [
    "ytm-item-section-renderer",
    "ytm-engagement-panel-section-list-renderer",
    "ytm-engagement-panel",
    "ytd-item-section-renderer",
    "ytd-engagement-panel-section-list-renderer"
  ].join(",");
  var BUTTON_WRAPPERS = [
    "yt-button-view-model", "button-view-model", "ytm-button-renderer",
    "ytd-button-renderer", "ytm-slim-metadata-button-renderer",
    "ytm-slim-metadata-toggle-button-renderer", "yt-chip-cloud-chip-renderer",
    "ytm-chip-cloud-chip-renderer"
  ].join(",");
  // Labels of YouTube's AI "Ask" button in a few languages.
  var AI_LABEL = /^(ask|ask about this video|fråga|fråga om videon|spør|spørg|fragen|demander|preguntar|chiedi|vraag|zapytaj|perguntar)\b/i;
  var AI_TEXT = /(ai[- ]generated|ai[- ]genererad|ai-sammanfattning|summarized by ai|sammanfattad av ai)/i;

  var PROTECTED_BUTTONS = "ytm-segmented-like-dislike-button-renderer, like-button-view-model, dislike-button-view-model, segmented-like-dislike-button-view-model";

  function isYt(n) { return /^(ytm|ytd|yt)-/.test(n); }

  var PROTECTED = "video, #movie_player, ytm-slim-video-metadata-section-renderer, ytm-slim-video-information-renderer, ytm-slim-video-action-bar-renderer, ytm-segmented-like-dislike-button-renderer, like-button-view-model, dislike-button-view-model, segmented-like-dislike-button-view-model, ytd-menu-renderer, #top-level-buttons-computed";

  function safeTarget(target, el, maxButtons) {
    if (target === el) return el;
    // Never hide the player, title or the like/dislike/share row by accident.
    if (target.matches(PROTECTED) || target.querySelector(PROTECTED)) return el;
    if (maxButtons && target.querySelectorAll("button, [role=button]").length > maxButtons) return el;
    return target;
  }

  function checkComment(el) {
    var n = el.localName;
    if (n.indexOf("comment") !== -1 && isYt(n)) {
      safeTarget(el.closest(COMMENT_CONTAINERS) || el, el).classList.add("ytf-comment-hidden");
    }
  }

  function checkAI(el) {
    var n = el.localName;
    if (isYt(n) && /(you-?chat|ai-summary|video-summary|summary-content)/.test(n)) {
      el.classList.add("ytf-ai-hidden");
      return;
    }
    if (n === "button" || el.getAttribute("role") === "button") {
      var label = (el.getAttribute("aria-label") || (el.querySelector("button, [role=button]") ? "" : el.textContent) || "").trim();
      if (label && label.length < 40 && AI_LABEL.test(label)) {
        if (el.closest(PROTECTED_BUTTONS)) return; // like/dislike etc.
        safeTarget(el.closest(BUTTON_WRAPPERS) || el, el, 1).classList.add("ytf-ai-hidden");
      }
    }
    // Small text badges such as "AI-generated summary"
    if (el.childElementCount === 0 && el.textContent && el.textContent.length < 80 && AI_TEXT.test(el.textContent)) {
      var box = el.closest("ytm-expandable-metadata-renderer, ytd-expandable-metadata-renderer, ytm-item-section-renderer, ytd-structured-description-content-renderer > *");
      if (box) safeTarget(box, el, 2).classList.add("ytf-ai-hidden");
    }
  }

  function checkElement(el) {
    if (settings.hideComments) checkComment(el);
    if (settings.hideAI) checkAI(el);
  }

  function scan(node) {
    if (!settings.enabled || !(settings.hideComments || settings.hideAI)) return;
    if (!node || node.nodeType !== 1) return;
    checkElement(node);
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);
    var el;
    while ((el = walker.nextNode())) checkElement(el);
  }

  var observer = new MutationObserver(function (mutations) {
    if (!settings.enabled || !(settings.hideComments || settings.hideAI)) return;
    for (var i = 0; i < mutations.length; i++) {
      var m = mutations[i];
      if (m.type === "attributes" || m.type === "characterData") {
        var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (t) checkElement(t.closest("button, [role=button]") || t);
        continue;
      }
      var added = m.addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType === 1) scan(n);
        else if (n.nodeType === 3 && n.parentElement) checkElement(n.parentElement.closest("button, [role=button]") || n.parentElement);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true,
                           attributes: true, attributeFilter: ["aria-label"] });

  // ---- Scroll lock on the watch page ----
  // With recommendations hidden there is nothing below the video, so stop the
  // page from scrolling. On m.youtube.com the area under the player is often
  // its own scroll container, so that one is locked too. Panels (description,
  // comments) don't contain the title/action bar and still scroll.
  var WATCH_CONTENT = "ytm-slim-video-action-bar-renderer, ytm-slim-video-metadata-section-renderer, ytm-slim-video-information-renderer, ytm-single-column-watch-next-results-renderer, ytd-watch-metadata";

  function isLocked() {
    return root.classList.contains("ytf-lockScroll");
  }

  function updateScrollLock() {
    var lock = settings.enabled && settings.lockWatchScroll && settings.hideRelated &&
               location.pathname === "/watch";
    root.classList.toggle("ytf-lockScroll", !!lock);
    if (!lock) return;
    if (window.scrollY > 0) window.scrollTo(0, 0);
    // Lock every scroll container that holds the video title / action bar.
    var anchor = document.querySelector(WATCH_CONTENT);
    for (var el = anchor && anchor.parentElement; el && el !== root; el = el.parentElement) {
      var oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll" || el.scrollTop > 0) {
        el.scrollTop = 0;
        el.classList.add("ytf-noscroll");
      }
    }
  }

  function nearestScroller(el) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1) {
        var oy = getComputedStyle(el).overflowY;
        if (oy === "auto" || oy === "scroll") return el;
      }
    }
    return null;
  }

  document.addEventListener("touchmove", function (e) {
    if (!isLocked()) return;
    if (e.touches && e.touches.length > 1) return; // allow pinch zoom
    var sc = nearestScroller(e.target);
    if (!sc || sc.classList.contains("ytf-noscroll") || sc.querySelector(WATCH_CONTENT)) {
      e.preventDefault();
    }
  }, { passive: false });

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
  var lockTicks = 0;
  function onTick() {
    // Re-apply the lock for a few seconds after load: the page builds lazily.
    if (isLocked() && lockTicks++ % 3 === 0) updateScrollLock();
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      checkRedirect();
      updateScrollLock();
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
