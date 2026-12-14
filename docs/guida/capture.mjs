import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'
const b=await chromium.launch()
const ctx=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2,permissions:[]})
const p=await ctx.newPage()
const errs=[]; p.on('pageerror',e=>errs.push(e.message))
const clean=()=>p.evaluate(()=>{
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n
  while((n=w.nextNode())){ let t=n.textContent
    const u=t.replace(/CALYPSO BLE/g,'ANEMOMETRO').replace(/CALYPSO/g,'ANEMOMETRO').replace(/·? ?BC G7:? ?[\d.]+ ?·?/g,'').replace(/^G7$/,m=>document.body.innerText.includes('NOME PROFILO')?m:'').replace(/SK gialle/g,'Il mio fucile')
    if(u!==t) n.textContent=u }
})
const mark=async(list)=>{ const boxes=[]; let i=0
  for(const l of list){ i++; if(!l) continue; const loc=l.first(); if(!(await loc.count())){console.log('missing',i);continue}
    const r=await loc.boundingBox(); if(r) boxes.push([i,r]) }
  await p.evaluate(bs=>bs.forEach(([n,r])=>{const d=document.createElement('div');d.className='gmark';d.textContent=n
    d.style.cssText=`position:fixed;z-index:99999;left:${Math.max(2,r.x-9)}px;top:${Math.max(2,r.y-9)}px;width:22px;height:22px;border-radius:50%;background:#e8261c;color:#fff;border:2px solid #fff;font:bold 13px/18px Arial;text-align:center;pointer-events:none`
    document.body.appendChild(d)}),boxes) }
const shot=async(n,list=[],h=780)=>{ await p.setViewportSize({width:390,height:h}); await p.waitForTimeout(700); await clean(); await mark(list); await p.screenshot({path:`/tmp/guide/${n}.png`}); await p.evaluate(()=>document.querySelectorAll('.gmark').forEach(e=>e.remove())); await p.setViewportSize({width:390,height:780}); await p.waitForTimeout(300) }
const T=(s,o={exact:true})=>p.getByText(s,o)
const home=async()=>{ const back=p.getByRole('button',{name:/‹ *HOME/}); if(await back.count()) await back.first().click(); else await T('HOME').last().click(); await p.waitForTimeout(400) }
await p.goto('http://localhost:4180/'); await p.waitForTimeout(3000)
await T('MRAD').first().click()
await shot('home',[T('PROFILO ATTIVO'),T('ALZO'),T('BERSAGLIO'),T('VENTO'),T('TIMER'),T('TRUING'),T('PROFILI')],760)
await shot('home_full',[T('06 // RANGE CARD',{exact:false}),T('DISTANZA BERSAGLIO'),T('+5'),T('RECENTI')],1250)
await T('PROFILI').click(); await shot('profili',[T('+ NUOVO'),T('USA')],420)
await T('+ NUOVO').click(); await shot('profilo_nuovo',[],780)
await T('SALVA PROFILO').scrollIntoViewIfNeeded(); await shot('profilo_salva',[T('SALVA PROFILO')])
await p.reload(); await p.waitForTimeout(2500); await T('MRAD').first().click()
await T('VENTO').first().click()
await shot('vento',[T('DA H3'),p.getByRole('button',{name:'+',exact:true}),T('METEO DA POSIZIONE',{exact:false})],640)
await T('VISORE (BLUETOOTH)').scrollIntoViewIfNeeded(); await shot('visore',[p.getByRole('button',{name:'CONNETTI'}).nth(1)]); await home()
await T('BERSAGLIO').first().click(); await p.waitForTimeout(400)
await p.getByPlaceholder(/Nome stage/).fill('Stage 1'); await T('+ AGGIUNGI BERSAGLIO').click(); await T('SALVA').click(); await p.waitForTimeout(400)
await shot('stage',[p.getByPlaceholder(/Nome stage/),p.locator('input[value="100"]'),T('+ AGGIUNGI BERSAGLIO'),T('SALVA'),T('CARICA STAGE'),T('CARICA')],900)
await T('CARICA').first().click(); await p.waitForTimeout(1500)
await shot('stage_via',[T('PARTI'),p.getByLabel('Interrompi stage')])
const stop=p.getByLabel('Interrompi stage'); if(await stop.count()) await stop.first().click(); else console.log('NO STOP'); await p.waitForTimeout(500)
await home().catch(()=>{})
await T('TIMER').first().click(); await shot('timer',[p.locator('input').first(),p.getByRole('button',{name:/AVVIA/}),T('ALERT TIMER')],620); await home()
await T('SETUP').click(); await shot('setup',[T('Migliora VEGA',{exact:false}),T('ASPETTO')],620)
await T('RETICOLO').click()
for(const d of ['50','75','100','150']){ await p.getByLabel('Distanza nuovo bersaglio').fill(d); await T('+ BERSAGLIO').click() }
await p.evaluate(()=>document.activeElement.blur()); await p.mouse.wheel(0,-2000)
await shot('hold',[T('HOLD'),p.getByLabel('Distanza nuovo bersaglio'),T('+ BERSAGLIO')],900)
await T('TRACCIA').click(); await T('DEMO').click(); await p.waitForTimeout(5500)
await shot('traccia',[p.getByRole('button',{name:/AVVIA CATTURA/}),T('DEMO')],800)
await T('CARD STAGE').click()
await p.getByLabel('Nome stage').fill('Stage 2'); await p.getByLabel('Distanze dello stage').fill('75 100 125'); await T('+ STAGE').click()
await shot('card',[p.getByLabel('Distanze dello stage'),T('+ STAGE'),T('TOGLI'),p.getByRole('button',{name:'×'})],700)
console.log(errs); await b.close()
