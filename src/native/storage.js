// iOS può svuotare il localStorage delle app web: le chiavi "vega" vengono copiate in Preferences
const PREFIX = "vega"

export async function persistStorage(prefs, store, proto){
  const { keys } = await prefs.keys()
  for(const key of keys.filter(k=>k.startsWith(PREFIX))){
    const { value } = await prefs.get({ key })
    if(value!=null) store.setItem(key, value)
  }
  const set = proto.setItem, remove = proto.removeItem
  proto.setItem = function(key, value){
    set.call(this, key, value)
    if(this===store && key.startsWith(PREFIX)) prefs.set({ key, value:String(value) })
  }
  proto.removeItem = function(key){
    remove.call(this, key)
    if(this===store && key.startsWith(PREFIX)) prefs.remove({ key })
  }
}
