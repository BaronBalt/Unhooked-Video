// Delade inställningar (används av både content script och popup).
var api = typeof browser !== "undefined" ? browser : chrome;

var YTF_DEFAULTS = {
  enabled: true,
  redirectHome: true,     // "/" -> prenumerationer
  hideHome: true,         // dölj startsidans flöde (om du ändå hamnar där)
  hideRelated: true,      // dölj rekommenderade videor bredvid/under videon
  hideShorts: true,       // dölj Shorts överallt
  redirectShorts: true,   // /shorts/ID -> vanlig videospelare
  hideEndscreen: true,    // dölj slutskärmens förslag
  hideComments: false,    // dölj kommentarer
  hideExplore: true,      // dölj Utforska/Trendigt
  hideSearchSuggestions: false // dölj "folk tittade också på" etc. i sökresultat
};

var YTF_LABELS = {
  enabled: "Aktivt",
  redirectHome: "Startsida → Prenumerationer",
  hideHome: "Dölj startsidans flöde",
  hideRelated: "Dölj rekommenderade videor",
  hideShorts: "Dölj Shorts",
  redirectShorts: "Öppna Shorts som vanlig video",
  hideEndscreen: "Dölj slutskärm och autoplay-förslag",
  hideComments: "Dölj kommentarer",
  hideExplore: "Dölj Utforska / Trendigt",
  hideSearchSuggestions: "Rensa algoritmförslag i sökresultat"
};

function ytfLoad() {
  return new Promise(function (resolve) {
    try {
      var p = api.storage.local.get(YTF_DEFAULTS, function (r) { resolve(r || YTF_DEFAULTS); });
      if (p && typeof p.then === "function") p.then(resolve, function () { resolve(YTF_DEFAULTS); });
    } catch (e) { resolve(YTF_DEFAULTS); }
  });
}
