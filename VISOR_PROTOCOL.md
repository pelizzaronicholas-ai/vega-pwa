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
