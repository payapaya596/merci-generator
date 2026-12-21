const $=q=>document.querySelector(q),canvas=$('canvas'),slider=$('input'),dlg=$('dialog'),content=$('#content'),ctx=canvas.getContext('2d')
for(let i=0;i<6;i++)$('#star').innerHTML+='<path transform="rotate('+30*i+' 18 18)" d="M18 3V33"/>'
const colors=['#ff4718','#ff78bb','#304afa','#acdf24','#ffbe00','#fbf7ed','#242125'],names=['Mandarine','Rose','Bleu','Citron vert','Safran','Crème','Encre'],bg=['#d3c4ff','#752ee3','#bde3ff','#2840cb','#ffafe1','#f57b55','#e2f668']
let color=0,mat=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,drag,dirty=true
const {sqrt,abs,min,max,sin,cos,pow,exp,PI,hypot}=Math,clamp=(n,a=0,b=1)=>max(a,min(b,n))
const letters=[
[116,[[0,134,8,2,58,79,107,0,116,134]]],
[78,[[77,0,2,2,0,133,78,134],[3,67,61,65]]],
[94,[[0,135,0,0,50,0,68,4,80,13,85,27,84,38,77,51,60,62,38,67,2,67],[31,71,94,134]]],
[94,[Array.from({length:31},(_,i)=>{let a= -.28*PI-i*1.44*PI/30;return [60+55*cos(a),67+67*sin(a)]}).flat()]],
[0,[[0,0,0,134]]]
].map(([w,paths],i)=>{let lines=[];for(let p of paths)for(let j=2;j<p.length;j+=2){let x=p[j-2],y=p[j-1],a=p[j]-x,b=p[j+1]-y;lines.push({x,y,a,b,k:1/(a*a+b*b)})}
return {w,lines,tilt:[-.085,.045,-.05,.09,.08][i],dx:0,dy:0,s:1,h:1,img:document.createElement('canvas')}})
let font=0,pattern=0,back=0,enabled=true,ac
const sound=$('#sound')
function soundUI(){
sound.setAttribute('aria-pressed',enabled)
sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
}
function tone(f=420,end=780,d=.105,delay=0){
if(!enabled)return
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
const fonts=['bold 200px Arial','900 200px Arial,sans-serif','bold 200px Georgia,serif','italic bold 200px Georgia,serif']
function glyph(l,c,W,H,res,z){
let ch='MERCI'[letters.indexOf(l)]
c.save();c.font=fonts[font]
let m=c.measureText(ch),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
c.translate(W/2,H/2);c.scale((l.w+42)*res/w,175*res/h)
c.lineJoin='round';c.lineWidth=+slider.value*.18+.1
let x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
c.fillText(ch,x,y);c.strokeText(ch,x,y);c.restore()
let pixels=c.getImageData(0,0,W,H).data
for(let i=W+1;i<z.length-W-1;i++)if(pixels[i*4+3]>100)z[i]=min(z[i-1]+1,z[i-W]+1,z[i-W-1]+1.414,z[i-W+1]+1.414)
for(let i=z.length-W-2;i>W;i--)if(z[i])z[i]=min(z[i],z[i+1]+1,z[i+W]+1,z[i+W+1]+1.414,z[i+W-1]+1.414)
for(let i=0;i<z.length;i++)if(z[i])z[i]=sqrt(484-max(0,22-z[i]/res)**2)
}
function decorate(c,W,H,res){
if(!pattern)return
c.save();c.globalCompositeOperation='source-atop';c.scale(res,res)
c.fillStyle=c.strokeStyle=[5,3,4].includes(color)?'#221b29':'#fff9e9';c.globalAlpha=mat===4?1:.8
let w=W/res,h=H/res
if(pattern===1)for(let y=0;y<h;y+=17)for(let x=0;x<w+10;x+=17){c.beginPath();c.arc(x+(y%34?8:0),y,5,0,2*PI);c.fill()}
if(pattern===2){c.rotate(-PI/4);for(let y=0;y<350;y+=16)c.fillRect(-240,y,500,7)}
if(pattern===3)for(let y=0;y<h;y+=16)for(let x=y%32?16:0;x<w;x+=32)c.fillRect(x,y,16,16)
if(pattern===4){c.lineWidth=6;for(let y=-10;y<h+20;y+=16){c.beginPath();for(let x=0;x<=w;x++)c.lineTo(x,y+5*sin(x*.19));c.stroke()}}
if(pattern===5)for(let x=0;x<w;x+=14)c.fillRect(x,0,5,h)
c.restore()
}
const backgrounds=['#d3c4ff','#ffb9d1','#bde3ff','#e2f668','#fff9ec','#101025','linear-gradient(135deg,#ff9778,#ffcfe7,#97a9ff)','conic-gradient(#cec5ff 25%,#fff9ec 0 50%,#cec5ff 0 75%,#fff9ec 0)']
function backdrop(c,W,H){
let fill=backgrounds[back]
if(back===6){fill=c.createLinearGradient(0,0,W,H);['#ff9778','#ffcfe7','#97a9ff'].forEach((v,i)=>fill.addColorStop(i/2,v))}
c.fillStyle=back===7?'#fff9ec':fill;c.fillRect(0,0,W,H)
if(back===7){let s=Math.ceil(W/18);c.fillStyle='#cec5ff';for(let j=0;j*s<H;j++)for(let i=j%2;i*s<W;i+=2)c.fillRect(i*s,j*s,s,s)}
}
function paint(l,res){
let r=15+slider.value*.18,W=l.img.width=Math.ceil((l.w+72)*res),H=l.img.height=206*res,c=l.img.getContext('2d'),im=c.createImageData(W,H),data=im.data,z=new Float32Array(W*H),rgb=colors[color].slice(1).match(/../g).map(x=>parseInt(x,16))
if(font)glyph(l,c,W,H,res,z);else for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
let X=x/res-36,Y=y/res-36,d=1e5
for(let f of l.lines){let u=X-f.x,v=Y-f.y,t=clamp((u*f.a+v*f.b)*f.k);d=min(d,(u-t*f.a)**2+(v-t*f.b)**2)}
z[y*W+x]=sqrt(max(0,(r*r-d)))*(1+.045*sin(X*.055+Y*.037)+.024*cos(.071*Y-X*.035))
}
let tmp=z.slice()
for(let pass=0;pass<6;pass++){let k=[2,1,1,1,1,1][pass]*res-(res>1?1:0)
for(let i=k*W+k;i<z.length-k*W-k;i++)if(z[i])tmp[i]=(.36*z[i]+.16*(z[i-k]+z[i+k]+z[i-W*k]+z[i+W*k]))
;[z,tmp]=[tmp,z]}
for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
let i=y*W+x;if(!z[i])continue
if(mat===4){data.set(rgb,i*4);data[4*i+3]=255;continue}
let a=(z[i-1]-z[i+1])*res*.5,b=(z[i-W]-z[i+W])*res*.5,n=1/sqrt(1+a*a+b*b),u=a*n,v=b*n,D=clamp(.65*n-.38*u-.67*v),rim=(1-n)**2
let light=.46+.64*D+.16*n,white=.05*D+.3*rim
let shine=exp(-((u+.32)**2*12+(v+.58)**2*110)),spot=exp(-((u+.51)**2*150+(v+.46)**2*60)),edge=exp(-((u-.78)**2*150+(v+.21)**2*6))
if(mat===0)white+=.82*shine+.62*spot+.42*edge+.24*exp(-((v-.81)**2*160+u*u*5))
if(mat===1){light=.5+.62*D+(Math.random()-.5)*.11;white=.1*D+.08*rim}
if(mat===2){let t=v+.12*u+.08*sin(x/res*.05);light=.15+.5*D;white=.05+.85*exp(-((t+.54)**2)*14)+.65*exp(-((t-.52)**2)*19)+.4*rim+.8*shine+.6*edge+.45*exp(-((t+.035)**2)*400)}
if(mat===3){light=.36+.68*n+.33*max(v,0);white=.22+.4*rim+.7*shine+.58*edge+.45*exp(-((v-.6)**2)*55)}
for(let j=0;j<3;j++){let base=rgb[j]*light;data[i*4+j]=base+(255-base)*white}
data[i*4+3]=255*clamp(z[i]*res*.55)
}c.putImageData(im,0,0);decorate(c,W,H,res)
}
function update(res=3){
letters.forEach(l=>paint(l,res))
$('section').style.background=backgrounds[back];$('.hint').style.color=back===5?'white':'#191917'
document.querySelectorAll('.dot').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===({mats:mat,types:font,patterns:pattern,bgs:back,colors:color}[b.parentNode.id])))
dirty=true
}
function dots(id,values,labels){values.forEach((v,i)=>{let b=document.createElement('button');b.className='dot '+(id==='mats'?'mat':'');b.dataset.i=i;b.title=labels[i];b.setAttribute('aria-label',labels[i]);b.style.setProperty('--c',v);b.onclick=()=>{tone(330+i*65,520+i*94);if(id==='mats')mat=i;else if(id==='types')font=i;else if(id==='patterns')pattern=i;else if(id==='bgs')back=i;else color=i;update()};$('#'+id).append(b)})}
dots('mats',['radial-gradient(ellipse at 30% 20%,white 2%,transparent 14%),radial-gradient(circle at 35% 30%,#ff8650,#ff4718 53%,#bc2000 78%,#ff916d)','radial-gradient(circle at 30% 25%,#ffe8cd,#cf9976 75%)','linear-gradient(155deg,#252533,#faffff 33%,#343448 49%,#eee 70%,#464659)','radial-gradient(circle at 30% 20%,white,transparent 16%),radial-gradient(circle at 45% 45%,#daafff,#9254ff 50%,#f7dcff 69%,#6838bc)','#eae9e6'],['Vinyle','Argile','Chrome teinté','Gelée','Aplat'])
$('#mats').lastChild.textContent='2D'
dots('types',Array(4).fill('#edece7'),['Bulle','Grotesque','Sérif','Italique'])
Array.from($('#types').children).forEach((b,i)=>{b.textContent='M';b.style.font=fonts[i].replace('200px','min(5vw,25px)');if(!i){b.style.webkitTextStroke='2px';b.style.transform='rotate(-7deg)'}})
dots('bgs',backgrounds,['Lilas','Rose pâle','Ciel','Anis','Ivoire','Noir','Dégradé','Damier'])
dots('patterns',['#222','radial-gradient(#222 32%,#edece7 34%)','repeating-linear-gradient(45deg,#222 0 4px,#edece7 4px 8px)','conic-gradient(#222 25%,#edece7 0 50%,#222 0 75%,#edece7 0)',`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M0 8Q4 0 8 8T16 8' fill='none' stroke='black' stroke-width='4'/%3E%3C/svg%3E")`,'repeating-linear-gradient(90deg,#222 0 3px,#edece7 3px 8px)'],['Uni','Pois','Rayures','Damier','Vagues','Lignes'])
dots('colors',colors,names)
function render(c,t,save=false){
if(window.assemble)return paintMix(c,t,save)
const W=c.canvas.width,H=c.canvas.height,k=min(W/max(765,2*(258-letters[0].dx+101*letters[0].s+15),2*(312+letters[4].dx+36*letters[4].s+15)),H/(save?425:430)),centers=[-258,-102,41,194,312]
backdrop(c,W,H)
letters.forEach((l,i)=>{
let x=W/2+k*(centers[i]+l.dx),y=H/2+k*(l.dy+sin(t+i*1.5)*6),angle=l.tilt+.036*sin(t+i*2),w=k*(l.w+72)*l.s,h=k*206*l.h
if(!save)Object.assign(l,{x,y,k})
c.save();c.translate(x,y);c.rotate(angle);c.shadowColor=mat===4?'transparent':'#21094f42';c.shadowBlur=8*k;c.shadowOffsetY=9*k;c.shadowOffsetX=2*k
if((back===5&&color===6)||(color===5&&[4,7].includes(back))){c.shadowColor=back===5?'white':'#362247';c.shadowBlur=3*k;c.shadowOffsetX=0;c.shadowOffsetY=0}
c.drawImage(l.img,-w/2,-h/2,w,h);c.restore()
})
}
new ResizeObserver(()=>{let d=min(devicePixelRatio,2);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;dirty=true}).observe(canvas)
let last=0
function frame(now){if(dirty||playing&&now-last>30){if(playing)time+=min(60,now-last)*.0016;last=now;dirty=false;render(ctx,time)}requestAnimationFrame(frame)}
function play(){ $('#play').innerHTML='<svg viewBox="0 0 20 20">'+(playing?'<path d="M5 4h3v12H5zM12 4h3v12h-3z"/>':'<path d="M5 3l11 7-11 7z"/>')+'</svg>'+(playing?'Pause':'Animer')}
$('#play').onclick=()=>{playing=!playing;play()}
function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
canvas.onpointerdown=e=>{
let [x,y]=pos(e),l=letters.reduce((a,b)=>abs(x-a.x)<abs(x-b.x)?a:b)
if(abs(y-l.y)>130*l.k*l.h)return
tone(330,490);canvas.setPointerCapture(e.pointerId);drag={l,x,y,...l,px:x,py:y,id:e.pointerId}}
canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return
let [x,y]=pos(e),d=drag,l=d.l,u=(x-d.px)/d.k,v=(y-d.py)/d.k
l.s=clamp(d.s+u*(d.px>d.x?1:-1)/120,.55,1.42);l.h=clamp(d.h+v*(d.py>d.y?1:-1)/165,.52,1.65)
squeak(180*l.h+120*l.s);l.dx=clamp(d.dx+u*.36,-24,24);l.dy=clamp(d.dy+v*.35,-38,38);dirty=true}
canvas.onlostpointercapture=()=>{drag=null;tone(610,185,.18)}
slider.oninput=()=>{squeak(slider.value*6);update(1)};slider.onchange=()=>update()
$('#reset').onclick=()=>{tone(560,320);font=back=pattern=color=mat=time=0;slider.value=65;letters.forEach(l=>Object.assign(l,{dx:0,dy:0,s:1,h:1}));update()}
$('#random').onclick=()=>{color=(color+1+Math.floor(Math.random()*6))%7;tone(350,550);tone(550,830,.13,.09);font=Math.floor(Math.random()*4);pattern=Math.floor(Math.random()*6);back=Math.floor(Math.random()*8);mat=Math.random()<.5?4:Math.floor(Math.random()*4);if(back===5&&color===6)color=3;slider.value=25+Math.random()*75;letters.forEach(l=>Object.assign(l,{h:.8+Math.random()*.55,s:.9+Math.random()*.16,dy:Math.random()*50-25,dx:0}));update()}
play();update();requestAnimationFrame(frame)
$('#close').onclick=()=>dlg.close()
$('#help').onclick=()=>{content.innerHTML='<h2>À qui aimeriez-vous dire merci ?</h2><p>Attrapez une lettre par le haut ou le côté et tirez pour la déformer. Choisissez une typographie, un motif et un fond. Pour un rendu à plat, touchez 2D dans Matière. Le haut-parleur coupe les sons du jeu.</p><p>Lancez le dé pour une surprise ou reprenez depuis le début avec la flèche circulaire.</p><p>Téléchargez votre merci en image ou en GIF animé pour l’envoyer à la personne de votre choix.</p>';dlg.showModal()}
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
let a=document.createElement('canvas'),w=a.width=anim?640:1920,h=a.height=w/2,c=a.getContext('2d',{willReadFrequently:anim}),blob
if(!anim){render(c,time,true);blob=await new Promise(r=>a.toBlob(r))}
else{
let dim=[w&255,w>>8,h&255,h>>8],head=[71,73,70,56,57,97,...dim,247,0,0]
for(let i=0;i<256;i++)head.push(Math.round(Math.floor(i/36)*42.5),Math.floor(i/6)%6*51,i%6*51)
let parts=[new Uint8Array([...head,33,255,11,...Array.from('NETSCAPE2.0',x=>x.charCodeAt(0)),3,1,0,0,0])]
for(let i=0;i<36;i++){render(c,i*PI/18,true);parts.push(new Uint8Array([33,249,4,0,10,0,0,0,44,0,0,0,0,...dim,0]),gifFrame(c.getImageData(0,0,w,h).data));await new Promise(r=>setTimeout(r,0))}
blob=new Blob([...parts,new Uint8Array([59])],{type:'image/gif'})}
let link=document.createElement('a');link.download='merci.'+(anim?'gif':'png');link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
$('#download').onclick=()=>{content.innerHTML='<h2>Votre merci</h2><button class="primary">Image PNG</button><button class="primary">GIF animé</button>';content.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{let label=b.textContent;b.disabled=true;b.textContent='Création…';try{await exportFile(!!i);b.textContent=label;dlg.close()}catch{b.textContent='Réessayer'}finally{b.disabled=false}});dlg.showModal()}
