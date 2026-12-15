# Protocollo VEGA <-> visore (BLE, Nordic UART Service)
Nome device: `VEGA-VISOR`. Il visore è peripheral, l'app è central.
Service `6e400001-b5a3-f393-e0a9-e50e24dcca9e`, RX (app->visore) `...0002`, TX (notify) `...0003`.
Un oggetto JSON per riga (`\n`), frammentato in pacchetti da 20 byte.

App -> visore (correzioni: + = su / destra):
- `{"t":"sol","d":150,"u":"mrad","e":4.34,"w":-0.3,"ws":4,"wd":90,"tg":"B","pos":"Prono","sh":2,"tof":520,"v":271,"en":96,"sup":0}`
- `{"t":"card","u":"mrad","rows":[[100,1.83,-0.1,361,295,114,0], ...]}` (dist, alzo, vento, tof, vel, energia, supersonico)
- `{"t":"stage","u":"mrad","par":90,"on":0,"i":0,"left":2,"ws":4,"wd":90,"tgs":[[dist,e,w,tof,v,en,sup,"A","Prono",2], ...]}` (stage completo, `tgs:[]` = nessuno stage)
- `{"t":"timer","s":90,"run":1,"set":90}` (`set` = valore impostato: a zero, dopo 3 s, il visore torna lì)

Visore -> app:
- `{"t":"btn","a":"next"}` (avvia stage pronto / bersaglio successivo), `{"t":"btn","a":"shot"}`
- `{"t":"btn","a":"dist","d":5}` (swipe sul campo distanza: + a destra, - a sinistra; ignorato durante uno stage)
- `{"t":"btn","a":"setd","d":175}` (riga toccata sulla dope card)
- `{"t":"btn","a":"pos","i":2,"left":1,"n":5,"s":42}` (alla riconnessione, se da scollegato si e' andati avanti; `i`=`n` stage finito, `s` secondi rimasti)
- `{"t":"st","bat":87}`

Il visore salva in flash soluzione, dope card, stage e avanzamento: restano disponibili scollegato e dopo lo spegnimento.

## Reticolo hold

App → visore: `{"t":"hold","u":"mrad","pts":[["A",75,3.38,0.04],...]}` (lettera, distanza, alzo, vento; max 12). `pts` vuoto cancella. Il visore li salva in flash.

## Range card degli stage

App → visore: `{"t":"scard","u":"mrad","pages":[{"n":"Stage 1","r":[["1",75,3.38,0.04],...]},...]}` (una schermata per stage: lettera, distanza, alzo, vento; max 12 pagine da 10 righe; alzo `null` = senza soluzione). `pages` vuoto cancella. Salvata in flash.

## Pagine del visore

Da sinistra: traccia volata · reticolo · **principale** · dope card · range card stage (una o più). Swipe a destra/sinistra per spostarsi, agli estremi ci si ferma. Cornice-bolla su tutte le pagine; timer piccolo sulle card stage.

## Traccia volata (solo visore con IMU)

La pagina "traccia" del visore cattura da sola (senza `rec`) e invia gli stessi messaggi `imu`: l'app salva la sessione 1 s dopo ogni sparo.

App → visore: `{"t":"rec","on":1}` avvia la cattura, `{"t":"rec","on":0}` la ferma.

Visore → app, `t:"imu"`:
- `{"t":"imu","err":1}` il visore non ha il sensore
- `{"t":"imu","cal":0}` calibrazione in corso (fucile fermo 1 s), `"cal":1` sensore pronto
- `{"t":"imu","s":[[ms,yaw,pitch,cant],...]}` 50 campioni/s a blocchi di 10. ms dall'inizio; yaw/pitch in centesimi di mrad (+ destra, + alto); cant in decimi di grado (+ troppo a destra)
- `{"t":"imu","shot":ms}` sparo rilevato dal picco di rinculo

## Uso nella Sessione video (app)
La Sessione riceve i messaggi `imu` per cant, inclinazione canna, stabilità e traccia, e usa `shot` come rilevatore di colpo. Per avere i campioni l'app invia `{"t":"rec","on":1}` all'apertura della cattura e `{"t":"rec","on":0}` all'uscita. Il visore calibra a fucile fermo (`cal:0` → `cal:1`) prima di inviare campioni. Senza visore collegato, o senza IMU, la Sessione mostra le inclinazioni come "n.d.". Il telefono non è mai sorgente di queste misure. Il protocollo non cambia.
