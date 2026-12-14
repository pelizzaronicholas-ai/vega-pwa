import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'
const b=await chromium.launch(); const p=await b.newPage()
await p.goto(new URL('./guida.html',import.meta.url).href); await p.waitForTimeout(800)
await p.pdf({path:new URL('../../VEGA_Guida.pdf',import.meta.url).pathname,format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
footerTemplate:'<div style="font:7pt sans-serif;color:#888;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>VEGA — Guida all\'uso</span><span class="pageNumber"></span></div>',margin:{top:'14mm',bottom:'16mm',left:'14mm',right:'14mm'}})
await b.close()
