# Guida utente (VEGA_Guida.pdf)

Cambiare un testo: modifica `build.py`, poi `python3 build.py && node pdf.mjs` (serve Playwright).

Rifare le schermate: `capture.mjs` gira sull'app nativa servita in locale (porta 4180) e scrive in /tmp/guide/;
le pagine del visore si disegnano con `visore-mock/` (g++ sul .ino rinominato v0.cpp).
I percorsi di import di Playwright e dei font vanno adattati alla macchina.

Regola: nella guida solo l'uso, niente dati tecnici né componenti.
