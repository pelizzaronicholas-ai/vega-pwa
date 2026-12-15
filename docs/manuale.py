"""Genera VEGA_Manuale.pdf (python3 docs/manuale.py, richiede reportlab)."""
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer

S = getSampleStyleSheet()
H = ParagraphStyle("h", parent=S["Heading2"], textColor=colors.HexColor("#3f4a22"), spaceBefore=10)
P = ParagraphStyle("p", parent=S["BodyText"], fontSize=10, leading=14)
C = ParagraphStyle("c", parent=P, fontSize=9, leading=12)

def table(rows, widths):
    t = Table([[Paragraph(x, C) for x in r] for r in rows], colWidths=[w * mm for w in widths], repeatRows=1)
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), .5, colors.HexColor("#b9bfa6")),
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e6e9d8")), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    return t

def foot(c, d):
    c.setFont("Helvetica", 8); c.setFillGray(.4)
    c.drawString(18 * mm, 10 * mm, "VEGA — Manuale d'uso v3.0 · 15/12/2026"); c.drawRightString(192 * mm, 10 * mm, str(d.page))

s = [Paragraph("VEGA", S["Title"]),
     Paragraph("Vectored Engine Gauge &amp; Aim — Manuale d'uso, versione 3.0, aggiornato il 15 dicembre 2026", P)]
def h(t): s.append(Paragraph(t, H))
def p(t): s.append(Paragraph(t, P))
def tb(rows, w): s.extend([table(rows, w), Spacer(1, 6)])

h("1. Due versioni")
tb([["", "App iOS (in prova)", "PWA web"],
    ["Comandi vocali", "Sì, riconoscimento Apple", "Solo dove il browser li supporta; in Bluefy no"],
    ["Bluetooth (visore, anemometro)", "Nativo", "Su iPhone serve Bluefy"],
    ["Import stage da foto/PDF", "No", "Sì"],
    ["Raccolta risultati «Migliora VEGA»", "Sì", "Sì"],
    ["Comandi vocali descritti qui", "Sì", "Sì, in Safari (non in Bluefy)"]], [58, 52, 64])

h("2. Schermate")
tb([["Dove", "Cosa fa"],
    ["HOME", "Alzo e correzione vento, distanza, range card, riquadri Bersaglio, Vento, Timer e Truing"],
    ["PROFILI", "Fino a 10 profili fucile: carabina, canna, ottica, munizione, BC, velocità, zero"],
    ["SETUP", "Aspetto, munizione rapida, ottica, unità, audio, voce, preset, elenco comandi"]], [30, 144])
p("In alto scegli MOA o MRAD. Profili, stage e impostazioni restano salvati sul telefono.")

h("3. Calcolo")
p("Scegli munizione (o profilo), altezza ottica e distanza di zero, poi la distanza del bersaglio. "
  "L'app mostra alzo, correzione vento, tempo di volo, velocità ed energia e avvisa quando il proiettile è subsonico.")
p("La correzione indicata «a destra» o «a sinistra» è quella da dare: con vento da sinistra si corregge a sinistra.")
p("<b>Verifica a fuoco i valori prima di usarli in gara.</b> Se differiscono, usa il Truing con le correzioni misurate.")

h("4. Vento e meteo")
p("Nel pannello Vento trascina la freccia della bussola per la direzione e scrivi la velocità. "
  "Temperatura, pressione, umidità e quota si possono inserire a mano o prendere dal meteo della tua posizione "
  "(servizio Open-Meteo, serve la rete). Puoi anche inserire la velocità misurata al cronografo.")
p("Calypso WDOT: si collega, ma il vento automatico non è ancora disponibile (manca il protocollo del produttore).")

h("5. Comandi vocali")
p("Questi si dicono da soli:")
tb([["Dici", "Effetto"],
    ["timer 90 · timer 2 minuti · timer un minuto e mezzo", "Imposta il tempo senza avviarlo"],
    ["timer", "Chiede i secondi: rispondi con il numero"],
    ["via", "Avvia il timer o lo stage caricato"],
    ["vai", "Colpo successivo; finiti i colpi passa al bersaglio dopo"],
    ["alzo · deriva", "Legge alzo e deriva alla distanza attuale"],
    ["150 · centocinquanta · distanza 150", "Imposta la distanza e legge la correzione (non durante uno stage)"],
    ["stop", "Ferma il timer"], ["colpo", "Segna un colpo"], ["stage 2", "Carica lo stage"],
    ["ripeti", "Ripete il bersaglio in corso"]], [78, 96])
p("A timer fermo «via» e «vai» avviano entrambi, durante uno stage contano entrambi il colpo: "
  "il riconoscitore li confonde facilmente.")
p("Con «Vega» davanti:")
tb([["Dici", "Effetto"], ["Vega, vento 3 da sinistra", "Imposta il vento"],
    ["Vega, temperatura 12 · quota 200 · zero 50", "Imposta i dati di tiro"],
    ["Vega, millirad · Vega, MOA", "Cambia unità"], ["Vega, prossimo", "Salta al bersaglio successivo"],
    ["Vega, avvia gara · stato gara · annulla gara", "Gestione gara"]], [78, 96])
p("Un numero detto da solo vicino al telefono cambia la distanza. Se il rilevamento colpi è attivo non dire anche "
  "«vai», altrimenti il colpo è contato due volte.")

h("6. Stage, gara e timer")
p("Ci sono 5 stage di esempio. Con «Aggiungi bersaglio» crei il tuo stage, con il suo tempo, che viene ripreso "
  "quando lo ricarichi. Carica lo stage, poi avvialo dicendo «via» o premendo PARTI. Più stage formano una gara.")
p("Il timer ha avvisi configurabili, bip negli ultimi 10 secondi e, a zero, torna dopo 3 secondi al tempo impostato. "
  "Dal pannello Timer si attivano il rilevamento del colpo e l'avvio da un bip esterno, con soglie regolabili.")

h("7. Visore da arma (LilyGO T-Display S3)")
p("Collegalo dal riquadro Vento: l'app calcola, il visore mostra timer, soluzione, distanza, colpi e vento. "
  "Se cade il Bluetooth conserva lo stage e continua a funzionare.")
tb([["Azione", "Effetto"], ["BOOT breve o tocco", "Cambia schermata"], ["Swipe sulla distanza", "±5 m"],
    ["KEY breve / lungo", "Avvia o bersaglio successivo / segna un colpo"],
    ["Dito sul timer 3 s", "Spegne (a timer fermo)"], ["Tocco 1 s o BOOT", "Accende"]], [78, 96])

h("8. Migliora VEGA e privacy")
p("Facoltativo. Se acconsenti, a ogni salvataggio viene inviato il profilo (carabina, canna, ottica, munizione, BC, velocità), "
  "senza il suo nome né le note. Nel Setup puoi inviare anche l'alzo usato dopo aver colpito il bersaglio. Un codice casuale collega "
  "i tuoi invii; nessun nome né posizione. Il calcolatore non si modifica da solo: le correzioni arrivano con gli aggiornamenti. "
  "Se l'invio non è ancora attivo, i dati restano sul telefono. L'informativa è nella stessa sezione.")

h("9. Modalità Sessione (video con indicazioni)")
p("La scheda SESSIONE registra un video con i riferimenti sovrapposti e lo rivede con le stesse indicazioni. "
  "È ancora in prova: compare solo nelle build con la funzione attiva (oggi l'iPhone di sviluppo); nelle altre versioni la barra resta a quattro schede.")
tb([["Schermata", "Cosa fa"],
    ["Activity", "Calendario del mese e lista delle clip salvate nell'app (anteprima, durata, data e ora, numero colpi, profilo, distanza). NUOVA REGISTRAZIONE avvia la cattura."],
    ["Cattura", "Video a tutto schermo in orizzontale, con sopra: tempo grande con SET, Best Delta e First shot legati al timer di VEGA; Horiz. level, Barrel e stabilità; mirino con traccia; Shots; profilo, distanza, alzo, deriva e vento. REC/STOP in basso a destra."],
    ["Shot list", "Video a tutto schermo in alto, poi «Shot n/N» con tempo, cant, stabilità, angolo canna, cerchio del cant e dati VEGA del colpo. PREVIOUS e NEXT passano da un colpo all'altro, 0,5X rallenta, RIVEDI IL COLPO riparte 2 s prima."]], [30, 144])
p("<b>Come si usa.</b> Metti il telefono in orizzontale su treppiede. In SESSIONE premi NUOVA REGISTRAZIONE, ATTIVA CAMERA (consenti camera e microfono), poi il cerchio rosso o REC. "
  "Segna ogni colpo con MARCA COLPO; il rilevamento da audio e quello dal Visore lo fanno da soli (ANNULLA toglie l'ultimo). STOP salva la clip e apre la Shot list. "
  "ELIMINA COLPO toglie il colpo selezionato; ELIMINA CLIP chiede una seconda conferma.")
p("<b>Il video resta pulito.</b> Le indicazioni non sono incise nel video: si salvano come dati insieme alla clip e si ricostruiscono in riproduzione. "
  "La barra «Trasparenza» regola quanto sono visibili sia in cattura sia in riproduzione e il valore resta salvato. "
  "La soglia colpo regola la sensibilità del rilevamento audio.")
p("<b>Unità.</b> Alzo, deriva, stabilità e traccia seguono l'unità scelta in alto (MOA o MRAD) in cattura e in riproduzione. I dati restano salvati in MOA e si convertono solo a schermo, quindi anche le clip vecchie seguono la scelta attuale.")
p("<b>Cant, canna e stabilità arrivano dal Visore.</b> Il telefono sta su treppiede e non va mai montato sul fucile: i suoi sensori non sono usati. "
  "Servono il Visore con sensore di movimento (Waveshare con IMU) collegato dal Setup o dal pulsante COLLEGA VISORE, e il fucile fermo per circa 1 secondo per la calibrazione. "
  "Senza Visore collegato, o con un Visore senza sensore, questi valori mostrano «n.d.» e compare un avviso; nel dettaglio della clip si legge «Inclinazioni non registrate». "
  "Lo zero della bolla si fa sul Visore, tenendo il dito 3 s sulla distanza.")
p("<b>Da sapere.</b> Le clip stanno nella memoria dell'app: se il telefono è a corto di spazio iOS può cancellarle, quindi tieni una copia di quelle importanti. "
  "In questa versione non c'è esportazione. Nelle build in prova l'app può ruotare in orizzontale in tutte le schermate.")

h("10. Struttura del progetto: VEGA, Vision, Vision-Plus, Vision Light")
tb([["Pezzo", "Cosa è", "Stato"],
    ["VEGA app", "App iPhone/PWA: balistica, stage, timer, Sessione video", "In uso"],
    ["Vision", "Visore sul fucile: display e sensore di movimento (cant, canna, volata, colpo da rinculo)", "Firmware scritto, da provare su hardware"],
    ["Vision-Plus", "Vision con misuratore di distanza", "Da definire"],
    ["Vision Light", "Lente con punto rosso, modulo comune per Vision e Vision-Plus", "Da definire"]], [32, 100, 42])
p("I pezzi sono separati ma collegati da un unico contratto Bluetooth (file VISOR_PROTOCOL.md). L'app non dipende dall'hardware: "
  "senza Visore mostra i dati come assenti e non li inventa. Nel repository ogni pezzo ha la sua cartella in subprojects/ con scopo, interfaccia e decisioni aperte.")

SimpleDocTemplate("VEGA_Manuale.pdf", pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=16*mm,
                  bottomMargin=18*mm, title="VEGA — Manuale d'uso v3.0", author="Nicholas Pelizzaro"
                  ).build(s, onFirstPage=foot, onLaterPages=foot)
