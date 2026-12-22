// The strokes depend only on the dates in the journal. No private words are painted.
const lake=new Image()
lake.src='lake.webp'
const daysFor=y=>Object.keys(data.days).filter(k=>k.startsWith(y+'-')&&k<=today&&data.days[k].drink!=null).sort()
const clearDays=y=>daysFor(y).filter(k=>data.days[k].drink===0)
const season=m=>['Winter','Spring','Summer','Autumn'][Math.floor((m%12)/3)]
function painting(y,night=false){
const canvas=document.createElement('canvas')
canvas.width=1536;canvas.height=1024
const c=canvas.getContext('2d'),days=clearDays(y),n=days.length
const m=y===year?+today.slice(5,7):12
c.drawImage(lake,0,0,1536,1024)
c.fillStyle=['#869cb01c','#f9b8ac12','#9bb38316','#bd783623'][Math.floor((m%12)/3)]
c.fillRect(0,0,1536,1024)
const ink='#343835'
function line(x,y,u,v,a,b,w,color=ink){
c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function leaf(x,y,dx,dy,w,color){
c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.55-w,y+dy*.25,x+dx,y+dy)
c.quadraticCurveTo(x+dx*.52+w,y+dy*.24,x,y);c.fillStyle=color;c.fill()
}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
function flower(x,y,r,color){
c.save();c.translate(x,y);c.rotate(x)
for(let j=0;j<5;j++){c.rotate(1.257);dot(0,-r*.58,r*.47,color)}
dot(0,0,r*.25,'#90432e');dot(1,0,r*.105,'#f7db94');c.restore()
}

if(n){
for(let j=0;j<3;j++){
const h=(300+130*j)*Math.min(1,n/(15+35*j)),x=45+j*55,s=(j-1)*.27-.08
for(let i=1;i<=6;i++){
let u=x+s*i*h/6,v=1028-h*i/6
line(u-s*h/6,v+h/6,u-s*h/12,v+h/12,u,v+2,12-i,'#334840ae')
line(u-8,v,u,v+3,u+8,v,2)
if(i>=3&&n>j*10){
let l=(i%2?-1:1)*Math.min(1,h/290)
line(u,v,u+l*63,v-55,u+l*115,v-48,2)
for(let a=1;a<7;a++)leaf(u+l*16*a,v-15-6*a,l*(20+a*5),l*(a%2?60:-38),6,'#233f34ac')
}
}
}
}
if(n>=3){
const end=Math.min(1,(n+8)/80)
c.save();c.translate(1540,125);c.scale(end,end)
for(let j=0;j<7;j++){
let x=-j*94,v=Math.sin(j*1.3)*35-5*j
line(x,v,x-50,v+12,x-94,Math.sin((j+1)*1.3)*35-5*(j+1),17-2.3*j)
for(let a of [-1,1])line(x,v,x-66,v+a*22,x-132,v+a*(53+j*4),4-j*.45)
}
c.restore()
}
for(let j=0;j<Math.min(n,80);j++){
const t=j/80,x=800+130*Math.sin(t*6)-200*t,v=825+t*199
line(x-10-t*85,v,x,v+4,x+38+t*95,v,2+j%3,'#627c7f55')
line(x-25,v-2,x+10,v,x+70,v-2,2,'#fffcf3')
}
days.forEach((k,i)=>{
let seed=Number(k.replaceAll('-',''))*97331%2147483647
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const color=['#fffefaed','#e29787dd','#b64032de','#cd762edb'][Math.floor((Number(k.slice(5,7))%12)/3)]
if(i<5||i%3===0){
let x=rand()*510,v=1030-rand()*30
for(let j=0;j<7;j++)leaf(x,v,rand()*120-60,-rand()*125-30,3+rand()*2,'#374d40ab')
flower(x,v-43-rand()*62,6+rand()*6,color)
}
if(i>=2&&i%3!==0){
const j=Math.floor(rand()*7),a=rand()>.5?1:-1,t=.24+.76*rand(),scale=Math.min(1,(n+8)/80)
const x=1540-(j*94+132*t)*scale,v=125+(Math.sin(j*1.3)*35-5*j+a*(53+j*4)*t)*scale
flower(x,v,5+rand()*9,color)
}
if(i%24===6){
let x=423+rand()*390,v=322+rand()*134
for(let a of [-1,1])line(x,v,x+a*7,v-10,x+a*17,v-7,2)
}
})
if(n>0)flower(1410,286,12,'#cc6353')
if(night){
c.fillStyle='#142942a8';c.fillRect(0,0,1536,1024)
let g=c.createRadialGradient(1056,335,52,1056,335,188)
g.addColorStop(0,'#fff9db9e');g.addColorStop(1,'#fff9db00')
c.fillStyle=g;c.fillRect(800,100,500,500);dot(1056,335,56,'#fff9dd')
}
return canvas
}
let paintKey=''
function paintHome(){
if(locked||!lake.naturalWidth||page)return
const night=new Date().getHours()>=18||new Date().getHours()<5
const stamp=[today,night,...clearDays(year)].join('|')
if(stamp!==paintKey||!$('#art').firstChild){
 $('#art').replaceChildren(painting(year,night))
 paintKey=stamp
}
document.body.classList.toggle('night',night)
}
lake.onload=()=>{if(typeof paintReady!=='undefined')paintHome()}
// The garden is an independent, cumulative drawing. Every mark has a stable seed.
function scrollArt(y,total,scale=2,inspect){
const sheet=document.createElement('canvas')
sheet.width=900*scale;sheet.height=1100*scale
const g=sheet.getContext('2d')
g.scale(scale,scale)
g.lineCap='round';g.lineJoin='round'
let seed=y
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const ink='#202f30',black='#172426',cream='#fff6de',red='#b5371d'
function fill(path,col){g.fillStyle=col;g.fill(new Path2D(path))}
function stroke(path,col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(path))}
function circle(x,z,size,col){g.beginPath();g.arc(x,z,size,0,7);g.fillStyle=col;g.fill()}
function grad(top,end,a,b){let l=g.createLinearGradient(0,top,0,end);l.addColorStop(0,a);l.addColorStop(1,b);return l}
function pass(a,b,draw){
 for(let i=a;i<=Math.min(total,b);i++){
 seed=(Math.imul(y,7757)+Math.imul(i,603757))>>>0;r();r()
 g.save();draw(i-a,i);g.restore()
 if(inspect)inspect(i,sheet)
 }
}
function wash(x,z,w,h,col){
 g.save();g.translate(x,z);g.scale(w,h)
 let q=g.createRadialGradient(0,0,0,0,0,1)
 q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');circle(0,0,1,q);g.restore()
}
function hill(x,z,w,h,col){
 let p='M'+(x-w)+' '+(z+h),j=0
 for(let i=-1;i<=1;i+=.012){
 j=j*.86+(r()-.5)*.09
 let v=z+h*(Math.pow(Math.abs(i),.72)+j+.045*Math.sin(14*i))
 p+=' L'+(x+w*i)+' '+v
 }
 fill(p+' L'+(x+w)+' '+(z+1.35*h)+' H'+(x-w)+' Z',grad(z,z+h*1.08,col,'#9daba300'))
}
function twig(x,z,dx,dz,w,col){
 fill('M'+x+' '+z+' q'+(dx*.42-w)+' '+(dz*.64-w)+' '+dx+' '+dz+' q'+(-dx*.54+w)+' '+(-dz*.31+w)+' '+(-dx)+' '+(-dz),col)
}
function pine(x,z,h,col){
 let sl=(r()-.5)*h*.1
 twig(x,z,sl,-h,h*.019,col)
 for(let b=1;b<26;b++){
 let t=b/31,u=x+sl*(1-t),v=z-h*(1-t),dir=b%2?1:-1
 let dx=h*dir*(.035+t*.19)*(.6+r()*.65)
 twig(u,v,dx,Math.abs(dx)*.44,h*.014,col)
 for(let j=0;j<10;j++){
 let q=r();twig(u+dx*q,v+Math.abs(dx)*.44*q,h*(r()-.35)*.064*dir,h*(r()-.64)*.094,h*.012,col)
 }
 }
}
function stone(x,z,w,h,col){
 let p='M'+(x-w)+' '+z
 for(let i=0;i<=28;i++){
 let a=i/28*Math.PI
 p+=' L'+(x-w*Math.cos(a))+' '+(z-h*Math.pow(Math.sin(a),.61)*(.84+r()*.18))
 }
 for(let i=0;i<=20;i++)p+=' L'+(x+w-i*w*.1)+' '+(z-h*(r()*.09+.04*Math.sin(i*.7)))
 fill(p,col)
 g.save();g.clip(new Path2D(p))
 for(let i=0;i<45;i++)twig(x+(r()*2-1)*w,z-r()*h,w*.37,-h*.47,w*.04,i%3?'#ffffff17':'#030f142c')
 g.restore()
}
function leaf(x,z,s,col){
 g.save();g.translate(x,z);g.rotate(r()*6.28);g.scale(s,s)
 fill('M0 0L-1 .08L-.45 -.2L-.85 -.76L-.21 -.43L0 -1.42L.19 -.46L.84 -.89L.48 -.22L1 .02L.3 .12L.4 .39L0 .18L-.5 .35L-.28 .12Z',col)
 stroke('M0 -.6L0 .52','#62261b66',.048);g.restore()
}
// Warm paper with hand-laid fibers.
g.fillStyle='#f6eddc';g.fillRect(0,0,900,1100)
for(let i=0;i<120;i++)wash(900*r(),1100*r(),160,115,i%2?'#c6a66910':'#fffdf633')
for(let i=0;i<17500;i++){
 let x=r()*900,z=r()*1100
 stroke('M'+x+' '+z+' l'+(r()*8-4)+' '+(r()*4-2),i%2?'#6f502015':'#ffffff65',r()*.92)
}
if(inspect)inspect(0,sheet)
pass(1,7,i=>{
 const [x,z]=[[310,276],[235,312],[404,324],[100,275],[573,236],[773,193],[484,384]][i]
 hill(x,z,140+50*r(),135+72*r(),'#6377783b')
})
pass(8,20,i=>{
 let x=i*76
 hill(x,290+100*Math.sin(i*.8)+r()*60,90+r()*95,190+r()*120,'#52697155')
})
pass(21,30,i=>{
 let x=10+i*98
 hill(x,439+r()*92,115+r()*90,128+r()*85,'#405e6373')
})
// Vertical rock washes on either side of the falls.
pass(31,52,i=>{
 let x=i<11?i*23:338+(i-11)*22,z=320+Math.sin(i*.73)*49+r()*55
 if(i>=11)z+=45
 let w=37+r()*36
 let p='M'+x+' '+z
 for(let k=1;k<=17;k++)p+=' L'+(x+w*k/17)+' '+(z-18*Math.sin(Math.PI*k/17)+r()*13)
 p+=' l-4 59 11 21 -14 37 8 27 -5 125 14 75 -86 0 -7 -124 8 -71 -9 -46 11 -23Z'
 fill(p,grad(z,710,i%3?'#526366a1':'#3d5356a3','#85939400'))
 for(let j=0;j<30;j++)twig(x+r()*w,z+r()*50,r()*21-15,65+180*r(),r()*4,'#25343819')
})
pass(53,60,i=>{
 let x=251+i*13,z=385+8*r()
 for(let j=0;j<9;j++){
 let a=x+r()*15
 stroke('M'+a+' '+z+' q-4 25 0 47 t-2 91 l'+(r()*32-16)+' '+(125+r()*52),grad(z,708,j%3?'#fffbedba':'#849b9f4f','#f7f7ec44'),1+r()*5)
 }
 wash(x,684,94,58,'#fffdf49c');wash(x,395,58,27,'#f6f5ea99')
})
pass(61,83,i=>{
 let x=i<12?i*20+5:394+(i-12)*15
 pine(x,392+Math.sin(i*.78)*40+(i<12?0:45),32+r()*72,'#344949ab')
})
pass(84,98,i=>{
 let x=i<7?i*29:521+(i-7)*57
 hill(x,505+r()*62,110,195,'#304948bc')
 for(let j=0;j<6;j++)pine(x+r()*64,584+65*r(),50+r()*100,'#28444388')
})
pass(99,114,i=>{
 let z=679+i*27
 wash(410,z,560,72,'#47757533')
 for(let j=0;j<30;j++){
 let x=r()*870,v=z+r()*32
 twig(x,v,15+r()*130,r()*2,1+r()*1.5,j%3?'#47676b60':'#fff9e0ce')
 }
})
pass(115,130,i=>{
 let x=478+i*30,z=507+Math.sin(i*.42)*23
 stone(x,z+100,62+r()*42,128+48*r(),'#354746')
 for(let j=0;j<6;j++)stone(x+(r()-.5)*85,z+114*r(),31*r()+6,9+18*r(),'#556056')
})
pass(131,150,i=>{
 let right=i>=10,x=right?865-r()*259:r()*197
 let z=625+r()*104
 stone(x,z,55+r()*98,45+109*r(),right?'#283738':'#35494b')
 pine(x,z-40,95+135*r(),right?'#233634':'#253e3d')
})
// A five-storey sanctuary.
pass(151,175,i=>{
 let level=Math.floor(i/5),part=i%5
 g.translate(664,462-level*52);g.scale(1-level*.095,1)
 if(part===0){fill('M-68 -42H68V6H-68Z','#653829');fill('M-60 -40H60V0H-60Z','#d69e5a')}
 if(part===1){
 for(let x=-60;x<=60;x+=6)stroke('M'+x+' -40V2',ink,x%24?1.5:6)
 stroke('M-73 -30H73 M-68 -7H68',black,6)
 }
 if(part===2){
 fill('M-118 -58Q-96 -40 -44 -56L0 -83L44 -56Q96 -40 118 -58L94 -31H-94Z',black)
 fill('M-117 -56Q-67 -35 0 -78Q67 -35 117 -56Q73 -23 0 -48Q-73 -23 -117 -56','#4c5856')
 }
 if(part===3){
 for(let x=-90;x<=90;x+=6)stroke('M'+(x*.25)+' -65 Q'+x*.55+' -43 '+x+' -41','#dac8a856',1.3)
 stroke('M-116 -56Q-84 -34 0 -49Q84 -34 116 -56','#cea35d',2.4)
 }
 if(part===4){
 stroke('M-82 0H82 M-80 -13H80',red,4)
 for(let x=-80;x<=80;x+=16)stroke('M'+x+' -17V0',red,3)
 stroke('M-86 5H86',black,6)
 }
})
pass(176,176,()=>{
 stroke('M664 179V83',black,3)
 for(let i=0;i<9;i++)stroke('M'+(658-i*.7)+' '+(113+i*6)+' h'+(12+i*1.4),ink,3)
 circle(664,101,5,'#ba8445');circle(664,171,11,black)
})
pass(177,194,i=>{
 let x=500+i*24
 stone(x,499+r()*21,32+r()*45,18+r()*34,i%2?'#384038':'#273b37')
 if(i<5||i>=11)pine(x,485,54+r()*128,ink)
})
// The arch is fitted from both banks.
pass(195,214,i=>{
 let a=i/20,b=(i+1)/20
 function path(h){let s=''
 for(let j=0;j<=8;j++){let u=a+(b-a)*j/8;s+=(j?'L':'M')+(90+710*u)+' '+(847-494*u*(1-u)+h)}
 return s}
 stroke(path(9),black,23);stroke(path(1),'#89341c',13);stroke(path(-4),'#d8844c',3)
})
pass(215,234,i=>{
 let t=i/20,x=90+710*t,z=847-494*t*(1-t),dz=494*(t*.1-.0475)
 stroke('M'+x+' '+z+'v-42',ink,8)
 stroke('M'+x+' '+z+'v-42',red,5)
 circle(x,z-42,4,'#b67735')
 for(let o of [-16,-31]){
 stroke('M'+x+' '+(z+o)+'l35.5 '+dz,black,6)
 stroke('M'+x+' '+(z+o-1)+'l35.5 '+dz,'#b63722',4)
 }
})
pass(235,253,i=>{
 if(i===0){stone(880,1070,245,231,ink);stone(88,1100,233,236,black)}
 let x=i%2?65+r()*164:710+r()*151,z=810+i*17
 stone(x,z,85+r()*112,45+124*r(),i%2?'#293936':'#243334')
 for(let j=0;j<32;j++)twig(x+r()*95,z-47,r()*62-31,-18-r()*88,2.3,'#566048ba')
})

pass(254,257,i=>{
 const paths=[
 'M-16 589Q83 487 39 389L70 274Q70 190 163 133L67 184L35 266Q-5 370 -16 380Z',
 'M-6 263Q57 135 180 131L345 43L185 112Q58 93 -8 183Z',
 'M90 148Q201 129 281 191L386 165L284 175L209 131Z',
 'M65 246Q113 205 187 261L292 278L191 245Q137 196 69 218Z']
 fill(paths[i],black)
})
function canopy(i){
 const anchors=[[25,99],[119,70],[210,86],[309,41],[409,25],[336,167],[249,159],[122,194],[39,239],[202,261],[267,281],[62,350],[34,428],[835,557],[748,584],[826,620],[689,625],[114,758],[49,694],[795,924],[101,975],[818,1015]]
 let [x,z]=anchors[i%anchors.length]
 x+=r()*55-29;z+=r()*35-17
 let palette=['#93261a','#b43519','#bc5224','#e7a342','#7c2a18','#d66121']
 let base=palette[Math.floor(r()*6)]
 for(let j=0;j<5;j++){
 let a=x+r()*126-63,b=z+r()*72-36
 stroke('M'+x+' '+(z+22)+' Q'+(x-10)+' '+z+' '+a+' '+b,ink,1.5)
 for(let k=0;k<12;k++)leaf(a+r()*50-25,b+r()*31-15,4+r()*10,(r()>.25?base:palette[Math.floor(r()*6)])+'ce')
 }
}
pass(258,301,canopy)
pass(302,313,i=>{
 let x=312+i*15+10*r(),z=96+Math.sin(i*.42)*30+r()*19
 g.translate(x,z);g.rotate(r()*.7-.35)
 fill('M-16 -6Q-6 -7 0 0 Q6 -10 17 -8Q7 -6 0 4Q-6 -4 -16 -6',ink)
})
pass(314,324,i=>{
 let x=298+i*28,z=854+145*Math.sin(i/10*Math.PI)
 for(let j=0;j<33;j++)twig(x+r()*35,z+r()*85-38,20+r()*60,0,r()*2.9,j%3?'#fffbecce':'#b3753c88')
})
pass(325,352,i=>{
 let x=210+r()*435,z=794+295*r()
 leaf(x,z,9+r()*9,i%3?'#b43718':'#d68a30')
 stroke('M'+(x-15)+' '+(z+7)+'q20 2 42 -1','#62392088',1.8)
})
pass(353,359,i=>{
 let x=462+i*19,z=116+Math.cos(i*1.04)*64
 for(let j=0;j<32;j++)circle(x+r()*37,z+r()*29,.7+r()*2,'#ba883888')
})
pass(360,360,()=>{
 circle(527,117,45,'#cea14aeb')
 for(let j=0;j<1200;j++) {
 let a=r()*6.29,b=r()*44;circle(527+b*Math.cos(a),117+b*Math.sin(a),r()*1.5,'#faf0b32f')
 }
})
pass(361,361,()=>fill('M422 716L429 676L437 668L449 678L454 714L442 712L438 725L433 725L432 714Z',black))
pass(362,362,()=>{circle(438,666,9,black);stroke('M429 701L453 637',ink,3);stroke('M429 681L445 695',cream,4)})
pass(363,363,()=>fill('M404 631Q458 605 492 665Q458 665 404 631',red))
pass(364,364,()=>{
 for(let j=0;j<12;j++)stroke('M454 627L'+(405+j*7.8)+' '+(631+j*3.2),'#f4af57bd',1.4)
 stroke('M454 629l3 -6',black,3)
 for(let i=0;i<14;i++)leaf(375+r()*190,501+r()*123,r()*6+6,red)
})
pass(365,365,()=>{
 g.translate(785,971);g.rotate(.033)
 fill('M0 2L63 0L65 69L1 68Z','#b83c22')
 stroke('M6 7H57V62H6Z M26 15L34 20M21 26H33V54H26M12 34H22Q21 44 12 50M50 27L38 35L52 50',cream,3)
 for(let i=0;i<160;i++)circle(r()*65,r()*69,r()*1.3,'#f9eee492')
})
return sheet
}
function garden(y){
const n=clearDays(y).length
show('My garden · '+y,'<h2>'+(n===0?'A blank page':n>=365?'The final seal':'A work in progress')+'</h2><div id="print"></div><p>'+n+' alcohol-free day'+(n===1?'':'s')+'</p><p class="sub">'+(n===0?'Your first alcohol-free day will leave the first trace of ink.':n>=365?'Your painting is complete.':'Each alcohol-free day adds to the scene. A day with a drink leaves it as it is.')+'</p><div id="saveArt"></div>')
modal.className='wide scrollView'
const image=new Image()
image.alt=n?'My garden in '+y:'Blank textured paper'
const canvas=scrollArt(y,n)
try{image.src=canvas.toDataURL('image/png')}
catch(error){
 if(error.name!=='SecurityError')throw error
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label',image.alt)
 $('#print').replaceChildren(canvas)
 return
}
$('#print').replaceChildren(image)
if(!n)return
let anchor=document.createElement('a')
anchor.href=image.src;anchor.download='Tend-'+y+'.png';anchor.textContent='Download painting';anchor.className='primary'
$('#saveArt').replaceChildren(anchor)
$('#saveArt').insertAdjacentHTML('beforeend','<p class="sub">On iPhone, you can also press and hold the image to save it to Photos.</p>')
}
