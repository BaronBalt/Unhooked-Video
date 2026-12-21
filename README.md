# Unhooked – algoritmfritt YouTube i Safari på iPhone

Ett Safari Web Extension som gör ungefär det Unhook gör i Firefox:

| Funktion | Standard |
|---|---|
| Startsidan → Prenumerationer (automatisk omdirigering) | På |
| Dölj startsidans flöde och "Hem"-fliken | På |
| Dölj rekommenderade videor under/bredvid videon | På |
| Dölj Shorts överallt (hyllor, flik, kanalflik) | På |
| Öppna `/shorts/…` som vanlig video | På |
| Dölj slutskärm, "nästa video" och stäng av autoplay | På |
| Dölj Utforska/Trendigt (omdirigeras till Prenumerationer) | På |
| Dölj kommentarer | Av |
| Rensa algoritmhyllor i sökresultat | Av |

Allt går att slå av och på i tilläggets meny (pusselbiten i Safaris adressfält).
Fungerar på både `m.youtube.com` (iPhone) och `www.youtube.com` (iPad/desktop).

## Filer
```
extension/
  manifest.json      Manifest V3
  settings.js        standardinställningar + etiketter
  content.js         omdirigeringar, SPA-bevakning, autoplay av
  content.css        döljregler (ytm-* = mobil, ytd-* = desktop)
  popup/             inställningsmeny med reglage
  icons/
```
