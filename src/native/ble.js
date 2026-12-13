// Sottoinsieme di Web Bluetooth usato da VEGA, sopra @capacitor-community/bluetooth-le
export function fullUuid(u){
  const s = typeof u==="number" ? u.toString(16) : String(u).toLowerCase()
  return s.length<=8 ? `${s.padStart(8,"0")}-0000-1000-8000-00805f9b34fb` : s
}
const notFound = what => Object.assign(new Error(`${what} not found`), { name:"NotFoundError" })

export function createBluetooth(client){
  let ready
  const init = () => ready ??= client.initialize().catch(e=>{ ready=undefined; throw e })

  function makeCharacteristic(deviceId, service, info){
    const listeners = new Set()
    const ch = {
      uuid: info.uuid, properties: info.properties, value: null,
      addEventListener: (_type, fn) => listeners.add(fn),
      removeEventListener: (_type, fn) => listeners.delete(fn),
      async startNotifications(){
        await client.startNotifications(deviceId, service, info.uuid, v=>{
          ch.value = v; listeners.forEach(fn=>fn({ target: ch }))
        })
        return ch
      },
      stopNotifications: () => client.stopNotifications(deviceId, service, info.uuid),
      writeValue(data){
        const view = ArrayBuffer.isView(data) ? new DataView(data.buffer, data.byteOffset, data.byteLength) : new DataView(data)
        const noAck = !info.properties?.write && info.properties?.writeWithoutResponse
        return client[noAck?"writeWithoutResponse":"write"](deviceId, service, info.uuid, view)
      },
      readValue: () => client.read(deviceId, service, info.uuid),
    }
    return ch
  }

  function makeDevice({ deviceId, name }){
    const onLost = new Set()
    const gatt = {
      connected: false,
      async connect(){
        await client.connect(deviceId, ()=>{ gatt.connected=false; onLost.forEach(fn=>fn()) })
        gatt.connected = true
        return gatt
      },
      disconnect(){
        gatt.connected = false
        client.disconnect(deviceId).catch(()=>{})
      },
      async getPrimaryService(uuid){
        const want = fullUuid(uuid)
        const found = (await client.getServices(deviceId)).find(s=>fullUuid(s.uuid)===want)
        if(!found) throw notFound("Service")
        return {
          uuid: found.uuid,
          async getCharacteristic(cu){
            const info = found.characteristics.find(c=>fullUuid(c.uuid)===fullUuid(cu))
            if(!info) throw notFound("Characteristic")
            return makeCharacteristic(deviceId, found.uuid, info)
          },
        }
      },
    }
    return { id: deviceId, name, gatt,
      addEventListener: (type, fn) => { if(type==="gattserverdisconnected") onLost.add(fn) } }
  }

  return {
    async requestDevice({ filters, optionalServices }={}){
      await init()
      const opts = { optionalServices: (optionalServices??[]).map(fullUuid) }
      const services = (filters??[]).flatMap(f=>f.services??[]).map(fullUuid)
      if(services.length) opts.services = services
      return makeDevice(await client.requestDevice(opts))
    },
  }
}
