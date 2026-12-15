let sound='Quiet',ambient=[],bellLoop,sessionActive=false
function hush(){
clearInterval(bellLoop)
ambient.forEach(node=>{try{node.stop()}catch{}})
ambient=[]
}
function finishSession(){
hush();clearInterval(timer);sessionActive=false;sound='Quiet'
}
function soundscape(name){
hush();sound=name
if(sound==='Quiet')return
try{
audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()
if(name==='Temple bells'){ring();bellLoop=setInterval(ring,26000);return}
function tone(f){
let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
o.frequency.value=f;g.gain.setValueAtTime(.023,t);g.gain.exponentialRampToValueAtTime(.0001,t+.48)
o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.51)
}
if(name==='Bamboo'){
const knock=()=>{let f=440+Math.random()*200;tone(f);tone(f*1.53)}
knock();bellLoop=setInterval(knock,4500);return
}
let source=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate),a=buf.getChannelData(0)
let last=0
for(let i=0;i<a.length;i++){
const noise=Math.random()*2-1;last=(last+.12*noise)/1.12
a[i]=name==='Rain'?noise*.038*(1+.12*Math.sin(12*Math.PI*i/a.length)):last*.2
}
source.buffer=buf;source.loop=true
let filter=audio.createBiquadFilter();filter.frequency.value=name==='Rain'?5500:1350
source.connect(filter);filter.connect(audio.destination);source.start();ambient.push(source)
if(name==='Stream')bellLoop=setInterval(()=>tone(630+Math.random()*380),1700)
}catch{hush();toast('Audio unavailable. You can continue in silence.')}
}
function immerse(title,body){
show(title,'<section class="sanctum">'+body+'</section><label class="sound">Soundscape <select onchange="soundscape(this.value)">'+['Quiet','Rain','Bamboo','Stream','Temple bells'].map(s=>'<option '+(sound===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label>')
modal.className='retreat'
}
function pause(){
if(!sessionActive){sessionActive=true;ring()}
const notes=letterList(true)
immerse('Here with you','<h2>Just sit here for a moment.</h2><p>You can leave the rest of the year alone. Take one easy breath.</p><blockquote>'+esc(data.why)+'</blockquote>'+
(notes?'<details><summary>Read a letter from my morning self</summary>'+notes+'</details>':'')+
row('Three breaths · 30 seconds','sit(30)')+row('Ride the wave · 90 seconds','sit(90)')+row('RAIN · 5 minutes','sit(300,"rain")'.replace('"rain"',"'rain'"))+
row('Remember why · 1 minute','sit(60,\'why\')')+
'<form class="row" onsubmit="event.preventDefault();sit(Number(this.elements.mins.value)*60)"><label>Quiet sitting <input name="mins" aria-label="Minutes" type="number" min="1" max="120" value="5" required> min</label><button class="outline">Begin</button></form>'+
row('Delay the decision · 15 minutes',"sit(900,'delay')")+row('Check in with the urge','after()'))
}
const rainSteps=[['Recognize','Name what’s here. “I’m noticing an urge.” What feeling comes with it?'],['Allow','Let the feeling be here for a breath. You can allow it without acting on it.'],['Investigate','Where is it strongest? What would help you right now? Food, rest, a little company?'],['Nurture','Offer yourself the words you would give a friend. “This is hard. I’m here with you.”']]
function after(){
immerse('Check in with yourself','<h2>How is the urge now?</h2><p>It’s okay if it’s still here. Choose one small next step.</p><blockquote>'+esc(data.plan)+'</blockquote>'+
(locked?'':row('It passed without a drink · Log it','passed()'))+row('Stay a little longer','pause()')+row('Return without logging','modal.close()'))
}
function passed(){
if(locked)return
const d=data.days[today]??={};d.passed=(d.passed||0)+1
commit()
}
function sit(seconds,kind=seconds===90?'wave':'silent',onFinish){
if(!sessionActive)ring()
sessionActive=true
let name={wave:'Ride the wave',silent:'Quiet sitting',delay:'Delay the decision',why:'Remember why',rain:'RAIN'}[kind]
if(seconds===30)name='Three breaths'
immerse(name,'<div class="center"><div class="orb"></div><h2 id="time"></h2><h3 id="step"></h3><p id="cue"></p><p class="sub">'+(kind==='rain'?'Based on Tara Brach’s RAIN. ':'')+'Keep this screen awake for the closing bell.</p>'+btn('Finish early',onFinish?'':'after()','outline')+btn('Choose another practice','pause()','link')+'</div>')
if(onFinish)modal.querySelector('.outline').onclick=onFinish
const end=Date.now()+seconds*1000
function tick(){
let left=Math.ceil((end-Date.now())/1000)
if(left<=0){
 clearInterval(timer)
 if(kind==='silent'&&!locked){
 const log=data.sitting??={};log[today]=(log[today]||0)+seconds;save()
 }
 ring()
 if(onFinish)onFinish()
 else if(kind==='silent'){finishSession();show('Quiet sitting','<h2>A moment of stillness.</h2>'+btn('Done','modal.close()','primary')+row('Check in with an urge','after()'))}
 else after()
 return
}
let elapsed=seconds-left
$('#time').textContent=Math.floor(left/60)+':'+pad(left%60)
let cue='Sit easily. When attention wanders, return to the feeling of breathing.',step=''
if(seconds===30){step='Breath '+(1+Math.floor(elapsed/10));cue=elapsed%10<4?'Breathe in gently, at your own pace.':'Let the breath go without forcing it.'}
if(onFinish)cue=$('#cue').textContent||cue
if(kind==='wave')cue=['Feel the support beneath your feet.','Notice the urge in your body. Is there warmth, pressure or movement?','Watch for small changes. Let the wave move at its own pace.','Open your attention to the whole room. Choose one kind next step.'][Math.floor(elapsed/23)]
if(kind==='rain')[step,cue]=rainSteps[Math.floor(elapsed/75)]
if(kind==='why')cue=elapsed<30?data.why:data.plan
if(kind==='delay')cue=elapsed<300?'Put a little distance between you and the drink. Pour a glass of water.':elapsed<600?'Step outside or change rooms. What can you see, hear and feel?':data.plan
$('#step').textContent=step;$('#cue').textContent=cue
}
tick();timer=setInterval(tick,250)
}
