# VEGA — sottoprogetti

Quattro pezzi, separati ma collegati. Ognuno ha la sua cartella, il suo stato e la sua interfaccia verso gli altri.

| Pezzo | Cosa è | Dove sta | Stato |
|---|---|---|---|
| **VEGA app** | App iPhone/PWA: balistica, stage, timer, Sessione video | questo repo (`src/`, `ios/`, `android/`) | in uso |
| **Vision** | Visore sul fucile: display, IMU (cant, canna, volata, colpo), BLE verso l'app | `subprojects/vision/` | firmware scritto, mai provato su hardware |
| **Vision-Plus** | Vision + misuratore di distanza | `subprojects/vision-plus/` | da definire (non iniziato) |
| **Vision Light** | Solo lente con punto rosso, modulo comune integrabile in Vision e Vision-Plus | `subprojects/vision-light/` | da definire (non iniziato) |

```
                 ┌────────────── VEGA app (iPhone) ──────────────┐
                 │  balistica · stage · timer · Sessione video   │
                 └───────────────▲───────────────────────────────┘
                                 │ BLE (VISOR_PROTOCOL.md)
                    ┌────────────┴────────────┐
                    │                         │
                 Vision               Vision-Plus (= Vision + misuratore distanza)
                    ▲                         ▲
                    └─────── Vision Light ────┘
                  (lente + punto rosso: modulo comune)
```

## Regole di separazione
- **Contratto fra app e dispositivi = `VISOR_PROTOCOL.md`** (root del repo). Si cambia lì, mai a metà fra app e firmware.
- L'app non dipende dall'hardware: se Vision non è collegato mostra "dati assenti", non inventa valori. Il telefono non è mai sorgente di cant/canna/stabilità (sta su treppiede).
- Vision-Plus **estende** Vision (stessi messaggi + distanza), non lo sostituisce.
- Vision Light è **meccanico/ottico** e non parla BLE per conto suo: se serve alimentazione o regolazione del punto, passa dal dispositivo che lo ospita (Vision o Vision-Plus).
- Nessun sottoprogetto importa codice da `src/solver.js` o dagli altri file critici dell'app.

## Dati dal Vision usati oggi dall'app
Messaggi `imu` (campioni a 50/s: yaw, pitch, cant; evento sparo da rinculo). Li usa la Sessione video per cant, inclinazione canna, stabilità e traccia, e come rilevatore di colpo. Vedi `subprojects/vision/README.md`.
