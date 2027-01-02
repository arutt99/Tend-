// Run with node tests/regression.cjs from the repository root.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const scripts=Array.from(read('index.html').matchAll(/script src="(.*?)"/g),x=>read(x[1]))
let store=null
const nodes={}
const artCalls=[]
const gradient={addColorStop(){}}
const artContext=new Proxy({}, {get:(_target,method)=> (...args)=>{
 artCalls.push([method,args])
 return gradient
}})
const canvas={getContext:()=>artContext,toDataURL:()=> 'data:image/png;base64,synthetic'}
const box={artCalls,Image:class {},Path2D:class {},document:{createElement:()=>canvas,querySelector:q=>nodes[q]??={style:{},close(){},showModal(){}},body:{dataset:{}},addEventListener(){}},window:{addEventListener(){}},location:{pathname:'/',protocol:'file:'},navigator:{},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},scrollTo(){},localStorage:{getItem:()=>store,setItem:(k,v)=>{store=v}},alert:m=>{throw Error(m)},confirm:()=>true,crypto:require('crypto').webcrypto,atob,btoa,TextEncoder,TextDecoder,assert,console}
const test=vm.runInNewContext(scripts.join('\n')+`
;(async()=>{
await pending
assert.equal(readings.length,189)
assert.equal(new Set(readings.map(r=>r[2])).size,189)
assert.equal(readings[0][0],'The end of work')
assert.equal(readings[52][0],'A date on the calendar')
for(const [i,passage] of readings.entries()){
 read(i)
 assert.ok(modal.innerHTML.includes(passage[2]))
 if(i<53)continue
 assert.ok(passage[3]&&modal.innerHTML.includes(passage[3]),passage[0])
 assert.ok(passage[4]==null||teachings[passage[4]],passage[0])
}
// The daily rotation reaches every themed reading once, says why it's there, and never shows a retired one.
assert.equal(readings[55][0],'A few changes')
assert.ok(!daily.includes(55)&&daily.every(i=>i>=53&&readings[i]))
assert.equal(new Set(daily).size,daily.length)
for(let i=143;i<readings.length;i++)assert.ok(daily.includes(i),readings[i][0])
for(const [n,i] of daily.entries()){
 const card=reading(n)
 assert.equal(+card.match(/read\\((\\d+)\\)/)[1],i)
 assert.ok(themeOf(i)&&card.includes('Daily reading · '+themeOf(i)))
 read(i)
 assert.ok(modal.innerHTML.includes('Reading · '+themeOf(i)))
 assert.ok(modal.innerHTML.includes('read('+daily[(n+1)%daily.length]+')'))
}
// Retired readings still open with their original text, then lead back into the rotation.
for(const i of [20,55]){
 read(i)
 assert.ok(modal.innerHTML.includes(readings[i][1])&&modal.innerHTML.includes('read('+daily[0]+')'))
}
assert.equal(teachings.length,47)
assert.equal(new Set(teachings.map(t=>t[4])).size,47)
for(const [i,[title,tags,body,exercise,question,source]] of teachings.entries()){
 teaching(i)
 for(const words of [title,exercise,question,source,...body.map(p=>p.replace(/^>/,''))])assert.ok(words&&modal.innerHTML.includes(words),title)
 assert.ok(Object.keys(tags).length&&Object.entries(tags).every(([t,why])=>topics[t]&&why),title)
}
assert.equal(new Set(cravingWeek).size,7)
assert.ok(cravingWeek.every(n=>teachings[n][1][0]))
for(let i=-1;i<topics.length;i++){
 topic=i
 const list=matches()
 for(const [n,[title,why]] of teachings.entries())assert.equal(list.includes("teaching("+n+")"),i<0||!!why[i],title)
 for(const [n,[,title,why]] of wisdom.entries()){
  assert.equal(list.includes("wisdomPage("+n+")"),!!why[i],title)
  if(why[i])assert.ok(list.includes(why[i]),title)
 }
}
topic=-1
data=blank(); today='2026-12-31';year=2026
data.days[today]={note:'test',drink:0}
assert.equal(clearDays(year).length,1)
mark(today,null);assert.equal(data.days[today].note,'test')
assert.equal(clearDays(year).length,0)
data.days[today].keep=true
data.days[today].responses={0:'practice response'}
data.saved=[77,365]
legacyPage(77)
assert.ok(modal.innerHTML.includes(legacyReadings[77%53][1]))
assert.ok(modal.innerHTML.includes(legacyPractices[77%7][1]))
assert.equal(recentNote()[1].note,'test')
tendDay=today;saveSession(-1,2,10);foodLog(today,1)
today='2027-01-01';year=2027;go(2)
assert.equal(recentNote(),undefined)
assert.equal(earlierResponse(0,today),'')
assert.ok(!weekStrip().includes('2026-12-31'))
assert.equal(weeklySessions(today),0)
data.why='';data.plan=''
assert.ok(ideas().some(x=>x.id==='may'))
// Dismissing moves through every idea once, then settles on the reading.
for(let i=ideas().length;i>0;i--){
 assert.match(suggestion(),/Not now/)
 notNow(ideas().find(x=>!data.later?.ids?.includes(x.id)||data.later.day!==today).id)
}
assert.match(suggestion(),/Daily reading/)
delete data.later
foodLog('2027-01-02',0);habit('movement','2027-01-02',false)
assert.equal(data.care['2027-01-02'],undefined);assert.equal(tendDay,'2026-12-31')
habit('movement',today,false);assert.equal(tendDay,today)
saveSession(-1,1,20);saveSession(-1,2,15)
foodLog(today,0);foodLog(today,null);assert.equal(careStats('2027-01').rate,'—');foodLog(today,0)
careRecord().weight=180
const jan=careStats('2027-01')
assert.deepEqual([jan.active,jan.count,jan.minutes,jan.rate,jan.avg],[1,2,35,'100%',180])
assert.equal(clearDays(2027).length,0)
mark(today,0);assert.equal(clearDays(2027).length,1)
$('#response').value='First response <&>'
saveResponse(0,today)
$('#response').value='Second response'
saveResponse(1,today)
bookmark(0)
assert.deepEqual(data.saved,[77,365])
assert.deepEqual(data.pins,[0])
assert.equal(earlierResponse(0,today),'')
assert.ok(earlierResponse(0,'2027-02-23').includes('First response &lt;&amp;&gt;'))
assert.ok(dayConnections(today).includes(readings[1][0]))
$('#response').value='A longer answer'
saveResponse('t4',today)
bookmark('t4')
assert.ok(dayConnections(today).includes(teachings[4][0])&&dayConnections(today).includes("respond('t4'"))
switchShelf('Saved')
assert.ok(practicePage().includes("openReading('t4')")&&practicePage().includes(readings[0][0]))
openReading('t4');assert.match(modal.innerHTML,/Edit your response/)
respond('t4',today);assert.match(modal.innerHTML,/A longer answer/)
saveResponse('t99',today);assert.equal(data.days[today].responses.t99,undefined)
bookmark('t4');assert.deepEqual(data.pins,[0])
switchShelf('Read')
mark('2027-02-29',1);assert.equal(data.days['2027-02-29'],undefined)
assert.equal(indexDay('2028-12-31'),365)
console.log('Passed all reading prompts, original bookmarks, responses and practice-year boundaries')
sealPost({words:{value:'test letter'},due:{value:'2027-05-01'}})
assert.doesNotMatch(postBox(),/test letter/)
data.lastVisit='2027-04-17';today='2027-05-01';visit()
assert.match(greeting(),/Welcome back/);assert.equal(ideas()[0].id,'letter')
assert.match(suggestion(),/past self/)
openPost(0);assert.ok(!ideas().some(x=>x.id==='letter'));assert.ok(ideas().some(x=>x.id==='spring'))
assert.doesNotMatch(home(),/stillLife/)
switchShelf('Play');assert.match(practicePage(),/onclick="stillLife/)
pause();assert.match(modal.innerHTML,/What’s here right now/)
for(const kind of ['anxious','drink','both']){helpWith(kind);assert.match(modal.innerHTML,/stillLife.true/)}
assert.match(home(),/Habits/);assert.match(home(),/Feeling anxious/)
data.simple=true;assert.doesNotMatch(home(),/Habits|Not now/);assert.match(home(),/Feeling anxious/)
settings();assert.match(modal.innerHTML,/Return to full Today/)
for(const tab of [0,1,2,3])go(tab)
switchJournal('Letters');switchJournal('My why');changeHistory('Year')
function gardenCalls(count){
 artCalls.length=0
 scrollArt(2027,count)
 return artCalls.slice()
}
const blankGarden=gardenCalls(0),firstDay=gardenCalls(1),fullGarden=gardenCalls(365)
assert.ok(blankGarden.length<firstDay.length&&firstDay.length<fullGarden.length)
assert.deepEqual(fullGarden.slice(0,firstDay.length),firstDay)
assert.ok(!fullGarden.some(([method])=>method==='drawImage'))
console.log('Passed Still Life entry points and cumulative garden rendering')
// Every timed cue has text for its whole length.
for(const [kind,seconds] of [['exhale',120],['release',120],['walk',300],['rain',300]])for(const mode of ['anxious','drink']){
 aid={kind:mode}
 for(let t=0;t<seconds;t++)assert.ok(calmCues[kind](t).every(Boolean),kind+t)
}
const alcohol=JSON.stringify(data.days),painted=clearDays(year).length
pause();helpWith('anxious');finishHelp('exhale')
assert.doesNotMatch(modal.innerHTML,/rateAfter/);rateAfter(3);assert.equal(data.steady,undefined)
function rateOnce(kind,before,after){pause();helpWith('anxious');aid.before=before;finishHelp(kind);rateAfter(after)}
rateOnce('exhale',7,5);rateAfter(4)
assert.equal(JSON.stringify(data.steady[today]),'[{"kind":"exhale","before":7,"after":4}]')
tryAnother();assert.equal(aid.before,4)
finishHelp('walk');rateAfter(4);assert.equal(data.steady[today].length,2)
assert.match(modal.innerHTML,/hasn’t eased yet/)
rateOnce('exhale',6,3);assert.equal(easedBy('exhale'),'')
rateOnce('exhale',5,5);assert.equal(easedBy('exhale'),'Eased by 2 on average');assert.equal(easedBy('walk'),'')
assert.equal(JSON.stringify(data.days),alcohol);assert.equal(clearDays(year).length,painted)
assert.match(steadyCard('2027'),/3 times/);assert.equal(steadyCard('2026'),'')
assert.match(dayConnections(today),/Anxiety 7 → 4/)
for(let i=0;i<3;i++)removeSteady(today,1)
assert.equal(data.steady[today].length,1)
console.log('Passed anxiety practices, optional ratings, corrections and garden isolation')
// Free writing keeps several entries a day, saves while typing and leaves the check-in alone.
const daysBefore=JSON.stringify(data.days)
writeThought(today);assert.equal(JSON.stringify(data.days),daysBefore)
keepThought('First <thought> & more\\nsecond line');keepThought('First <thought> & more\\nsecond line\\u0001');endThought()
writeThought(today);keepThought('Another');endThought()
assert.equal(data.days[today].thoughts.length,2)
assert.match(thoughtRows(today),/First &lt;thought&gt;/);assert.ok(hasWriting(today))
writeThought('2027-04-03');keepThought('Gone');keepThought(' ');endThought();assert.equal(data.days['2027-04-03'],undefined)
writeThought(today,1);removeThought();endThought();assert.equal(data.days[today].thoughts.length,1)
assert.equal(clearDays(year).length,painted)
writeThought('2099-01-01');assert.equal(draft,null)
// Exports follow the chosen period, keep sealed letters sealed and leave check-ins out unless asked.
data.reviews={'2027-01':['a','b','c']}
data.post.push({sent:'2027-01-01',due:'2027-12-31',words:'still sealed'})
const texts=(p,c)=>exportSections(p,c).map(x=>x[1]).join('|')
assert.match(texts('2027-01'),/First response <&>.*Looking back on the month/)
assert.doesNotMatch(texts('2027-01'),/First <thought>|No alcohol/)
assert.match(texts('2027-01',true),/No alcohol/)
assert.match(texts('2027-05'),/First <thought>/)
assert.doesNotMatch(texts('2027'),/practice response/);assert.match(texts('2027'),/test letter/)
assert.match(texts('all'),/practice response/);assert.doesNotMatch(texts('all',true),/still sealed/)
assert.equal(exportSections('2020').length,0)
const word=new TextDecoder().decode(docx('Title',exportSections('all',true)))
assert.ok(word.startsWith('PK')&&word.includes('First &lt;thought&gt; &amp; more</w:t><w:br/>')&&!word.includes('second line\\u0001'))
assert.equal(crc32(utf('123456789')),0xcbf43926)
exportMenu('2027-01');assert.match(modal.innerHTML,/value="2027-01" selected/)
data.post.pop()
console.log('Passed free writing and Word export')
data.reviews={'2027-01':['a','b','c']}
await pending
salt=encode(crypto.getRandomValues(new Uint8Array(16)));secret=await derive('synthetic password',salt)
assert.ok(await save())
const encrypted=raw,original=JSON.stringify(data)
assert.ok(!raw.includes('test letter')&&!raw.includes('First response'))
lock()
assert.match(main.innerHTML,/I feel anxious/)
helpWith('anxious');assert.match(modal.innerHTML,/Breathe with me/);assert.doesNotMatch(modal.innerHTML,/rateBefore|Eased by/)
$('#file').files=[{text:async()=>encrypted}]
$('dialog #pw').value='synthetic password'
await unlock(true)
assert.equal(JSON.stringify(data),original)
console.log('Passed legacy data, check-in undo, garden isolation, dates, trackers, letters, spring, simple mode and encrypted restore')
})()`,box)
test.catch(e=>{console.error(e);process.exitCode=1})
// Verify the service worker can replay all shell requests with no network.
async function offline(){
 const scope='https://example.test/demo/',self={registration:{scope},skipWaiting(){},clients:{claim(){}}}
 const cache=new Map(),caches={open:async()=>({addAll:async urls=>urls.forEach(r=>cache.set(r.url,read(r.url.slice(scope.length)||'index.html'))),match:req=>cache.get(req.url)}),keys:async()=>[]}
 vm.runInNewContext(read('sw.js'),{URL,Request,self,caches,fetch(){throw Error('Network request')}})
 await self.oninstall({waitUntil:p=>p})
 await self.onactivate({waitUntil:p=>p})
 for(const f of ['',...fs.readdirSync(__dirname+'/..').filter(name=>/\.(js|html|webmanifest|webp|png|css)$/.test(name))]){
 if(f==='sw.js')continue
 let result;self.onfetch({request:{url:scope+f},respondWith:p=>{result=p}})
 assert.ok(await result===read(f||'index.html'),f)
 }
 console.log('Passed simulated offline app reload')
}
offline().catch(e=>{console.error(e);process.exitCode=1})
