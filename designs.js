import {spring,interpolate,Easing} from 'remotion'
export const collection={clockwork:'Clockwork',marquee:'Theater marquee',cityscape:'Night skyline',ripples:'Water rings',field:'Wind field',indexcard:'Index cards'}
export const additions={
 departures:'Split-flap board',vinyl:'Spinning vinyl',sunset:'Synthwave sunset',press:'Comic burst',
 knots:'Constellation',reel:'Film strip',glass:'Glass spheres',tear:'Torn notebook',
 echo:'Type echoes',fold:'Folded ribbons',garden:'Botanical border',scanner:'Signal scan'
}
export const designs={
 ...collection,
 ...additions,
 type:'Kinetic type',archive:'Editorial print',tiles:'Vanishing grid',ring:'Radial spotlight',
 crowd:'Human mosaic',atlas:'US atlas',mist:'Dissolving ink',hills:'Paper landscape',
 rays:'Pop poster',draft:'Blueprint',cut:'Paper collage',wave:'Light waves',orbit:'Orbital tunnel',stripe:'Split screen'
}
const tau=2*Math.PI,limit=x=>Math.min(1,Math.max(0,x))
export function renderDesign(g,w,h,data,frame){
 const {s,design,icon,a,overlay,ordinal,count,paths,regions}=data
 const t=frame/24,p=limit(t/s.duration),m=Math.min(w,h),tall=h>w,ink='#10111b',cream='#fff7e6'
 const tween=(from,to)=>interpolate(frame,[from,to],[0,1],{easing:Easing.out(Easing.cubic),extrapolateLeft:'clamp',extrapolateRight:'clamp'})
 const pop=spring({frame,fps:24,config:{damping:14,mass:.8,stiffness:125}})
 const start=tween(0,Math.min(19,s.duration*10)),cx=w/2,cy=h/2
 const callout=(str,x,y,delay,bg=ink,fg=cream,max=w*.82)=>{
 const q=tween(delay*24,delay*24+13)
 g.save();g.globalAlpha=q;g.translate(x,y+22*(1-q))
 g.font=m*.039+'px Body'
 const width=Math.min(max,g.measureText(str).width+m*.08)
 fill(bg,-width/2,-m*.038,width,m*.076)
 type(str,0,0,m*.039,'Body',fg,width-m*.045)
 g.restore()
 }
 const rnd=i=>{let n=Math.sin(i*432.81+9)*43451;return n-Math.floor(n)}
 const fill=(c,x=0,y=0,W=w,H=h)=>{g.fillStyle=c;g.fillRect(x,y,W,H)}
 const dot=(x,y,r,c,l=0)=>{g.beginPath();g.arc(x,y,Math.max(.01,r),0,tau);if(l){g.lineWidth=l;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 const line=(x,y,X,Y,c,l=2)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const at=(x,y,angle,fn)=>{g.save();g.translate(x,y);g.rotate(angle);fn();g.restore()}
 const type=(str,x,y,size,font,c,width,align='center')=>{
 g.font=size+'px '+font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y,width)}
 const glyph=(x,y,size,c)=>type(icon,x,y,size,'Glyph',c,size*1.2)
 let title=s.text
 if(s.chapter===2&&title.startsWith('1,848'))title=title.replace('1,848',Math.round(1848*tween(0,38)).toLocaleString('en-US'))
 function words(max,font,size){
 g.font=size+'px '+font
 const rows=[]
 for(const para of title.split('\n')){
 let str=''
 for(const word of para.split(' ')){
 if(str&&g.measureText(str+' '+word).width>max){rows.push(str);str=''}
 str+=(str?' ':'')+word}
 rows.push(str)
 }
 return rows
 }
 function block(x,y,W,H,font,c,opt={}){
 let size=Math.min(H,opt.size||m*.28),rows
 const lh=font==='Condensed'?.91:1.08
 do{rows=words(W,font,size);if(rows.length*lh*size<=H&&rows.every(l=>g.measureText(l).width<W))break;size*=.94}while(size>10)
 rows.forEach((str,i)=>{
 const q=tween(i/rows.length*7,Math.min(19,s.duration*11)+i/rows.length*6)
 const yy=y+(i-(rows.length-1)/2)*size*lh
 const dx=s.motion==='Slide'||opt.slide?(1-q)*W*(i%2?1:-1):0
 g.save();g.globalAlpha*=q
 if(s.motion==='Typewriter')str=str.slice(0,Math.ceil(str.length*q))
 const z=s.motion==='Pop'?Math.max(.05,pop):1
 if(opt.paper){g.font=size+'px '+font;let wide=Math.min(W,g.measureText(str).width)+size*.32;fill(i%2?a:cream,x-wide/2+dx,yy-size*.51,wide,size*1.02)}
 type(str,x+dx,yy+(s.motion==='Rise'?(1-q)*size:0),size*z,font,opt.alt&&i%2?opt.alt:c,W,opt.align)
 g.restore()
 })
 }
 g.save()
 let fg=cream
 fill(ink)
 if(design==='clockwork'){
 fill('#16272c')
 const gear=(x,y,r,n,angle)=>at(x,y,angle,()=>{
 for(let i=0;i<n;i++)at(0,0,tau*i/n,()=>fill(a,r*.91,-r/n*1.35,r*.16,r/n*2.7))
 dot(0,0,r*.84,a,r*.2);dot(0,0,r*.22,a,r*.09)
 for(let i=0;i<6;i++)at(0,0,i*tau/6,()=>line(r*.23,0,r*.76,0,a,r*.085))
 })
 for(let k=0;k<2;k++)at(k?w:0,k?h:0,k?Math.PI:0,()=>{
 gear(m*.032,m*.033,m*.249,30,t*.38)
 gear(m*.404,m*.038,m*.1245,15,-t*.76+.21)
 })
 block(cx,cy,w*.68,h*.425,'Serif',cream)
 }else if(design==='marquee'){
 fill('#5d1323')
 for(let i=0;i<36;i++)fill('#290d1e55',i*w/36,0,w/72,h)
 at(cx,cy+(1-pop)*-h*.4,0,()=>{
 const W=w*.86,H=h*.625
 for(const [inset,c] of [[0,'#f4a23e'],[.009,'#991f24'],[.064,'#381222'],[.076,cream]]){
 const d=inset*m;fill(c,-W/2+d,-H/2+d,W-2*d,H-2*d)}
 for(let side of [-1,1]){
 for(let i=0;i<23;i++)dot((i/22-.5)*(W-m*.071),side*(H/2-m*.035),m*.012,(i+Math.floor(t*6))%3?cream:'#ff8b33')
 for(let i=1;i<11;i++)dot(side*(W/2-m*.035),(i/11-.5)*(H-m*.071),m*.012,(i+Math.floor(t*6))%3?cream:'#ff8b33')
 }
 block(0,0,W-m*.21,H-m*.193,'Condensed',ink)
 })
 }else if(design==='cityscape'){
 const sky=g.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,'#100e29');sky.addColorStop(.57,'#473278');sky.addColorStop(1,a);fill(sky)
 for(let i=0;i<75;i++)dot(rnd(i)*w,rnd(i+50)*h*.58,1+.8*Math.sin(i+t),cream)
 dot(w*.78,h*.604-m*.06*p,m*.122,a)
 for(let j=0;j<3;j++){
 const width=m*(.072+j*.037),travel=t*(j+1)*width*.083
 for(let i=Math.floor(travel/width);i<(w+travel)/width+1;i++){
 const x=i*width-travel,y=h*(.515+.104*j+.218*rnd(21*j+i))
 fill(['#423467','#292040',ink][j],x,y,width+1,h-y)
 for(let u=1;u<5;u++)for(let v=1;y+v*15<h;v++)if(rnd(i*731+u*41+v*5+j)>.67)fill(j===2?a:'#ffda87',x+u*width/5,y+v*15,width*.067,5)
 }}
 block(cx,h*.301,w*.878,h*.355,'Display',cream)
 }else if(design==='ripples'){
 fill('#032c47')
 for(let i=0;i<32;i++){
 const f=(i/32+t*.102)%1
 g.globalAlpha=4*f*(1-f)
 g.beginPath();g.ellipse(cx,h*.702,m*f*1.38,m*f*.292,0,0,tau);g.strokeStyle=a;g.lineWidth=.6+2*f;g.stroke()
 }
 g.globalAlpha=1;dot(cx,h*.696-m*.11*Math.abs(Math.sin(t*2.1)),m*.028,a)
 block(cx,h*.291,w*.83,h*.351,'Serif',cream)
 }else if(design==='field'){
 fill('#0b3027')
 for(let j=0;j<26;j++)for(let i=0;i<46;i++){
 const x=i*w/45,y=j*h/25
 const dist=Math.hypot((x-cx)/w,(y-cy)/h)
 g.globalAlpha=limit((dist-.265)*6)
 at(x,y,Math.sin(6*x/w+3*y/h+t*1.7)+.64,()=>line(0,0,m*.02,0,(i+j)%3?a:'#f2edbb',2.7))
 }
 g.globalAlpha=1;block(cx,cy,w*.59,h*.42,'Serif',cream)
 }else if(design==='indexcard'){
 fill('#282733')
 for(let i=4;i>=0;i--)at(cx,cy+m*.036-i*m*.019,(i-1)*.052+.035*Math.sin(t+i)+(1-start)*.5,()=>{
 const W=w*.711,H=h*.551
 fill('#0004',-W/2+8,-H/2+9,W,H)
 fill([cream,a,'#fa774e','#92caac','#7ca5ff'][i],-W/2,-H/2,W,H)
 if(!i){
 for(let j=0;j<8;j++)dot(W*(j/8-.44),-H*.424,m*.009,ink)
 block(0,H*.035,W*.87,H*.705,'Display',ink)
 }})
 }else if(design in additions){
 const polygon=(points,c)=>{
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 g.closePath();g.fillStyle=c;g.fill()
 }
 const clip=(x,y,W,H,fn)=>{
 g.save();g.beginPath();g.rect(x,y,W,H);g.clip();fn();g.restore()
 }
 const rounded=(x,y,W,H,r,c)=>{
 g.beginPath();g.roundRect(x,y,W,H,r);g.fillStyle=c;g.fill()
 }
 if(design==='departures'){
 fill('#101316')
 let size=m*.156,rows
 do{
 rows=words(w*.56,'monospace',size)
 if(rows.length*size*1.3<h*.68&&rows.every(row=>Array.from(row.toUpperCase()).length*size*.84<w*.93))break
 size*=.92
 }while(size>9)
 const cols=Math.max(...rows.map(row=>Array.from(row.toUpperCase()).length),Math.floor(w*.89/(size*.84)))
 rows.forEach((row,j)=>{
 const chars=Array.from(row.toUpperCase()),y=cy+(j-(rows.length-1)/2)*size*1.3
 for(let i=0;i<cols;i++){
 const x=cx+(i-(cols-1)/2)*size*.84
 const elapsed=frame-7*i/cols-4*j/rows.length
 const final=chars[i-Math.floor((cols-chars.length)/2)]||' '
 const settled=elapsed>8+5*rnd(i+j)
 const ch=settled?final:elapsed<0?' ':String.fromCharCode(65+Math.floor(rnd(i+31*j+Math.floor(frame/2))*26))
 rounded(x-size*.394,y-size*.61,size*.788,size*1.22,size*.058,'#303438')
 at(x,y,0,()=>{
 g.scale(1,settled?1:.35+.65*Math.abs(Math.cos(elapsed)))
 type(ch,0,size*.042,size,'Condensed',j%2?cream:a,size*.72)
 })
 fill('#0003',x-size*.394,y,size*.788,size*.61)
 line(x-size*.4,y,x+size*.4,y,'#090a0d',size*.033)
 }}
 )
 for(let i=0;i<5;i++)dot(cx+(i-2)*m*.031,h*.886,m*.007,i===Math.floor(t*4)%5?a:'#474b50')
 }else if(design==='vinyl'){
 fill(a);fg=ink
 const x=tall?cx:w*.785,y=tall?h*.756:cy,r=tall?m*.38:Math.min(m*.423,w*.255)
 at(x+(1-start)*w*.45,y,t*1.43,()=>{
 dot(0,0,r,ink)
 for(let i=0;i<39;i++)dot(0,0,r*(.38+i*.015),'#ffffff24',1)
 for(let i=0;i<2;i++){
 g.rotate(Math.PI);g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-.28,.22);g.fillStyle='#ffffff17';g.fill()
 }
 dot(0,0,r*.347,'#ef5837');glyph(0,-r*.13,r*.16,ink);dot(0,0,r*.034,a)
 })
 block(tall?cx:w*.055,tall?h*.285:cy,tall?w*.87:w*.456,h*.4,'Serif',ink,{align:tall?'center':'left'})
 }else if(design==='sunset'){
 const horizon=h*.655,sky=g.createLinearGradient(0,0,0,horizon)
 sky.addColorStop(0,'#130d31');sky.addColorStop(.7,'#502776');sky.addColorStop(1,'#fe567e')
 fill(sky,0,0,w,horizon)
 for(let i=0;i<88;i++)dot(w*rnd(i),horizon*rnd(i+23),.85+Math.sin(i+t)*.72,cream)
 const r=m*.295
 clip(0,horizon-r*.94,w,r*.94,()=>{
 dot(cx,horizon+r*(1-start),r,'#ffd17e')
 for(let i=0;i<10;i++)fill('#c74573',cx-r,horizon-r*(i+.45)*.086,2*r,(11-i)*.86)
 })
 for(let i=-16;i<=16;i++)line(cx+i*w*.017,horizon,cx+i*w*.17,h,a+'ab',1.7)
 for(let j=0;j<15;j++){let y=horizon+(h-horizon)*((j+t*2)%15/15)**2;line(0,y,w,y,a+'bc',1.7)}
 g.shadowBlur=15;g.shadowColor='#dd559c'
 block(cx,h*.285,w*.85,h*.367,'Condensed',cream,{alt:a})
 }else if(design==='press'){
 fill('#e84b32')
 for(let j=0;j<40;j++)for(let i=0;i<Math.ceil(w/m*36);i++)
 dot((i+j%2*.5)*m/35,j*h/39,m*.008*(1+.28*Math.sin(i*.6+t)),ink+'66')
 at(cx,cy,-.08,()=>{
 for(const [scale,c] of [[1.06,ink],[1,a],[.86,ink],[.815,cream]]){
 polygon(Array.from({length:48},(_,i)=>{
 const r=scale*(i%2?.78:1)*(.91+.09*pop+.019*Math.sin(i+3*t))
 return [Math.cos(i*tau/48)*w*.53*r,Math.sin(i*tau/48)*h*.495*r]
 }),c)}
 block(0,0,w*.51,h*.426,'Condensed',ink,{slide:true})
 })
 }else if(design==='knots'){
 fill('#071e26')
 const points=Array.from({length:62},(_,i)=>{
 const theta=i*2.4+t*.085,r=.32+.33*rnd(i)
 return [cx+Math.cos(theta)*w*r,cy+Math.sin(theta)*h*r]
 })
 points.forEach(([x,y],i)=>{
 for(let j=0;j<i;j++){
 const [X,Y]=points[j]
 if(Math.hypot(x-X,y-Y)<m*.32){
 const f=tween(i%9,22+i%9)
 line(x,y,x+(X-x)*f,y+(Y-y)*f,a+'56',1.6)
 }}
 dot(x,y,2+4*rnd(i+2),a)
 if(i%5===0)dot(x,y,10+6*Math.sin(t*2+i),a+'88',1.6)
 })
 block(cx,cy,w*.569,h*.43,'Display',cream,{alt:a})
 }else if(design==='reel'){
 fill('#251a19')
 at(cx,cy,-.105,()=>{
 for(const side of [-1,1]){
 const y=side*h*.37
 for(let i=-2;i<Math.ceil(w/(m*.34))+2;i++){
 const x=-cx+i*m*.34+side*((t*m*.12)%(m*.34))
 fill(i%2?a:'#e0a466',x,y-h*.097,m*.326,h*.194)
 glyph(x+m*.163,y,m*.115,ink)
 for(let j=0;j<6;j++)rounded(x+j*m*.057,y+side*h*.119-m*.012,m*.033,m*.024,3,cream)
 }}
 })
 block(cx,cy,w*.84,h*.37,'Serif',cream)
 }else if(design==='glass'){
 fill('#191534')
 for(let i=0;i<15;i++){
 const ang=i*2.4+t*.105,r=m*(.05+.15*rnd(i+1))*(.8+.2*start)
 const x=cx+w*.485*Math.cos(ang),y=cy+h*.465*Math.sin(ang)
 const grad=g.createRadialGradient(x-r*.4,y-r*.5,r*.05,x,y,r)
 grad.addColorStop(0,'#fff');grad.addColorStop(.17,a);grad.addColorStop(.52,'#5948a0');grad.addColorStop(.82,'#231a4b');grad.addColorStop(1,a)
 dot(x,y,r,grad)
 }
 block(cx,cy,w*.636,h*.48,'Display',cream)
 }else if(design==='tear'){
 fill(a);fg=ink
 at(cx,cy,-.06+(1-start)*.165,()=>{
 const W=w*.79,H=h*.672
 polygon([[-W/2,-H/2],[W/2,-H/2],...Array.from({length:91},(_,i)=>[W/2-i*W/90,H/2-rnd(i)*m*.028])],cream)
 for(let i=1;i<12;i++)line(-W/2,-H/2+H*i/12,W/2,-H/2+H*i/12,'#a9cbd7',1.5)
 line(-W*.398,-H/2,-W*.398,H*.458,'#ff8a79',2)
 for(let i=0;i<5;i++)dot(-W*.448,H*(i-2)*.177,m*.012,a)
 fill('#dfb584bc',-W*.15,-H*.56,W*.3,H*.118)
 block(W*.04,0,W*.804,H*.66,'Serif',ink)
 line(-W*.21,H*.36,-W*.21+W*.5*tween(12,28),H*.345,'#e94232',6)
 })
 }else if(design==='echo'){
 for(let j=6;j>=0;j--){
 const off=m*.033*j*(.79+.21*Math.cos(t*2))
 g.globalAlpha=j===0?1:.75-j*.09
 block(cx+off*.62-w*.038,cy+off-h*.085,w*.72,h*.502,'Condensed',j===0?cream:a,{slide:true})
 }
 g.globalAlpha=1
 }else if(design==='fold'){
 fill('#ebe6dc');fg=ink
 for(let i=0;i<7;i++){
 const x=w*(i+.5)/7,y=h*(.61+.15*Math.sin(t*1.2+i*.9)),W=w/14+.5
 polygon([[x-W,h],[x-W,y],[x,y-m*.08],[x+W,y],[x+W,h]],i%2?a:'#ff6841')
 polygon([[x,y-m*.08],[x+W,y],[x+W,h],[x,h]],'#25162955')
 }
 block(cx,h*.226,w*.87,h*.244,'Display',ink)
 }else if(design==='garden'){
 fill('#f8f1da');fg=ink
 for(let j=0;j<4;j++)at(j%2?w:0,j<2?0:h,0,()=>{
 g.scale(j%2?-1:1,j<2?1:-1)
 for(let i=0;i<15;i++){
 const r=(.155+.26*rnd(i+j*17))*m*(.75+.25*start)
 at(0,0,i*.115+.05*Math.sin(t+i),()=>{
 g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.5,-r*.23,r,0);g.quadraticCurveTo(r*.6,r*.19,0,0)
 g.fillStyle=['#385940','#77a66a',a,'#275c4d'][i%4];g.fill()
 line(0,0,r*.84,0,cream+'8c',1.2)
 if(i%4===2)dot(r,0,m*.019,'#ed663c')
 })
 }})
 block(cx,cy,w*.68,h*.459,'Serif','#173e31')
 }else{
 fill('#081411')
 for(let i=0;i<115;i++)fill('#a3ffad14',0,i*h/115,w,1.3)
 const scan=(t*.26%1)*w
 for(let i=0;i<4;i++)at(i%2?w*.93:w*.07,i<2?h*.16:h*.84,i===0?0:i===1?tau/4:i===2?-tau/4:tau/2,()=>{
 line(0,0,m*.072,0,a,4);line(0,0,0,m*.072,a,4)
 })
 block(cx,cy,w*.72,h*.54,'monospace',a)
 clip(scan-m*.072,0,m*.072,h,()=>block(cx+m*.015,cy,w*.72,h*.54,'monospace',cream))
 line(scan,h*.12,scan,h*.88,a,2)
 }
 g.shadowBlur=0
 }else if(design==='type'){
 fill(a);fg=ink
 for(let j=0;j<9;j++){
 at(cx,cy+(j-4)*h*.154,-.105,()=>{const step=m*.44
 for(let k=-5;k<=5;k++)glyph(k*step+((j%2?1:-1)*t*64)%step,0,m*.115,ink+'24')})}
 at(cx,cy,-.105,()=>{fill(ink,-w,-h*.296,w*2,h*.592)
 block(0,0,w*.85,h*.535,'Condensed',cream,{slide:true,alt:a,size:m*.34})})
 }else if(design==='archive'){
 fill('#f1e7d2');fg=ink
 for(let i=0;i<650;i++)fill('#38251922',rnd(i)*w,rnd(i+44)*h,1.4,1.4)
 const x=tall?cx:w*.71,y=tall?h*.72:cy
 at(x,y,-.18+.12*p,()=>{
 for(let j=4;j>=0;j--){g.rotate(.052);fill('#20171622',-m*.275+j*6,-m*.31+j*8,m*.56,m*.64);fill(j?'#faf6ed':a,-m*.28,-m*.32,m*.56,m*.64)}
 for(let j=0;j<6;j++)line(-m*.215,-m*.24+j*13,m*.215,-m*.24+j*13,ink,1.5)
 glyph(0,30,m*.29,ink)
 for(let j=0;j<38;j++)fill(ink,-m*.21+j*m*.011,m*.22,1+rnd(j)*4,m*.04)
 })
 block(tall?cx:w*.058,tall?h*.28:cy,tall?w*.88:w*.46,h*.38,'Serif',ink,{align:tall?'center':'left'})
 if(s.chapter===1)callout('EPA AirData  /  Active sites',tall?cx:w*.24,tall?h*.425:h*.727,1.7,ink,cream,tall?w*.85:w*.38)
 }else if(design==='tiles'){
 const cols=tall?33:56,rows=tall?56:33,unit=Math.min(w*.95/cols,h*.83/rows)
 for(let j=0;j<1848;j++){
 let x=cx+(j%cols-(cols-1)/2)*unit,y=cy+(Math.floor(j/cols)-(rows-1)/2)*unit
 const d=Math.hypot((x-cx)/w,(y-cy)/h)
 const k=limit((d-.27*start)*6+rnd(j)*.7-.35)
 g.globalAlpha=k*(.38+rnd(j)*.62);fill(a,x-unit*.36,y-unit*.36,unit*.72,unit*.72)
 }
 g.globalAlpha=1
 fill(ink,cx-w*.31,cy-h*.268,w*.62,h*.536)
 block(cx,cy,w*.59,h*.49,'Condensed',cream,{alt:a,size:m*.43})
 if(s.chapter===2)callout(t>5.15?'Air quality monitoring deserts':'No active monitor listed',cx,h*.794,2,a,ink)
 }else if(design==='ring'){
 const r=m*.34,frac=s.percent==null?null:s.percent/100
 at(cx,cy,-Math.PI/2,()=>{
 dot(0,0,r,'#313145',m*.072)
 g.lineWidth=m*.072;g.strokeStyle=a;g.beginPath();g.arc(0,0,r,0,tau*(frac??(.77+.09*Math.sin(t)))*tween(0,31));g.stroke()
 for(let j=0;j<100;j++)at(0,0,j*tau/100,()=>line(m*.394,0,m*(j%5?.405:.425),0,cream,1.6))
 })
 block(cx,cy,m*.54,m*.35,'Display',cream,{size:m*.096})
 if(s.chapter===3)callout('Without a listed station',cx,cy+m*.209,.94,a,ink,m*.4)
 }else if(design==='crowd'){
 fill(a);fg=ink
 const cols=tall?8:16,unit=w/cols
 for(let row=0;row<4;row++)for(let i=0;i<cols;i++){
 const y=h*.95-row*m*.104+3*Math.sin(t*2+i*.4+row)
 const j=row*cols+i
 const z=tween(rnd(j)*19,24+rnd(j)*24)
 g.globalAlpha=z;type(String.fromCodePoint(0xf007),(i+.5)*unit,y+m*.18*(1-z),m*.115,'Glyph',row===3?ink:row===2?'#234448':row===1?'#367372':'#559387',unit*.95)
 }
 g.globalAlpha=1
 block(cx,h*.29,w*.92,h*.37,'Condensed',ink,{size:m*.28})
 if(s.chapter===4)callout('15.38% of the U.S. population',cx,h*.524,4.1)
 }else if(design==='atlas'){
 fill('#102837')
 const zoom=Math.min(w*.88/670,h*.615/430)*(.94+.08*p)
 at(cx,tall?h*.6:h*.57,0,()=>{
 g.scale(zoom,zoom);g.translate(-335,-215)
 for(const [id,path] of paths){
 g.globalAlpha=.18+.82*tween(id%15,24+id%15)
 g.fillStyle=s.chapter===5&&regions.includes(id)&&t>1+id*.014?a:'#3d6172';g.strokeStyle='#112837';g.lineWidth=1.2;g.fill(path);g.stroke(path)}
 })
 g.globalAlpha=1
 block(cx,tall?h*.23:h*.176,w*.88,h*.153,'Display',cream)
 if(s.chapter===5)callout('Midwest and South  /  Regions highlighted',cx,h*.878,1.7,a,ink)
 }else if(design==='mist'){
 fill(cream);fg=ink
 for(let j=0;j<30;j++){
 const x=rnd(j)*w+Math.sin(t*.55+j)*m*.18,y=(j%2?.8:.2)*h+Math.sin(j*4+t*.3)*m*.19
 const r=m*(.15+rnd(j+13)*.41),grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,j%3?a+'ce':'#785e9e94');grad.addColorStop(1,a+'00');fill(grad,x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<950;i++)dot((rnd(i)*w+t*13)%w,h*rnd(i+20),rnd(i)*1.8,ink+'36')
 block(cx,cy,w*.8,h*.53,'Serif',ink)
 }else if(design==='hills'){
 fill('#f9ebcf');fg=ink
 dot(w*.77,h*.55,m*(.23+.04*p),'#fa7346')
 for(let j=0;j<5;j++){
 g.beginPath();g.moveTo(0,h)
 for(let x=0;x<=w+10;x+=8)g.lineTo(x,h*(.57+j*.081)+m*(.061*Math.sin(x/m*5+j*1.8+t*.15)+.022*Math.cos(x/m*11-j*1.4+t*.22)))
 g.lineTo(w,h);g.closePath();g.fillStyle=[a,'#65b6ab','#308482','#1a545f','#112935'][j];g.fill()
 }
 glyph(w*.23,h*.615-m*.04*pop,m*.12,ink)
 block(cx,h*.285,w*.84,h*.355,'Serif',ink)
 }else if(design==='rays'){
 fill(a);fg=ink
 at(cx,cy,t*.05,()=>{for(let j=0;j<25;j++){g.rotate(tau/25);g.beginPath();g.moveTo(0,0);g.lineTo(w+h,0);g.lineTo(w+h,(w+h)*.124);g.fillStyle='#ffffff62';g.fill()}})
 at(cx,cy,-.15,()=>{dot(8,12,m*.36,ink);dot(0,0,m*.36,cream);block(0,0,m*.58,m*.53,'Condensed',ink,{size:m*.24})})
 }else if(design==='draft'){
 fill('#1437a1')
 for(let j=0;j<Math.max(w,h);j+=m/20){line(j,0,j,h,'#ffffff32',1);line(0,j,w,j,'#ffffff32',1)}
 const x=tall?cx:w*.33,y=tall?h*.32:cy
 for(let i=0;i<4;i++){g.setLineDash([5+i*8,8]);g.lineDashOffset=t*23;dot(x,y,m*(.19+i*.044),cream,1.5)}
 g.setLineDash([]);glyph(x,y,m*.238*pop,a)
 block(tall?cx:w*.76,tall?h*.7:cy,w*(tall?.83:.39),h*.42,'Display',cream)
 }else if(design==='cut'){
 fill('#cb4838')
 at(cx,cy,.14,()=>{for(let i=-6;i<7;i++)fill(ink,-w,i*m*.099,w*2,m*.046)})
 at(cx,cy,-.16+.02*Math.sin(t),()=>{dot(0,0,m*.43,a);glyph(0,0,m*.64,ink);block(0,0,w*.77,h*.51,'Serif',ink,{paper:true,slide:true})})
 }else if(design==='wave'){
 for(let j=0;j<54;j++){
 g.beginPath()
 for(let x=0;x<w+10;x+=7){const y=h*.67+j*m*.004+m*.13*Math.sin(x/w*8+t+j*.05)*Math.sin(x/w*Math.PI);g.lineTo(x,y)}
 g.strokeStyle=j%2?a:'#7b5ffe';g.lineWidth=1.55;g.stroke()}
 block(cx,h*.325,w*.89,h*.415,'Display',cream)
 }else if(design==='orbit'){
 for(let j=0;j<24;j++){let f=(j/24+t*.13)%1
 at(cx+Math.sin(t+f*4)*m*.12,cy,t*.2+f*2,()=>{g.strokeStyle=a;g.globalAlpha=f;g.lineWidth=1+f*5;let r=f*f*(w+h);g.strokeRect(-r,-r,r*2,r*2)})}
 g.globalAlpha=1;block(cx,cy,w*.78,h*.6,'Condensed',ink,{paper:true,slide:true})
 }else{
 fill(a);fg=ink
 const boundary=(tall?h:w)*(.46+.05*Math.sin(t))
 fill(ink,0,0,tall?w:boundary,tall?boundary:h)
 at(tall?cx:boundary/2,tall?boundary/2:cy,(1-start)*-.8,()=>glyph(0,0,m*.355*pop,a))
 block(tall?cx:w*.74,tall?h*.75:cy,w*(tall?.83:.42),h*.38,'Serif',ink)
 }
 if(['cut','stripe','orbit','tiles','rays','garden','reel','press','glass','field','clockwork'].includes(design)) {
 if((overlay.header&&s.source)||overlay.numbers){fill(ink,0,0,w,h*.076);fg=cream}
 }
 if(overlay.header&&s.source)type('AIR QUALITY   /   US',w*.04,h*.048,m*.023,'Body',fg,w*.35,'left')
 if(overlay.numbers)type(ordinal+' / '+count,w*.96,h*.048,m*.024,'Body',fg,w*.18,'right')
 if(overlay.lines)line(w*.04,h*.077,w*.96,h*.077,fg+'60',1)
 if(overlay.progress)fill(a,0,h-5,w*(ordinal-1+p)/count,5)
 if(s.source&&overlay.citation){
 fill(ink+'ed',0,h-m*.055,w,m*.055)
 type('Roque, Andrews & Santos-Lozada  ·  PNAS 2025  ·  doi.org/10.1073/pnas.2425310122',cx,h-m*.027,m*.022,'Body',cream,w*.95)}
 if(!s.transition&&frame<7&&ordinal>1)fill(ink,w*tween(0,7),0,w,h)
 if(data.previous&&frame<13&&s.transition&&s.transition!=='cut'){
 const q=interpolate(frame,[0,13],[0,1],{easing:Easing.inOut(Easing.cubic)})
 g.save();g.beginPath()
 if(s.transition==='fade')g.globalAlpha=1-q
 else{
 if(s.transition==='iris'){g.rect(0,0,w,h);g.moveTo(cx+q*Math.hypot(cx,cy),cy);g.arc(cx,cy,q*Math.hypot(cx,cy),0,tau)}
 else if(s.transition==='blinds')for(let i=0;i<10;i++)g.rect(w*(i+q)/10,0,w*(1-q)/10,h)
 else{const x=q*(w+h*.4);g.moveTo(x,0);g.lineTo(w,0);g.lineTo(w,h);g.lineTo(x-h*.4,h);g.closePath()}
 g.clip('evenodd')
 }
 const temp=document.createElement('canvas')
 temp.width=g.canvas.width;temp.height=g.canvas.height
 const ctx=temp.getContext('2d');ctx.scale(temp.width/w,temp.height/h)
 renderDesign(ctx,w,h,data.previous,Math.round(data.previous.s.duration*24)-1)
 g.drawImage(temp,0,0,w,h);g.restore()
 }
 g.restore()
}

