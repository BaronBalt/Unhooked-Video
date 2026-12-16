// Shared settings (used by both the content script and the popup).
var api = typeof browser !== "undefined" ? browser : chrome;

var YTF_DEFAULTS = {
  enabled: true,
  redirectHome: true,     // "/" -> subscriptions
  hideHome: true,         // hide home feed (if you still end up there)
  hideRelated: true,      // hide recommendations next to/below the video
  hideShorts: true,       // hide Shorts everywhere
  redirectShorts: true,   // /shorts/ID -> regular player
  hideEndscreen: true,    // hide end screen suggestions
  hideComments: false,    // hide comments
  hideAI: true,           // hide AI features (Ask button/panel, AI summaries)
  lockWatchScroll: true,  // no empty scrolling below the player
  hideExplore: true,      // hide Explore/Trending
  hideSearchSuggestions: false // hide "people also watched" etc. in search
};

var YTF_LABELS = {
  enabled: "Enabled",
  redirectHome: "Home → Subscriptions",
  hideHome: "Hide home feed",
  hideRelated: "Hide recommended videos",
  hideShorts: "Hide Shorts",
  redirectShorts: "Open Shorts as regular videos",
  hideEndscreen: "Hide end screen & autoplay",
  hideComments: "Hide comments",
  hideAI: "Hide AI features (Ask, summaries)",
  lockWatchScroll: "Lock scrolling on video page",
  hideExplore: "Hide Explore / Trending",
  hideSearchSuggestions: "Hide algorithmic shelves in search"
};
function ytfLoad() {
  return new Promise(function (resolve) {
    try {
      var p = api.storage.local.get(YTF_DEFAULTS, function (r) { resolve(r || YTF_DEFAULTS); });
      if (p && typeof p.then === "function") p.then(resolve, function () { resolve(YTF_DEFAULTS); });
    } catch (e) { resolve(YTF_DEFAULTS); }
  });
}
