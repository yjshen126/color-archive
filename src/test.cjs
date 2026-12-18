const pw=require('playwright'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
const b=await pw[process.argv[2]||'chromium'].launch()
try{await Promise.all([[390,844],[320,520],[375,667]].map(async([width,height])=>{
const p=await b.newPage({viewport:{width,height},hasTouch:true})
p.on('pageerror',e=>console.error(e))
const shot=async name=>{if(width===390&&!process.argv[2])await p.waitForTimeout(490);if(width===390&&!process.argv[2])await p.screenshot({path:path.resolve(__dirname,'../previews/'+name+'.png'),fullPage:true})}
p.setDefaultTimeout(2500)
await p.clock.install()
await p.goto(require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href)
const el=s=>p.locator(s),click=async s=>el(s).first().click(),wait=async ms=>{await p.clock.runFor(ms);await p.waitForTimeout(40)}
await shot('00-cover')
await click('[aria-label="下一个主题"]')
assert.match(await el('.deck footer').innerText(),/冰岛极光/)
await click('.begin')
assert.match(await el('.bar').innerText(),/冰岛极光/)
await shot('01-eye')
for(let i=0;i<10;i++){
 let c
 if(i>=3){await el('.target').waitFor();c=await el('.target').evaluate(e=>e.style.backgroundColor);if(i===3)await shot('03-memory');await wait(3100)}
 if(i<5){
 const a=await el('.tile').evaluateAll(a=>a.map(e=>e.style.backgroundColor))
 const n=i<3?a.findIndex(x=>a.indexOf(x)===a.lastIndexOf(x)):a.indexOf(c)
 assert.ok(n>=0)
 if(i===2)await shot('02-eye')
 if(i===0&&width===320)await el('.tile').nth((n+1)%3).click()
 await el('.tile').nth(n).click()
 }else{
 await el('.sample').waitFor()
 if(i<7){const before=await el('.sample').getAttribute('style');await click('#pad');assert.notEqual(before,await el('.sample').getAttribute('style'));if(i===5)await shot('04-pad')}
 else{assert.equal(await el('input').count(),3);await el('input').last().press('ArrowRight');await el('input').last().blur();if(i===9)await shot('06-hsv')}
 await click('.primary')
 }
 await el('.feedback').waitFor();await el('.scoreTop').waitFor();if(i===6)await shot('05-compare')
 const h=await p.evaluate(()=>document.documentElement.scrollHeight);if(h>height+2)console.log('overflow',width,i,h)
 await wait([2,4,6,9].includes(i)?2300:i<3?810:1950)
}
await el('.result').waitFor();await shot('07-result')
await click('.secondary');await el('dialog[open]').waitFor();await shot('09-poster');await click('dialog button')
await click('.primary');await el('.world').first().waitFor();await shot('10-select');await click('.bar .back');await click('.ticket');assert.equal(await el('.locked').count(),9);await shot('08-album')
await el('.tabs>div').nth(1).click();assert.equal(await el('.achievement').count(),16)
await el('.tabs>div').nth(3).click();await click('.primary')
const arr=await el('.tile').evaluateAll(a=>a.map(e=>e.style.backgroundColor))
await el('.tile').nth(arr.findIndex(x=>arr.indexOf(x)!==arr.lastIndexOf(x))).click()
await wait(1100);await el('.over').waitFor();await click('.secondary')
await click('.links button')
await el('.tabs>div').nth(2).click()
await el('.practice').last().click()
for(let j=0;j<3;j++){
 await el('.target').waitFor();await wait(3100)
 await el('.mix').waitFor();await click('.primary');await el('.feedback').waitFor();await el('.scoreTop').waitFor();await wait(j===2?2300:1950)
}
await el('.result').waitFor()
assert.equal(await el('.stat').count(),1)
const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('color-gallery:v9:profile')))
assert.equal(saved.count,1);assert.equal(Object.keys(saved.album).length,1)
await p.reload();await click('.links button');assert.equal(await el('.locked').count(),9)
await click('.bar .back');await click('.begin');await click('.tile')
if(await el('.faded').count())await el('.tile').nth(1).click()
await wait(950)
await click('.bar .back');await shot('11-pause');await click('.primary')
await click('.bar .back');await click('.stop')
assert.equal(await el('.achievement').count(),16)
await click('.bar .back');await el('.begin').waitFor()
console.log('OK',width)
}))}finally{await b.close()}
})()
