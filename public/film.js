const regions=[17,18,19,20,26,27,29,31,38,39,46,55,1,5,10,11,12,13,21,22,24,28,37,40,45,47,48,51,54]
const paths=window.shapes.map(([id,d])=>[id,new Path2D(d)])
window.paper.scenes.forEach((s,i)=>{s.chapter=i;s.duration=Math.round(s.duration*1000)/1000;s.min=s.duration;s.color=[2,4,1,5,2,4,1,2][i]})
function film(g,s,time){
 const n=s.chapter??0,still=time==null,t=still?2.7:time,d=s.duration,p=t/d,e=x=>1-(1-clamp(x))**3,a=colors[s.color],dark='#091b21',white='#f7f4ea',light=[2,4,7].includes(n),bg=light?a:dark,fg=light?dark:white,accent=light?dark:a
 g.save()
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function circle(x,y,r,c,stroke=0){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function text(str,x,y,sz,c=fg,max=1130,font='Display',align='left'){g.fillStyle=c;g.textAlign=align;g.font=sz+'px '+font;g.fillText(str,x,y,max)}
 rect(0,0,1280,720,bg)
 g.globalAlpha=.13
 for(let x=0;x<1300;x+=32)for(let y=0;y<720;y+=32)rect(x,y,1.6,1.6,fg)
 g.globalAlpha=1
 if(visibleDetail('header')){
 text(glyph(s.icon),72,77,30,accent,46,'Glyph')
 text('AIR QUALITY   /   UNITED STATES',133,75,20,fg)
 }
 if(visibleDetail('numbers'))text(String(scenes.indexOf(s)+1).padStart(2,'0')+'    /    '+String(scenes.length).padStart(2,'0'),1206,75,21,fg,180,'Display','right')
 if(visibleDetail('lines'))rect(72,107,1136,1,fg+'60')
 const out=still||n===7?1:clamp((d-t)/.28)
 g.save();g.globalAlpha=out
 if(n===1||n===5){
 g.save();g.translate(563,169);g.scale(.97,.97)
 for(const [id,path] of paths){
 g.globalAlpha=out*(.25+.75*e((t-(id%8)*.055)*1.5));g.fillStyle=n===5&&regions.includes(id)?a:'#39505b';g.strokeStyle=bg;g.lineWidth=1.6;g.fill(path);g.stroke(path)}
 g.restore()
 }else if(n===3||n===4){
 const fill=still?s.percent:s.percent*e((t-(n===4?1.4:.15))/1.6)
 for(let j=0;j<100;j++){
 let x=755+45*(j%10),y=159+45*Math.floor(j/10)
 circle(x,y,15,accent+'34')
 g.save();g.beginPath();g.rect(x-15,y-15,30*clamp(fill-j),30);g.clip();circle(x,y,15,accent);g.restore()}
 }else{
 const x=930,y=361
 g.save();g.beginPath();g.rect(0,109,1280,509);g.clip()
 for(let i=0;i<6;i++){let u=(i/6+t*.12)%1;g.globalAlpha=(1-u)*.6*out;circle(x,y,60+u*320,accent,2)}
 g.globalAlpha=out
 for(let i=0;i<44;i++){
 let angle=i*2.4+t*.09,r=130+(i*53)%198
 let xx=x+Math.cos(angle)*r,yy=y+Math.sin(angle)*r
 circle(xx,yy,i%6===0?6:2.6,accent)}
 const r=113*(.8+.2*e(t*1.9))*(1+.026*Math.sin(t*3))
 circle(x,y,r,accent)
 text(glyph(s.icon),x,y+42,120,bg,162,'Glyph','center')
 g.restore()
 }
 let lines=s.text.split('\n'),size=Math.min(102,Math.floor(338/lines.length)),max=n===1||n===5?473:555
 if(n===2||n===3||n===4)size=126
 let base=349-(lines.length-1)*size*.49+size*.27
 lines.forEach((str,i)=>{
 const q=still?1:e((t-i*.13)/.74)
 if(n===2&&i===0&&str==='1,848')str=Math.round(1848*e(t/1.6)).toLocaleString('en-US')
 if(s.motion==='Typewriter')str=str.slice(0,Math.ceil(str.length*q))
 g.save();g.globalAlpha=out*q
 g.translate(68-(s.motion==='Slide'?(1-q)*90:0),base+i*size*.98+(s.motion==='Rise'?(1-q)*62:0))
 if(s.motion==='Pop'){let k=.72+.28*q;g.scale(k,k)}
 text(str,0,0,size,i===0?accent:fg,max);g.restore()
 })
 const label=['','EPA AirData  /  active monitoring sites','No active station listed','U.S. counties without a listed station','15.38% of the U.S. population','Midwest and South  /  regional overview','Local pollution levels remain uncertain',''][n]
 if(label){g.globalAlpha=out*(still?1:e((t-.65)/.65));text(label,73,555,25,accent,max,'Body')}
 if(n===2&&(still||t>4.7)){g.globalAlpha=out*(still?1:e((t-4.7)/.55));rect(65,478,607,111,dark);text('Air quality monitoring deserts',86,546,37,bg,564)}
 g.restore()
 if(visibleDetail('lines'))rect(72,620,1136,1,fg+'60')
 if(visibleDetail('progress'))rect(72,618,1136*clamp((scenes.indexOf(s)+p)/scenes.length),4,accent)
 if(visibleDetail('citation')){
 text('Roque, Andrews & Santos-Lozada    /    PNAS    2025',72,674,21,fg,645,'Body')
 text('doi.org/10.1073/pnas.2425310122',1206,674,20,fg,450,'Body','right')
 }
 g.restore()
}
