const http=require('http'),fs=require('fs'),path=require('path'),{spawn,execFile}=require('child_process'),ff=require('@ffmpeg-installer/ffmpeg').path
process.chdir(__dirname)
fs.mkdirSync('data',{recursive:true})
const port=Number(process.env.FORMA_PORT||4173)
const host='127.0.0.1:'+port,origin='http://'+host, jobs=new Map()
const assets={'/paper.js':'public/paper.js','/film.js':'public/film.js','/icons.json':'public/icons.json','/':'public/index.html','/app.js':'public/app.js','/ui.css':'public/ui.css','/fa.css':'node_modules/@fortawesome/fontawesome-free/css/all.min.css','/webfonts/fa-solid-900.woff2':'node_modules/@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2','/body':'node_modules/@fontsource/manrope/files/manrope-latin-600-normal.woff2','/display':'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2'}
Object.assign(assets,{'/studio.js':'public/studio.js','/serif':'node_modules/@fontsource/fraunces/files/fraunces-latin-700-normal.woff2','/condensed':'node_modules/@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2'})
if(!fs.existsSync(assets['/paper.js']))assets['/paper.js']='public/example.js'
function run(bin,args,input,cwd){
 return new Promise((resolve,reject)=>{
 const p=execFile(bin,args,{windowsHide:true,cwd,timeout:180000},(e,out,err)=>e?reject(Error(bin==='codex'?'Codex failed. Check sign-in and connection.':err.slice(-400))):resolve((out||err).trim()))
 p.stdin.on('error',()=>{});p.stdin.end(input)
 })
}
function localVoiceKey(){
 if(process.platform!=='win32'||!fs.existsSync('voice.ps1'))return ''
 return require('child_process').execFileSync('powershell.exe',['-NoProfile','-Command',fs.readFileSync('voice.ps1','utf8').trim()],{windowsHide:true}).toString().trim()
}
const voiceKey=process.env.ELEVENLABS_API_KEY||localVoiceKey()
let login
function id(){return crypto.randomUUID()}
function sound(s){if(!/^[a-f0-9-]{36}$/.test(s))throw Error('Invalid clip');return 'data/'+s+'.mp3'}
http.createServer(async(req,res)=>{
 const url=req.url
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Frame-Options','DENY')
 const json=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x))}
 try{
 if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin)throw Error('Local requests only')
 if(req.method==='GET'){
 let file=Object.hasOwn(assets,url)?assets[url]:url.startsWith('/audio/')?sound(url.slice(7)):null
 if(!file||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg'})[path.extname(file)]||'font/woff2')
 return fs.createReadStream(file).pipe(res)
 }
 if(req.headers.origin!==origin||req.headers['x-studio']!=='1')throw Error('Invalid request')
 let chunks=[],size=0
 for await(const c of req){if((size+=c.length)>24000000)throw Error('Request too large');chunks.push(c)}
 const raw=Buffer.concat(chunks)
 if(url.startsWith('/import-audio/')){
 const original=url.slice(14),file=sound(original)
 if(fs.existsSync(file)&&fs.readFileSync(file).equals(raw))return json(original)
 if(!raw.length||raw.length>8000000)throw Error('Invalid narration size')
 await run(ff,['-v','error','-xerror','-protocol_whitelist','pipe','-f','mp3','-i','pipe:0','-map','0:a:0','-t','121','-f','null','-'],raw)
 const clip=id()
 fs.writeFileSync(sound(clip),raw,{flag:'wx'})
 return json(clip)
 }
 if(url.startsWith('/frames/')){
 const j=jobs.get(url.slice(8));if(!j||j.closed)throw Error('Export expired')
 await new Promise((ok,no)=>j.p.stdin.write(raw,e=>e?no(e):ok()));return json(true)
 }
 const b=JSON.parse(raw)
 if(url==='/status')return json({key:!!voiceKey,auth:await run('codex',['login','status']).catch(()=>'Sign in to Codex')})
 if(url==='/login'){
 if(!login||login.exitCode!==null){login=spawn('codex',['login','--device-auth'],{windowsHide:true});login.log=''
 const p=login;for(const stream of [p.stdout,p.stderr])stream.on('data',d=>p.log+=d);p.on('error',()=>p.log='Codex CLI unavailable')}
 return json(true)}
 if(url==='/poll')return json({log:login?.log.replace(/\x1b\[[0-9;]*m/g,''),done:login?.exitCode!==null})
 if(url==='/story'){
 const dir=fs.mkdtempSync(require('os').tmpdir()+path.sep+'story-')
 try{await run('codex',['exec','--skip-git-repo-check','--ephemeral','--sandbox','read-only','-o',path.join(dir,'result'),'-'],'Do not use tools. Write a short motion graphics story as ONLY JSON array of 4-7 objects with keys text (max 5 words), narration (one short sentence), icon (one of '+b.icons+'). Brief: '+b.prompt,dir)
 const s=fs.readFileSync(path.join(dir,'result'),'utf8');return json(JSON.parse(s.slice(s.indexOf('['),s.lastIndexOf(']')+1)))}
 finally{fs.rmSync(dir,{recursive:true,force:true})}}
 if(url==='/voices'||url==='/speech'){
 const key=b.key||voiceKey;if(!key)throw Error('Enter your ElevenLabs API key.')
 const voice=url==='/speech'
 const r=await fetch('https://api.elevenlabs.io/'+(voice?'v1/text-to-speech/'+encodeURIComponent(b.voice):'v2/voices?page_size=100'),{headers:{'xi-api-key':key,'Content-Type':'application/json'},method:voice?'POST':'GET',body:voice?JSON.stringify({text:b.text,model_id:'eleven_multilingual_v2'}):undefined})
 if(!r.ok)throw Error('ElevenLabs '+r.status+' • Check key, permissions and credits.')
 if(!voice)return json((await r.json()).voices.map(v=>[v.voice_id,v.name]))
 const clip=id();fs.writeFileSync(sound(clip),Buffer.from(await r.arrayBuffer()));return json(clip)}
 if(url==='/start'){
 const token=id(),file='data/'+token+'.mp4',args=['-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0'],filters=[]
 let ms=0
 for(const s of b){if(!(s.duration>=1&&s.duration<=120))throw Error('Invalid duration')
 if(s.clip){args.push('-f','mp3','-i',sound(s.clip));filters.push('['+(filters.length+1)+':a]atrim=duration='+Number(s.duration)+',adelay='+ms+'|'+ms+'[a'+filters.length+']')}
 ms+=Math.round(s.duration*1000)}
 if(filters.length)args.push('-filter_complex',filters.map(f=>f.replace(/(\[a\d+\])$/,',apad,atrim=duration='+(ms/1000)+'$1')).join(';')+';'+filters.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+filters.length+':dropout_transition=0,volume='+filters.length+',loudnorm=I=-16:TP=-2:LRA=9[mix]','-map','0:v','-map','[mix]','-c:a','aac','-ar','48000','-b:a','160k')
 const p=spawn(ff,[...args,'-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart',file],{windowsHide:true})
 p.stdin.on('error',()=>{});p.stderr.pipe(process.stderr)
 const done=new Promise(ok=>p.on('close',ok));jobs.set(token,{p,file,done})
 setTimeout(()=>{if(jobs.delete(token)){p.kill();done.then(()=>fs.rmSync(file,{force:true}))}},1800000).unref()
 return json(token)}
 if(url==='/finish'){
 const j=jobs.get(b);if(!j)throw Error('Expired')
 j.closed=true;j.p.stdin.end();if(await j.done!==0)throw Error('Encoding failed')
 res.setHeader('Content-Type','video/mp4');fs.createReadStream(j.file).on('close',()=>{jobs.delete(b);fs.rmSync(j.file,{force:true})}).pipe(res);return}
 throw Error('Unknown action')
 }catch(e){res.statusCode=400;res.end(e.message)}
}).listen(port,'127.0.0.1',()=>console.log(origin))



