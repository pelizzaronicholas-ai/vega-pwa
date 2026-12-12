// Visore VEGA (LilyGO T-Display S3) via Web Bluetooth — Nordic UART Service.
// Protocollo: un oggetto JSON per riga, vedi VISOR_PROTOCOL.md
const SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e'
const RX      = '6e400002-b5a3-f393-e0a9-e50e24dcca9e' // app -> visore
const TX      = '6e400003-b5a3-f393-e0a9-e50e24dcca9e' // visore -> app (notify)

// Stesso arrotondamento dello schermo dell'app (da MOA), cosi visore e telefono coincidono
export const visorValue=(moa,unit)=>+(unit==='MOA'?moa:moa/3.4377).toFixed(2)

// [dist, alzo, vento, tof, vel, energia, supersonico]; senza soluzione alzo = null (il visore mostra --)
const visorRow=(d,r,unit)=>r?.dropMoa==null?[d,null,null,0,0,0,0]
  :[d,visorValue(r.dropMoa,unit),visorValue(r.windMoa,unit),r.tofMs,r.velMs,r.eneJ,r.supersonic?1:0]

export const visorRows=(rangeCard,unit)=>rangeCard.filter(r=>r.dropMoa!=null).map(r=>visorRow(r.dist,r,unit))

// Stage completo (max 32 bersagli): [...visorRow, lettera, posizione, colpi]
export const visorStage=({stage,solve,unit,wx,on,i,left})=>({t:'stage',u:unit,par:stage.par,on:on?1:0,i,left,
  ws:+(+wx.wind).toFixed(1), wd:wx.windAngle,
  tgs:stage.targets.slice(0,32).map(t=>[...visorRow(t.dist,solve(t.dist),unit),String(t.berLabel||t.id),String(t.pos??'').slice(0,15),t.shots])})

// righe JSON a partire dai frammenti BLE
export function lineReader(onMessage){
  let buf=''
  return chunk=>{
    buf+=chunk
    let i
    while((i=buf.indexOf('\n'))>=0){
      const line=buf.slice(0,i); buf=buf.slice(i+1)
      try{ onMessage(JSON.parse(line)) }catch{ /* riga corrotta: scartata */ }
    }
  }
}

// Coda per tipo di messaggio: se il link è lento resta solo l'ultimo valore di ogni tipo
export function latestQueue(write){
  const pending=new Map(); let busy=false
  return async msg=>{
    pending.set(msg.t,msg)
    if(busy) return
    busy=true
    try{
      while(pending.size){
        const [t,m]=pending.entries().next().value
        pending.delete(t)
        const bytes=new TextEncoder().encode(JSON.stringify(m)+'\n')
        for(let i=0;i<bytes.length;i+=20) await write(bytes.slice(i,i+20))
      }
    }finally{ busy=false }
  }
}

export async function connectVisor({ onMessage, onDisconnect }){
  const device=await navigator.bluetooth.requestDevice({ filters:[{ services:[SERVICE] }] })
  device.addEventListener('gattserverdisconnected', onDisconnect)
  const server=await device.gatt.connect()
  const service=await server.getPrimaryService(SERVICE)
  const rx=await service.getCharacteristic(RX)
  const tx=await service.getCharacteristic(TX)
  const read=lineReader(onMessage), dec=new TextDecoder()
  await tx.startNotifications()
  tx.addEventListener('characteristicvaluechanged', e=>read(dec.decode(e.target.value)))
  return {
    send: latestQueue(b=>rx.writeValue(b)),
    disconnect: ()=>device.gatt.disconnect(),
  }
}
