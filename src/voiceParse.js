// Parsing puro dei comandi vocali italiani (testato in voiceParse.test.mjs)

// parole -> numero: genero tutte le forme 0..1999 ("duecentocinquanta", "centottanta", ...)
const U=['zero','uno','due','tre','quattro','cinque','sei','sette','otto','nove','dieci','undici','dodici','tredici','quattordici','quindici','sedici','diciassette','diciotto','diciannove']
const T=['','','venti','trenta','quaranta','cinquanta','sessanta','settanta','ottanta','novanta']
const below100=n=>{
  if(n<20) return U[n]
  const u=n%10, t=T[Math.floor(n/10)]
  return (u===1||u===8 ? t.slice(0,-1) : t) + (u ? U[u] : '')
}
const WORDS=new Map()
for(let n=0;n<2000;n++){
  const th=n>=1000?'mille':'', h=Math.floor(n%1000/100), r=n%100
  const cento=h ? (h>1?U[h]:'')+'cento' : ''
  const tail=r ? below100(r) : ''
  WORDS.set(th+cento+tail || 'zero', n)
  if(cento && Math.floor(r/10)===8) WORDS.set(th+cento.slice(0,-1)+tail, n) // centottanta
}

export function normalize(text){
  const tokens=text.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'')
    .replace(/(\d)[.](\d{3})\b/g,'$1$2')      // 1.000 -> 1000
    .replace(/(\d),(\d)/g,'$1.$2')            // 3,5 -> 3.5
    .replace(/[^a-z0-9.\-/ ]+/g,' ')
    .replace(/\.(?!\d)/g,' ')
    .split(/\s+/).filter(Boolean)
  const out=[]
  for(const tk of tokens){
    const v=WORDS.has(tk) ? String(WORDS.get(tk)) : tk
    const prev=out[out.length-1]
    // "duecento cinquanta" -> 250
    if(/^\d+$/.test(v) && /^\d+$/.test(prev??'') && +prev>=100 && +prev%100===0 && +v>0 && +v<100) out[out.length-1]=String(+prev+ +v)
    else out.push(v)
  }
  return out.join(' ')
}

// null = la wake word non c'è; "" = solo "Vega"; altrimenti il comando detto di seguito
export function afterWake(text){
  const m=text.toLowerCase().match(/\b(?:vega|vegas|wega|bega|veiga)\b/)
  return m ? text.slice(m.index+m[0].length).replace(/^[\s,.:!?]+/,'').trim() : null
}

export function parseValue(text){
  const t=normalize(text)
  let m
  if((m=t.match(/\bvento\b.*?(\d+(?:\.\d+)?)/))){
    const dir=/sinistra|\bsx\b/.test(t)?270 : /destra|\bdx\b/.test(t)?90 : /front/.test(t)?0 : /dietro|spalle/.test(t)?180 : null
    return {type:'wind', value:+m[1], angle:dir}
  }
  if((m=t.match(/\b(?:temperatura|temp)\b\D*?(-?\d+)/))) return {type:'temp', value:t.includes('meno ')?-Math.abs(+m[1]):+m[1]}
  if((m=t.match(/\b(?:altitudine|quota)\b\D*?(\d+)/)))   return {type:'alt', value:+m[1]}
  if((m=t.match(/\b(?:zero|0|azzeramento)\s+(?:a\s+)?(\d{2,3})\b/))) return {type:'zero', value:+m[1]}
  if(/\b(timer|stage|palco|profilo|minut\w*|second\w*)\b/.test(t)) return null
  m=t.match(/\b(?:distanza|bersaglio|target|imposta|metti|porta|a)\s+(?:a\s+)?(\d{2,4})\b/)
    || t.match(/\b(\d{2,4})\s*(?:metri|metro|mt|m)(?![a-z/])/)
    || t.match(/^(\d{2,4})$/)
  if(m && +m[1]>=10 && +m[1]<=2000) return {type:'dist', value:+m[1]}
  return null
}

const LETTER={a:'A',b:'B',bi:'B',c:'C',ci:'C',d:'D',di:'D',e:'E',f:'F',effe:'F',g:'G',gi:'G',h:'H',acca:'H'}

// Comandi brevi, senza "Vega": vale solo se la frase intera È il comando,
// così le chiacchiere in pedana non fanno partire nulla. null = non è un comando breve.
export function quickCommand(text){
  const t=normalize(text).replace(/\bun (?=minut)/g,'1 ').replace(/\bun minut/g,'1 minut')
  if(/^(via|parti|go|start)$/.test(t)) return {type:'go'}
  if(/^vai$/.test(t)) return {type:'next'}
  if(/^(stop|ferma|fermo)( (il )?timer)?$/.test(t)) return {type:'stop'}
  if(/^(alzo|alza|deriva|correzione|dati|alzo (e )?deriva)$/.test(t)) return {type:'solution'}
  if(/^(colpo|sparo|fuoco)$/.test(t)) return {type:'shot'}
  if(/^(ripeti|ridillo)$/.test(t)) return {type:'repeat'}
  if(/^timer\b/.test(t)){
    const secs=parseDuration(t.slice(5).trim())
    return secs===undefined ? null : {type:'timer',secs}
  }
  // bersagli del reticolo: "bersaglio 75", "bersaglio bi 120", "bersaglio C", "cancella bersagli"
  if(/^(cancella|svuota|azzera) (i )?(bersagli|reticolo)$/.test(t)) return {type:'clearTargets'}
  let tg
  if((tg=t.match(/^bersaglio (?:(a|b|bi|c|ci|d|di|e|f|effe|g|gi|h|acca) )?(\d{2,4})(?: ?(?:metri|metro|mt|m))?$/)) && +tg[2]>=10 && +tg[2]<=2000)
    return {type:'target', letter:tg[1]?LETTER[tg[1]]:null, value:+tg[2]}
  if((tg=t.match(/^bersaglio (a|b|bi|c|ci|d|di|e|f|effe|g|gi|h|acca)$/))) return {type:'target', letter:LETTER[tg[1]], value:null}
  let m
  if((m=t.match(/^(?:stage|palco) (\d{1,2})$/))) return {type:'stage',n:+m[1]}
  if((m=t.match(/^(?:distanza (?:a )?)?(\d{2,4})(?: ?(?:metri|metro|mt|m))?$/)) && +m[1]>=10 && +m[1]<=2000)
    return {type:'dist',value:+m[1]}
  return null
}

// "90", "90 secondi", "2 minuti", "1 minuto e 30", "1 minuto e mezzo", "1 30"
// '' = durata non detta (null); undefined = non è una durata
export function parseDuration(text){
  let t=normalize(text).replace(/\bun minut/,'1 minut').replace(/^(?:a|di|da|per) /,'')
  if(!t) return null
  let m, secs
  if((m=t.match(/^(\d{1,2}) minut[oi](?:(?: e)? (\d{1,2}|mezzo)(?: second[oi])?)?$/))) secs=+m[1]*60+(m[2]==='mezzo'?30:+(m[2]??0))
  else if((m=t.match(/^([1-9]) ([0-5]\d)$/))) secs=+m[1]*60+ +m[2]
  else if((m=t.match(/^(\d{1,3})(?: ?(?:second[oi]|sec|s))?$/))) secs=+m[1]
  return secs>=5 && secs<=999 ? secs : undefined
}
