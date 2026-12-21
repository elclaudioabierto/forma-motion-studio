const $=id=>document.getElementById(id), el=(tag,parent,txt='')=>{let n=document.createElement(tag);n.textContent=txt;parent.append(n);return n}
const colors=['#bfa9ff','#ffc184','#91dfcd','#ff9eaf','#b1d8ff','#e1f18f'],common='wind industry lungs leaf earth-americas smog car tree sun heart bolt droplet seedling bicycle house lightbulb star train water city'.split(' ')
const example=['The air we\nbreathe.','Where it\ncomes from.','Inside our\nlungs.','A cleaner\nway forward.','One shared\natmosphere.'].map((text,i)=>({text,icon:common[i],color:i,duration:4,motion:['Rise','Slide','Dissolve','Pop','Typewriter'][i],narration:['We share the air with everyone around us.','Traffic and factories release tiny particles.','With each breath, particles can enter our lungs.','Cleaner transport can reduce pollution.','Cleaner air starts with the choices we make together.'][i]}))
let project=JSON.parse(localStorage.forma||'null')||structuredClone(window.paper), scenes=project.scenes,index=0,t=0,playing=false,epoch,audio=new Audio(),audioId='',icons={},past=[],future=[],snapshot=JSON.stringify(project),timer
const scene=()=>scenes[index],start=i=>scenes.slice(0,i).reduce((a,s)=>a+s.duration,0),lengthSec=()=>start(scenes.length),clamp=x=>Math.max(0,Math.min(1,x)),glyph=name=>String.fromCodePoint(parseInt(icons[name]||icons.wind,16)),clock=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(Math.floor(x%60)).padStart(2,'0')
function save(record=true){
 let str=JSON.stringify(project)
 if(record&&snapshot!==str){past.push(snapshot);if(past.length>100)past.shift();future=[]}
 localStorage.forma=snapshot=str;$('undo').disabled=!past.length;$('redo').disabled=!future.length
}
function restore(a,b){if(!a.length)return;pause();b.push(snapshot);project=JSON.parse(a.pop());scenes=project.scenes;index=Math.min(index,scenes.length-1);save(false);select(index)}
function paint(c,s,time=null,scale=1){
 const [w,h]={'16:9':[1280,720],'9:16':[720,1280],'1:1':[1080,1080]}[project.ratio]
 if(c.width!==w*scale||c.height!==h*scale){c.width=w*scale;c.height=h*scale}
 c.getContext('2d').setTransform(scale,0,0,scale,0,0)
 c.style.setProperty('--ratio',w/h)
 if(project.engine==='studio'){
 const frame=Math.round((time??Math.min(s.duration*.72,2.7))*24)
 const data=designData(s)
 if(c===$('canvas')){
 const host=$('player')
 host.style.setProperty('--ratio',w/h)
 studio.preview(host,w,h,data,frame,JSON.stringify([s,data.previous?.s,data.design,data.ordinal,data.count,project.details,w,h]))
 return
 }
 return studio.renderDesign(c.getContext('2d'),w,h,data,frame)
 }
 if(s.source&&w===1280)return film(c.getContext('2d'),s,time);const g=c.getContext('2d'),portrait=h>w,square=h===w,ink='#161421',u=time??1,progress=clamp(u/s.duration),enter=time===null?1:clamp(u/Math.min(.82,s.duration*.42)),fade=time===null?1:clamp((s.duration-u)/.35),ease=x=>1-(1-clamp(x))**3
 g.save();g.fillStyle=colors[s.color];g.fillRect(0,0,w,h)
 g.fillStyle=g.strokeStyle=ink
 const left=w*.078
 if(visibleDetail('numbers')){
 g.font='23px Display';g.fillText('' + String(scenes.indexOf(s)+1).padStart(2,'0')+'   /   '+String(scenes.length).padStart(2,'0'),left,84)
 if(visibleDetail('lines'))g.fillRect(left,109,76,4)
 }
 g.save();g.translate(w*(portrait?.51:square?.72:.745),h*(portrait?.683:.51))
 const r=portrait?223:square?204:231
 g.rotate(-.22+progress*.24)
 for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,0,r*(1+j*.104),r*(1-j*.09),j*1.02,0,Math.PI*2);g.lineWidth=1.6;g.globalAlpha=.35;g.stroke()}
 g.globalAlpha=fade
 for(let j=0;j<9;j++){let a=j*2.4+progress*.65,x=Math.cos(a)*r*1.14,y=Math.sin(a)*r*1.1
 g.beginPath();g.arc(x,y,j%3?4:9,0,7);g.fill()}
 function star(x,y,d){g.beginPath();g.moveTo(x,y-d);for(let [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])g.quadraticCurveTo(x,y,x+a*d,y+b*d);g.fill()}
 star(-r*.86,-r*.84,43);star(r*.95,r*.72,32);star(r*1.09,r*.53,14)
 g.rotate(.22-progress*.24);g.translate(0,Math.sin(u*2)*9)
 let pulse=.65+.35*ease(enter);g.scale(pulse,pulse);g.globalAlpha=fade*ease(enter)
 g.font=Math.floor(r*1.06)+'px Glyph';g.textAlign='center';g.textBaseline='middle';g.fillText(glyph(s.icon),0,0,r*1.48);g.restore()
 const max=portrait?w*.86:w*.45
 let size=portrait?96:square?92:116,lines
 do{
 g.font=size+'px Display';lines=[]
 for(const paragraph of s.text.split('\n')){
 let line=''
 for(const word of paragraph.split(' ')){if(line&&g.measureText(line+' '+word).width>max){lines.push(line);line=''}line+=(line?' ':'')+word}
 lines.push(line)}
 if(lines.length*size<(portrait?440:h*.67)&&lines.every(l=>g.measureText(l).width<=max))break
 size-=2
 }while(size>12)
 let k=0
 lines.forEach((line,i)=>{
 let x=left,y=(portrait?h*.276:h*.5)+(i-(lines.length-1)/2)*size*1.04+size*.35
 for(const ch of line){
 let f=clamp(enter*1.65-.65*k/Math.max(1,s.text.length-1)),q=ease(f)
 if(s.motion==='Dissolve')q=clamp(enter*3-2*((k*17)%23)/23)
 if(s.motion==='Typewriter')q=enter>k/Math.max(1,s.text.length)?1:0
 g.save();g.globalAlpha=q*fade;g.translate(x-(s.motion==='Slide'?80*(1-q):0),y+(s.motion==='Rise'?65*(1-q):0))
 if(s.motion==='Pop'){let z=q+.21*Math.sin(f*Math.PI);g.scale(z,z)}
 if(s.motion==='Dissolve')g.translate(0,(1-q)*35*Math.sin(k))
 g.fillText(ch,0,0);g.restore();x+=g.measureText(ch).width-size*.038;k++
 }})
 if(visibleDetail('wave'))for(let j=0;j<23;j++){let a=5+Math.pow(Math.sin(j*.43+u*2),2)*23;g.fillRect(left+j*9,h-79-a/2,4,a)}
 g.restore()
}
function timeline(){
 const total=lengthSec();$('timeline').style.width=$('zoom').value+'%'
 for(const id of ['ticks','blocks','sounds'])$(id).replaceChildren()
 const step=Math.max(1,Math.ceil(total/10*100/$('zoom').value))
 for(let j=0;j<total;j+=step)el('span',$('ticks'),clock(j)).style.left=100*j/total+'%'
 scenes.forEach((s,i)=>{
 let a=el('div',$('blocks')),b=el('div',$('sounds'),s.clip?'♫  Voiceover':'+  Add voice')
 a.style.width=b.style.width=100*s.duration/total+'%';a.style.background=colors[s.color];el('b',a,glyph(s.icon));el('span',a,s.text.replaceAll('\n',' '))
 if(i===index)a.className='selected'
 b.onclick=e=>{e.stopPropagation();select(i);tab(true)}
 })
 $('total').textContent=' / '+clock(total)
}
const details={numbers:'Slide numbers',header:'Research header and icon',lines:'Divider lines',progress:'Progress bar',citation:'Source and DOI',wave:'Decorative waveform'}
function visibleDetail(key){return project.details?.[key]!==false}
function changeDetails(values){
 pause()
 project.details={...project.details,...values}
 save();refresh()
}
function setupDetails(){
 const trigger=document.createElement('button')
 trigger.id='overlays';trigger.className='outline';trigger.textContent='Overlays ▾'
 $('ratio').before(trigger)
 const menu=el('div',document.body)
 menu.id='detailMenu';menu.popover='auto';trigger.popoverTargetElement=menu
 menu.addEventListener('beforetoggle',()=>{
 const r=trigger.getBoundingClientRect()
 menu.style.top=r.bottom+6+'px';menu.style.left=r.right-262+'px'
 })
 el('div',menu,'Video overlays').className='heading'
 el('small',menu,'All scenes · Preview and export')
 for(const [key,name] of Object.entries(details)){
 const row=el('label',menu),box=el('input',row)
 box.type='checkbox';box.id='show-'+key;row.append(name)
 box.onchange=()=>changeDetails({[key]:box.checked})
 }
 const actions=el('div',menu);actions.className='row'
 for(const value of [false,true]){
 const b=el('button',actions,value?'Show all':'Hide all')
 b.className=value?'outline':'primary'
 b.onclick=()=>changeDetails(Object.fromEntries(Object.keys(details).map(k=>[k,value])))
 }
}
const autoLooks=['type','archive','tiles','ring','crowd','atlas','mist','hills']
const genericLooks=['type','wave','cut','draft','rays','mist','stripe','orbit','archive','hills','tiles','ring']
function automaticLook(s){
 return autoLooks[s.chapter]||genericLooks[scenes.indexOf(s)%genericLooks.length]||'type'
}
function look(s){return s.design||automaticLook(s)}
function designData(s,includePrevious=true){
 const overlay=Object.fromEntries(Object.keys(details).map(k=>[k,visibleDetail(k)]))
 const i=scenes.indexOf(s)
 const previous=includePrevious&&s.transition&&i>0?designData(scenes[i-1],false):null
 return {s,previous,design:look(s),icon:glyph(s.icon),a:colors[s.color],overlay,ordinal:i+1,count:scenes.length,paths,regions}
}
function setupStudio(){
 const picker=document.createElement('select')
 picker.id='engine';picker.title='Video design mode'
 picker.innerHTML='<option value="simple">Simple Mode</option><option value="studio">Remotion Studio</option>'
 document.querySelector('.toolbar small').replaceWith(picker)
 const host=el('div',$('screen'));host.id='player';host.hidden=true;host.onclick=toggle
 const panel=document.createElement('div')
 panel.id='looks'
 panel.innerHTML='<div class="row heading">Scene design<span class="grow"></span><button id="pin" title="Lock this design during shuffles"></button></div><select id="design" aria-label="Scene design"><option value="">Automatic</option></select><div class="row mix"><button id="remix" class="outline">Try another</button><button id="shuffle" class="outline">Shuffle video</button></div><hr>'
 $('inspector').prepend(panel)
 const gallery=el('dialog',document.body)
 gallery.id='designGallery'
 const bar=el('div',gallery);bar.className='row heading'
 el('span',bar,'Choose a design')
 el('span',bar).className='grow'
 const filter=el('select',bar)
 filter.setAttribute('aria-label','Design collection')
 filter.style.width='auto'
 const additions=Object.keys(studio.additions),latest=Object.keys(studio.collection)
 const total=Object.keys(studio.designs).length
 for(const [id,label] of [['all','All designs · '+total],['latest','New · '+latest.length],['new','Collection 2 · '+additions.length],['original','Original · '+(total-additions.length-latest.length)]])el('option',filter,label).value=id
 filter.onchange=()=>{
 for(const card of grid.children)card.hidden=filter.value!=='all'&&filter.value!==card.dataset.collection
 gallery.scrollTop=0
 }
 el('button',bar,'Close').onclick=()=>gallery.close()
 const grid=el('div',gallery);grid.id='lookGrid'
 const browse=el('button',panel,'Browse '+total+' designs')
 browse.id='browseLooks';browse.className='wide outline'
 panel.querySelector('hr').before(browse)
 const transition=el('label',panel,'Transition into scene')
 panel.querySelector('hr').before(transition)
 const combo=el('select',transition);combo.id='transition'
 for(const [id,name] of Object.entries({'':'Classic wipe',cut:'Cut',fade:'Crossfade',iris:'Iris',blinds:'Blinds',diagonal:'Diagonal'}))el('option',combo,name).value=id
 combo.onchange=()=>{scene().transition=combo.value;select(index)}
 browse.onclick=()=>{
 pause();grid.replaceChildren()
 const s=scene()
 for(const [id,name] of Object.entries(studio.designs)){
 const card=el('button',grid)
 card.dataset.collection=latest.includes(id)?'latest':additions.includes(id)?'new':'original'
 card.classList.toggle('current',look(s)===id)
 const canvas=el('canvas',card)
 el('span',card,name)
 const [w,h]={'16:9':[1280,720],'9:16':[720,1280],'1:1':[1080,1080]}[project.ratio]
 canvas.width=w/2;canvas.height=h/2
 const ctx=canvas.getContext('2d');ctx.scale(.5,.5)
 const data={...designData(s),design:id}
 const render=frame=>studio.renderDesign(ctx,w,h,data,frame)
 const still=()=>render(Math.round(Math.min(s.duration*.72,2.7)*24))
 still()
 let animation
 function stop(){cancelAnimationFrame(animation);still()}
 card.onpointerenter=()=>{
 const startTime=performance.now()
 function playFrame(){
 if(!gallery.open||!card.isConnected)return
 render(Math.floor(((performance.now()-startTime)/1000%s.duration)*24))
 animation=requestAnimationFrame(playFrame)
 }
 playFrame()
 }
 card.onpointerleave=stop
 card.onclick=()=>{stop();gallery.close();s.design=id;select(index)}
 }
 filter.onchange();gallery.showModal();gallery.scrollTop=0
 }
 for(const [id,name] of Object.entries(studio.designs))el('option',$('design'),name).value=id
 picker.onchange=()=>{project.engine=picker.value;select(index)}
 $('design').onchange=e=>{scene().design=e.target.value;select(index)}
 $('pin').onclick=()=>{scene().locked=!scene().locked;select(index)}
 function remix(s){
 const i=scenes.indexOf(s)
 const skip=[look(s),scenes[i-1]&&look(scenes[i-1]),scenes[i+1]&&look(scenes[i+1])]
 const available=[...genericLooks,...additions,...latest].filter(k=>!skip.includes(k))
 const pool=available.filter(k=>!scenes.some(other=>look(other)===k))
 const options=pool.length?pool:available
 s.design=options[Math.floor(Math.random()*options.length)]
 }
 $('remix').onclick=()=>{remix(scene());select(index)}
 $('shuffle').onclick=()=>{scenes.filter(s=>!s.locked).forEach(remix);select(index)}
}
function refresh(){
 const active=project.engine==='studio'
 $('engine').value=active?'studio':'simple'
 $('canvas').hidden=active
 $('looks').hidden=!active
 $('player').hidden=!active
 $('feature').parentElement.hidden=active
 $('design').options[0].textContent='Auto · '+studio.designs[automaticLook(scene())]
 $('design').value=scene().design||''
 $('transition').value=scene().transition||''
 $('transition').disabled=index===0
 $('pin').textContent=scene().locked?'🔒 Locked':'Lock'
 $('browseLooks').disabled=$('remix').disabled=$('design').disabled=!!scene().locked
 $('shuffle').disabled=scenes.every(s=>s.locked)
 for(const key of Object.keys(details))$('show-'+key).checked=visibleDetail(key)
 $('feature').checked=!!scene().source
 $('title').value=project.title;$('ratio').value=project.ratio;$('count').textContent=scenes.length
 $('list').replaceChildren()
 scenes.forEach((s,i)=>{const b=el('button',$('list'),String(i+1).padStart(2,'0'));paint(el('canvas',b),s);b.onclick=()=>select(i);b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();let j=Number(e.dataTransfer.getData('text/plain'));if(scenes[j]){scenes.splice(i,0,scenes.splice(j,1)[0]);select(i)}}})
 $('list').children[index].className='selected'
 const s=scene()
 for(const [key,id] of Object.entries({text:'headline',motion:'motion',duration:'duration',narration:'narration'}))if(document.activeElement!==$(id))$(id).value=s[key]
 $('remove').disabled=scenes.length===1
 $('clear').hidden=!s.clip;$('clipStatus').textContent=s.clip?(s.spoken===s.narration?'Audio attached':'Script changed. Regenerate to update audio.'):''
 $('icons').replaceChildren();[...new Set([...common.slice(0,9),s.icon,common[9]])].slice(0,10).forEach(n=>iconButton(n,$('icons')))
 $('palette').replaceChildren();colors.forEach((color,i)=>{let b=el('button',$('palette'));b.title=color;b.style.background=color;if(s.color===i)b.className='chosen';b.onclick=()=>{s.color=i;select(index)}})
 timeline();draw()
}
function iconButton(n,parent){let b=el('button',parent,glyph(n));b.title=n;if(scene().icon===n)b.className='chosen';b.onclick=()=>{scene().icon=n;$('modal').close();select(index)}}
function draw(){
 $('current').textContent=clock(t);$('cursor').style.left=100*t/lengthSec()+'%'
 $('play').innerHTML='<i class="fa-solid fa-'+(playing?'pause':'play')+'"></i>'
 paint($('canvas'),scene(),!playing&&Math.abs(t-start(index))<.001?null:t-start(index))
}
function pause(){playing=false;audio.pause();audioId='';if(scene())draw()}
function select(i){pause();index=Math.min(scenes.length-1,Math.max(0,i));t=start(index);save();refresh();$('list').children[index].scrollIntoView({block:'nearest'})}
function seek(x){
 t=clamp(x/lengthSec())*lengthSec()
 let i=0;while(i<scenes.length-1&&t>=start(i+1))i++
 if(i!==index){index=i;refresh();$('list').children[i].scrollIntoView({block:'nearest'})}
 draw()
}
function tick(){
 if(!playing)return
 seek((performance.now()-epoch)/1000)
 if(t>=lengthSec()){pause();seek(0);return}
 let clip=scene().clip
 if(clip!==audioId){audio.pause();audioId=clip;if(clip){audio.src='/audio/'+clip;audio.currentTime=t-start(index);audio.play().catch(()=>notice('Could not play audio'))}}
 requestAnimationFrame(tick)
}
function toggle(){if(playing)return pause();if(t>=lengthSec())seek(0);epoch=performance.now()-t*1000;playing=true;tick()}
function tab(v){$('voicePanel').hidden=!v;$('inspector').hidden=v;$('voiceTab').classList.toggle('active',v);$('visual').classList.toggle('active',!v)}
function notice(msg){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,4500)}
async function api(route,data={}){
 const r=await fetch('/'+route,{method:'POST',headers:{'x-studio':'1'},body:data instanceof Blob?data:JSON.stringify(data)})
 if(!r.ok)throw Error(await r.text())
 return route==='finish'?r.blob():r.json()
}
async function task(msg,fn){pause();document.activeElement.blur();document.body.className='busy';notice(msg);clearTimeout(timer)
 try{await fn();$('toast').hidden=true}catch(e){notice(e.message)}finally{document.body.className='';draw()}}
async function voices(){
 const list=await api('voices',{key:$('key').value})
 if(!list.length)throw Error('No voices found')
 $('voice').replaceChildren();for(const [id,name] of list)el('option',$('voice'),name).value=id;let sarah=list.find(v=>v[1].startsWith('Sarah -'));if(sarah)$('voice').value=sarah[0]
}
async function exportMovie(){
 let token=await api('start',scenes),frames=Math.round(lengthSec()*24),batch=[],i=0,c=document.createElement('canvas')
 for(let f=0;f<frames;f++){
 const x=f/24;while(i<scenes.length-1&&x>=start(i+1))i++
 paint(c,scenes[i],x-start(i),1.5)
 batch.push(await new Promise(ok=>c.toBlob(ok,'image/jpeg',.95)))
 if(batch.length>=12||f===frames-1){await api('frames/'+token,new Blob(batch));batch=[];$('toast').textContent='Exporting MP4 · '+Math.round((f+1)*100/frames)+'%'}
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(await api('finish',token));a.download=(project.title||'Forma')+'.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// Portable projects embed each MP3 once. Credentials stay outside the project.
const projectLimit=128*1024*1024
function validateProject(p){
 const check=(ok,message='Invalid Forma project.')=>{if(!ok)throw Error(message)}
 check(p&&typeof p.title==='string'&&['16:9','9:16','1:1'].includes(p.ratio))
 check(Array.isArray(p.scenes)&&p.scenes.length>0&&p.scenes.length<=500,'Use a project with 1–500 scenes.')
 const clean={title:p.title,ratio:p.ratio,scenes:[]}
 if(p.engine==='studio')clean.engine='studio'
 if(p.details){
 clean.details={}
 for(const key of Object.keys(details))if(typeof p.details[key]==='boolean')clean.details[key]=p.details[key]
 }
 for(const [i,s] of p.scenes.entries()){
 const message='Check the text, timing, glyph and style of scene '+(i+1)+'.'
 check(s&&typeof s.text==='string'&&typeof s.narration==='string'&&Number.isFinite(s.duration)&&s.duration>=1&&s.duration<=120,message)
 check(Object.hasOwn(icons,s.icon)&&Number.isInteger(s.color)&&colors[s.color]&&[...$('motion').options].some(o=>o.value===s.motion),message)
 const {text,narration,duration,icon,color,motion}=s
 const row={text,narration,duration,icon,color,motion}
 if(s.design){check(Object.hasOwn(studio.designs,s.design),message);row.design=s.design}
 if(s.transition){check(['cut','fade','iris','blinds','diagonal'].includes(s.transition),message);row.transition=s.transition}
 if(s.locked===true)row.locked=true
 if(typeof s.source==='boolean')row.source=s.source
 if(s.chapter!=null){check(Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<8,message);row.chapter=s.chapter}
 if(s.percent!=null){check(Number.isFinite(s.percent)&&s.percent>=0&&s.percent<=100,message);row.percent=s.percent}
 if(s.clip!=null){
 check(typeof s.clip==='string'&&/^[a-f0-9-]{36}$/.test(s.clip),message)
 row.clip=s.clip
 if(typeof s.spoken==='string')row.spoken=s.spoken
 if(Number.isFinite(s.min)&&s.min>=1&&s.min<=duration)row.min=s.min
 }
 clean.scenes.push(row)
 }
 return clean
}
const clipIds=p=>new Set(p.scenes.map(s=>s.clip).filter(Boolean))
async function downloadProject(){
 const portable=validateProject(project),audio={}
 for(const id of clipIds(portable)){
 const r=await fetch('/audio/'+id)
 if(!r.ok)throw Error('Narration missing. Regenerate or remove the missing clip before exporting.')
 const blob=await r.blob()
 audio[id]=await new Promise((ok,no)=>{
 const reader=new FileReader()
 reader.onload=()=>ok(reader.result.split(',')[1])
 reader.onerror=()=>no(reader.error)
 reader.readAsDataURL(blob)
 })
 }
 const blob=new Blob([JSON.stringify({format:'Forma',version:1,project:portable,audio},null,2)],{type:'application/json'})
 if(blob.size>projectLimit)throw Error('Project exceeds 128 MB. Split it into smaller projects.')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=(portable.title.trim()||'Untitled')+'.forma.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function openProject(file){
 if(file.size>projectLimit)throw Error('Choose a project under 128 MB.')
 let data
 try{data=JSON.parse(await file.text())}catch{throw Error('That file is not valid JSON.')}
 if(data?.format!=='Forma'||data.version!==1)throw Error('Choose a Forma project exported as .forma.json.')
 const incoming=validateProject(data.project),clips=new Map()
 for(const id of clipIds(incoming)){
 const encoded=data.audio?.[id]
 if(typeof encoded!=='string'||!encoded.length)throw Error('This project is missing narration audio.')
 const bytes=Uint8Array.fromBase64(encoded)
 clips.set(id,new Blob([bytes],{type:'audio/mpeg'}))
 }
 const mapping=new Map()
 for(const [id,blob] of clips)mapping.set(id,await api('import-audio/'+id,blob))
 for(const row of incoming.scenes)if(row.clip)row.clip=mapping.get(row.clip)
 // Commit only after validation, audio import and browser storage succeed.
 localStorage.forma=JSON.stringify(incoming)
 project=incoming;scenes=incoming.scenes;select(0)
 setTimeout(()=>notice('Project imported. Undo restores the previous project.'),0)
}
function setupFiles(){
 const picker=document.createElement('input')
 picker.type='file';picker.accept='.json,application/json';picker.hidden=true
 document.body.append(picker)
 const buttons=document.createElement('div')
 buttons.className='row projectFiles'
 $('draft').before(buttons)
 const create=el('button',buttons,'＋ New Project')
 create.className='outline'
 const dialog=el('dialog',document.body)
 dialog.innerHTML=`<form>
 <h2>New project</h2>
 <label>Project name<input id="newTitle" maxlength="120" value="Untitled project" required></label>
 <label>Aspect ratio<select id="newRatio"><option>16:9</option><option>9:16</option><option>1:1</option></select></label>
 <p>This replaces the current autosave. You can undo until you reload Forma.</p>
 <label class="row"><input type="checkbox" id="backupFirst" style="width:auto" checked> Download the current project as JSON first</label>
 <div class="row" style="justify-content:flex-end;margin-top:20px"><button type="button" id="cancelNew">Cancel</button><button class="primary">Create project</button></div>
 </form>`
 create.onclick=()=>{
 pause();dialog.querySelector('form').reset();dialog.showModal();$('newTitle').select()
 }
 $('cancelNew').onclick=()=>dialog.close()
 dialog.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const title=$('newTitle').value.trim()||'Untitled project',ratio=$('newRatio').value
 dialog.close()
 task('Starting project…',async()=>{
 if($('backupFirst').checked)await downloadProject()
 const fresh={title,ratio,scenes:[{text:'',duration:4,color:0,icon:'star',motion:'Rise',narration:''}]}
 localStorage.forma=JSON.stringify(fresh)
 project=fresh;scenes=fresh.scenes;$('zoom').value=100;tab(false);select(0)
 $('headline').focus()
 })
 }
 const load=el('button',buttons,'Import JSON'),download=el('button',buttons,'Export JSON')
 load.className=download.className='outline'
 load.title='Open a Forma project'
 download.title='Save project with narration audio'
 load.onclick=()=>picker.click()
 picker.onchange=()=>{
 const file=picker.files[0];picker.value=''
 if(file)task('Importing project…',()=>openProject(file))
 }
 download.onclick=()=>task('Packing project and narration…',downloadProject)
}

async function init(){
 setupStudio()
 setupDetails()
 setupFiles()
 icons=await(await fetch('/icons.json')).json()
 await Promise.all(['20px Glyph','20px Display','20px Body','20px Condensed','20px Serif'].map(x=>document.fonts.load(x)))
 $('feature').onchange=e=>{scene().source=e.target.checked;select(index)}
 select(0)
 $('undo').onclick=()=>restore(past,future);$('redo').onclick=()=>restore(future,past)
 $('title').oninput=e=>{project.title=e.target.value;save()}
 $('ratio').onchange=e=>{project.ratio=e.target.value;select(index)}
 $('play').onclick=$('canvas').onclick=toggle
 $('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1)
 $('full').onclick=()=>$(project.engine==='studio'?'player':'canvas').requestFullscreen()
 $('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').firstChild.className='fa-solid fa-volume-'+(audio.muted?'xmark':'high')}
 document.onkeydown=e=>{if(document.body.className==='busy'){e.preventDefault();return}if(document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return
 if(e.code==='Space'){e.preventDefault();toggle()}}
 $('timeline').onpointerdown=e=>{if(e.target.closest('#sounds'))return;pause();let bar=$('timeline'),r=bar.getBoundingClientRect();bar.setPointerCapture(e.pointerId);bar.onpointermove=ev=>seek((ev.clientX-r.left)/r.width*lengthSec());bar.onpointermove(e);bar.onlostpointercapture=()=>bar.onpointermove=null}
 $('zoom').oninput=timeline
 for(let id of ['minus','plus'])$(id).onclick=()=>{$('zoom').value=+$('zoom').value+(id==='minus'?-25:25);timeline()}
 $('visual').onclick=()=>tab(false);$('voiceTab').onclick=()=>tab(true)
 $('add').onclick=$('newScene').onclick=()=>{scenes.splice(index+1,0,{text:'New scene',duration:4,color:(scene().color+1)%6,icon:'star',motion:'Rise',narration:''});select(index+1)}
 $('duplicate').onclick=()=>{scenes.splice(index+1,0,{...scene()});select(index+1)}
 $('remove').onclick=()=>{if(scenes.length>1){scenes.splice(index,1);select(index)}}
 for(const [id,key] of Object.entries({headline:'text',narration:'narration',motion:'motion'})){
 $(id).oninput=e=>{pause();scene()[key]=e.target.value;t=start(index);save();refresh()}
 }
 $('duration').onchange=e=>{let s=scene();s.duration=Math.max(s.min||1,Math.min(120,+e.target.value));e.target.value=s.duration;select(index)}
 const modal=ai=>{$('ai').hidden=!ai;$('picker').hidden=ai;$('modal').showModal()}
 $('search').oninput=()=>{$('library').replaceChildren();Object.keys(icons).filter(n=>n.includes($('search').value.toLowerCase().replaceAll(' ','-'))).forEach(n=>iconButton(n,$('library')))}
 $('browse').onclick=()=>{$('search').value='';$('search').oninput();modal(false);$('search').focus()}
 $('draft').onclick=()=>modal(true)
 $('login').onclick=async()=>{await api('login');$('login').disabled=true
 async function poll(){let r=await api('poll');$('code').textContent=r.log;if(!r.done)setTimeout(poll,1200);else{$('login').disabled=false;$('auth').textContent=(await api('status')).auth}}
 poll()}
 $('write').onclick=()=>{if(!$('brief').value.trim())return;$('modal').close();task('Codex is drafting scenes…',async()=>{
 let data=await api('story',{prompt:$('brief').value,icons:common.join(', ')})
 if(!Array.isArray(data)||!data.length)throw Error('No scenes returned')
 project.scenes=scenes=data.slice(0,12).map((s,i)=>({text:String(s.text).slice(0,150),narration:String(s.narration||s.text),duration:5,color:i%6,motion:example[i%5].motion,icon:common.includes(s.icon)?s.icon:'star'}));select(0)
 })}
 $('exportBtn').onclick=()=>task('Preparing export…',exportMovie)
 $('loadVoices').onclick=()=>task('Loading voices…',voices)
 $('generate').onclick=()=>task('Generating voiceover…',async()=>{
 const s=scene(),text=s.narration.trim();if(!text)throw Error('Enter narration first.')
 const clip=await api('speech',{key:$('key').value,text,voice:$('voice').value})
 const a=new Audio('/audio/'+clip);await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=()=>no(Error('Invalid audio'))})
 if(!(a.duration<=119.5))throw Error('Use a shorter script for this scene.')
 s.clip=clip;s.spoken=s.narration;s.min=Math.ceil((a.duration+.2)*2)/2;s.duration=Math.max(s.min,s.duration);select(index)
 })
 $('clear').onclick=()=>{delete scene().clip;delete scene().min;select(index)}
 const status=await api('status');$('auth').textContent=status.auth
 if(status.key){$('key').placeholder='Saved key • enter to override';voices().catch(e=>notice(e.message))}
}
init().catch(e=>notice(e.message))





