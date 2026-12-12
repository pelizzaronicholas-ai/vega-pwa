// V.E.G.A — motore balistico (modulo puro, senza React: testato in solver.test.mjs)

const BC_CONV = 703.07

const AMMO_CATALOG = {
  RIMFIRE: {
    ".22LR Lapua SLR":      { bc_g7:.065, mv:320, wGr:40, dMm:5.59, zero:50 },
    ".22LR SK LR Match":    { bc_g7:.062, mv:315, wGr:40, dMm:5.59, zero:50 },
    ".22LR CCI SV":         { bc_g7:.058, mv:330, wGr:40, dMm:5.59, zero:50 },
    ".22LR Eley Tenex":     { bc_g7:.066, mv:325, wGr:40, dMm:5.59, zero:50 },
    ".22LR CCI Quiet":      { bc_g7:.052, mv:228, wGr:40, dMm:5.59, zero:50 },
    ".22LR RWS R50":        { bc_g1:0.148, bc_g7:0.0755, mv:342, wGr:40, dMm:5.65, zero:50 },
    ".17 HMR V-Max":        { bc_g7:.107, mv:775, wGr:17, dMm:4.39, zero:50 },
    ".22 WMR 40gr":         { bc_g7:.085, mv:580, wGr:40, dMm:5.59, zero:50 },
  },
  "CF PRS": {
    "6mm CM 108gr Berger":  { bc_g7:.331, mv:910, wGr:108, dMm:6.17, zero:100 },
    "6mm CM 115gr DTAC":    { bc_g7:.350, mv:895, wGr:115, dMm:6.17, zero:100 },
    "6.5 CM 140gr Berger":  { bc_g7:.326, mv:845, wGr:140, dMm:6.72, zero:100 },
    "6.5 CM 130gr Hybrid":  { bc_g7:.298, mv:890, wGr:130, dMm:6.72, zero:100 },
    ".308 Win 175gr SMK":   { bc_g7:.243, mv:792, wGr:175, dMm:7.82, zero:100 },
    ".308 Win 185gr Berger":{ bc_g7:.274, mv:778, wGr:185, dMm:7.82, zero:100 },
    ".308 Win 155gr Lapua": { bc_g7:.228, mv:855, wGr:155, dMm:7.82, zero:100 },
  },
  MAGNUM: {
    "7mm RM 180gr Berger":  { bc_g7:.368, mv:915, wGr:180, dMm:7.21, zero:100 },
    ".300 WM 220gr Berger": { bc_g7:.358, mv:883, wGr:220, dMm:7.82, zero:100 },
    ".338 LM 300gr Lapua":  { bc_g7:.381, mv:830, wGr:300, dMm:8.58, zero:100 },
    ".338 LM 285gr Berger": { bc_g7:.417, mv:870, wGr:285, dMm:8.58, zero:100 },
    ".50 BMG 750gr A-Max":  { bc_g7:1.05, mv:887, wGr:750, dMm:12.95,zero:100 },
  },
}
const FLAT = Object.values(AMMO_CATALOG).reduce((a,g)=>({...a,...g}),{})

// Interpolazione lineare MV-temperatura: servono almeno 2 punti, agli estremi il valore è bloccato
function interpMv(table, temp){
  const p=(table||[]).filter(r=>r.mv>0 && Number.isFinite(r.temp)).sort((a,b)=>a.temp-b.temp)
  if(p.length<2) return null
  if(temp<=p[0].temp) return p[0].mv
  if(temp>=p[p.length-1].temp) return p[p.length-1].mv
  const i=p.findIndex(r=>r.temp>=temp), a=p[i-1], b=p[i]
  return b.temp===a.temp ? b.mv : a.mv+(b.mv-a.mv)*(temp-a.temp)/(b.temp-a.temp)
}

const G7T=[
  [0,.1198],[.05,.1197],[.1,.1196],[.15,.1194],[.2,.1193],[.25,.1194],
  [.3,.1194],[.4,.1193],[.5,.1194],[.6,.1194],[.65,.1197],[.7,.1202],
  [.75,.1215],[.8,.1242],[.825,.1266],[.85,.1306],[.875,.1368],[.9,.1464],
  [.925,.166],[.95,.2054],[.975,.2993],[1.0,.3803],[1.025,.4015],
  [1.05,.4043],[1.1,.4014],[1.2,.3884],[1.3,.3732],[1.4,.3580],
  [1.5,.3440],[1.6,.3315],[1.7,.3209],[1.8,.3117],[1.9,.3042],
  [2.0,.2980],[2.5,.2709],[3.0,.2470],[4.0,.2104],[5.0,.1832],
]
function g7cd(m){
  if(m<=G7T[0][0])return G7T[0][1]
  if(m>=G7T[G7T.length-1][0])return G7T[G7T.length-1][1]
  for(let i=0;i<G7T.length-1;i++){
    if(m>=G7T[i][0]&&m<=G7T[i+1][0]){
      const f=(m-G7T[i][0])/(G7T[i+1][0]-G7T[i][0])
      return G7T[i][1]+f*(G7T[i+1][1]-G7T[i][1])
    }
  }
  return .12
}

// Tabella standard G1 (Ingalls/McCoy) — stessa forma di riferimento usata da JBM/Applied Ballistics/Strelok.
// Prima veniva simulata riscalando la curva G7 di un fattore fisso ×0.51: approssimazione grezza,
// specie in transonico. Qui la forma della curva è quella vera del modello G1.
const G1T=[
  [0,.2629],[.05,.2558],[.1,.2487],[.15,.2413],[.2,.2344],[.25,.2278],
  [.3,.2214],[.4,.2104],[.5,.2032],[.6,.2034],[.65,.2100],[.7,.2165],
  [.75,.2313],[.8,.2546],[.825,.2706],[.85,.2901],[.875,.3136],[.9,.3415],
  [.925,.3734],[.95,.4084],[.975,.4448],[1.0,.4805],[1.025,.5136],
  [1.05,.5427],[1.1,.5883],[1.2,.6393],[1.3,.6589],[1.4,.6625],
  [1.5,.6573],[1.6,.6474],[1.7,.6347],[1.8,.6210],[1.9,.6072],
  [2.0,.5934],[2.5,.5397],[3.0,.5133],[4.0,.5006],[5.0,.4988],
]
function g1cd(m){
  if(m<=G1T[0][0])return G1T[0][1]
  if(m>=G1T[G1T.length-1][0])return G1T[G1T.length-1][1]
  for(let i=0;i<G1T.length-1;i++){
    if(m>=G1T[i][0]&&m<=G1T[i+1][0]){
      const f=(m-G1T[i][0])/(G1T[i+1][0]-G1T[i][0])
      return G1T[i][1]+f*(G1T[i+1][1]-G1T[i][1])
    }
  }
  return .5
}

// Curva "Custom" — forma di drag caratteristica dei proiettili .22LR (round-nose corti, base piatta),
// tipicamente diversa da G1/G7 che sono tarati su spitzer boat-tail centerfire. Piatta (~0.228) fino a
// Mach 0.65, poi sale a un picco ~0.594 verso Mach 1.15. Validata: con BC 0.148 (RWS R50, lo stesso di AB)
// lo scarto dalla card AB resta sotto 0.05 mrad tra 100 e 250 m.
// Base per qualsiasi .22LR, non specifica di un singolo proiettile — il BC resta da calibrare per lotto/profilo.
const CUSTOM_RF_T=[
  [0,.2283],[.05,.2283],[.1,.2282],[.15,.2281],[.2,.2281],[.25,.2281],
  [.3,.2281],[.35,.2281],[.4,.2281],[.45,.2281],[.5,.2281],[.55,.2281],
  [.6,.2281],[.65,.2281],[.7,.2288],[.725,.2296],[.75,.2307],[.775,.2320],
  [.8,.2334],[.825,.2359],[.85,.2389],[.875,.2480],[.9,.2604],[.925,.2819],
  [.95,.3111],[.975,.3496],[1.0,.3975],[1.025,.4530],[1.05,.5010],[1.075,.5476],
  [1.1,.5719],[1.125,.5895],[1.15,.5943],[1.175,.5933],[1.2,.5881],[1.225,.5810],
  [1.25,.5736],[1.275,.5690],[1.3,.5651],[1.325,.5629],[1.35,.5609],[1.375,.5591],
  [1.4,.5575],[1.425,.5558],[1.45,.5543],[1.475,.5527],[1.5,.5513],[1.525,.5499],
  [1.55,.5485],[1.575,.5472],[1.6,.5460],[1.625,.5449],[1.65,.5438],[1.675,.5428],
  [1.7,.5419],[1.725,.5410],[1.75,.5401],[1.775,.5393],[1.8,.5385],[1.825,.5377],
  [1.85,.5369],[1.875,.5361],[1.9,.5354],[1.925,.5346],[1.95,.5338],[2.0,.5323],
  [2.1,.5294],[2.2,.5267],[2.3,.5240],[2.4,.5216],[2.5,.5193],[2.6,.5170],
  [2.65,.5160],[2.7,.5149],[2.8,.5129],[2.9,.5109],[3.0,.5091],[3.1,.5074],
  [3.2,.5058],[3.3,.5043],[3.4,.5029],[3.5,.5017],[3.6,.5006],[3.7,.4995],
  [3.8,.4986],[3.9,.4977],[4.0,.4969],
]
function customRfCd(m){
  if(m<=CUSTOM_RF_T[0][0])return CUSTOM_RF_T[0][1]
  if(m>=CUSTOM_RF_T[CUSTOM_RF_T.length-1][0])return CUSTOM_RF_T[CUSTOM_RF_T.length-1][1]
  for(let i=0;i<CUSTOM_RF_T.length-1;i++){
    if(m>=CUSTOM_RF_T[i][0]&&m<=CUSTOM_RF_T[i+1][0]){
      const f=(m-CUSTOM_RF_T[i][0])/(CUSTOM_RF_T[i+1][0]-CUSTOM_RF_T[i][0])
      return CUSTOM_RF_T[i][1]+f*(CUSTOM_RF_T[i+1][1]-CUSTOM_RF_T[i][1])
    }
  }
  return .5
}

const OMEGA_E = 7.2921159e-5 // rad/s, velocità angolare rotazione terrestre

// Formula di stabilità di Miller — input in cm/gr/m·s⁻¹ (stesse unità del profilo)
function millerSg(mGr, dCm, lCm, twistCm, mv_ms){
  if(!(mGr>0 && dCm>0 && lCm>0 && twistCm>0)) return null
  const dIn=dCm/2.54, lIn=lCm/2.54, twistIn=twistCm/2.54, mv_fps=mv_ms/0.3048
  const twistCal = twistIn/dIn
  const l = lIn/dIn
  let sg = (30*mGr)/(Math.pow(twistCal,2)*Math.pow(dIn,3)*l*(1+l*l))
  sg *= Math.pow(mv_fps/2800, 1/3)
  return sg
}

// Densità aria: ICAO standard atmosphere + umidità (Arden Buck)
function airDensity(tempC, alt, humidity, pressureHpa){
  const P0=101325, T0=288.15, Rd=287.05
  const Tk=273.15+tempC
  const P = pressureHpa ? pressureHpa*100 : P0*Math.pow(1-0.0065*alt/T0, 5.2559)
  const es = 611.21*Math.exp((18.678-tempC/234.5)*(tempC/(257.14+tempC)))
  const e = es*((humidity??50)/100)
  return (P - 0.378*e)/(Rd*Tk)
}

function physSolve(dist, ammoKey, scopeH_cm, zeroM, wx={}, dragFactor=1.0, bcModel="G7", rifle={}){
  const a=FLAT[ammoKey]; if(!a||dist<=0)return null
  const h=scopeH_cm/100, g=9.80665, dt=.002
  const tempC = wx.temp??15
  const tk=273.15+tempC
  const rhoAir = airDensity(tempC, wx.alt??0, wx.humidity, wx.pressureHpa)
  const sos=331.3*Math.sqrt(tk/273.15)
  // Il profilo attivo ha sempre priorità sul catalogo: MV/BC/peso misurati dall'utente
  // (rifle.*Override) non vengono più scartati in favore dei default hardcoded.
  // MV: cronografo/manuale > tabella MV-temperatura > profilo > catalogo
  const mv=wx.mv??interpMv(rifle.mvTable,tempC)??rifle.mvOverride??a.mv
  const wGr=rifle.mGr>0?rifle.mGr:a.wGr
  // Modello di drag: se il profilo dichiara il proprio bcModel (G1/G7/CUSTOM) ha priorità sul toggle globale.
  const effModel = rifle.bcOverrideModel || bcModel
  const cdFn = effModel==="CUSTOM" ? customRfCd : (effModel==="G1" ? g1cd : g7cd)
  // CUSTOM non ha un BC di catalogo di riferimento: senza un valore esplicito dal profilo
  // ripiega su G1 del catalogo come stima di partenza, ma va sempre calibrato via truing.
  const bcRaw = rifle.bcOverride!=null ? rifle.bcOverride
              : effModel==="G1" ? (a.bc_g1??a.bc_g7)
              : effModel==="CUSTOM" ? (a.bc_g1??a.bc_g7)
              : (a.bc_g7??a.bc_g1)
  // dragFactor = fattore di truing calibrato in campo (>1 = più resistenza, <1 = meno)
  const BC_SI=(bcRaw/Math.max(0.1,dragFactor))*BC_CONV

  const windAngRad=(wx.windAngle??90)*Math.PI/180
  // windAngle = direzione DA CUI arriva il vento, rispetto alla linea di tiro, in senso orario
  // (0 = frontale, 90 = da destra). Stessa convenzione del Calypso.
  const windFromRight=(wx.wind??0)*Math.sin(windAngRad)
  // componenti della velocità dell'aria nel sistema di tiro (+x avanti, +z destra)
  const windAlong=-(wx.wind??0)*Math.cos(windAngRad)
  const windCross=-windFromRight
  const windVert=wx.windVert??0

  const lat=(wx.lat??45.67)*Math.PI/180
  const az=(wx.azimuth??0)*Math.PI/180
  const sL=Math.sin(lat), cL=Math.cos(lat)

  const fly=(ang,maxX)=>{
    let vx=mv*Math.cos(ang), vy=mv*Math.sin(ang), vz=0
    let x=0, y=-h, z=0, t=0
    const acc=(vx2,vy2,vz2)=>{
      const rvx=vx2-windAlong, rvy=vy2-windVert, rvz=vz2-windCross
      const v=Math.sqrt(rvx*rvx+rvy*rvy+rvz*rvz)
      if(v<1) return [vx2,vy2,vz2, 0,-g,0]
      const drag=rhoAir*v*v*cdFn(v/sos)/(2*BC_SI)
      let ax=-drag*rvx/v, ay=-g-drag*rvy/v, az2=-drag*rvz/v
      const vE=vx2*Math.sin(az)+vz2*Math.cos(az)
      const vN=vx2*Math.cos(az)-vz2*Math.sin(az)
      const vU=vy2
      const aE=2*OMEGA_E*(sL*vN - cL*vU)
      const aN=-2*OMEGA_E*sL*vE
      const aU=2*OMEGA_E*cL*vE
      ax += aE*Math.sin(az)+aN*Math.cos(az)
      az2 += aE*Math.cos(az)-aN*Math.sin(az)
      ay += aU
      return [vx2,vy2,vz2, ax,ay,az2]
    }
    let px=x, py=y, pz=z, pt=t
    while(x<maxX && t<8){
      px=x; py=y; pz=z; pt=t
      const k1=acc(vx,vy,vz)
      const k2=acc(vx+k1[3]*dt/2, vy+k1[4]*dt/2, vz+k1[5]*dt/2)
      const k3=acc(vx+k2[3]*dt/2, vy+k2[4]*dt/2, vz+k2[5]*dt/2)
      const k4=acc(vx+k3[3]*dt,   vy+k3[4]*dt,   vz+k3[5]*dt)
      x+=dt*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6
      y+=dt*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6
      z+=dt*(k1[2]+2*k2[2]+2*k3[2]+k4[2])/6
      vx+=dt*(k1[3]+2*k2[3]+2*k3[3]+k4[3])/6
      vy+=dt*(k1[4]+2*k2[4]+2*k3[4]+k4[4])/6
      vz+=dt*(k1[5]+2*k2[5]+2*k3[5]+k4[5])/6
      t+=dt
    }
    // interpolazione alla distanza esatta: senza, drop e zero sono letti oltre maxX
    const f=(x>=maxX && x>px) ? (maxX-px)/(x-px) : 1
    return {y:py+f*(y-py), z:pz+f*(z-pz), t:pt+f*(t-pt), vEnd:Math.sqrt(vx*vx+vy*vy+vz*vz)}
  }

  let lo=-.5,hi=2,za=0
  for(let i=0;i<60;i++){za=(lo+hi)/2; fly(za,zeroM).y>0?hi=za:lo=za}

  const{y:yTgt,z:zTgt,t:tof,vEnd}=fly(za,dist)
  // LOS = y=0 (orizzontale nel sistema scope-referenziato)
  // Bisection garantisce bullet y=0 a x=zeroM
  // drop positivo = proiettile sotto LOS = correzione UP
  const drop=-yTgt

  const sg = millerSg(rifle.mGr, rifle.dCm, rifle.lCm, rifle.twistCm, mv)
  const twist = rifle.twistDir==="L" ? -1 : 1
  const spinDriftM = sg ? twist*1.25*(sg+1.2)*Math.pow(tof,1.83)*0.0254 : 0
  // Aerodynamic jump (Litz): è VERTICALE. Canna destrorsa + vento da destra = colpo più alto.
  // Formula empirica in MOA per mph di vento trasversale, L = lunghezza in calibri.
  const ajMoa = sg ? twist*(0.01*sg - 0.0024*(rifle.lCm/rifle.dCm) + 0.032)*(windFromRight*2.23694) : 0

  // dropMoa e windMoa sono CORREZIONI da applicare: + = su, + = destra
  const dropMoa=drop/dist*(180/Math.PI)*60 - ajMoa
  const driftM = zTgt + spinDriftM // + = il colpo va a destra
  const windMoa = -Math.atan2(driftM, dist)*(180/Math.PI)*60
  const energy=.5*(wGr*6.48e-5)*vEnd*vEnd

  return{
    dropMoa:+dropMoa.toFixed(2), dropMrad:+(dropMoa/3.4377).toFixed(3),
    windMoa:+windMoa.toFixed(2), windMrad:+(windMoa/3.4377).toFixed(3),
    sdMoa:+((spinDriftM/dist)*(180/Math.PI)*60).toFixed(2),
    ajMoa:+ajMoa.toFixed(2),
    mvUsed:+mv.toFixed(1), bcUsed:bcRaw, model:effModel,
    tofMs:+(tof*1000).toFixed(0),
    velMs:+vEnd.toFixed(0), eneJ:+energy.toFixed(0),
    dist, supersonic:vEnd>sos, sg: sg?+sg.toFixed(2):null,
  }
}

// Mappa un profilo salvato sull'oggetto rifle atteso da physSolve/millerSg (cm).
// bcOverride/mvOverride: se il profilo ha un BC o una MV propri, hanno priorità sul catalogo —
// prima venivano ignorati e il solver usava sempre i valori hardcoded di AMMO_CATALOG.
const rifleOf = p => ({
  mGr: p?.bulletWeightGr,
  dCm: p?.bulletDiaMm||0,
  lCm: p?.bulletLengthMm||0,
  twistCm: p?.twistCm,
  bcOverride: p?.bcValue>0 ? p.bcValue : null,
  bcOverrideModel: p?.bcModel,
  mvOverride: p?.mvMs>0 ? p.mvMs : null,
  mvTable: p?.useMvTempTable ? p.mvTempTable : null,
  twistDir: p?.twistDir,
})

// Fattore di truing: applicato SOLO se il profilo ha una calibrazione in campo confermata (useTruing).
// Prima il customDragFactor veniva passato al solver in un'unica vista (anteprima truing) e ignorato
// ovunque altro — quindi la calibrazione fatta contro Kestrel/chrono non si vedeva mai in gara o in voce.
const truingDF = p => (p?.useTruing && p?.customDragFactor) ? p.customDragFactor : 1.0

export { AMMO_CATALOG, FLAT, millerSg, airDensity, physSolve, interpMv, rifleOf, truingDF }
