# V.E.G.A — Vectored Engine Gauge & Aim

Calcolatore balistico per PRS con comandi vocali, stage, timer, visore da arma via Bluetooth.
Guida d'uso: `VEGA_Manuale.pdf` (si rigenera con `python3 docs/manuale.py`, aggiornato al 15/12/2026 con la Sessione).

| Ramo | Versione | Cosa contiene |
|---|---|---|
| `main` | 3.0.0 | PWA pubblicata (GitHub Pages), nuovi comandi vocali |
| `ios-app` | 3.0.0 | Sviluppo app iOS con Capacitor. Vedi `LEGGIMI_IOS.md` |

## Sottoprogetti
`subprojects/` separa i pezzi collegati dal protocollo `VISOR_PROTOCOL.md`: **Vision** (visore con IMU sul fucile), **Vision-Plus** (Vision + misuratore di distanza), **Vision Light** (lente con punto rosso, modulo comune). Vedi `subprojects/README.md`.

## Modalità Sessione (in prova)
Video con indicazioni sovrapposte (cattura, Activity, Shot list). Codice isolato in `src/session/`, dietro il flag `VITE_FEATURE_SESSION=1` (o `?session=1`), spento di default: a flag spento il codice non viene nemmeno caricato. Cant, canna e stabilità arrivano dal Vision via BLE, mai dai sensori del telefono. Build iOS con la Sessione: `VITE_FEATURE_SESSION=1 npx vite build --mode native` poi `npx cap sync ios` (non usare `prepara.command`, che spegne il flag).

## Sviluppo
```bash
npm install
npm run dev
npm test
npm run build       # PWA in dist/
npm run ios:sync    # build nativa e sync con ios/
```

Un push su `main` pubblica la PWA. BC in lb/in² × 703.07 = kg/m².
