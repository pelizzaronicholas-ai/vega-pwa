# VEGA — Piano di prova e lancio (aggiornato 13/12/2026)

Ipotesi: beta gratuita. Se l'app diventa a pagamento o ha pubblicità vanno rivisti "Open-Meteo" e "DSA".

## Stato
- App iOS: ultima versione installata sull'iPhone di Nicholas con Apple ID gratuito (scade ogni 7 giorni, prossima: 20/12).
- Web app pubblica: v3.0.0, **senza** le novità del 13/12 (reticolo, traccia, card stage).
- Android: progetto creato in `android/`, mai compilato né provato (vedi `LEGGIMI_ANDROID.md`).
- Guida per i tester: `VEGA_Guida.pdf`.

## Fase 0 — Prova tua, al poligono (1-2 settimane)
- [ ] Voce: "timer 90", "via", "vai" a ogni colpo, "alzo", "150", "stop", "Vega vento 3 da sinistra", "bersaglio 75"
- [ ] Voce e risposta con e senza cuffie (annota il ritardo)
- [ ] Visore: connessione, riconnessione, card stage, reticolo, spegnimento/accensione
- [ ] Meteo da posizione, permesso negato, modalità aereo
- [ ] Rilevamento colpi con microfono
- [ ] Profili e stage presenti dopo chiusura forzata e reinstallazione
- [ ] Alzo verificato a fuoco su 50-200 m
- [ ] "SALVA" poi "CARICA STAGE": deve restare una sola copia (corretto il 13/12)

## Fase 1 — Cosa serve prima di dare l'app ad altri
- [ ] Email di contatto nell'informativa privacy, pubblicata a un indirizzo web
- [ ] Attivare la raccolta dati (`raccolta-dati/LEGGIMI.md`), oppure togliere la casella nella beta
- [ ] Apple Developer Program (99 $/anno): senza, gli iPhone degli altri non possono installarla in modo praticabile
- [ ] Nome "VEGA" libero su App Store Connect (riserva: "VEGA PRS")
- [ ] Elenco tester: nome, telefono (iPhone/Android), email Apple o Gmail, carabina/ottica/munizione

## Fase 2 — Beta iPhone con TestFlight (4-6 settimane)
- [ ] 2-5 tiratori fidati, poi 20-30 (link pubblico o email; fino a 10.000 esterni)
- [ ] La prima build per esterni passa una revisione Apple; ogni build dura 90 giorni
- [ ] Un solo canale per le segnalazioni (gruppo WhatsApp o modulo): cosa facevi, cosa ti aspettavi, cosa è successo, screenshot
- Esito per uscire: nessun blocco in gara, alzo confermato a fuoco da almeno 3 tiratori

## Fase 3 — Android (in parallelo alla beta iPhone)
- [x] Creare il progetto Android (Capacitor), permessi, voce di sistema, icone
- [ ] Installare Android Studio sull'iMac
- [ ] Verificare sul tuo telefono: riconoscimento vocale (è la parte più a rischio), Bluetooth visore, salvataggio
- [ ] Primi tester: APK installato a mano (gratis)
- [ ] Google Play: registrazione 25 $ una volta. Account personale nuovo: test chiuso con **almeno 12 tester iscritti per 14 giorni consecutivi** prima di chiedere la pubblicazione
  (https://support.google.com/googleplay/android-developer/answer/14151465). Gli account "organizzazione" sono esenti (serve D-U-N-S).

## Fase 4 — Pubblicazione
- [ ] App Store: screenshot, descrizione IT/EN, pagina di supporto, scheda "Privacy dell'app"
- [ ] Presentarla come strumento per il tiro sportivo; note per il revisore (voce, visore facoltativo)
- [ ] Google Play: stessi materiali, modulo "Sicurezza dei dati"

## Vincoli
- Aprile 2027: Apple richiederà l'SDK iOS 27 (solo Mac Apple silicon): serve un Mac con chip M o una build in cloud.
- Open-Meteo: gratuito solo per uso non commerciale.
- DSA (UE): da "trader" nome, indirizzo e contatti compaiono sullo store; con app a pagamento sentire un commercialista.
- Vento automatico da anemometro: fermo finché non arriva il protocollo dal produttore.

## Dopo il lancio
- Aggiornamenti ogni 4-8 settimane. Poi Apple Watch (più avanti Garmin).
