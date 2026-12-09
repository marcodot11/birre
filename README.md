# Le mie birre 🍺

Mappa di tutte le birre che ho bevuto, prese dai miei check-in su Untappd.
Ogni puntatore è un birrificio, nella sua città.

## File

| File | Cosa fa |
|---|---|
| `index.html` | La mappa (Leaflet + OpenStreetMap) |
| `beers.js` | I dati: birre, birrifici e coordinate |
| `correzioni.js` | Posizioni corrette a mano, applicate sopra `beers.js` |
| `estrai-birre.js` | Script da incollare nella console del browser per rigenerare `beers.js` |

## Aggiornare i dati

1. In Chrome, da loggato, apri `https://untappd.com/user/<username>/beers`.
2. Premi **F12** → **Console**, incolla tutto `estrai-birre.js` e premi Invio
   (la prima volta Chrome può chiedere di scrivere `allow pasting`).
3. Aspetta la fine: si scarica un nuovo `beers.js`.
4. Sostituisci `beers.js` in questa cartella, poi commit e push.

Se un birrificio è nel posto sbagliato, aggiungilo in `correzioni.js`
(chiave = link del birrificio su Untappd). Se invece va spostata una sola birra
(es. Raffo prodotta a Bari da Peroni), usa `BEER_FIXES_BEERS` con il link della birra.
Le correzioni restano valide anche quando rigeneri `beers.js`.

## Pubblicare con GitHub Pages

Nel repository su GitHub: **Settings → Pages → Build and deployment →
Source: Deploy from a branch → Branch: `main` / `(root)`** → Save.
Dopo un minuto il sito è su `https://<utente-github>.github.io/birre/`.
