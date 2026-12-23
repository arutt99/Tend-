// Steady me: help with anxiety, a craving or both, and an optional rating before and after.
// Ratings live in data.steady[day] as {kind, before, after}. They never change data.days or the garden.
// Practice names are looked up by these permanent IDs.
const calmPractices={
exhale:['Longer breath out','2 minutes'],
release:['Tighten and let go','2 minutes'],
walk:['Take a walk','5 minutes'],
senses:['What’s around you','At your own pace'],
rain:['RAIN','5 minutes'],
puzzle:['Still Life','Puzzle game'],
wave:['Ride the urge','90 seconds'],
delay:['Delay the decision','15 minutes']
}
// aid is the current visit: what the help is for, the first rating and the entry just saved.
let aid={}
const calming=()=>aid.kind==='anxious'||aid.kind==='both'
function pause(){
 aid={};sessionActive=true
 immerse('Steady me',`<h2>What’s here right now?</h2>
 <div class="aid">${btn('I feel anxious',"helpWith('anxious')",'outline')}${btn('I want a drink',"helpWith('drink')",'outline')}${btn('Both',"helpWith('both')",'outline')}</div>
 ${row('Not sure · Just breathe with me',"helpWith('anxious');sit(120,'exhale')")}`)
}
function helpWith(kind){
 if(aid.kind!==kind)aid={kind}
 sessionActive=true
 if(kind==='drink')cravingHelp()
 else calmHelp()
}
function backHelp(){aid.kind?helpWith(aid.kind):pause()}
function ratings(action,selected){
 return `<div class="ratings" role="group" aria-label="Anxiety from 0 to 10">${Array.from({length:11},(_,n)=>`<button aria-pressed="${n===selected}" onclick="${action}(${n})">${n}</button>`).join('')}</div><div class="row sub ends"><span>0 · Calm</span><span>10 · Overwhelming</span></div>`
}
// Marks the choice in place so the list below doesn't jump.
function rateBefore(n){
 aid.before=aid.before===n?null:n
 modal.querySelectorAll('.ratings button').forEach((b,i)=>b.setAttribute('aria-pressed',i===aid.before))
}
function calmRow(kind,action){
 const [name,time]=calmPractices[kind],helped=locked?'':easedBy(kind)
 return row(`<span>${name}<span class="sub">${time}${helped?' · '+helped:''}</span></span>`,action)
}
// Today opens the anxiety page in one tap.
function calmDoor(){
 return `<button class="calmDoor" onclick="helpWith('anxious')">${icon('wave')}<span>Feeling anxious?<span class="sub">Come here for a few minutes.</span></span>${icon('chevron')}</button>`
}
function calmHelp(){
 const both=aid.kind==='both',helped=locked?'':easedBy('exhale')
 immerse(both?'Anxious and wanting a drink':'Anxious',`<h2>${both?'Start with the anxiety.':'Let’s take this slowly.'}</h2>
 <p>${both?'You don’t have to decide about the drink yet. See how you feel after a few minutes.':'You don’t have to make it go away, and there’s nothing to figure out first.'}</p>
 ${both&&!locked&&hasPlan()?'<div class="prompt"><small>My first step</small><p class="preserve">'+esc(data.plan)+'</p></div>':''}
 ${btn(icon('wave')+' Breathe with me · 2 min',"sit(120,'exhale')",'primary')}
 <p class="sub">${helped?helped+'. ':''}If closing your eyes or watching your breath makes it worse, walk or look around you instead.</p>
 ${locked?'':`<small>How strong is it? · Optional</small>${ratings('rateBefore',aid.before)}`}
 <section class="calmList"><small>It’s in my body</small>
 ${calmRow('release',"sit(120,'release')")}${calmRow('walk',"sit(300,'walk')")}</section>
 <section class="calmList"><small>My thoughts are racing</small>
 ${calmRow('senses','senses(0)')}${calmRow('puzzle','stillLife(true)')}${calmRow('rain',"sit(300,'rain')")}</section>
 ${both?`<section class="calmList"><small>The urge is strong</small>${calmRow('wave','sit(90)')}${calmRow('delay',"sit(900,'delay')")}${row('Check in with the urge','after()')}</section>${ownWords()}`:''}
 <details><summary>When to get more help</summary><p>Call 911 or your local emergency number for chest pain, trouble breathing or fainting, or for confusion or a seizure. If you drink often and have recently cut down or stopped, shaking, sweating or a racing heart can be withdrawal. Get medical care right away.</p><p>If you’re thinking about hurting yourself, or need to talk to someone now, call or text 988 in the US.</p><a href="tel:988">Call 988</a></details>`)
}
const senseSteps=[['Five things you can see','Name them out loud or in your head. Small, dull things count.'],['Four things you can feel','Your feet on the floor. The fabric on your arm. Touch something nearby if you like.'],['Three things you can hear','Start with the farthest sound.'],['Two things you can smell','If there’s nothing, think of two smells you like.'],['One slow breath','Then look around the room again. Take as long as you want.']]
function senses(i){
 const [title,cue]=senseSteps[i],last=i===senseSteps.length-1
 immerse(calmPractices.senses[0],`<div class="center"><h2 id="step">${title}</h2><p id="cue">${cue}</p>${btn(last?'Finish':'Next',last?"finishHelp('senses')":`senses(${i+1})`,'primary')}${btn('Choose another practice','backHelp()','link')}</div>`)
}
// Each cue takes the seconds elapsed and returns a heading and a line of text.
const releaseSteps=[['Hands','Make two fists.'],['Shoulders','Lift them toward your ears.'],['Face','Scrunch your eyes, nose and mouth.'],['Stomach','Pull it in.'],['Legs','Press your heels into the floor.'],['Feet','Curl your toes.']]
const walkSteps=[['Get moving','Stand up and walk, outside if you can. Pacing a room works too. Keep watching where you’re going.'],['Feel your feet','Heel, then toes. Go as fast or as slowly as you like.'],['Look far away','Find the most distant thing you can see.'],['Loosen up','Let your arms swing. Unclench your jaw.'],['Ease off','Slow down a little. What do you hear?']]
const calmRain=[['Recognize','Name what’s here. “I’m noticing anxiety.” Is there a particular worry, or is it mostly a feeling in your body?'],['Allow','You don’t have to like it or make it leave. See if it can be here for one breath.'],['Investigate','Where is it strongest? Chest, throat, stomach? What is it worried will happen?'],['Nurture','Put a hand there if that feels right. “This is hard. I’m here with you.”']]
const calmCues={
exhale:t=>[t%10<4?'Breathe in':'Slowly out',['Breathe in for four and out for six. Keep it gentle.','If you get lightheaded, go back to breathing normally.','Let your shoulders drop as the breath goes out.'][Math.floor(t/40)]],
release:t=>{const [part,cue]=releaseSteps[Math.floor(t/20)];return [part,t%20<6?cue+' Squeeze gently, and skip anything that hurts.':'Let go. Notice the difference.']},
walk:t=>walkSteps[Math.floor(t/60)],
rain:t=>(calming()?calmRain:rainSteps)[Math.floor(t/75)]
}
// Every practice started from Steady me ends here.
function finishHelp(kind){
 if(calming())steadied(kind)
 else after()
}
function steadied(kind){
 aid.practice=kind;aid.entry=null
 const ask=!locked&&aid.before!=null
 immerse('Check in with yourself',`<h2>${ask?'How strong is it now?':'You gave it a few minutes.'}</h2>${ask?ratings('rateAfter'):''}${afterRows()}`)
}
function afterRows(){
 return (aid.kind==='both'&&!locked?row('The urge passed without a drink · Log it','passed()'):'')+row('Try something else','tryAnother()')+row('Done','modal.close()')
}
function rateAfter(n){
 if(locked||aid.before==null)return
 if(aid.entry)aid.entry.after=n
 else{
  aid.entry={kind:aid.practice,before:aid.before,after:n}
  ;((data.steady??={})[today]??=[]).push(aid.entry)
 }
 save()
 const change=aid.before-n
 immerse('Check in with yourself',`<h2>${aid.before} → ${n}</h2><p>${change>0?'It eased some. Take a moment before you go back to things.':'It hasn’t eased yet, and that happens. You could try something different, or get some company.'}</p><small>Change your answer</small>${ratings('rateAfter',n)}${afterRows()}`)
}
function tryAnother(){
 if(aid.entry)aid.before=aid.entry.after
 aid.entry=null;backHelp()
}
const mean=list=>list.reduce((s,x)=>s+x,0)/list.length
function steadyEntries(fits){
 return Object.entries(data.steady||{}).filter(([k])=>editable(k)&&fits(k)).sort(([a],[b])=>b.localeCompare(a)).flatMap(([k,list])=>list.map((x,i)=>({...x,k,i})))
}
// Say a practice helps only after three tries, and keep practice-year entries out of 2027.
function easedBy(kind){
 const list=steadyEntries(k=>(k<'2027')===(today<'2027')).filter(x=>x.kind===kind)
 if(list.length<3)return ''
 const change=rounded(mean(list.map(x=>x.before-x.after)))
 return change>=1?`Eased by ${change} on average`:''
}
const practiceName=kind=>calmPractices[kind]?.[0]||'Practice'
function steadyCard(period){
 const list=steadyEntries(k=>k.startsWith(period+'-'))
 if(!list.length)return ''
 const kinds=[...new Set(list.map(x=>x.kind))].map(kind=>[kind,list.filter(x=>x.kind===kind)]).sort((a,b)=>b[1].length-a[1].length)
 return `<article><small>${icon('lotus')}What steadies me</small><div class="habits">${kinds.map(([kind,l])=>`<div class="habit"><span>${practiceName(kind)}<span class="sub">${amount(l.length,'time')}</span></span><span class="habitValue">${rounded(mean(l.map(x=>x.before)))} → ${rounded(mean(l.map(x=>x.after)))}</span></div>`).join('')}</div>
 <p class="sub">Average anxiety before and after, from 0 to 10. Anxiety often eases by itself, so take this as a hint.</p>
 <details><summary>Each time</summary>${list.map(x=>row(`<span><span class="sub">${pretty(x.k)}</span><br>${practiceName(x.kind)} · ${Number(x.before)} → ${Number(x.after)}</span>`,`steadyEntry('${x.k}',${x.i})`)).join('')}</details></article>`
}
function steadyLines(k){
 return (data.steady?.[k]||[]).map((x,i)=>row(`Anxiety ${Number(x.before)} → ${Number(x.after)} · ${practiceName(x.kind)}`,`steadyEntry('${k}',${i})`))
}
function steadyEntry(k,i){
 const x=data.steady?.[k]?.[i]
 if(!x||locked)return
 show(pretty(k)+', '+k.slice(0,4),`<h2>${practiceName(x.kind)}</h2><p>Anxiety was ${Number(x.before)} before and ${Number(x.after)} after.</p>${btn('Remove this rating',`removeSteady('${k}',${i})`,'link')}${btn('Done','modal.close()','primary')}`)
}
function removeSteady(k,i){
 if(locked||!data.steady?.[k]?.[i]||!confirm('Remove this rating?'))return
 data.steady[k].splice(i,1)
 if(!data.steady[k].length)delete data.steady[k]
 commit()
}
