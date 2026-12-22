'use strict'
;(()=>{
const $=s=>document.querySelector(s),{places,puzzles,range}=StillLife
const view=$('#view'),world=$('#world'),air=$('#air'),sky=$('#sky'),dialog=$('dialog'),pin=$('#pin')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const key='tend.still-life.v1'
const icons={
 exit:'M15 5l-7 7 7 7',
 audio:'M4 10h4l5-5v14l-5-5H4zM16 9q3 3 0 6M19 6q6 6 0 12',
 silent:'M4 10h4l5-5v14l-5-5H4zM17 10l5 5m0-5-5 5',
 left:'M5 10C9 6 22 7 22 13c0 5-11 6-17 3M9 5l-5 5 6 2',
 right:'M19 10C15 6 2 7 2 13c0 5 11 6 17 3M15 5l5 5-6 2',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6M10 7v6',
 minus:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6',
 atlas:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 quiet:'M2 12q10-14 20 0-10 14-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 close:'M6 6l12 12M18 6L6 18',
 next:'M4 12h16m-6-6 6 6-6 6',
 undo:'M9 5l-6 5 6 5M3 10h10a6 6 0 0 1 0 12',
 hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 reset:'M4 12a8 8 0 1 0 2-5L3 10M3 4v6h6',
 check:'M4 12l5 5L20 6'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
for(let b of document.querySelectorAll('[data-do]'))if(icons[b.dataset.do])b.innerHTML=icon(b.dataset.do)
let saveFailed=false,timer
function notify(t){clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',3600)}
let book={place:0,steps:[0,0,0,0,0],moves:{}}
try{
 let v=JSON.parse(localStorage.getItem(key))
 if(v&&Number.isInteger(v.place)&&places[v.place]&&Array.isArray(v.steps)&&v.steps.length===5&&v.steps.every(x=>Number.isInteger(x)&&x>=0&&x<=3)){
  book.place=v.place;book.steps=v.steps
  // Rebuild from legal button presses. Never interpolate stored strings into a board.
  for(let j=0;j<5;j++){
   let n=j*3+v.steps[j],inputs=v.moves?.[n]
   if(v.steps[j]===3||!Array.isArray(inputs))continue
   let puz=puzzles[n],states=[puz.initial]
   for(let i of inputs){
    if(!Number.isInteger(i)||i<0||i>=[16,3,9,8,8,12,5,3,25,7,6,25,4,5,25][n])break
    let next=puz.move(states.at(-1),i)
    if(next===undefined||puz.win(next))break
    states.push(next)
   }
   book.moves[n]=inputs.slice(0,states.length-1)
  }
 }
}catch{notify('Local saves unavailable. Keep this window open.')}
function save(){
 try{localStorage.setItem(key,JSON.stringify(book))}
 catch{if(!saveFailed)notify('Couldn’t save here. Keep this window open.');saveFailed=true}
}
let restoredAt=-100
let p=book.place,step=book.steps[p],model,cam,a,b,zoom,drag,quiet=false,redraw=0,mode='',id=-1,history=[],presses=[],hint=0,replay=false
const defaults=[.48,.59,-.42,.59,-.62]
const colors=[
 ['#10282e','#436563','#d3a16f','#152f34','#ffd98b'],
 ['#101e34','#34475c','#739698','#102539','#d2f2ff'],
 ['#342638','#935561','#f2a964','#3e2938','#fff1ac'],
 ['#100f29','#372c59','#bd7767','#201b3d','#efdbff'],
 ['#102139','#395579','#94b3c0','#19344a','#e4f6ff']
]
function background(){
 let w=sky.width=Math.round(innerWidth*Math.min(2,devicePixelRatio)),h=sky.height=Math.round(innerHeight*Math.min(2,devicePixelRatio)),c=sky.getContext('2d')
 let [top,mid,lower,base,sun]=colors[p]
 let g=c.createLinearGradient(0,0,0,h)
 ;[0,.39,.62,.90].forEach((v,i)=>g.addColorStop(v,colors[p][i]))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 let seed=710+p
 let rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 let x=w*.72,y=h*.325,r=Math.min(w,h)*.075
 g=c.createRadialGradient(x,y,0,x,y,r*4)
 g.addColorStop(0,sun+'50');g.addColorStop(1,sun+'00')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle=sun+'a8';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 for(let i=0;i<300;i++){
  c.fillStyle='rgba(255,249,213,'+rnd()*(p===3 ? .83 : .33)+')'
  c.fillRect(w*rnd(),h*.58*rnd(),rnd()*2+1,rnd()*2+1)
 }
 for(let layer=0;layer<5;layer++){
  c.beginPath();c.moveTo(0,h)
  let dy=0
  for(let i=0;i<=w+4;i+=4){
   dy=.94*dy+(rnd()-.5)*h*.009
   let t=i/h+layer*4+p
   c.lineTo(i,h*(.5+.055*layer+.047*Math.sin(t*12)+.029*Math.cos(t*24)+.018*Math.sin(t*53))+dy)
  }
  c.lineTo(w,h);c.fillStyle=base+['25','36','44','55','77'][layer];c.fill()
 }
 g=c.createLinearGradient(0,h*.57,0,h)
 g.addColorStop(0,base+'00');g.addColorStop(1,base)
 c.fillStyle=g;c.fillRect(0,0,w,h)
}
function resetCamera(){a=defaults[p];b=.46;zoom=1;zoomIcon()}
function zoomIcon(){let el=$('[data-do=zoom]');el.innerHTML=icon(zoom>1?'minus':'zoom');el.setAttribute('aria-label',zoom>1?'Zoom out':'Zoom in')}
function render(){
 redraw=0
 let w=view.clientWidth,h=view.clientHeight
 if(!w||!h)return
 let scale=Math.min(drag?.moved ? .85 : Math.min(devicePixelRatio*1.23,2.5),(drag?.moved?370:1120)/Math.max(w,h))
 world.width=Math.round(w*scale);world.height=Math.round(h*scale)
 cam=model.render(world.getContext('2d'),a,b,zoom*(p===1 ? .9 : p===3 ? .96 : 1))
 air.width=world.width;air.height=world.height
 if(step<3){
  let [x,y]=cam.project(...model.markers[step])
  pin.style.left=Math.max(24,Math.min(w-24,x*w/world.width))+'px'
  pin.style.top=Math.max(24,Math.min(h-24,y*h/world.height))+'px'
 }
 weather(performance.now()/1000)
}
function schedule(){if(!redraw)redraw=requestAnimationFrame(render)}
function weather(t){
 if(!cam)return
 let c=air.getContext('2d'),w=air.width,h=air.height,{s,project,visible}=cam
 c.clearRect(0,0,w,h)
 if(motion.matches)t=1
 c.globalCompositeOperation='lighter'
 for(let [X,Y,Z,R,color] of model.lights){
  let [x,y,d]=project(X,Y,Z)
  if(!visible(x,y,d)&&R<1.8)continue
  let r=R*s,g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+color+',.42)');g.addColorStop(.34,'rgba('+color+',.18)');g.addColorStop(1,'rgba('+color+',0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 if(p===1&&step>=2){
  let [x,y]=project(-.67,4.7,-.74)
  let v=Math.cos(t*.54-a)
  c.beginPath();c.moveTo(x,y);c.lineTo(x+w*v*.55,y-s*.39);c.lineTo(x+w*v*.55,y+s*.52)
  c.fillStyle='#ffeaab27';c.fill()
 }
 for(let pt of model.mist){
  let [x,y]=project(...pt)
  for(let i=0;i<18;i++){
   let q=(t*.32+i/18)%1
   c.beginPath();c.arc(x+q*s*.26*Math.sin(q*7-t),y-q*s*1.47,s*(.028+q*.16),0,7)
   c.fillStyle='rgba(248,246,224,'+(.12*(1-q))+')';c.fill()
  }
 }
 if(step&&!motion.matches&&t-restoredAt<4){
  let u=(t-restoredAt)/4
  let [x,y]=project(...model.markers[step-1])
  for(let i=0;i<50;i++){
   let r=s*(.14+u*(2+i%6*.54)),angle=i*2.4+t*.27
   c.fillStyle='#ffdf87';c.globalAlpha=(1-u)*(.7+.26*Math.cos(6*t+i))
   c.beginPath();c.arc(x+r*Math.cos(angle),y+r*.64*Math.sin(angle)-u*s*1.8,s*.032,0,7);c.fill()
  }
 }
 const tint=colors[p][4]
 for(let i=0;i<(p===1?116:p===4?90:42);i++){
  let q=(i*.618+t*(p===1 ? .91 : .07)*(1+i%5*.27))%1
  let x=((i*.4137+(p===1?-.15*q:.026*Math.sin(t*.63+i*11))+1)%1)*w,y=(p===3?1-q:q)*h
  c.globalAlpha=Math.sin(Math.PI*q)*(.44+.32*Math.sin(t*1.9+i))
  c.fillStyle=tint;c.beginPath()
  if(p===1){c.strokeStyle=tint;c.lineWidth=.014*s;c.moveTo(x,y);c.lineTo(x+s*.071,y-s*.43);c.stroke()}
  else{c.ellipse(x,y,s*(p===2||p===0 ? .056 : .026),s*.023,t+i,0,7);c.fill()}
 }
 c.globalAlpha=1
}
let last=0
function tick(t){
 if(!document.hidden&&!motion.matches&&!dialog.open&&!drag&&t-last>40){weather(t/1000);last=t}
 requestAnimationFrame(tick)
}
function describe(){
 let complete=step===3,current=puzzles[p*3+step]
 $('#chapter').textContent='Place '+['I','II','III','IV','V'][p]+'   /   '+places[p][1]
 $('h1').textContent=places[p][0]
 $('#steps').innerHTML=range(3).map(i=>'<i class="'+(i<step?'done':i===step?'now':'')+'"></i>').join('')
 $('#steps').setAttribute('aria-label',step+' of 3 restored')
 pin.hidden=complete
 if(!complete)pin.setAttribute('aria-label','Inspect '+current.title)
 $('#action').innerHTML=(complete?(book.steps.every(x=>x===3)?'The five places': 'Next place'):(book.moves[p*3+step]?.length?'Resume':'Inspect')+' · '+current.title)+icon('next')
 $('#caption').textContent=step?places[p][step+1]:'Drag to turn the scene. Tap the glint to look closer.'
}
function enter(i){
 p=book.place=i;step=book.steps[i];save()
 if(wind)wind.setTargetAtTime([620,1850,800,360,490][p],audio.currentTime,.8)
 bar=0;describe();resetCamera();background();model=miniature(p,step);schedule()
}
view.onpointerdown=e=>{
 if(e.target.closest('button'))return
 drag={x:e.clientX,y:e.clientY,a,b,id:e.pointerId};view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.abs(x)+Math.abs(y)<4)return
 drag.moved=true;a=drag.a-x*.012;b=Math.max(.15,Math.min(.88,drag.b+y*.007));schedule()
}
view.onlostpointercapture=view.onpointercancel=()=>{drag=null;schedule()}
window.addEventListener('resize',()=>{background();schedule()})
function modal(html){
 dialog.innerHTML='<button class="x" aria-label="Close" data-do="close">'+icon('close')+'</button>'+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('.x').focus({preventScroll:true})
}
// Ink silhouettes echo the five dioramas in the place picker.
const stamps=[
 'M2 30Q15 32 26 15H39Q49 31 63 30L58 35H6ZM12 37H18V52H12ZM46 37H52V52H46ZM22 37H42V52H22ZM6 54H58V57H6Z',
 'M19 55L25 27H39L45 55ZM21 25V22H43V25ZM25 20V13H39V20ZM21 11L32 3L43 11ZM2 20L21 15V18L2 26ZM62 20L43 15V18L62 26Z',
 'M9 45V24H36V17H43V24H55V45ZM13 28V37H21V28ZM25 28V37H33V28ZM37 28V37H45V28ZM4 47H60V51H4ZM6 22V19H32V22ZM38 14Q31 3 18 11Q29 12 38 14Z',
 'M8 54V36H49V54ZM8 33A21 21 0 0 1 50 33ZM30 24L55 3L61 11L35 29Z',
 'M2 12Q32 17 62 12L59 20H5ZM9 26H55V30H9ZM14 19H20V54H14ZM44 19H50V54H44ZM29 20H35V30H29Z'
]
function atlas(){
 mode='atlas'
 let total=book.steps.reduce((sum,k)=>sum+k,0)
 modal('<div class="caps">Still Life · '+total+' of 15</div><h2 id="title">'+(total===15?'All five awake':'Places')+'</h2><p>'+(total===15?'The light stays on in every window. Revisit any place, or play an old puzzle again.':'Visit in any order. Your unfinished puzzles stay here on this device.')+'</p>'+
 places.map(([name],i)=>'<button class="place" data-place="'+i+'"><svg class="stamp" viewBox="0 0 64 64" aria-hidden="true" style="color:'+colors[i][4]+'"><path fill-rule="evenodd" d="'+stamps[i]+'"/></svg>'+name+'<span>'+(book.steps[i]===3?icon('check'):book.steps[i]+' / 3')+'</span></button>').join('')+
 (step?'<div class="caps replay">Replay here</div>'+range(step).map(i=>'<button class="place" data-replay="'+(p*3+i)+'">'+puzzles[p*3+i].title+icon('reset')+'</button>').join(''):''))
}
function play(n,again=false){
 replay=again;id=n;mode='board';hint=0
 let puz=puzzles[id]
 presses=again?[]:(book.moves[n]||[]).slice()
 history=[puz.initial]
 for(let i of presses)history.push(puz.move(history.at(-1),i))
 modal('<div class="caps">'+(again?'Replay':places[p][0]+' · '+(n%3+1)+'/3')+'</div><h2 id="title">'+puz.title+'</h2><p>'+puz.task+'</p><div id="board"></div><div class="bar">'+
 ['undo','reset','hint'].map(k=>'<button data-do="'+k+'">'+icon(k)+k+'</button>').join('')+'</div><aside hidden></aside>')
 update()
}
function update(focus){
 if(!replay){book.moves[id]=presses;save();describe()}
 $('#board').innerHTML=puzzleBoard(id,history.at(-1))
 for(let k of ['undo','reset'])$('[data-do='+k+']').disabled=history.length<2
 if(focus!==undefined)document.querySelector('[data-move="'+focus+'"]')?.focus({preventScroll:true})
}
function move(i,keyboard){
 let puz=puzzles[id],s=puz.move(history.at(-1),i)
 if(s===undefined){
  $('.count').textContent=({1:'Choose a full or partly filled vessel, then one with room.',8:'Use a neighboring empty square or a station.',9:'Follow a dotted thread to the next star.',12:'Blocked. Try another direction.'})[id]||'Try a different move.'
  return
 }
 if(id===13)chime([262,294,330,392,440][i])
 if(!puz.win(s)){
  history.push(s);presses.push(i)
  update(keyboard?i:undefined);return
 }
 dialog.close();mode=''
 if(replay){notify('Solved again · '+puz.title)}
 else{
  delete book.moves[id]
  restoredAt=performance.now()/1000
  book.steps[p]++
  enter(p)
  if(step===3)notify(book.steps.every(x=>x===3)?'All five places restored':places[p][0]+' restored')
 }
 ;[392,494,587,784].forEach((v,j)=>chime(v,j*.17))
}
function showHint(){
 let el=$('aside')
 hint=(hint+1)%4
 el.hidden=!hint
 el.innerHTML=hint?puzzles[id].hints[hint-1]+'<button data-do="hint">'+['','Another hint','Show solution','Hide'][hint]+'</button>':''
 if(hint)el.scrollIntoView({block:'nearest'})
 else dialog.scrollTop=0
}
// Optional, synthesized sound. Noise bed, slow open fifths and a pentatonic bell.
let audio,mix,music,wind,sound=false,bar=0
const scores=[
 [392,494,587,659,494,392,330,294],
 [294,440,392,330,294,220,262,330],
 [330,392,494,440,392,294,330,262],
 [587,494,740,659,587,392,440,494],
 [262,294,330,392,440,392,330,294]
]
function phrase(){
 let tune=scores[p],i=bar++%8
 chime(tune[i]);chime(tune[(i+2)%8]/2,1.7)
 if(step===3)chime(tune[(i+1)%8],3.6)
}
function chime(f,delay=0){
 if(!sound||document.hidden)return
 let t=audio.currentTime+delay
 for(let m of [1,2.01,3.98]){
  let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f*m
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11/(m*m),t+.025);g.gain.exponentialRampToValueAtTime(.00001,t+3/m)
  o.connect(g);g.connect(mix);o.start(t);o.stop(t+3.1/m)
 }
}
function toggle(){
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)()
   mix=audio.createGain();mix.connect(audio.destination);mix.gain.value=0
   let buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),arr=buf.getChannelData(0)
   for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
   let noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain()
   noise.buffer=buf;noise.loop=true;wind=filter.frequency;wind.value=[620,1850,800,360,490][p];g.gain.value=.088
   noise.connect(filter);filter.connect(g);g.connect(mix);noise.start()
   for(let f of [98,147,196.3]){
    let o=audio.createOscillator(),gain=audio.createGain()
    o.frequency.value=f;gain.gain.value=.016;o.connect(gain);gain.connect(mix);o.start()
   }
  }
  sound=!sound
  audio.resume().catch(()=>notify('Tap sound to retry audio.'))
  mix.gain.setTargetAtTime(sound ? .8 : 0,audio.currentTime,.08)
  clearInterval(music)
  if(sound){
   phrase()
   music=setInterval(phrase,7600)
  }
  let el=$('[data-do=audio]')
  el.innerHTML=icon(sound?'audio':'silent');el.setAttribute('aria-pressed',sound)
 }catch{notify('Sound isn’t available in this browser.')}
}
document.onvisibilitychange=()=>{if(audio&&sound)document.hidden?audio.suspend():audio.resume()}
function exit(){
 if(window.parent!==window&&window.name==='tend-game')window.parent.postMessage('still-life:exit',location.protocol==='file:'?'*':location.origin)
 else location.href='./index.html'
}
const actions={
 exit,atlas,audio:toggle,close:()=>dialog.close(),left:()=>{a+=.52;schedule()},right:()=>{a-=.52;schedule()},
 zoom:()=>{zoom=zoom>1?1:1.32;zoomIcon();schedule()},
 quiet:()=>{quiet=!quiet;document.body.classList.toggle('quiet',quiet);$(quiet?'#return':'[data-do=quiet]').focus()},
 play:()=>{
  if(step!==3)return play(p*3+step)
  let next=range(5).map(i=>(p+i+1)%5).find(i=>book.steps[i]!==3)
  if(next===undefined)atlas()
  else enter(next)
 },
 undo:()=>{if(history.length>1){history.pop();presses.pop();update()}},
 reset:()=>{history=[puzzles[id].initial];presses=[];update()},
 hint:showHint
}
document.onclick=e=>{
 let el=e.target.closest('button')
 if(!el)return
 let d=el.dataset
 if(d.move!==undefined)move(+d.move,e.detail===0)
 else if(d.place!==undefined){dialog.close();enter(+d.place)}
 else if(d.replay!==undefined)play(+d.replay,true)
 else actions[d.do]?.()
}
document.onkeydown=e=>{
 if(dialog.open){
  if(mode==='board'&&id===12&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
   e.preventDefault();move(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key))
  }
  return
 }
 if(e.key==='Escape')return quiet?actions.quiet():exit()
 if(e.key.startsWith('Arrow')){
  e.preventDefault()
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')a+=e.key==='ArrowLeft'?.28:-.28
  else b=Math.min(.88,Math.max(.15,b+(e.key==='ArrowUp'?.1:-.1)))
  schedule()
 }
}
$('[data-do=audio]').innerHTML=icon('silent')
$('[data-do=audio]').setAttribute('aria-pressed','false')
enter(p)
requestAnimationFrame(tick)
})()
