// Parsing puro dei comandi vocali, italiani E inglesi insieme (testato in voiceParse.test.mjs):
// la lingua dell'app decide solo quale riconoscitore ascolta, i comandi validi sono l'unione.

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

// numeri inglesi detti a parole: "one hundred fifty" -> 150, "one fifty" -> 150, "zero point four" -> 0.4
const E_U={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19}
const E_T={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90}
const isEnNum=w=>(w in E_U&&w!=='zero')||w in E_T||w==='hundred'||w==='thousand'
const isDigit=w=>w in E_U&&E_U[w]<10
function enNumbers(tokens){
  const out=[]
  for(let i=0;i<tokens.length;i++){
    const w=tokens[i]
    // "zero" resta parola (comando "zero 50") salvo "zero point 4"
    const start=isEnNum(w)||(w==='zero'&&tokens[i+1]==='point'&&isDigit(tokens[i+2]))
    if(!start){ out.push(w); continue }
    let total=0,cur=0,j=i,any=false,big=false
    if(w==='zero') j=i+1
    else for(;j<tokens.length;j++){
      const x=tokens[j]
      if(x==='and'&&big&&any&&isEnNum(tokens[j+1])) continue
      if(x==='zero'||x==='point') break
      if(x in E_U&&E_U[x]<10){ if(cur%10===0&&cur%100<10||cur%100>=20&&cur%10===0) cur+=E_U[x]; else break }
      else if(x in E_U){ if(cur===0||cur%100===0) cur+=E_U[x]; else if(cur<10&&!big) cur=cur*100+E_U[x]; else break }
      else if(x in E_T){ if(cur===0||cur%100===0) cur+=E_T[x]; else if(cur<10&&!big) cur=cur*100+E_T[x]; else break }
      else if(x==='hundred'){ if(cur<10){ cur=(cur||1)*100; big=true } else break }
      else if(x==='thousand'){ total+=(cur||1)*1000; cur=0; big=true }
      else break
      any=true
    }
    let val=String(total+cur)
    if(tokens[j]==='point'&&isDigit(tokens[j+1])){
      let dec=''; j++
      while(j<tokens.length&&isDigit(tokens[j])){dec+=E_U[tokens[j]];j++}
      val+='.'+dec
    }
    out.push(val); i=Math.max(j,i+1)-1
  }
  return out
}

export function normalize(text){
  const tokens0=text.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'')
    .replace(/(\d)[.](\d{3})\b/g,'$1$2')      // 1.000 -> 1000
    .replace(/(\d),(\d)/g,'$1.$2')            // 3,5 -> 3.5
    .replace(/[^a-z0-9.\-/ ]+/g,' ')
    .replace(/\.(?!\d)/g,' ')
    .split(/\s+/).filter(Boolean)
  const out=[]
  for(const tk of enNumbers(tokens0)){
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
  if((m=t.match(/\b(?:vento|wind)\b.*?(\d+(?:\.\d+)?)/))){
    const dir=/sinistra|\bsx\b|\bleft\b/.test(t)?270 : /destra|\bdx\b|\bright\b/.test(t)?90 : /front|head ?wind|ahead|\bhead on\b/.test(t)?0 : /dietro|spalle|behind|tail ?wind|\bback\b/.test(t)?180 : null
    return {type:'wind', value:+m[1], angle:dir}
  }
  if((m=t.match(/\b(?:temperatura|temp|temperature)\b\D*?(-?\d+)/))) return {type:'temp', value:(t.includes('meno ')||t.includes('minus ')||t.includes('below zero'))?-Math.abs(+m[1]):+m[1]}
  if((m=t.match(/\b(?:altitudine|quota|altitude)\b\D*?(\d+)/)))   return {type:'alt', value:+m[1]}
  if((m=t.match(/\b(?:zero|0|azzeramento)\s+(?:a\s+|at\s+)?(\d{2,3})\b/))) return {type:'zero', value:+m[1]}
  if(/\b(timer|stage|palco|profilo|minut\w*|second\w*)\b/.test(t)) return null
  m=t.match(/\b(?:distanza|distance|bersaglio|target|imposta|metti|porta|set|a)\s+(?:a\s+|to\s+)?(\d{2,4})\b/)
    || t.match(/\b(\d{2,4})\s*(?:metri|metro|meters?|metres?|mt|m)(?![a-z/])/)
    || t.match(/^(\d{2,4})$/)
  if(m && +m[1]>=10 && +m[1]<=2000) return {type:'dist', value:+m[1]}
  return null
}

const LETTER={a:'A',b:'B',bi:'B',be:'B',bee:'B',c:'C',ci:'C',see:'C',sea:'C',d:'D',di:'D',dee:'D',e:'E',f:'F',effe:'F',eff:'F',g:'G',gi:'G',gee:'G',h:'H',acca:'H',aitch:'H'}
const LET=Object.keys(LETTER).join('|')

// Comandi brevi, senza "Vega": vale solo se la frase intera È il comando,
// così le chiacchiere in pedana non fanno partire nulla. null = non è un comando breve.
export function quickCommand(text){
  const t=normalize(text).replace(/\bun (?=minut)/g,'1 ').replace(/\bun minut/g,'1 minut')
  if(/^(via|parti|go|start)$/.test(t)) return {type:'go'}
  if(/^vai$/.test(t)) return {type:'next'}
  if(/^(stop|ferma|fermo)( (il |the )?timer)?$/.test(t)) return {type:'stop'}
  if(/^(alzo|alza|deriva|correzione|dati|alzo (e )?deriva|dope|solution|correction|data|firing data|elevation|windage|elevation (and )?windage)$/.test(t)) return {type:'solution'}
  if(/^(colpo|sparo|fuoco|shot|fire|shoot)$/.test(t)) return {type:'shot'}
  if(/^(ripeti|ridillo|repeat|say again)$/.test(t)) return {type:'repeat'}
  if(/^timer\b/.test(t)){
    const secs=parseDuration(t.slice(5).trim())
    return secs===undefined ? null : {type:'timer',secs}
  }
  // bersagli del reticolo: "bersaglio 75", "bersaglio bi 120", "bersaglio C", "cancella bersagli"
  if(/^(cancella|svuota|azzera|clear|delete|reset) (i |the )?(bersagli|reticolo|targets|reticle)$/.test(t)) return {type:'clearTargets'}
  let tg
  if((tg=t.match(new RegExp('^(?:bersaglio|target) (?:('+LET+') )?(\\d{2,4})(?: ?(?:metri|metro|meters?|metres?|mt|m))?$'))) && +tg[2]>=10 && +tg[2]<=2000)
    return {type:'target', letter:tg[1]?LETTER[tg[1]]:null, value:+tg[2]}
  if((tg=t.match(new RegExp('^(?:bersaglio|target) ('+LET+')$')))) return {type:'target', letter:LETTER[tg[1]], value:null}
  let m
  if((m=t.match(/^(?:stage|palco) (\d{1,2})$/))) return {type:'stage',n:+m[1]}
  if((m=t.match(/^(?:(?:distanza|distance) (?:a |to )?)?(\d{2,4})(?: ?(?:metri|metro|meters?|metres?|mt|m))?$/)) && +m[1]>=10 && +m[1]<=2000)
    return {type:'dist',value:+m[1]}
  return null
}

// "90", "90 secondi", "2 minuti", "1 minuto e 30", "1 minuto e mezzo", "1 30"
// '' = durata non detta (null); undefined = non è una durata
export function parseDuration(text){
  let t=normalize(text).replace(/\bun minut/,'1 minut').replace(/\ban? minute/,'1 minute').replace(/^(?:a|di|da|per|for|of|to) /,'')
  // "1 and a half minutes" / "a minute and a half" -> minuti + 30
  t=t.replace(/^(\d{1,2}) and a half minutes?$/,'$1 minuti e mezzo').replace(/^(\d{1,2}) minutes? (?:and )?a half$/,'$1 minuti e mezzo')
  if(!t) return null
  let m, secs
  if((m=t.match(/^(\d{1,2}) minut(?:[oi]|es?)(?:(?: e| and)? (\d{1,2}|mezzo)(?: second[oi]| seconds?)?)?$/))) secs=+m[1]*60+(m[2]==='mezzo'?30:+(m[2]??0))
  else if((m=t.match(/^([1-9]) ([0-5]\d)$/))) secs=+m[1]*60+ +m[2]
  else if((m=t.match(/^(\d{1,3})(?: ?(?:second[oi]?|seconds?|sec|s))?$/))) secs=+m[1]
  return secs>=5 && secs<=999 ? secs : undefined
}
