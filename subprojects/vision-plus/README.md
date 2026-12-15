# Vision-Plus — Vision con misuratore di distanza

**Ruolo:** tutto ciò che fa Vision, più un misuratore di distanza (rangefinder) che comunica la distanza misurata all'app, così alzo e deriva si aggiornano sul bersaglio inquadrato.

**Stato:** non iniziato. Idea già annotata nel progetto Claude: rangefinder su rail con display proprio, stesso schema BLE di Calypso (il dispositivo invia la distanza invece del vento), possibile protocollo condiviso con STAR.

## Interfaccia con l'app (proposta, non implementata)
- Stesso servizio BLE e stessi messaggi di Vision (`VISOR_PROTOCOL.md`).
- Messaggio nuovo da definire in `VISOR_PROTOCOL.md`, es. `{"t":"rng","d":<metri>,"q":<qualità>}`. L'app lo userebbe come `dist` solo se l'utente lo abilita, mai in stage senza conferma.

## Decisioni aperte (servono a te)
1. Modulo di misura (laser/ToF), portata minima/massima richiesta (.22LR PRS: 25-250 m?).
2. Alimentazione condivisa con Vision o separata.
3. Il misuratore è nello stesso corpo di Vision o un modulo a parte?
4. Come si integra Vision Light (vedi `../vision-light/`).
