# VEGA su Android

Stato (13/12/2026): progetto creato in `android/`, **mai compilato né provato**.

## Sul Mac (una volta)
1. Scarica Android Studio dalla pagina ufficiale https://developer.android.com/studio/install — versione "Mac with Intel chip".
2. Primo avvio: procedura guidata "Standard", accetta le licenze dell'SDK.
3. `Open` → cartella `android` di questo progetto. Attendi la fine di "Gradle sync".

## Sul telefono (una volta)
1. Impostazioni → Info telefono → tocca 7 volte "Numero build".
2. Opzioni sviluppatore → attiva "Debug USB". Collega il cavo e accetta la richiesta sul telefono.

## Installare
In Android Studio scegli il telefono in alto e premi ▶.

Dopo una modifica al codice web: `npx vite build --mode native && npx cap sync android`, poi ▶.

APK da dare a un tester: menu Build → "Build APK(s)" (è una build di prova, firmata con la chiave di debug).

## Da verificare sul telefono
- Comandi vocali: riconoscimento continuo, eventuali bip, risposta con e senza cuffie (serve il servizio vocale Google e l'italiano installato)
- Voce dell'app (usa la sintesi di Android, non quella del browser)
- Visore: ricerca e connessione Bluetooth
- Meteo da posizione, rilevamento colpi col microfono
- Schermo sempre acceso, tasto "indietro", margini in alto e in basso
