# Raccolta dati VEGA

Profili e risultati condivisi finiscono in un foglio Google (schede `profili` e `risultati`) nella cartella `VEGA_dati` del tuo Drive.
Sul Mac la cartella compare con Google Drive per desktop; per analizzare i dati esporta le schede in CSV.
Le due schede si collegano con `uid` + `profileId`.

## Attivazione (una volta sola)
1. Vai su https://script.google.com → Nuovo progetto, incolla `Code.gs`.
2. Seleziona la funzione `setup`, premi Esegui e autorizza.
3. Esegui il deployment → Nuovo deployment → Applicazione web. Esegui come: **me**. Chi ha accesso: **chiunque**.
4. Copia l'URL in `src/config.js` (`DATA_URL`), inserisci anche `CONTACT_EMAIL`, poi rifai la build.
5. Metti la stessa email in `public/privacy.html`.

"Chiunque" significa che chi conosce l'URL può scrivere righe: i dati vanno controllati prima di usarli.

## Usare i dati
Ogni 2-3 mesi scarica le schede come CSV. Per ogni munizione confronta `measuredMrad` e `predictedMrad` alle varie distanze,
scarta i valori anomali e, se lo scarto è costante con molti utenti diversi (`uid`), correggi BC o fattore di taratura
nella versione successiva. L'app non si aggiorna da sola: la correzione la decidi e la pubblichi tu.
