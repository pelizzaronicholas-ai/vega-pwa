# V.E.G.A — Vectored Engine Gauge & Aim

Calcolatore balistico per PRS con comandi vocali, stage, timer, visore da arma via Bluetooth.
Guida d'uso: `VEGA_Manuale.pdf` (si rigenera con `python3 docs/manuale.py`).

| Ramo | Versione | Cosa contiene |
|---|---|---|
| `main` | 3.0.0 | PWA pubblicata (GitHub Pages), nuovi comandi vocali |
| `ios-app` | 3.0.0 | Sviluppo app iOS con Capacitor. Vedi `LEGGIMI_IOS.md` |

## Sviluppo
```bash
npm install
npm run dev
npm test
npm run build       # PWA in dist/
npm run ios:sync    # build nativa e sync con ios/
```

Un push su `main` pubblica la PWA. BC in lb/in² × 703.07 = kg/m².
