# Vision Light — lente con punto rosso

**Ruolo:** solo la lente con punto rosso (red dot). Modulo comune, integrabile sia in **Vision** sia in **Vision-Plus**. Non ha logica BLE propria.

**Stato:** non iniziato.

## Interfaccia con gli altri pezzi
- Meccanica: attacco e ingombro compatibili con i corpi di Vision e Vision-Plus (da definire).
- Elettrica (se serve): alimentazione e regolazione luminosità del punto dal dispositivo ospite; il comando eventuale passerebbe dal protocollo BLE del visore (`VISOR_PROTOCOL.md`), non da un canale separato.

## Decisioni aperte (servono a te)
1. Solo ottico/passivo (lente + punto fisso) o punto regolabile in luminosità?
2. Sistema ottico: reflex/riflessione sul vetro, olografico (c'è già il prototipo olografico da riprogettare nel progetto) o altro.
3. Dimensioni e tipo di attacco verso Vision e Vision-Plus.
