// Bridge to the STAR wrist display (LilyGo T-Display S3 running the
// STAR_v0_ra4 firmware). The device runs its own WiFi Access Point and a
// small HTTP API — no pairing, just fetch() over the local network.
//
// IMPORTANT — mixed content: if this PWA is loaded over HTTPS (e.g. the
// GitHub Pages deploy), browsers block fetch() calls to a plain HTTP
// endpoint like the STAR device. This bridge only works when VEGA itself
// is served over HTTP — typically `npm run dev` (http://localhost:5173)
// or a self-hosted HTTP deployment on the same local network as the phone
// and the device. There is no way around this from the app side.

const DEFAULT_IP = "192.168.4.1"

async function starFetch(ip, path, opts) {
  const res = await fetch(`http://${ip}${path}`, { mode: "cors", ...opts })
  if (!res.ok) throw new Error(`STAR ${path}: HTTP ${res.status}`)
  return res
}

export async function starPing(ip = DEFAULT_IP) {
  const res = await starFetch(ip, "/status")
  return res.json()
}

// sol: the object returned by physSolve() — dropMoa, dropMrad, windMoa,
// windMrad, tofMs, velMs. dist in meters, windKmh in km/h.
export async function starPushDope(ip, { dist, windKmh, sol }) {
  if (!sol) return
  const body = new URLSearchParams({
    dist: String(Math.round(dist)),
    wind: String(windKmh.toFixed(1)),
    dropMOA: String(sol.dropMoa ?? 0),
    dropMIL: String(sol.dropMrad ?? 0),
    windageMOA: String(sol.windMoa ?? 0),
    windageMIL: String(sol.windMrad ?? 0),
    tof: String((sol.tofMs ?? 0) / 1000),
    vel: String(sol.velMs ?? 0),
  })
  await starFetch(ip, "/display", { method: "POST", body })
}

export async function starTimerStart(ip = DEFAULT_IP) {
  await starFetch(ip, "/timer/start", { method: "POST" })
}

export async function starTimerStop(ip = DEFAULT_IP) {
  await starFetch(ip, "/timer/stop", { method: "POST" })
}

export async function starTimerReset(ip = DEFAULT_IP) {
  await starFetch(ip, "/timer/reset", { method: "POST" })
}

export { DEFAULT_IP }
