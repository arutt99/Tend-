const topics=['Craving','Anger','Boredom','Disappointment','Family patterns','Being present']
const sourceLinks={
'Bashō':'https://ja.wikisource.org/wiki/芭蕉俳句全集',
'Zen kōan':'https://zh.wikisource.org/wiki/無門關',
'Dōgen':'https://www.fpu.ac.jp/news/d153809_d/fil/booklet_2.pdf#page=108',
'Bankei':'https://archives.bukkyo-u.ac.jp/rp-contents/BK/0027/BK00270.pdf#page=42',
'Ryōkan':'https://www.shorinzenji.com/住職の話/盗人に取り残されし窓の月/',
'Faith in Mind':'https://zh.wikisource.org/wiki/信心銘',
'Dhammapada':'https://www.gutenberg.org/files/2017/2017-h/2017-h.htm'
}
// Source, title, theme indices, original rendering or summary, contemporary practice, reference
const wisdom=[
['Bashō','The old pond','025','An old pond. A frog leaps in. The sound of water.','Wait until a sound arrives on its own. What is left when it fades?','Furu ike ya'],
['Bashō','Summer grasses','23','Summer grasses. All that remains of warriors’ dreams.','Think of a desire that once seemed permanent. What became of it?','Natsukusa ya'],
['Bashō','Stillness','125','Stillness. Into the rock sinks the voice of cicadas.','Include the sound that is bothering you in your next minute of sitting.','Shizukasa ya'],
['Bashō','An autumn evening','235','On a bare branch, a crow has settled. Autumn dusk.','Look out the window at dusk. Name just three things you see.','Kare eda ni'],
['Ryōkan','The moon left behind','034','The thief left it behind. The moon in my window.','What remains available to you after a hard day? Look for one ordinary pleasure.','Verse traditionally attributed to Ryōkan'],
['Dōgen','The self','134','To learn the way of the Buddha is to learn the self. To learn the self is to forget the self.','Listen to a family member for a minute without preparing your reply.','Genjōkōan'],
['Dōgen','Moon in a drop','35','The whole moon and the whole sky find room in a single drop of dew.','Bring your attention to one small act of care, from beginning to end.','Genjōkōan'],
['Dōgen','Flowers and weeds','013','Flowers fall though we cherish them. Weeds grow though we wish them gone.','See if you can let a difficult feeling be present while you do something kind.','Genjōkōan'],
['Bankei','Already listening','125','Bankei invites listeners to notice that, even while attending to his words, they recognize the calls of birds without deciding to listen for them.','Let sound come to you. Notice the instant before you decide whether you like it.','Teaching on the unborn mind'],
['Zen kōan','Wash your bowl','025','A monk asks for instruction. Zhaozhou asks if he has eaten his porridge. He has. Zhaozhou tells him to wash his bowl.','What small task is already waiting for your hands?','The Gateless Gate · Case 7'],
['Zen kōan','Ordinary mind','25','Zhaozhou asks Nanquan about the Way. Nanquan points him to ordinary mind. When Zhaozhou asks about aiming toward it, Nanquan says that aiming misses it.','Spend one minute doing something ordinary without improving it.','The Gateless Gate · Case 19'],
['Zen kōan','Wind and flag','14','Two monks debate whether wind or flag is moving. The sixth ancestor turns their attention to the movement of mind.','In a disagreement, pause to notice what your mind is doing.','The Gateless Gate · Case 29'],
['Zen kōan','The restless mind','03','A student asks Bodhidharma to settle his mind. Asked to bring it forward, the student searches and cannot find it.','Where exactly is the restlessness? Name a sensation you can actually find.','The Gateless Gate · Case 41'],
['Faith in Mind','Picking and choosing','01','The great way presents no difficulty except our insistence on picking and choosing.','Notice one preference without arranging the room around it.','Opening lines'],
['Early Buddhism','The second arrow','134','The discourse compares the pain of an experience and our distress about it to being struck by two arrows in succession.','Separate the original hurt from what you are saying to yourself about it.','SN36.6'],
['Early Buddhism','The mirror','034','The Buddha asks Rāhula what a mirror is for. The answer becomes a lesson in examining actions before, during and after doing them.','Picture the end of the evening. What choice would you like to look back on?','MN61'],
['Early Buddhism','Two acrobats','45','Two acrobats discuss how to keep one another safe. The teaching connects caring for ourselves with protecting others through patience and goodwill.','Choose one way to care for yourself that will also make home gentler tonight.','SN47.19'],
['Early Buddhism','A good friend','034','Ānanda suggests good friendship is half the spiritual life. The Buddha gives it the weight of the whole.','Think of somebody with whom it is easy to be honest. Make time for them this week.','SN45.2'],
['Early Buddhism','Knowing a breath','025','The practitioner recognizes a long breath as long and a short breath as short, gradually bringing awareness to the whole body.','Notice the length of three breaths without trying to change them.','MN118'],
['Dhammapada','A steady rock','13','The wise remain steady amid criticism and praise, like a rock unmoved by wind.','Let a comment be just a sound for one breath before you answer.','Verse 81'],
['Dhammapada','A little at a time','034','A vessel fills drop by drop. Small acts of goodness gather in the same way.','Name one small choice you made today that you would gladly repeat.','Verse 122'],
['Dhammapada','Meeting anger','14','The verse invites us to meet anger with freedom from anger and stinginess with generosity.','Lower your voice by one degree. There is time to choose the next sentence.','Verse 223'],
['Dhammapada','A wandering mind','02','The mind is quick to fly wherever it wants. Training it takes care and brings ease.','Each time the thought of a drink returns, feel one foot against the floor.','Verse 35'],
['Dhammapada','A lasting change','03','The verse asks whether a smaller pleasure can be released for the sake of a greater one.','Imagine tomorrow morning in detail. What would you like to make possible tonight?','Verse 290']
]
let topic=-1
function shelves(){
return '<article id="shelves"><small>Browse by subject</small><div class="filters">'+['Traditions',...topics].map((t,i)=>btn(t,'filterShelf('+(i-1)+')',topic===i-1?'selected':'')).join('')+'</div><div id="shelfList">'+matches()+'</div></article>'
}
function matches(){
let extra=[[2,6,26,37,38],[9,23,25,39],[11,20,30,45],[13,24,32,42],[1,10,19,29,36,41,49],[3,7,12,17,43]]
const sourceRows=wisdom.map(([author,t,tags],i)=>topic===-1||tags.includes(String(topic))?row('<span>'+t+'<br><span class="sub">'+author+'</span></span>','wisdomPage('+i+')'):'').filter(Boolean)
const originals=(extra[topic]||[]).map(i=>row(readings[i][0]+' · Tend','read('+i+')'))
const rows=originals.concat(sourceRows)
return rows.slice(0,4).join('')+(rows.length>4?'<details><summary>Show '+(rows.length-4)+' more</summary>'+rows.slice(4).join('')+'</details>':'')
}
function filterShelf(i){topic=i;$('#shelves').outerHTML=shelves()}
function wisdomPage(i){
let [author,t,tags,passage,practice,ref]=wisdom[i]
let url=sourceLinks[author]||'https://suttacentral.net/'+ref.toLowerCase()+'/en/sujato'
show(author,'<h2>'+t+'</h2><blockquote>'+passage+'</blockquote><div class="sub">'+ref+' · '+(['Bashō','Ryōkan','Faith in Mind','Dōgen'].includes(author)?'Free rendering':'Summary')+'</div><hr><small>Tend practice</small><p>'+practice+'</p>'+btn(icon('bell')+' Sit with this · 1 minute',"sit(60,'silent',()=>{finishSession();wisdomPage("+i+")})",'outline')+'<br>'+link('Source text or reference',url))
}
