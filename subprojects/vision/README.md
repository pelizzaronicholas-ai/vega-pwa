# Vision — visore sul fucile

**Ruolo:** display sul fucile (soluzione, dope card, reticolo hold, stage, timer) **e sorgente delle inclinazioni**: cant, inclinazione canna, movimento della volata, colpo da rinculo. L'app usa questi dati nella Sessione video.

## Hardware
- LilyGO T-Display S3 (senza IMU: la traccia risponde "nessun sensore") oppure Waveshare ESP32-S3-Touch-LCD-1.9 (con IMU QMI8658, CST816, LiPo).
- Per cant/volata serve la scheda con IMU.

## Firmware
- Sorgente attuale: `claude/vega_visor.ino` nel progetto Claude "V.E.G.A." (da portare in `subprojects/vision/firmware/` quando vuoi, copia non spostamento).
- Mai compilato con le librerie vere né provato su hardware. Da tarare sulla Waveshare: `AXIS_FWD`, `AXIS_UP0`, `SHOT_G` con .22LR, partitore batteria, backlight.

## Interfaccia con l'app
- BLE Nordic UART, nome `VEGA-VISOR`. Contratto: `VISOR_PROTOCOL.md`.
- Messaggi che la Sessione usa:
  - `{"t":"rec","on":1}` (app → visore) avvia lo streaming IMU; senza `rec` il visore non invia campioni.
  - `{"t":"imu","cal":0|1}` calibrazione: fucile fermo 1 s.
  - `{"t":"imu","s":[[ms,yaw,pitch,cant],...]}` yaw/pitch in centesimi di mrad, cant in decimi di grado (+ = troppo a destra).
  - `{"t":"imu","shot":ms}` colpo rilevato dal picco di rinculo.
  - `{"t":"imu","err":1}` nessun sensore.
- Zero della bolla: dito 3 s sulla distanza, sul visore.

## Da fare
Compilazione e prova su hardware; assi IMU; soglia sparo; batteria; luminosità regolabile.
