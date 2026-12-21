const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1320,height:850}})
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.log('ERROR',e.message))
await p.goto('http://127.0.0.1:'+(process.env.FORMA_PORT||4173))
await p.waitForSelector('#list canvas')
const original=await p.evaluate(()=>$('canvas').toDataURL())
await p.selectOption('#engine','studio')
await p.waitForSelector('#player canvas')
for(let frame of [13,20,37]){
await p.evaluate(f=>seek(f/24),frame)
await p.waitForTimeout(180)
assert(await p.evaluate(f=>{
const c=document.createElement('canvas');paint(c,scene(),f/24)
return c.toDataURL()===document.querySelector('#player canvas').toDataURL()
},frame),'Preview mismatch at frame '+frame)}
await p.selectOption('#design','wave');await p.click('#pin');await p.click('#shuffle')
assert.equal(await p.evaluate(()=>look(scene())),'wave')
const d=p.waitForEvent('download')
await p.getByText('Export JSON').click()
const data=JSON.parse(require('fs').readFileSync(await (await d).path(),'utf8'))
assert.equal(data.project.engine,'studio');assert(data.project.scenes[0].locked)
await p.selectOption('#engine','simple')
assert(await p.evaluate(str=>$('canvas').toDataURL()===str,original))
const tested=await p.evaluate(()=>{
project.engine='studio'
let tested=0
const c=document.createElement('canvas')
for(const ratio of ['16:9','9:16','1:1']){
 project.ratio=ratio
 for(const name in studio.designs){
 tested++
 scene().design=name;paint(c,scene(),1);paint(c,scene(),0);paint(c,scene(),3.9)
 }
}
return tested
})
console.log('Simple mode unchanged;',tested,'design and ratio combinations rendered')
await p.evaluate(()=>{
 project.ratio='16:9'
 project.scenes=scenes=scenes.slice(0,2).map((s,i)=>({...s,clip:undefined,duration:1,design:i?'field':'cityscape',transition:'iris'}))
 select(0)
})
const movie=p.waitForEvent('download',{timeout:60000})
await p.click('#exportBtn')
const output=await (await movie).path()
require('child_process').execFileSync(require('@ffmpeg-installer/ffmpeg').path,['-v','error','-xerror','-i',output,'-f','null','-'])
console.log('MP4 exported and decoded')
}finally{await b.close()}})()
