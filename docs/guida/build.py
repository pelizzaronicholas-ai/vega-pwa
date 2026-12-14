from PIL import Image
import glob, os, base64, io
def uri(n, crop=None):
    im=Image.open(f'{HERE}/img/{n}.png').convert('RGB')
    if crop: im=im.crop((0,crop[0],im.width,crop[1]))
    b=io.BytesIO(); im.save(b,'JPEG',quality=86); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
HERE=os.path.dirname(os.path.abspath(__file__))
pages=[]
def page(title, body): pages.append(f'<section><h2>{title}</h2>{body}</section>')
def steps(items, start=1): return '<ol class="s">'+''.join(f'<li><b>{start+i}</b><span>{t}</span></li>' for i,t in enumerate(items))+'</ol>'
def split(img, right, w=72, crop=None, cap=''):
    return f'<div class="split"><figure style="width:{w}mm"><img src="{uri(img,crop)}">{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure><div class="txt">{right}</div></div>'
def two(a,b,w=76,cl=('',''),crops=(None,None)):
    return '<div class="two">'+''.join(f'<figure style="width:{w}mm"><img src="{uri(n,c)}"><figcaption>{t}</figcaption></figure>' for n,c,t in zip((a,b),crops,cl))+'</div>'

cover=f'''<section class="cover"><div class="logo">V·E·G·A</div><h1>Guida all'uso</h1>
<p class="sub">Versione di prova per tiratori · dicembre 2026</p>
<img src="{uri('home')}" style="width:70mm"><p class="warn"><b>Prima di usarla in gara, verifica sempre a fuoco i valori.</b><br>È una versione di prova: se qualcosa non torna, segnalalo a chi ti ha invitato.</p></section>'''

page('Per iniziare', '''<p>VEGA ti dà alzo e correzione vento alla distanza scelta, gestisce i tuoi stage e il timer, e risponde ai comandi vocali.</p>
<h3>Al primo avvio</h3><p>Consenti quello che l'app chiede:</p>
<table><tr><th>Permesso</th><th>A cosa serve</th></tr><tr><td>Microfono e riconoscimento vocale</td><td>Dare i comandi a voce</td></tr>
<tr><td>Bluetooth</td><td>Collegare il visore (facoltativo)</td></tr><tr><td>Posizione</td><td>Prendere il meteo del posto (facoltativo)</td></tr></table>
<h3>Cinque passi</h3>'''+steps(['Crea il profilo del tuo fucile e premi <b>USA</b>.','Imposta vento e temperatura.','Scegli la distanza del bersaglio.','Leggi alzo e correzione vento.','Controlla a fuoco, poi prepara i tuoi stage.'])+
'''<p>In alto scegli se lavorare in <b>MOA</b> o <b>MRAD</b>. Profili, stage e impostazioni restano salvati sul telefono.</p>''')

page('La schermata principale', split('home', steps(['<b>Profilo attivo</b>: il fucile che stai usando.','<b>Alzo</b> e, sotto, <b>correzione vento</b>. Il lato indicato (DX o SX) è quello verso cui correggere.','<b>Bersaglio</b>: apre gli stage.','<b>Vento</b>: apre vento e meteo.','<b>Timer</b>.','<b>Truing</b>: per far coincidere i valori con quello che vedi a fuoco.','Barra in basso: <b>Home, Reticolo, Profili, Setup</b>.']), w=88))

page('Scegliere la distanza', split('home_full', '<p>Scorri la schermata principale verso il basso.</p>'+steps(['<b>Range card</b>: l\'alzo a ogni distanza. Tocca una casella per sceglierla.','<b>Distanza bersaglio</b>: tocca il numero per scriverla.','Con <b>−25, −5, +5, +25</b> la cambi al volo.','<b>Recenti</b>: le ultime distanze usate.']), w=78))

page('Il profilo del fucile', two('profili','profilo_nuovo',cl=('Elenco profili','Nuovo profilo'))+steps(['Apri <b>Profili</b> e premi <b>+ NUOVO</b>. Il tasto <b>USA</b> rende attivo un profilo.','Dai un nome e compila i dati della tua arma, ottica e munizione, con la distanza di azzeramento.','In fondo premi <b>SALVA PROFILO</b>.'])+
'<h3>Truing: quando il colpo non va dove dice l\'app</h3><p>Nel profilo, sezione <b>Truing</b> (attiva l\'interruttore se serve), aggiungi distanza e correzione che hai dovuto dare davvero. Poi apri il riquadro <b>Truing</b> in Home e premi <b>APPLICA</b>. <b>RESET</b> torna ai valori di partenza.</p>')

page('Vento e meteo', split('vento', steps(['<b>Trascina la freccia</b> per indicare da dove arriva il vento (ore 12 = bersaglio).','Scrivi la velocità, o usa <b>−</b> e <b>+</b>.','<b>Meteo da posizione</b> prende temperatura e condizioni del posto (serve internet).'])+'<p>Puoi anche dirlo: <i>«Vega, vento 3 da sinistra»</i>.</p><p class="note">La lettura automatica da anemometro non è ancora attiva in questa versione.</p>', w=80))

page('Preparare uno stage', split('stage', steps(['Dai un nome allo stage e scrivi il tempo (<b>PAR</b>).','Per ogni bersaglio scrivi la distanza; scegli colpi e posizione.','<b>+ Aggiungi bersaglio</b> per inserirne altri.','<b>SALVA</b> conserva lo stage.','<b>CARICA STAGE</b> lo salva e lo carica subito.','<b>CARICA</b> riprende uno stage già salvato; la <b>×</b> lo elimina.'])+'', w=80))

page('Sparare lo stage', split('stage_via', '<p>Lo stage caricato mostra timer, bersaglio attuale, alzo, vento e il bersaglio successivo.</p>'+steps(['Premi <b>PARTI</b> oppure di\' <b>«via»</b>: parte il tempo.','Il tasto rosso <b>■</b> annulla lo stage.'])+'<ul><li>A ogni colpo di\' <b>«vai»</b>: finiti i colpi passa al bersaglio successivo.</li><li><b>«stop»</b> ferma il timer.</li></ul><p class="note">Con uno stage caricato la distanza è bloccata. Per cambiarla a mano, annulla prima lo stage.</p>', w=80))

page('Il timer', split('timer', steps(['Scrivi i secondi.','Premi <b>AVVIA</b> (o di\' <b>«via»</b>).','<b>Avvisi</b>: scegli a quanti secondi dalla fine essere avvisato.'])+'<p>Negli ultimi secondi suona. A zero, dopo 3 secondi torna al tempo impostato. Ogni stage salvato ha il suo tempo.</p><p class="note">Se attivi il rilevamento del colpo dal microfono, non dire anche «vai»: il colpo verrebbe contato due volte.</p>', w=80))

page('Comandi vocali', '''<p>In alto, <b>VOX ARMATO</b> indica che l'app ascolta. Se compare <b>MIC OFF</b>, premi <b>MIC</b>.</p>
<h3>Si dicono da soli</h3><table><tr><th>Dici</th><th>Succede</th></tr>
<tr><td>«timer 90» · «timer 2 minuti»</td><td>Imposta il tempo</td></tr><tr><td>«via» (o «parti»)</td><td>Avvia timer o stage</td></tr>
<tr><td>«vai»</td><td>Colpo successivo</td></tr><tr><td>«alzo» · «deriva»</td><td>Legge alzo e vento</td></tr>
<tr><td>«150» · «distanza 150»</td><td>Imposta la distanza e legge la correzione</td></tr><tr><td>«stop»</td><td>Ferma il timer</td></tr>
<tr><td>«colpo»</td><td>Segna un colpo</td></tr><tr><td>«stage 2»</td><td>Carica lo stage numero 2</td></tr><tr><td>«ripeti»</td><td>Ripete il bersaglio in corso</td></tr>
<tr><td>«bersaglio 75» · «bersaglio B 120»</td><td>Aggiunge un bersaglio nel reticolo</td></tr><tr><td>«cancella bersagli»</td><td>Svuota il reticolo</td></tr></table>
<h3>Con «Vega» davanti</h3><table><tr><th>Dici</th><th>Succede</th></tr><tr><td>«Vega, vento 3 da sinistra»</td><td>Imposta il vento</td></tr>
<tr><td>«Vega, temperatura 12» · «Vega, zero 50»</td><td>Imposta i dati</td></tr><tr><td>«Vega, millirad» · «Vega, MOA»</td><td>Cambia unità</td></tr></table>
<p class="note">Parla vicino al telefono. Un numero detto da solo cambia la distanza.</p>''')

page('Reticolo: dove mirare', split('hold', steps(['Apri <b>Reticolo</b>, scheda <b>HOLD</b>.','Scrivi la distanza di un bersaglio.','Premi <b>+ BERSAGLIO</b>.'])+'<p>Ogni bersaglio diventa un punto con una lettera (A, B, C…): metti il bersaglio su quel punto del reticolo senza toccare le torrette.</p>', w=80))

page('Range card per stage', split('card', '<p>Scheda <b>CARD STAGE</b>: per ogni stage, alzo e vento di tutti i bersagli. Gli stage salvati compaiono da soli.</p>'+steps(['In alternativa scrivi le distanze separate da spazi.','Premi <b>+ STAGE</b>.','<b>TOGLI</b> lo nasconde dal visore, <b>RIPRENDI</b> lo rimette.'])+'<p>La <b>×</b> rossa cancella lo stage anche dall\'elenco stage, senza chiedere conferma.</p>', w=80))

page('Traccia della volata', split('traccia', '<p>Mostra quanto si muove la canna mentre miri.</p>'+steps(['<b>AVVIA CATTURA</b> registra una sessione, che resta sul telefono.','<b>DEMO</b> mostra un esempio simulato.'])+'<p class="note">La cattura reale richiede un visore con sensore di movimento, non ancora disponibile.</p>', w=80))

v=lambda n,t: f'<figure style="width:40mm"><img src="{uri(n)}"><figcaption>{t}</figcaption></figure>'
page('Visore (accessorio facoltativo)', '<p>Il visore è un piccolo schermo da tenere sul fucile: ripete i dati del telefono.</p><div class="two">'+v('v_main','Principale')+v('v_card','Range card')+v('v_stage','Card dello stage')+v('v_hold','Reticolo')+'</div><h3>Collegarlo</h3>'+steps(['Accendi il visore e tieni attivo il Bluetooth del telefono.','In Home apri <b>Vento</b> e scorri fino a <b>Visore (Bluetooth)</b>.','Premi <b>CONNETTI</b> e scegli il visore. Dati e card arrivano da soli.'])+'<p>Gli ultimi dati ricevuti restano anche se il collegamento cade (in alto compare <b>OFFLINE</b>). Dopo aver reinstallato l\'app, ricollega il visore.</p>')

page('Usare il visore', '''<h3>Le pagine, da sinistra a destra</h3>
<div class="flow"><span>Traccia</span><span>Reticolo</span><span class="on">Principale</span><span>Range card</span><span>Card stage 1, 2…</span></div>
<table><tr><th>Gesto</th><th>Succede</th></tr>
<tr><td>Swipe verso destra o sinistra</td><td>Cambia pagina. Sulla pagina principale fallo sopra alzo o vento</td></tr>
<tr><td>Swipe sul riquadro distanza</td><td>Aumenta (destra) o diminuisce (sinistra) la distanza, fuori da uno stage</td></tr>
<tr><td>Tocco sulla pagina principale</td><td>Apre la range card</td></tr>
<tr><td>Tocco su una riga della range card</td><td>Sceglie la distanza e torna alla principale</td></tr>
<tr><td>Tocco su una riga della card stage</td><td>Sceglie quella distanza e resta sulla pagina</td></tr>
<tr><td>Tocco su uno spazio vuoto</td><td>Torna alla principale</td></tr>
<tr><td>Dito fermo sul timer della pagina principale per 3 secondi</td><td>Spegne il visore</td></tr>
<tr><td>Tocco prolungato di 1 secondo da spento</td><td>Lo riaccende</td></tr></table>
<p>Sulle card, la lettera <b>D</b> significa correzione a destra, <b>S</b> a sinistra.</p>''')

page('Impostazioni e aiuto', split('setup', steps(['<b>Migliora VEGA</b> (facoltativo): se spunti la casella, quando salvi un profilo vengono inviati dati dell\'arma e punti di truing, senza nome né posizione. Leggi <b>Privacy</b>.','<b>Aspetto</b>: tema scuro o chiaro. Più sotto ottica, unità, audio e voce.'])+
'<h3>Se qualcosa non va</h3><ul><li><b>Non sente i comandi</b>: controlla il permesso microfono e premi MIC.</li><li><b>Il visore non compare</b>: spegni e riaccendi visore e Bluetooth.</li><li><b>Card vuota sul visore</b>: controlla che gli stage siano «sul visore».</li><li><b>Valori diversi dal campo</b>: controlla profilo, zero e vento, poi usa il Truing.</li></ul><p>Quando segnali un problema scrivi: cosa stavi facendo, cosa ti aspettavi, cosa è successo, e allega uno screenshot.</p>', w=72, crop=(0,800)))

css='''@page{size:A4;margin:14mm 14mm 16mm}*{box-sizing:border-box}body{font:10.5pt/1.45 "DejaVu Sans",sans-serif;color:#1c2015;margin:0}
section{break-after:page}section:last-child{break-after:auto}h2{font-size:17pt;margin:0 0 4mm;border-bottom:2.5pt solid #8a9a3a;padding-bottom:2mm;color:#2f3a14}
h3{font-size:12pt;margin:5mm 0 2mm;color:#3f4a22}p{margin:0 0 3mm}
.cover{text-align:center;padding-top:6mm}.logo{font-size:36pt;font-weight:bold;letter-spacing:6pt;color:#3f4a22}.cover h1{font-size:22pt;margin:2mm 0}.sub{color:#666}
.cover img{border-radius:4mm;margin:4mm auto}.warn{border:1.5pt solid #c47f12;border-radius:3mm;padding:4mm;background:#fff7e6;margin:4mm 10mm 0}
.split{display:flex;gap:7mm;align-items:flex-start}.split .txt{flex:1}figure{margin:0;flex:none}figure img{width:100%;border-radius:3mm;display:block}
figcaption{font-size:8.5pt;text-align:center;color:#666;margin-top:1.5mm}.two{display:flex;gap:4mm;justify-content:center;margin-bottom:4mm}
ol.s{list-style:none;padding:0;margin:0 0 3mm}ol.s li{display:flex;gap:2.5mm;margin-bottom:2.2mm}ol.s li>b{flex:none;width:6mm;height:6mm;border-radius:50%;background:#e8261c;color:#fff;text-align:center;font-size:9pt;line-height:6mm}
ul{padding-left:5mm;margin:0 0 3mm}li{margin-bottom:1.2mm}
table{border-collapse:collapse;width:100%;margin-bottom:3mm}td,th{border:.6pt solid #b9bfa6;padding:1.3mm 2.5mm;text-align:left;vertical-align:top;font-size:9.8pt}th{background:#e6e9d8}
.note{background:#f0f2e6;border-left:3pt solid #8a9a3a;padding:2mm 3mm;font-size:9.5pt}
.flow{display:flex;gap:2mm;margin-bottom:4mm}.flow span{flex:1;text-align:center;border:1pt solid #8a9a3a;border-radius:2mm;padding:2mm 1mm;font-size:9pt}.flow .on{background:#3f4a22;color:#fff}'''
open(HERE+'/guida.html','w').write(f'<!doctype html><html lang="it"><meta charset="utf-8"><style>{css}</style><body>{cover}{"".join(pages)}</body></html>')
