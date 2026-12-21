const sheet=new Image(),styles=['Découpage','Riso','Collage','Feutre','Pâte','Ballon','Broderie','Op art','Gouache'],papers=['#ffdb3d','#fff3dc','#114d3c','#ff91ba','#ff732c','#1733c8','#f1dbb9','#dafa1c','#773d99']
const hints=['Déplacez une lettre pour soulever le papier','Glissez pour décaler les encres','Maintenez une lettre pour changer sa police','Glissez pour incliner le trait','Glissez de haut en bas pour écraser la pâte','Maintenez un ballon pour le gonfler','Glissez pour dérouler le fil','Glissez pour onduler les lignes','Glissez pour changer la couleur de la peinture']
const bounds=[
[[15,15],[153,179],[247,239],[339,347],[422,426],[500,500]],
[[36,36],[178,178],[245,245],[333,333],[414,414],[474,474]],
[[-1,-1],[126,149],[235,204],[308,287],[422,405],[499,499]],
[[9,9],[182,145],[281,230],[373,324],[452,422],[505,505]],
[[6,6],[150,153],[246,248],[344,337],[439,440],[506,506]],
[[11,11],[152,152],[243,243],[348,350],[444,444],[502,502]],
[[5,5],[179,119],[266,210],[360,299],[446,384],[505,505]],
[[5,5],[155,155],[249,249],[338,338],[458,458],[506,506]],
[[1,1],[147,122],[240,195],[331,287],[412,370],[502,502]]]
const ys=[[60,300],[30,320],[72,290],[60,280],[65,270],[65,271],[65,270],[69,273],[49,290]]
let current=-1,bag=[],past=[],pieces=[],paper=0,held=null,grain,oldHint=$('.hint').innerHTML
const sprite=(w,h)=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const paths=[]
function separate(s){
let [a,b]=ys[s],h=b-a,buf=sprite(512,h),ct=buf.getContext('2d')
ct.drawImage(sheet,-512*(s%3),-341*Math.floor(s/3)-a)
let v=ct.getImageData(0,0,512,h).data
paths[s]=bounds[s].map(([l,r],n)=>{
if(!n||n===5)return Array(h).fill(n?510:1)
const guides={
8:[[190,185,176,168,162,155,153,151],[278,269,251,259,249,241,239,238],[376,373,365,349,336,334,341,359],[452,450,445,440,436,435,430,427]],
2:[[124,141,139,138,143],[234,225,222,210,207],[305,315,312,303,292],[423,417,413,411,410]],
6:[[201,188,174,157,150,143,161],[269,268,255,249,230,217,230],[365,359,351,329,320,319,341],[455,453,447,427,429,423,421]],
7:[[160,160],[251,251],[352,352,351,351,351,349,342,334,341,350,360,367],[458,458]]}
if(guides[s]){let row=guides[s][n-1];return Array.from({length:h},(_,j)=>{let t=j/h*(row.length-1),index=Math.floor(t);return Math.round(row[index]+(row[index+1]-row[index])*(t-index))})}
let prev=new Float64Array(512),track=new Int16Array(512*h)
for(let y=0;y<h;y++){
let g=l+(r-l)*y/h,cost=new Float64Array(512).fill(1e8)
for(let x=Math.round(g)-34;x<=Math.round(g)+34;x++){
let k=(y*512+x)*4,edge=abs(v[k]-v[k-4])+abs(v[k+1]-v[k-3])+abs(v[k+2]-v[k-2])
let price=(x-g)**2*.18+min(v[k+3],v[k-1])*(1-.85*min(1,edge/240))
for(let j=x-3;j<=x+3;j++){let d=prev[j]+price+4*(j-x)**2;if(d<cost[x]){cost[x]=d;track[y*512+x]=j}}
}prev=cost}
let x=prev.indexOf(min(...prev)),path=[]
for(let y=h-1;y>=0;y--){path[y]=x;x=track[y*512+x]}
return path})
}
function piece(s,i){
let [a,b]=ys[s],L=paths[s][i],R=paths[s][i+1],x=min(...L),w=max(...R)-x,h=b-a,img=sprite(w,h),c=img.getContext('2d')
c.beginPath();for(let y=0;y<h;y++)c.lineTo(L[y]-x,y)
for(let y=h-1;y>=0;y--)c.lineTo(R[y]-x,y)
c.closePath();c.clip();c.drawImage(sheet,-512*(s%3)-x,-341*Math.floor(s/3)-a)
return img}
const piecesByStyle=[]
function resetPiece(i,s){pieces[i]={s,img:piecesByStyle[s][i],dx:0,dy:0,spin:0,sx:1,sy:1,variant:0,ink:0,wave:0,hue:0,thread:1,lift:0}}
function collage(p,i){
let a=sprite(170,240),c=a.getContext('2d'),v=p.variant
if(!v)return piecesByStyle[2][i]
c.fillStyle=['','#f3e7d2','#ecff26','#171415','#ffa4c3'][v];c.beginPath()
for(let j=0;j<=32;j++)c.lineTo(5+j*5,4+Math.random()*5)
for(let j=0;j<=45;j++)c.lineTo(160+Math.random()*6,9+j*5)
for(let j=32;j>=0;j--)c.lineTo(5+j*5,231+Math.random()*6)
for(let j=45;j>=0;j--)c.lineTo(5+Math.random()*5,9+j*5)
c.fill();c.fillStyle=v===3?'#fff5dc':'#151013'
c.font=['','italic bold 200px Georgia,serif','900 200px Arial,sans-serif','200px Georgia,serif','bold 200px monospace'][v]
let m=c.measureText('MERCI'[i]);c.translate(85,120);c.scale((i===4?82:128)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),185/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
c.fillText('MERCI'[i],(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
c.resetTransform();c.globalAlpha=.16;c.drawImage(grain,0,0);return a}
function refresh(){
document.querySelectorAll('#paper button').forEach((el,i)=>el.setAttribute('aria-pressed',paper===i))
$('#previous').disabled=!past.length
$('.hint').textContent='Touchez pour changer · '+hints[current]
$('.hint').style.color=[2,5,8].includes(paper)?'white':'#181719';dirty=true}
let motion=-1,born=-Infinity,origin=2
function reveal(){
born=playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches?performance.now():-Infinity
refresh()
}
function gesture(m,i,t){
const a=t-i*1.1,b=sin(a),z=sin(t*2+i*PI)
switch(m){
case 0:return [0,-38*max(0,b)**2,.09*b,1-.05*b,1+.07*b]
case 1:return [8*b,18*sin(t+i*.85),.16*b,1,1]
case 2:return [0,5*z,.04*z,1+.08*z,1-.16*z]
case 3:return [11*cos(a),17*b,.05*b,1,1]
case 4:return [0,0,.24*sin(t*2+i*.45),1,1]
case 5:return [(i-2)*9*sin(t),-14*z,0,1,1]
case 6:return [0,19*b,.015*z,.88+.12*cos(2*a),1+.12*b]
default:return [0,0,.08*z,1+.06*b,1+.12*b]
}}
function drawNext(at=2){
origin=typeof at==='number'?at:2
if(current>=0){past.push({current,paper,pieces,motion});if(past.length>15)past.shift();let pitch=[330,392,440,523,659][origin];tone(pitch*.55,pitch*1.65,.115)}
if(!bag.length)bag=styles.map((_,i)=>i)
if(bag.length===1&&bag[0]===current)bag=styles.map((_,i)=>i)
let choices=bag.filter(s=>s!==current)
current=choices[Math.floor(Math.random()*choices.length)]
bag.splice(bag.indexOf(current),1)
motion=motion<0?Math.floor(Math.random()*8):(motion+1+Math.floor(Math.random()*7))%8;paper=current;pieces=[];held=null
letters.forEach((_,i)=>resetPiece(i,current))
reveal()}
$('#again').onclick=drawNext
$('#previous').onclick=()=>{if(!past.length)return
let prev=past.pop();held=null;motion=prev.motion;origin=2;current=prev.current;paper=prev.paper;pieces=prev.pieces
if(bag.length===1&&bag[0]===current)bag=[]
tone(490,300);reveal()}
function button(q,label,fn,txt=''){
let b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);b.textContent=txt;b.onclick=()=>{tone();fn();refresh()};$(q).append(b);return b}
function paintMix(c,t,save){
let W=c.canvas.width,H=c.canvas.height,k=min(W/810,H/(save?370:448)),cen=[-263,-97,47,193,315]
c.fillStyle=papers[paper];c.fillRect(0,0,W,H)
c.save();c.globalAlpha=.068;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H);c.restore()
function draw(p,i){
let s=p.s,img=p.img,now=performance.now(),lift=held?.p===p&&s===0?1:clamp(1-(now-p.lift)/260)
if(lift&&!save&&!held)dirty=true
let w=[177,126,139,135,80][i]*p.sx,h=(s===1?242:202)*p.sy
if(s===6)w=[207,166,171,168,108][i];if(s===3||s===8)w=[196,154,163,160,91][i];if(s===2)w=[177,139,144,143,89][i]
if(s===7)w=[161,114,127,140,58][i]
if(s===5){let bounce=clamp(1-(now-(p.pop||0))/420);w*=1+.17*sin(bounce*PI*3)*bounce;if(bounce)dirty=true}
let [mx,my,turn,sx,sy]=gesture(motion,i,t)
let f=save||!playing?1:clamp((now-born-abs(i-origin)*23)/260)
if(f<1)dirty=true
let spring=1-(1-f)**3*cos(3*PI*f)
w*=sx*spring;h*=sy*spring
let x=clamp(cen[i]+p.dx+mx,-397+w/2,397-w/2),y=clamp(p.dy+my-lift*9,-170+h/2,170-h/2)
if(!save)Object.assign(p,{x:W/2+x*k,y:H/2+y*k,k,w,h})
c.save();c.translate(W/2+x*k,H/2+y*k);c.scale(k,k);c.rotate(turn+p.spin+(s===2?.06*sin(4*i+1):0)+lift*.08)
if(s===0||s===2||s===4||s===5||s===6){c.shadowColor='#220e2359';c.shadowBlur=(2+lift*9)*k;c.shadowOffsetY=(3+lift*14)*k;c.shadowOffsetX=lift*6*k}
if(s===1&&p.ink){c.save();c.globalAlpha=.62;c.filter='hue-rotate(95deg)';c.drawImage(img,-w/2+p.ink,-h/2,w,h);c.restore()}
if(s===8&&paper===0){c.shadowColor='#6e391c';c.shadowBlur=6*k}
if(s===8&&p.hue)c.filter='hue-rotate('+p.hue+'deg)'
if(s===7&&p.wave){for(let j=0;j<img.height;j+=2)c.drawImage(img,0,j,img.width,2,-w/2+sin(j*.065+t)*p.wave,-h/2+j*h/img.height,w,2*h/img.height+.6)}
else if(s===6){c.drawImage(img,0,0,img.width*p.thread,img.height,-w/2,-h/2,w*p.thread,h);if(p.thread<1){c.beginPath();c.moveTo(w*(p.thread-.5),0);c.bezierCurveTo(w*.25,h*.75,w*.35,h*.25,w*.53,h*.42);c.strokeStyle='#c12a13';c.lineWidth=3;c.stroke()}}
else c.drawImage(img,-w/2,-h/2,w,h)
c.restore()}
pieces.forEach((p,i)=>{if(held?.p!==p)draw(p,i)});if(held)draw(held.p,held.i)
}
const old={down:canvas.onpointerdown,move:canvas.onpointermove,end:canvas.onlostpointercapture,reset:$('#reset').onclick,random:$('#random').onclick,help:$('#help').onclick}
function mode(on){
$('#random').hidden=on
$('#random').style.display=on?'none':'flex'
window.assemble=on;document.body.classList.toggle('active',on);$('#panel').hidden=!on
$('#mix').setAttribute('aria-pressed',on);$('#classic').setAttribute('aria-pressed',!on)
canvas.tabIndex=on?0:-1
canvas.setAttribute('aria-label',on?'Changer de merci':'MERCI, lettres à étirer')
if(on)refresh();else{$('.hint').innerHTML=oldHint;update()}
}
$('#classic').onclick=()=>mode(false)
$('#mix').onclick=()=>mode(true)
canvas.onpointerdown=e=>{
if(!window.assemble)return old.down(e)
if(held)return
let [x,y]=pos(e),i=0
pieces.forEach((p,j)=>{if(hypot(p.x-x,p.y-y)<hypot(pieces[i].x-x,pieces[i].y-y))i=j})
let p=pieces[i]
if(!p.k){paintMix(ctx,time,false);i=pieces.reduce((best,item,index)=>abs(item.x-x)<abs(pieces[best].x-x)?index:best,0);p=pieces[i]}
canvas.setPointerCapture(e.pointerId);held={p,i,x,y,start:{...p},id:e.pointerId,at:performance.now(),cx:e.clientX,cy:e.clientY}
if(enabled&&!ac)tone(250,285,.035)
dirty=true}
canvas.onpointermove=e=>{
if(!window.assemble)return old.move(e)
if(!held||held.id!==e.pointerId)return
let [x,y]=pos(e),{p,start:a}=held,u=(x-held.x)/p.k,v=(y-held.y)/p.k
if(!held.moved&&hypot(e.clientX-held.cx,e.clientY-held.cy)<9)return
held.moved=true
switch(p.s){
case 0:case 2:p.dx=clamp(a.dx+u,-210,210);p.dy=clamp(a.dy+v,-70,70);break
case 1:p.ink=clamp(a.ink+u,-35,35);break
case 3:p.spin=clamp(a.spin+u*.009,-.85,.85);break
case 4:p.sy=clamp(a.sy-v/150,.55,1.4);p.sx=1.6-.6*p.sy;break
case 5:p.dy=clamp(a.dy+v,-55,55);break
case 6:p.thread=clamp(a.thread+u/140,.2,1);break
case 7:p.wave=clamp(a.wave+u*.25,-23,23);break
case 8:p.hue=a.hue+u*2;break}
squeak(110+p.s*40+min(300,abs(v)+abs(u)));dirty=true}
canvas.onkeydown=e=>{
if(window.assemble&&['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)drawNext()}}
canvas.onlostpointercapture=e=>{
if(!window.assemble)return old.end(e)
if(held?.id===e.pointerId){held=null;dirty=true}}
canvas.onpointerup=e=>{
if(!window.assemble)return
if(!held||held.id!==e.pointerId)return
let {p,i,moved}=held
if(!moved&&performance.now()-held.at<380){held=null;drawNext(i);return}
if(p.s===0)p.lift=performance.now()
if(p.s===2&&!moved){p.variant=(p.variant+1)%5;p.img=collage(p,i);p.spin=.09*sin(p.variant*5)}
if(p.s===5&&!moved){p.sy=p.sy>1.25?.85:p.sy+.15;p.sx=p.sy;p.pop=performance.now()}
held=null;tone(530,165,.13);dirty=true}
$('#reset').onclick=()=>{if(!window.assemble)return old.reset();held=null;letters.forEach((_,i)=>resetPiece(i,current));paper=current;refresh();tone()}
$('#random').onclick=()=>window.assemble?drawNext():old.random()
$('#help').onclick=()=>{if(!window.assemble)return old.help();content.innerHTML='<h2>À chacun son merci</h2><p>'+hints[current]+'.</p><p>Touchez le mot ou le fond pour changer de style et de mouvement. La flèche de gauche vous ramène à votre création précédente.</p><p>Téléchargez votre création en PNG ou en GIF animé.</p>';dlg.showModal()}
sheet.onload=()=>{
grain=sprite(320,320);let c=grain.getContext('2d'),d=c.createImageData(320,320)
for(let i=0;i<d.data.length;i+=4){let v=Math.random()*255;d.data.set([v,v,v,255],i)}c.putImageData(d,0,0)
for(let s=0;s<9;s++)separate(s)
for(let s=0;s<9;s++)piecesByStyle.push(letters.map((l,i)=>piece(s,i)))
styles.forEach((label,s)=>{
let f=button('#paper',['Jaune','Papier','Sapin','Rose','Orange','Bleu','Lin','Anis','Violet'][s],()=>{paper=s});f.style.background=papers[s]})
drawNext();mode(true);document.body.classList.remove('loading')}
sheet.onerror=()=>{document.body.classList.remove('loading');$('#mix').hidden=true;mode(false)}
sheet.src='letters.png'
