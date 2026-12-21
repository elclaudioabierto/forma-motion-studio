const {spawn}=require('child_process'),fs=require('fs')
const url='http://127.0.0.1:4173/'
async function ready(){
 try{const r=await fetch(url,{signal:AbortSignal.timeout(1500)});return r.ok&&(await r.text()).includes('Forma')}catch{return false}
}
async function open(){
 if(!await ready()){
 const log=fs.openSync('forma-start.log','w')
 spawn(process.execPath,['server.js'],{cwd:__dirname,windowsHide:true,detached:true,stdio:['ignore',log,log]}).unref()
 fs.closeSync(log)
 for(let i=0;i<60&&!await ready();i++)await new Promise(ok=>setTimeout(ok,250))
 if(!await ready())throw Error('Forma could not start. See forma-start.log.')
 }
 const edge=process.env['ProgramFiles(x86)']+'\\Microsoft\\Edge\\Application\\msedge.exe'
 const child=spawn(edge,['--app='+url],{stdio:'ignore',detached:true})
 child.on('error',()=>{console.error('Open '+url+' in your browser');process.exitCode=1})
 child.unref()
}
open().catch(e=>{console.error(e.message);process.exitCode=1})
