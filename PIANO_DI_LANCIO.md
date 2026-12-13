# VEGA — Piano di lancio (13/12/2026)

Ipotesi: beta gratuita. Se un giorno l'app diventa a pagamento o ha pubblicità, vanno rivisti i punti "Open-Meteo" e "DSA".

## Fase 0 — Funziona sul tuo iPhone (1-2 settimane)
- [ ] Controlla macOS: serve Sequoia 15.6 o successivo per Xcode 26. L'iMac Intel arriva al massimo a Xcode 26.
- [ ] Installa Xcode 26 e Node 22+, poi esegui `prepara.command`.
- [ ] Prima prova con Apple ID gratuito (l'app installata scade dopo 7 giorni).
- [ ] Se Xcode 26 non installa su iOS 27, passa da TestFlight (Fase 1).

Prove da fare sul telefono (mai testate su iOS vero):
- [ ] Voce: "timer 90", "via", "vai" a ogni colpo, "alzo", "150", "stop", "Vega vento 3 da sinistra"
- [ ] La voce dell'app non viene presa per un comando (con altoparlante)
- [ ] Voce e risposta con cuffie Bluetooth e senza (annota il ritardo)
- [ ] Visore: ricerca, connessione, riconnessione dopo spegnimento
- [ ] Meteo da posizione, permesso negato, modalità aereo
- [ ] Rilevamento colpi con microfono
- [ ] Profili e stage ancora presenti dopo chiusura forzata e dopo aggiornamento

## Fase 1 — Beta chiusa con TestFlight (4-6 settimane)
- [ ] Iscrizione Apple Developer Program (99 $/anno)
- [ ] Controlla che il nome "VEGA" sia disponibile su App Store Connect; riserva: "VEGA PRS"
- [ ] Completa l'informativa privacy (email di contatto) e pubblicala a un indirizzo web
- [ ] Attiva la raccolta dati (`raccolta-dati/LEGGIMI.md`)
- [ ] 5 tiratori interni, poi 20-30 (i tester esterni richiedono una revisione Apple della beta)
- [ ] Ogni build TestFlight scade dopo 90 giorni
- Obiettivo per uscire: nessun blocco in gara, alzo verificato a fuoco da almeno 3 tiratori su 50-200 m

## Fase 2 — App Store (dopo la beta)
- [ ] Screenshot, descrizione in italiano e inglese, pagina di supporto
- [ ] Scheda "Privacy dell'app" coerente con l'informativa (posizione per il meteo; dati di tiro solo con consenso)
- [ ] Presentala come strumento per il tiro sportivo; aspettati una classificazione per età alta
- [ ] Note per il revisore: cosa fa la voce, che il visore è facoltativo

## Vincoli da non dimenticare
- **Aprile 2027:** Apple richiederà l'SDK iOS 27 (Xcode 27, solo Apple silicon). Servirà un Mac con chip M o una build in cloud (per esempio runner macOS di GitHub Actions).
- **Open-Meteo:** gratuito solo per uso non commerciale.
- **DSA (UE):** se distribuisci come "trader", nome, indirizzo e contatti compaiono sullo store. Con app a pagamento verifica anche la parte fiscale con un commercialista.
- **Calypso:** il vento automatico resta fermo finché non arriva il protocollo dal produttore.

## Dopo il lancio
- Aggiornamenti ogni 4-8 settimane. Prima di ogni release controlla i risultati raccolti.
- Lancio nel giro PRS rimfire: poligoni, gare, gruppi italiani. Messaggio: "solver pensato per il .22, con stage, timer e visore".
- Poi: Apple Watch, quindi valutare Android (Garmin più avanti).
