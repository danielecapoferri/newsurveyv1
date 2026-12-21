# Prototipo Survey Web (mobile)

**Link pubblico (GitHub Pages):** https://danielecapoferri.github.io/newsurveyv1/ · repo: https://github.com/danielecapoferri/newsurveyv1 (pubblica)

**Versioni online:**
- v0: https://danielecapoferri.github.io/newsurveyv1/v0/ (`js/flows/v0.js`, pagina `v0/index.html`, stili `css/v0.css`): la v1.1 con l'header col logo "Immobiliare.it Mutui" (`assets/img/logo-mutui.svg`, dal Figma 15739:210539) sopra la barra; la riga con ombra sotto l'header compare solo quando la pagina è scrollata (`headerLogo` in router.js). Per tornare indietro: `git revert` del commit 3f2c529
- v1: https://danielecapoferri.github.io/newsurveyv1/ (titolo che compare parola per parola; dal 2026-12-21 anche box città e dati anagrafici come la v1.2, impostati nell'export di default di `js/flows/base.js`)
- v1.1: https://danielecapoferri.github.io/newsurveyv1/v1.1/ (uguale alla v1, box città e dati anagrafici compresi; il titolo compare intero prima degli altri elementi)
- v1.2: https://danielecapoferri.github.io/newsurveyv1/v1.2/ (Figma del 2026-12-18: titolo come la v1.1, box città con animazione dei volti, nuovi testi e box agevolazioni nei dati anagrafici, schermata "Cosa ottieni con la stima" per fase)
- v3: https://danielecapoferri.github.io/newsurveyv1/v3/ (`js/flows/v3.js`, pagina `v3/index.html`): v1.1 fino al tempo, poi `js/steps/intestatari.js` (riepilogo + modali con `js/components/full-modal.js`, stili in `css/v3.css`) e finale `final-v2.js` con `email: false, trustpilot: true, emojiPrefix`
- v2.1: https://danielecapoferri.github.io/newsurveyv2/v2.1/ (`js/flows/v2-1.js`, pagina `../sito-v2/v2.1/`): la v2 con lo step email (`js/steps/email.js`) dopo i dati anagrafici e il finale solo telefono + Trustpilot (`final-v2.js` con `email: false, trustpilot: true`). Usa gli stili della v2 con `styleAs: 'v2'`
- v2: https://danielecapoferri.github.io/newsurveyv2/ (repo separata newsurveyv2, pubblicata dalla cartella `../sito-v2/` che `build.py` aggiorna; Figma 15469:26211: mascotte Immo in un cerchio accanto al titolo in ogni step, ferma per ora; nuovo passaggio tra step con il cerchio fermo e i contenuti a cascata; sirena vettoriale animata nel chip del 100%; finale senza loader)

**Selettore versioni:** in tutte le versioni, un long press di 0,6 s in qualsiasi punto di qualsiasi schermata apre una bottom sheet scura (stile Claude, fuori dal design system) con v1, v1.1, v1.2 e v2. Il tap apre il link della versione dal primo step (`?reset=1` + `t` per evitare la cache). Nei campi di testo il long press resta quello del telefono. Codice in `js/components/version-switcher.js` e `css/version-switcher.css` (lista versioni in `VERSIONS`).

Le versioni usano lo stesso codice. La v1.1 cambia solo l'ingresso del titolo (`js/flows/v1-1.js`, `titleEffect: 'block'`). La v2 (`js/flows/v2.js`, stili in `css/v2.css` confinati sotto `html[data-variant="v2"]`) aggiunge la testata con mascotte tramite `decorate`, `titleEffect: 'v2'` (ingresso in `js/core/motion.js`), `js/steps/final-v2.js` e le opzioni `bottom: 'proof'` / `speedMascot` in finalita.js e `sirenSvg` in progetto.js. La v1.2 (`js/flows/v1-2.js`) attiva in più opzioni che la v1 e la v1.1 non usano: `cityProof` in comune.js, `agevSearching`/`agevUnder` in anagrafici.js, lo step nuovo `js/steps/benefici.js` e la barra ricalcolata.

Prototipo navigabile del survey mutuo prima/seconda casa, fedele al Figma "Survey Web" (sezione Survey, 2026-12-15).
Funziona da 375 a 768 px: il layout si allarga, non scala. HTML, CSS e JavaScript, senza niente da installare.

## Come si apre sul Mac

```bash
cd ~/Desktop/Claude/projects/survey-boost/prototipo-web
python3 serve.py
```

Poi apri http://localhost:8080 nel browser. `serve.py` è un server senza cache: il telefono vede sempre l'ultima versione. Per fermarlo: `Ctrl + C` nel Terminale.

- `?reset=1` in fondo all'indirizzo ricomincia da zero (il prototipo ricorda dove eri anche se ricarichi la pagina)
- `?v=esempio-b` apre una variante (vedi sotto)

## Come si aggiorna il sito pubblico

```bash
python3 build.py
git add -A && git commit -m "Descrizione della modifica"
git push
```

GitHub Pages ripubblica da solo in 1-2 minuti. Sul telefono basta ricaricare il link (aggiungi `?reset=1` per ripartire da zero).

## Come si apre dal telefono con ngrok (alternativa locale)

ngrok crea un indirizzo pubblico temporaneo (https://…ngrok-free.app) che porta al server acceso sul tuo Mac. Finché il Mac e i due comandi sono accesi, chiunque abbia il link vede il prototipo.

**Una volta sola**
1. Installa ngrok: `brew install ngrok`
2. Crea un account gratuito su ngrok.com e copia il tuo authtoken dalla dashboard (Getting Started > Your Authtoken)
3. Collega il token: `ngrok config add-authtoken IL_TUO_TOKEN` (lo scrivi tu nel Terminale, non va salvato in nessun file del progetto)

**Ogni volta**
1. Terminale 1: avvia il server (vedi sopra, porta 8080)
2. Terminale 2: `ngrok http 8080`
3. Copia l'indirizzo `https://…` alla riga *Forwarding* e aprilo dal telefono
4. La prima volta ngrok mostra una pagina di avviso: tocca *Visit Site*
5. Per spegnere: `Ctrl + C` in tutti e due i terminali

Con il piano gratuito l'indirizzo cambia a ogni avvio. Se vuoi sempre lo stesso, ngrok dà un dominio fisso gratuito (dashboard > Domains): poi usi `ngrok http --url=IL-TUO-DOMINIO.ngrok-free.app 8080`.

## Come è fatto (per le varianti A/B)

```
index.html
css/        tokens.css (colori, raggi, font del DS) · components.css · motion.css · steps.css
js/core/    router (navigazione + barra) · motion (animazioni d'ingresso) · state · format
js/components/  textfield, data, telefono, dropdown, selezioni, toast, bottom sheet, marquee banche
js/steps/   uno file per step, con i testi di default e le regole (es. RULES in progetto.js)
js/flows/   base.js = flusso del Figma · esempio-b.js = come si fa una variante
data/comuni.js  8232 comuni da cities.md
```

**Pacchetto unico (dist/):** `index.html` carica `dist/app.js` e `dist/app.css`, cioè tutto il codice e le immagini in due file. Serve perché ngrok gratuito perde qualche richiesta se sono tante: con i file separati la pagina poteva restare bianca. Dopo ogni modifica al codice si rigenera con `python3 build.py`. `dev.html` carica i file separati, per lo sviluppo in locale.

**Nuova variante:** duplica `js/flows/esempio-b.js`, rinominalo (es. `variante-c.js`), cambia ordine, testi o step, poi apri `?v=variante-c`. Il flusso base non si tocca.

Valori da tarare in un punto solo:
- velocità e dimensioni dei loghi banche: `MARQUEE` in `js/components/marquee.js`
- soglie LTV e limiti importi: `RULES` in `js/steps/progetto.js`
- tempi dell'effetto titolo e della cascata: `TIMING` in `js/core/motion.js`
- avanzamento barra per step: `progress` in `js/flows/base.js`
