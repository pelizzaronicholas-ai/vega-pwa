# V.E.G.A — Log sessione 31/07/2026 (continuazione) — layout Home + fix Custom BC

Continuazione di `2026-07-31_motore-balistico-e-voce.md` (motore balistico + voce). In questa parte: crash su modello Custom, verifica numerica, redesign layout Home. Punto di ripartenza per la prossima sessione.

---

## Bug fix — crash su selezione modello Custom

Riportato dall'utente: selezionando Model=Custom in Edit Profile lo schermo diventava nero, e il solver comunque non dava il risultato atteso.

Causa reale: `src/App.jsx`, blocco Edit Profile — `color:SG` dentro il testo informativo mostrato solo quando `ep.bcModel==="CUSTOM"`. `SG` era definito solo nello scope del componente Settings (`const SG = T.textDim`, più in basso nel file), non in quello di Edit Profile. Selezionare Custom apriva quel blocco condizionale → `ReferenceError: SG is not defined` → crash del render → restava solo lo sfondo nero del body.

Fix: sostituito `SG` con `T.textDim`, già in scope e già usato correttamente poco sopra nella stessa sezione (righe ~2662-2681).

Verificato numericamente (Node, replica di `physSolve` con `CUSTOM_RF_T`/`customRfCd`, RWS R50: MV 342, zero 50m, h 6.5cm, no truing):
- BC 0.1975 (fittato contro Applied Ballistics) → 130m: 3.298 mrad, vs AB 3.26 (diff +0.04, in linea col residuo <0.05 validato su 75-200m)
- BC 0.148 (vecchio valore G1 di catalogo, lasciato per errore nel profilo dopo aver selezionato Custom) → 130m: 3.523 mrad → combacia esattamente col bug riportato (3.52)

Conclusione: non era un errore di curva, ma il campo BC del profilo rimasto al vecchio valore G1 mentre il modello era già passato a Custom.

Fix aggiuntivo — precompilazione BC: nel selettore Model di Edit Profile, passando a Custom da un altro modello il campo BC si aggiorna automaticamente a `0.1975` (il valore validato). Se si è già su Custom, ricliccarlo non sovrascrive un valore eventualmente ricalibrato a mano dall'utente.

---

## Redesign layout Home — Concept A

Validati 3 concept di layout via mockup interattivo (HUD evoluto / Strumento minimale / Bento console). Scelto **A**, applicato a `mainTab==="home"`:

- Chip distanza rapida spostati in cima (sostituiscono la vecchia "range card rapida" più in basso nella pagina, rimossa perché duplicata)
- Widget SOLUZIONE portato a piena larghezza come hero: ALZO 40px, VENTO 20px; sotto, la griglia MV/TOF/energia/dist ora ha card con bordo (prima era testo libero senza contenitore)
- Bersaglio/Vento/Timer spostati in una riga secondaria a 3 colonne sotto l'hero — non più alla pari con Soluzione in una griglia 2×N
- Truing resta a piena larghezza sotto la riga secondaria
- Bottom nav: icone da 18 a 22px, tab attiva segnalata con bordo superiore colorato invece del solo cambio colore testo
- `.vg-root`: aggiunto `max-width:480px; margin:0 auto`. Prima l'app non aveva alcun limite di larghezza — su desktop si allargava a tutta la finestra e le griglie interne (pensate per mobile) si rompevano visivamente (dati che sembravano "staccati" invece che in griglia compatta)

### Trade-off segnalato, non risolto
Aver spostato Bersaglio/Vento/Timer fuori dalla vista principale (ora più piccoli, sotto l'hero invece che alla pari) potrebbe costare tap in più durante una gara reale, dove vento e timer servono sott'occhio insieme al drop. Non ancora validato sul campo.

---

## Da testare

- Layout Home su iPhone reale — finora verificato solo su Chrome/Safari desktop con finestra ristretta a larghezza mobile
- Comportamento della riga secondaria Bersaglio/Vento/Timer durante uno stage realmente attivo (finora solo con `sol`/`wx` di sessione normale, non durante un vero stage con BLE/voce attivi insieme)
- Il trade-off di navigabilità sopra

---

## Prossimi moduli (invariati da stamattina)

1. Parsing OCR stage da foto/PDF (`parsePRSChunk`/`parseMultiStageText`)
2. Ring/bolla cant
3. BLE Kestrel 5700
4. Sequenziamento dx→sx / alto→basso
5. Stesso linguaggio visivo (chip, hero, indicatori netti) da applicare a STAR (wrist display) e companion Watch, quando si riprendono

---

## File toccati

Solo `src/App.jsx`. Aggiunto questo file di log in `dev-log/`.
