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

## Installera på iPhone utan Mac (GitHub Actions → TestFlight)

Kräver ett betalt Apple Developer-konto och ett GitHub-konto. Allt görs i webbläsaren och fungerar även från telefonen.
En Mac i GitHubs moln bygger appen och laddar upp den till TestFlight.

### 1. Hos Apple (engångsjobb)
1. **Team-ID:** developer.apple.com → Account → *Membership details* → kopiera *Team ID* (10 tecken).
2. **Bundle-ID:** developer.apple.com → *Certificates, IDs & Profiles* → *Identifiers* → **+** → *App IDs* → *App*.
   Välj *Explicit* och skriv t.ex. `app.unhooked`. Inga capabilities behövs.
3. **App-post:** appstoreconnect.apple.com → *Appar* → **+** → *Ny app*. Välj iOS, namnet *Unhooked Video*
   (eller något annat ledigt namn), språk svenska och bundle-ID:t från steg 2. SKU kan vara `un`.
4. **API-nyckel:** App Store Connect → *Användare och åtkomst* → *Integrationer* → *App Store Connect API*
   → *Teamnycklar* → **+**. Ge den åtkomsten **Admin** (behövs för att molnet ska kunna skapa
   signeringscertifikat). Ladda ner `.p8`-filen (det går bara en gång) och anteckna *Key ID* och *Issuer ID*.

### 2. På GitHub
1. Skapa ett nytt repo (privat går bra) och ladda upp innehållet i den här mappen.
   Alternativt: låt Claude pusha det åt dig.
2. Repo → *Settings* → *Secrets and variables* → *Actions*:
   - **Secrets** (fliken Secrets):
     - `TEAM_ID`: ditt Team-ID
     - `ASC_KEY_ID`: Key ID
     - `ASC_ISSUER_ID`: Issuer ID
     - `ASC_KEY_P8`: hela innehållet i `.p8`-filen, inklusive raderna `-----BEGIN PRIVATE KEY-----` och `-----END…`
   - **Variables** (fliken Variables):
     - `BUNDLE_ID`: t.ex. `app.unhooked`
3. *Actions* → **Bygg och ladda upp till TestFlight** → *Run workflow*. Det tar cirka 10 minuter.

### 3. På iPhonen
1. Efter uppladdningen bearbetar Apple bygget i 5–30 minuter. Det dyker sedan upp under *TestFlight* i App Store Connect.
2. TestFlight → *Intern testning* → skapa en grupp och lägg till dig själv. Du får ett mejl.
3. Installera **TestFlight**-appen från App Store och installera Unhooked därifrån.
4. *Inställningar → Appar → Safari → Tillägg → Unhooked* → slå på och tillåt **youtube.com**.

TestFlight-byggen gäller i **90 dagar**. Kör workflowen igen när tiden går ut, eller när du har ändrat något.
Varje push till `main` som ändrar `extension/` bygger automatiskt en ny version.
En privat GitHub-repo har ungefär 200 gratis Mac-minuter per månad, vilket räcker till cirka 15–20 byggen.
Med en publik repo är byggena gratis.

## Installera med egen Mac (alternativ)

Apple tillåter bara Safari-tillägg som ligger i en app, så tillägget måste paketeras i Xcode.

1. Installera **Xcode** från App Store på din Mac.
2. Kopiera mappen `yt-fokus` till Macen och kör i Terminal:
   ```bash
   cd yt-fokus
   xcrun safari-web-extension-converter extension \
     --app-name "Unhooked" --bundle-identifier app.unhooked \
     --ios-only --swift --no-prompt
   ```
   Xcode öppnar ett nytt projekt.
3. I Xcode: välj projektet → för **båda targets** (appen och "Extension"),
   gå till *Signing & Capabilities* → välj ditt Apple-ID som *Team*
   (lägg till det under Xcode → Settings → Accounts om det saknas).
4. Anslut iPhonen med kabel, välj den som mål högst upp och tryck **▶ Run**.
   - Första gången: på iPhonen, gå till *Inställningar → Allmänt → VPN och enhetshantering*
     och lita på din utvecklarprofil. Aktivera också *Utvecklarläge*
     (*Inställningar → Integritet och säkerhet → Utvecklarläge*) om du blir ombedd.
5. Aktivera tillägget på iPhonen: *Inställningar → Appar → Safari → Tillägg → Unhooked* → slå på
   och ge åtkomst till **youtube.com** ("Tillåt").
6. Öppna youtube.com i Safari. Du hamnar direkt på Prenumerationer.

### Bra att veta
- **Gratis Apple-ID:** appen slutar fungera efter **7 dagar** och måste köras från Xcode igen.
  Med ett betalt utvecklarkonto (99 USD/år) gäller den i ett år, och då kan du också lägga den på TestFlight.
- Tillägget fungerar bara i **Safari**, inte i YouTube-appen. Ta gärna bort YouTube-appen
  så att länkar öppnas i Safari.
- YouTube ändrar ibland sin HTML. Om något dyker upp igen behöver en selektor i
  `extension/content.css` uppdateras.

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

## Testa på datorn först (valfritt)
Safari på Mac: kör samma `xcrun`-kommando utan `--ios-only`, kör macOS-appen och slå på tillägget
under Safari → Inställningar → Tillägg. Du kan också ladda `extension/` som ett tillfälligt tillägg i
Firefox (`about:debugging`) eller Chrome (`chrome://extensions`, utvecklarläge).
