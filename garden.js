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
function garden(y){
show('My garden · '+y,'<h2>'+season(y===year?date(today).getMonth()+1:12)+' by the lake</h2><div id="print"></div><p>'+clearDays(y).length+' alcohol-free day'+(clearDays(y).length===1?'':'s')+'. Each adds a brushstroke. A drinking day leaves the garden untouched.</p><p class="sub">The season sets the light. Each blossom keeps the color of the season you grew it in.</p>'+'<div id="saveArt"></div>')
modal.className='wide'
function displayArt(){
if(!$('#print')||!modal.open||locked)return
const image=new Image()
image.alt='My garden in '+y
const canvas=painting(y)
try{image.src=canvas.toDataURL('image/png')}
catch(error){
 // Browsers may prevent exporting an image opened from a local file.
 if(error.name!=='SecurityError')throw error
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label',image.alt)
 $('#print').replaceChildren(canvas)
 $('#saveArt').textContent='Your browser allows viewing this local painting. To download it, open Tend from its website.'
 return
}
$('#print').replaceChildren(image)
let anchor=document.createElement('a')
anchor.href=image.src;anchor.download='Tend-'+y+'.png';anchor.textContent='Download painting';anchor.className='primary'
$('#saveArt').replaceChildren(anchor)
$('#saveArt').insertAdjacentHTML('beforeend','<p class="sub">On iPhone, you can also press and hold the image to save it to Photos.</p>')
}
if(lake.naturalWidth)displayArt()
else lake.decode().then(displayArt)
}
