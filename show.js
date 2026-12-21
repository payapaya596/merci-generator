const $=q=>document.querySelector(q),canvas=$('canvas'),slider=$('input'),dlg=$('dialog'),content=$('#content'),ctx=canvas.getContext('2d')
const {sqrt,abs,min,max,sin,cos,pow,exp,PI,hypot}=Math,clamp=(n,a=0,b=1)=>max(a,min(b,n))
let font=0,pattern=0,back=0,enabled=true,ac
const sound=$('#sound')
function soundUI(){
sound.setAttribute('aria-pressed',enabled)
sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
}
function tone(f=420,end=780,d=.105,delay=0){
if(!enabled||scene?.effect===0)return
try{ac??=new (window.AudioContext||window.webkitAudioContext)()
if(ac.state==='suspended')ac.resume()
let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.073,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)
o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.01)}catch{}
}
sound.onclick=()=>{enabled=!enabled;soundUI();tone()};soundUI()
let tick=0
function squeak(val){if(performance.now()-tick>80){tone(190+val,250+val,.1);tick=performance.now()}}
function play(){ document.querySelector('#play').setAttribute('aria-label',playing?'Pause':'Animer'); $('#play').innerHTML='<svg viewBox="0 0 20 20">'+(playing?'<path d="M5 4h3v12H5zM12 4h3v12h-3z"/>':'<path d="M5 3l11 7-11 7z"/>')+'</svg>'+(playing?'Pause':'Animer')}
$('#play').onclick=()=>{playing=!playing;play()}
function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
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
let current=-1,bag=[],past=[],pieces=[],paper=0,held=null,grain,oldHint=''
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
function resetPiece(i,s,index){pieces[i]={s,index,img:piecesByStyle[s][index],dx:0,dy:0,spin:0,sx:1,sy:1,variant:0,ink:0,wave:0,hue:0,thread:1,lift:0}}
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
let motion=-1,born=-Infinity,origin=2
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
// Lay out the visible glyph bounds, not their advance widths.
function compose(W,H,ratios){
  const mode=scene.form
  if(!mode)return null
  const boxes=[],width=W*.83,limit=min(H*.64,W*1.18),gap=limit*.046
  function row(indices,weights,y,h,align=0,stair=false){
    const gutter=.066
    const sum=indices.reduce((s,j,k)=>s+ratios[j]*weights[k],gutter*(indices.length-1))
    const size=min(h,width/sum)
    let x=-size*sum/2+align*min(width-size*sum,limit*.62)/2
    indices.forEach((j,k)=>{
      const height=size*weights[k],w=height*ratios[j]
      boxes[j]={x:x+w/2,y:y+(stair?(2-k)*size*.16:(size-height)*.46),w,h:height}
      x+=w+size*gutter
    })
  }
  if(mode==='column'){
    const step=limit/5
    ratios.forEach((r,j)=>{const h=step*.85;boxes[j]={x:0,y:(j-2)*step,w:r*h,h}})
  }else if(['split','block','offset'].includes(mode)){
    const cut=mode==='split'?3:2
    const side=mode==='offset'?.38:0
    const a=Array.from({length:cut},(_,j)=>j),b=ratios.map((_,j)=>j).slice(cut)
    const fit=arr=>width/arr.reduce((s,j)=>s+ratios[j]+.066,-.066)
    const h1=min((limit-gap)*.5,fit(a)*(1-side)),h2=min((limit-gap)*.5,fit(b)*(1-side))
    row(a,a.map(()=>1),-(gap+h2)/2,h1,-Math.sign(side))
    row(b,b.map(()=>1),(gap+h1)/2,h2,Math.sign(side))
  }else{
    const weights={swing:[1,.46,.85,.53,1],grow:[.32,.48,.65,.82,1],shrink:[1,.83,.66,.48,.31],steps:[.63,.67,.72,.82,.92],accent:[.44,.44,1,.44,.44]}
    row([0,1,2,3,4],weights[mode],0,mode==='steps'?limit*.63:limit*.88,0,mode==='steps')
  }
  const bottom=max(...boxes.map(b=>b.y+b.h/2)),top=min(...boxes.map(b=>b.y-b.h/2))
  const center=(top+bottom)/2+min(H*.055,W*.078)
  for(const b of boxes)b.y-=center
  return {boxes,caption:bottom-center+min(.082*H,.114*W)}
}

function paintMix(c,t,save){
let W=c.canvas.width,H=c.canvas.height,k=min(W/845,H/590),cen=[-263,-97,47,193,315]
c.fillStyle=scene.bg;c.fillRect(0,0,W,H)
c.save();c.globalAlpha=.068;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H);c.restore()
const grid=compose(W,H,pieces.map(p=>clamp(p.img.width/p.img.height,.33,1.18)))
function draw(p,i){
let s=p.s,img=p.img,now=performance.now(),lift=held?.p===p&&s===0?1:clamp(1-(now-p.lift)/260)
if(lift&&!save&&!held)dirty=true
let w=[177,126,139,135,80][i]*p.sx,h=(s===1?242:202)*p.sy
if(s===6)w=[207,166,171,168,108][i];if(s===3||s===8)w=[196,154,163,160,91][i];if(s===2)w=[177,139,144,143,89][i]
if(s===7)w=[161,114,127,140,58][i]
if(s===5){let bounce=clamp(1-(now-(p.pop||0))/420);w*=1+.17*sin(bounce*PI*3)*bounce;if(bounce)dirty=true}
let [mx,my,turn,sx,sy]=anim(motion,i,t)
if(scene.layout==='flip')turn+=PI
let f=save||!playing?1:clamp((now-born-abs(i-origin)*23)/260)
if(f<1)dirty=true
let spring=1-(1-f)**3*cos(3*PI*f)
w*=sx*spring;h*=sy*spring
let x=clamp((scene.layout==='flip'?-cen[i]:cen[i])+p.dx+mx,-397+w/2,397-w/2),y=clamp(p.dy+my-lift*9,-170+h/2,170-h/2)
if(grid){
  const b=grid.boxes[i],d=b.h/k
  w=b.w/k*p.sx*spring*(1+(sx-1)*.52);h=d*p.sy*spring*(1+(sy-1)*.52)
  x=b.x/k+p.dx+mx*d/480;y=b.y/k+32+p.dy+(my-lift*9)*d/500
}
if(!save)Object.assign(p,{x:W/2+x*k,y:H/2+(y-32)*k,k,w,h})
c.save();c.translate(W/2+x*k,H/2+(y-32)*k);c.scale(k,k);c.rotate(turn+p.spin+(s===2?.06*sin(4*i+1):0)+lift*.08)
if(s===0||s===2||s===4||s===5||s===6){c.shadowColor='#220e2359';c.shadowBlur=(2+lift*9)*k;c.shadowOffsetY=(3+lift*14)*k;c.shadowOffsetX=lift*6*k}
if(s===1&&p.ink){c.save();c.globalAlpha=.62;c.filter='hue-rotate(95deg)';c.drawImage(img,-w/2+p.ink,-h/2,w,h);c.restore()}
if(s===8&&paper===0){c.shadowColor='#6e391c';c.shadowBlur=6*k}
if(s===8&&p.hue)c.filter='hue-rotate('+p.hue+'deg)'
if(s===7&&p.wave){for(let j=0;j<img.height;j+=2)c.drawImage(img,0,j,img.width,2,-w/2+sin(j*.065+t)*p.wave,-h/2+j*h/img.height,w,2*h/img.height+.6)}
else if(s===6){c.drawImage(img,0,0,img.width*p.thread,img.height,-w/2,-h/2,w*p.thread,h);if(p.thread<1){c.beginPath();c.moveTo(w*(p.thread-.5),0);c.bezierCurveTo(w*.25,h*.75,w*.35,h*.25,w*.53,h*.42);c.strokeStyle='#c12a13';c.lineWidth=3;c.stroke()}}
else c.drawImage(img,-w/2,-h/2,w,h)
c.restore()}
pieces.forEach((p,i)=>{if(held?.p!==p)draw(p,i)});if(held)draw(held.p,held.i)
return grid
}
canvas.onpointerdown=e=>{

if(held)return
let [x,y]=pos(e),i=0
pieces.forEach((p,j)=>{if(hypot(p.x-x,p.y-y)<hypot(pieces[i].x-x,pieces[i].y-y))i=j})
let p=pieces[i]
if(!p.k){render(ctx,time,false);i=pieces.reduce((best,item,index)=>abs(item.x-x)<abs(pieces[best].x-x)?index:best,0);p=pieces[i]}
canvas.setPointerCapture(e.pointerId);held={p,i,x,y,start:{...p},id:e.pointerId,at:performance.now(),cx:e.clientX,cy:e.clientY}

dirty=true}
canvas.onpointermove=e=>{

if(!held||held.id!==e.pointerId)return
let [x,y]=pos(e),{p,start:a}=held,u=(x-held.x)/p.k,v=(y-held.y)/p.k
if(!held.moved&&hypot(e.clientX-held.cx,e.clientY-held.cy)<9)return
held.moved=true
switch(p.s){
case -1:p.dy=clamp(a.dy+v,-55,55);p.spin=clamp(a.spin+u/290,-.55,.55);break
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
if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)drawNext()}}
canvas.onlostpointercapture=e=>{

if(held?.id===e.pointerId){held=null;dirty=true}}
canvas.onpointerup=e=>{

if(!held||held.id!==e.pointerId)return
let {p,i,moved}=held
if(!moved&&(current<0||performance.now()-held.at<380)){held=null;drawNext(i);return}
if(p.s===0)p.lift=performance.now()
if(p.s===2&&!moved){p.variant=(p.variant+1)%5;p.img=collage(p,p.index);p.spin=.09*sin(p.variant*5)}
if(p.s===5&&!moved){p.sy=p.sy>1.25?.85:p.sy+.15;p.sx=p.sy;p.pop=performance.now()}
held=null;tone(530,165,.13);dirty=true}
const letters=[...'MERCI'],reduced=matchMedia('(prefers-reduced-motion: reduce)')
let time=0,playing=!reduced.matches,dirty=true,last=0,scene,ready=false,turns=0,tipTimer
const queue={},pick=(n)=>Math.floor(Math.random()*n)
function take(key,n){
let q=queue[key]??={left:[],prev:-1}
if(!q.left.length)q.left=Array.from({length:n},(_,i)=>i)
let i=pick(q.left.length)
if(q.left.length>1&&q.left[i]===q.prev)i=(i+1)%q.left.length
return q.prev=q.left.splice(i,1)[0]}
const kind=['type','paper','type','type','paper','type','special','type','paper','type']
function nextKind(){
if(!bag.length)bag=kind.slice().sort(()=>Math.random()-.5)
let j=bag.findIndex(v=>v!==scene?.kind)
if(!scene)j=bag.indexOf('type')
if([2,37].includes(turns)&&bag[j]==='special')j=bag.findIndex(k=>k!=='special')
return bag.splice(max(0,j),1)[0]}
const ui=$('nav')
function wake(){clearTimeout(tipTimer);ui.classList.remove('idle');tipTimer=setTimeout(()=>ui.classList.add('idle'),2300)}
window.addEventListener('pointermove',wake);window.addEventListener('pointerdown',wake)
function activate(v){
scene=v;current=v.mat;paper=current;motion=v.move;pieces=v.pieces;held=null
document.body.style.color=v.ink;document.body.style.background=v.bg
canvas.setAttribute('aria-label',v.word+' '+v.copy+' — Autre création')
$('#previous').disabled=!past.length
born=playing&&!reduced.matches?performance.now():-Infinity
dirty=true;wake()
}
function drawNext(at=2){
if(scene){past.push(scene);if(past.length>15)past.shift();turns++}
origin=at
const click=turns===2||turns===37
let kind=click?'type':nextKind()
if(!ready&&kind==='paper')kind='type'
const pool=editions.filter(e=>e.kind===kind)
const design=click?{...editions[50],copy:turns===2?'pour le deuxième clic.':'pour le trente-septième clic.'}:pool[take(kind,pool.length)]
let {effect,mat,faces,word,form,layout,bg,ink,copy,move}=design
if(!scene)word='MERCI'
let face=faces[pick(faces.length)]
if(effect===2&&scene){
  const undo=past.at(-2)||scene
  ;({bg,ink,face,mat,move,layout,form,word}=undo)
}
pieces=[]
letters.forEach((_,i)=>mat<0?pieces.push({s:-1,spin:0,dy:0}):resetPiece(i,mat,letters.indexOf(word[i])))
activate({kind,effect,mat,face,bg,ink,copy,move,layout,form,word,pieces})
if(turns&&effect!==0){
let pitch=[294,349,392,494,523,587,659,698,784,880][take('audio',10)]
tone(pitch*.63,pitch*1.35,.105)
if(mat>=0)tone(pitch*1.35,pitch*.68,.095,.07)
}}
$('#previous').onclick=()=>{if(past.length)activate(past.pop())}
window.onkeydown=e=>{if(dlg.open)return
if(e.key==='ArrowLeft')$('#previous').click()
if(e.key==='ArrowRight'||(e.target===document.body&&[' ','Enter'].includes(e.key))){e.preventDefault();drawNext()}}
function anim(m,i,t){
if(m<8)return gesture(m,i,t)
let u=t*2+i*1.25,b=sin(u),a=sin(t+i*.65)
switch(m){
case 8:return [0,0,0,1,.85+.15*b]
case 9:return [0,18*sin(t*2),.07*a,1,1]
case 10:return [0,0,.08*b,.89+.1*a,1]
case 11:return [6*a,10*b,.095*b,1,1]
case 12:return [0,0,0,.92+.08*b,.92+.08*b]
case 15:return [0,0,0,1,1]
case 16:return [0,4*Math.round(b),0,1,1]
case 13:return [0,23*a,0,1,1]
default:return [0,9*b,.1*cos(u),1,1]}}
function headline(c,W,H,t,save){
let {face,effect,ink,layout}=scene
let text=effect===8?'MERCIIIIIIIIIIII':scene.word
let unit=min(W/850,H/560)
c.font='200px f'+face+',sans-serif'
let boxes=[...text].map(ch=>c.measureText(ch))
let widths=boxes.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
let height=max(...boxes.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
const grid=compose(W,H,boxes.map((m,i)=>widths[i]/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)))
let gap=layout==='wide'?84:layout==='tight'?2:face===3?3:14
let total=widths.reduce((x,y)=>x+y)+gap*(text.length-1)
const target=effect===5?110:effect===8?735:({tiny:145,white:318,small:362,margin:420,quiet:536,left:574,ahead:585,coffee:646,wide:753,dot:645,comma:645,train:610,tight:540})[layout]||697
const scaleX=target/total, scaleY=min(218/height,scaleX*(layout==='wide'?1.06:layout==='tight'?1.65:1.13))
let cursor=-target/2+(layout==='left'?-69:layout==='ahead'?62:['dot','comma'].includes(layout)?-30:0)
c.fillStyle=c.strokeStyle=ink
boxes.forEach((m,i)=>{
let w=widths[i]*scaleX,h=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)*scaleY
let p=pieces[min(i,4)]
let [x,y,a,sx,sy]=anim(motion,i,t)
if(layout==='spectrum')c.fillStyle=c.strokeStyle=['#ff638b','#ffb737','#f8f459','#45efbb','#67bfff'][i]
if(layout==='coffee'){y=-10*sin(t+i*.72);a=.04*sin(t+i)}
if(layout==='pixel'){x=6*Math.round(sin(t*3+i));y*=2}
if(layout==='rain'){let v=(t/(2*PI)+i*.383)%1;y=72*(v-.5);c.globalAlpha=.3+.7*sin(PI*v)}
if(layout==='rise')y=-23*sin(t+i*.25)-14
if(layout==='ahead')x=20*sin(t)
if(layout==='melt'){sy=1+.1*sin(t+i);y=(sy-1)*90}
if(layout==='arch')y=12*(i-2)**2-24
if(layout==='fry'&&i===4){y-=30;a=.4}
if(layout==='train')x=108*sin(t)
if(layout==='sun')y=-25*cos(t)
if(layout==='steps')y=19*(2-i)
if(layout==='tilt')a+=.23*(i%2?1:-1)
if(layout==='click')sx=sy=1-.12*max(0,sin(t*3))**8
if(layout==='red'&&i===4){x+=53;y+=20;a=.3}
if(effect===5||effect===8){x=y=a=0;sx=sy=1}
if(effect===3){y=sin(i*17)*33;a=cos(i*33)*.22}
if(effect===9){x+=30*sin(t+i);y+=24*cos(t+i);a+=.24*sin(t+i)}
if(effect===1){let g=(t/(2*PI)+1-i*.044)%1;y=g<.73?50-115*(1-g/.73)**2*abs(cos(g*12)):50-115*((g-.73)/.27)**2;y*=.53}
let f=save||!playing?1:clamp((performance.now()-born-abs(i-origin)*16)/250)
let pop=1-(1-f)**3*cos(PI*2*f)
let X=W/2+(cursor+w/2+x*.65)*unit,Y=H/2+(y*.7-35+p.dy)*unit
if(grid){
  const b=grid.boxes[i]
  X=W/2+b.x+x*b.h/520;Y=H/2+b.y+y*b.h/490+p.dy*unit
  sx=(1+(sx-1)*.5)*b.w/(w*unit);sy=(1+(sy-1)*.5)*b.h/(h*unit)
  if(scene.form==='column')a*=.5
}
if(!save&&i<5)Object.assign(p,{x:X,y:Y,k:unit,h,w})
c.save();c.translate(X,Y);c.rotate(a*.55+p.spin);c.scale(scaleX*unit*sx*pop,-0+scaleY*unit*sy*pop)
let xx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,yy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
if(face===9||face===14){c.lineWidth=face===9?3:1.65;c.strokeText(text[i],xx,yy)}
else{c.fillText(text[i],xx,yy);if(face===16||face===0){c.lineWidth=5;c.strokeText(text[i],xx,yy)}}
c.restore();cursor+=w+gap*scaleX})
if(layout==='dot'||layout==='comma'){
  c.save();c.translate(W/2+(cursor+24)*unit,H/2+(height*scaleY/2-54)*unit)
  c.scale(unit,unit);c.beginPath();c.arc(0,0,19,0,PI*2);c.fill()
  if(layout==='comma'){c.beginPath();c.moveTo(19,0);c.quadraticCurveTo(20,33,-16,48);c.quadraticCurveTo(1,26,0,0);c.fill()}
  c.restore()
}
return grid
}
function render(c,t,save=false){
let W=c.canvas.width,H=c.canvas.height,u=min(W/850,H/560)
if(scene.effect===7)t=sin(t)*.18
let grid
if(current>=0)grid=paintMix(c,t,save)
else{c.fillStyle=scene.bg;c.fillRect(0,0,W,H);grid=headline(c,W,H,t,save)}
let size=min(max(17*W/canvas.clientWidth,22*u),H*.056,W*.048)
c.font=size+'px Arial,sans-serif';c.fillStyle=scene.ink;c.textAlign='center';c.textBaseline='middle'
let rows=['']
for(let w of scene.copy.split(' ')){let line=(rows.at(-1)+' '+w).trim();if(c.measureText(line).width>W*.84&&rows.at(-1))rows.push(w);else rows[rows.length-1]=line}
let offset=scene.effect===5?15:({tiny:24,small:60,white:64,quiet:105,margin:88,coffee:122})[scene.layout]||147
let cx=W/2
if(!grid&&scene.layout==='left'){cx-=356*u;c.textAlign='left'}
if(!grid&&scene.layout==='ahead')cx+=min(62*u,W*.065)
rows.forEach((line,i)=>c.fillText(line,cx,H/2+(grid?.caption??u*offset)+i*size*1.15))
c.textAlign='start';c.textBaseline='alphabetic'
}
function size(){let d=min(devicePixelRatio,2);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;dirty=true}
new ResizeObserver(size).observe(canvas)
function frame(now){
if(scene&&(dirty||playing&&now-last>24)){if(playing)time+=min(60,now-last)*.00165;last=now;dirty=false;render(ctx,time)}
requestAnimationFrame(frame)}
sheet.onload=()=>{
grain=sprite(320,320);let c=grain.getContext('2d'),d=c.createImageData(320,320)
for(let i=0;i<d.data.length;i+=4){let v=Math.random()*255;d.data.set([v,v,v,255],i)}c.putImageData(d,0,0)
for(let s=0;s<9;s++){separate(s);piecesByStyle.push(letters.map((l,i)=>piece(s,i)))}
ready=true}
sheet.src='letters.png'
for(let i=0;i<20;i++){let f=new FontFace('f'+i,'url(f'+i+'.ttf)');document.fonts.add(f);f.load().then(()=>dirty=true).catch(()=>{})}
size();play();drawNext();requestAnimationFrame(frame)
$('#close').onclick=()=>dlg.close()
function gifFrame(pixels){
let dict=new Map(),out=[],bits=0,buf=0,size=9,next=258,prev
function write(n){buf|=n<<bits;bits+=size;while(bits>=8){out.push(buf&255);buf>>>=8;bits-=8}}
write(256)
for(let i=0;i<pixels.length;i+=4){
let val=Math.round(pixels[i]/42.5)*36+Math.round(pixels[i+1]/51)*6+Math.round(pixels[i+2]/51)
if(i===0){prev=val;continue}let key=prev*256+val
if(dict.has(key))prev=dict.get(key)
else{write(prev);if(next===1<<size&&size<12)size++
if(next<4096)dict.set(key,next++)
else{write(256);dict.clear();size=9;next=258}prev=val}
}write(prev);if(next===1<<size&&size<12)size++;write(257);if(bits)out.push(buf&255)
let block=[8];for(let j=0;j<out.length;j+=255)block.push(min(255,out.length-j),...out.slice(j,j+255))
block.push(0);return new Uint8Array(block)
}
async function exportFile(anim){
let a=document.createElement('canvas'),w=a.width=anim?640:1920,h=a.height=Math.round(w*(canvas.height>canvas.width?1.25:.625)),c=a.getContext('2d',{willReadFrequently:anim}),blob
if(!anim){render(c,time,true);blob=await new Promise(r=>a.toBlob(r))}
else{
let dim=[w&255,w>>8,h&255,h>>8],head=[71,73,70,56,57,97,...dim,247,0,0]
for(let i=0;i<256;i++)head.push(Math.round(Math.floor(i/36)*42.5),Math.floor(i/6)%6*51,i%6*51)
let parts=[new Uint8Array([...head,33,255,11,...Array.from('NETSCAPE2.0',x=>x.charCodeAt(0)),3,1,0,0,0])]
for(let i=0;i<36;i++){render(c,i*PI/18,true);parts.push(new Uint8Array([33,249,4,0,10,0,0,0,44,0,0,0,0,...dim,0]),gifFrame(c.getImageData(0,0,w,h).data));await new Promise(r=>setTimeout(r,0))}
blob=new Blob([...parts,new Uint8Array([59])],{type:'image/gif'})}
let link=document.createElement('a');link.download='merci.'+(anim?'gif':'png');link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
$('#download').onclick=()=>{content.innerHTML='<h2>Un merci à emporter.</h2><button class="primary">Télécharger en PNG</button><button class="primary">Télécharger en GIF animé</button>';content.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{let label=b.textContent;b.disabled=true;b.textContent='Création…';try{await exportFile(!!i);b.textContent=label;dlg.close()}catch{b.textContent='Réessayer'}finally{b.disabled=false}});dlg.showModal()}
