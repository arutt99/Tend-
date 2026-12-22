const topics=['Craving','Anger','Boredom','Disappointment','Family patterns','Being present','After a slip']
const sourceLinks={
'Bashō':'https://ja.wikisource.org/wiki/芭蕉俳句全集',
'Zen kōan':'https://zh.wikisource.org/wiki/無門關',
'Dōgen':'https://www.fpu.ac.jp/news/d153809_d/fil/booklet_2.pdf#page=108',
'Bankei':'https://archives.bukkyo-u.ac.jp/rp-contents/BK/0027/BK00270.pdf#page=42',
'Ryōkan':'https://www.shorinzenji.com/住職の話/盗人に取り残されし窓の月/',
'Faith in Mind':'https://zh.wikisource.org/wiki/信心銘',
'Dhammapada':'https://www.gutenberg.org/files/2017/2017-h/2017-h.htm'
}
// Source, title, theme indices, original rendering or summary, contemporary practice, reference, optional source link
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
['Dhammapada','A little at a time','0346','A vessel fills drop by drop. Small acts of goodness gather in the same way.','Name one small choice you made today that you would gladly repeat.','Verse 122'],
['Dhammapada','Meeting anger','14','The verse invites us to meet anger with freedom from anger and stinginess with generosity.','Lower your voice by one degree. There is time to choose the next sentence.','Verse 223'],
['Dhammapada','A wandering mind','02','The mind is quick to fly wherever it wants. Training it takes care and brings ease.','Each time the thought of a drink returns, feel one foot against the floor.','Verse 35'],
['Dhammapada','A lasting change','03','The verse asks whether a smaller pleasure can be released for the sake of a greater one.','Imagine tomorrow morning in detail. What would you like to make possible tonight?','Verse 290'],
['Bashō','By the hedge','25','Looking closely, I find shepherd’s purse in flower beside the hedge.','Look at something you pass every day until you notice one new detail.','Yoku mireba'],
['Bashō','Mountain violets','25','Along the mountain path, something about them draws me near. Wild violets.','Let one small thing slow you down today. You do not need to say why it matters.','Yamaji kite'],
['Early Buddhism','Tuning the lute','0356','The Buddha reminds Soṇa, once a lute player, that strings sound poor when too tight or too slack. Effort needs tuning in the same way.','Is tonight’s effort strained or slack? Adjust it by one small turn.','AN6.55'],
['Early Buddhism','Six animals','05','Six animals are tied to one strong post. Each pulls toward its own haunt until, tired out, they settle beside it. The post is mindfulness of the body.','Let the urge pull. Keep returning to the weight of your body where you are.','SN35.247'],
['Early Buddhism','A lump of salt','346','A lump of salt makes a small bowl of water undrinkable. The same lump dropped into the Ganges does not. The discourse compares this to how the same small misdeed can weigh differently on different lives.','Hold one mistake beside everything else you have cared for this month.','AN3.100'],
['Early Buddhism','The unaccepted meal','14','A man arrives angry and insults the Buddha. The Buddha asks who keeps the food when a guest declines it. The host does. In the same way, he does not accept the abuse.','When a sharp remark is offered tonight, consider leaving it on the plate.','SN7.2'],
['Early Buddhism','A bowl of oil','05','Someone must carry a bowl filled to the brim with oil through a crowd watching a famous dancer, without spilling a drop. The full bowl stands for mindfulness of the body.','Fill a cup nearly to the top and carry it slowly across the room. Notice where your attention goes.','SN47.20'],
['Early Buddhism','The raft','03','A traveler builds a raft and crosses a dangerous flood. Safe on the far shore, should they carry it on their head? The teaching is for crossing over, not for holding on.','Is there a way of coping that helped you once and has become heavy to carry?','MN22'],
['Early Buddhism','Where the mind leans','04','The Buddha observes that whatever we think about and consider often becomes the inclination of the heart.','What has your mind been rehearsing today? Choose one kinder thought to practice.','MN19'],
['Early Buddhism','Slowing down','025','Among several ways to work with troubling thoughts is this picture. A person walking fast wonders why, and slows. Then they stand still. Then they sit down.','Do whatever you are doing at half speed for one minute. Then see if you can stop.','MN20'],
['Early Buddhism','Like the earth','13','The Buddha tells Rāhula to meditate like the earth. Clean and unclean things are thrown on it, and it is not repelled by either.','Feel the ground under you. Let one unpleasant thing about today rest there too.','MN62'],
['Early Buddhism','Just the seen','25','Bāhiya begs for a teaching. The Buddha tells him to train so that in the seen there is merely the seen, and in the heard merely the heard.','Listen to one sound without naming it or deciding what it means.','Ud1.10'],
['Early Buddhism','Water in a hoofprint','14','A thirsty traveler finds a little water in a cow’s hoofprint and bends down to drink with care, so as not to stir it. We can look for the small clear place in a difficult person in the same way.','Think of someone who frustrates you. Recall one moment when they were open or kind.','AN5.162'],
['Early Buddhism','The gift of safety','04','The discourse describes giving up harmful acts, including the use of intoxicants, as a great gift. It offers countless beings freedom from fear, and the giver shares in that freedom.','Who gets to feel safer because of the evening you are choosing?','AN8.39'],
['Early Buddhism','An ancient path','34','A traveler in a forest finds an old path and follows it to a forgotten city, which is then rebuilt and thrives. The Buddha says he too found an ancient path walked by others before him.','Someone has walked through an evening like this before you. Who could you ask about the way?','SN12.65'],
['Early Buddhism','Foam on the river','03','A clear-eyed person studies a lump of foam drifting down the Ganges and finds nothing solid in it. The discourse asks us to look at our own experience just as closely.','Watch an urge or a mood for one minute. Does any part of it stay the same?','SN22.95'],
['Early Buddhism','A boundless heart','145','As a mother would protect her only child with her life, the verses ask us to open a boundless heart toward all beings, whether standing, walking, sitting or lying down.','Silently wish safety to one person at home, one stranger, and yourself.','Snp1.8'],
['Zen kōan','Calling the master','05','Each day Ruiyan calls out to himself, “Master!” and answers, “Yes.” Then he tells himself to stay wide awake, and not to be fooled by others.','Say your own name quietly. Answer. What do you want to remind yourself of?','The Gateless Gate · Case 12'],
['Zen kōan','Three pounds of flax','25','A monk asks Dongshan what Buddha is. Dongshan says, “Three pounds of flax.”','Pick up the nearest object. Feel its weight before you think about what it is for.','The Gateless Gate · Case 18'],
['Zen kōan','A good season','235','Flowers in spring, the moon in autumn, cool wind in summer, snow in winter. When no idle matter hangs on the mind, this is a good season to be alive.','Name one thing this season is offering today.','The Gateless Gate · Verse to Case 19'],
['Zen kōan','The cypress in the courtyard','25','A monk asks Zhaozhou why Bodhidharma came from the west. Zhaozhou says, “The cypress tree in the courtyard.”','Find a tree, or anything growing. Give it your whole attention for three breaths.','The Gateless Gate · Case 37'],
['Zen kōan','The hundred-foot pole','03','Shishuang asks how to step forward from the top of a hundred-foot pole. An old teacher says that whoever sits up there has found a way in, but still needs to take another step.','You have come this far. What is the next small step from here?','The Gateless Gate · Case 46'],
['Zen kōan','A good day','235','Yunmen says he will not ask about the days before the fifteenth. He asks for a word about the days after it, then answers for everyone. “Every day is a good day.”','Let yesterday go unasked about. What is one true word for the rest of today?','The Blue Cliff Record · Case 6','https://zh.wikisource.org/wiki/碧巖錄/卷第一'],
['Zen kōan','Reaching for the pillow','45','Yunyan asks what the bodhisattva of compassion does with so many hands and eyes. Daowu says it is like reaching back for your pillow in the middle of the night.','Help someone tonight in a small way, before you have time to think about it.','The Blue Cliff Record · Case 89','https://zh.wikisource.org/wiki/碧巖錄/卷第九'],
['Faith in Mind','Stopping the motion','05','Stop movement to return to stillness, and the stopping stirs up more movement.','Let your thoughts be busy for a minute. You do not have to quiet them.','Lines on movement and rest'],
['Faith in Mind','Letting opinions rest','14','There is no need to go looking for the truth. Only let your opinions rest.','In your next disagreement, set one opinion down long enough to ask a question.','Lines on seeking'],
['Faith in Mind','Gain and loss','13','Gain and loss, right and wrong. Let them all go at once.','Take one breath in which today is neither a success nor a failure.','Lines on gain and loss']
]
let topic=-1
const wisdomRow=([author,t],i)=>row('<span>'+t+'<br><span class="sub">'+author+'</span></span>','wisdomPage('+i+')')
function shelves(){
return '<article id="shelves"><small>Longer readings</small><div class="filters">'+['All',...topics].map((t,i)=>btn(t,'filterShelf('+(i-1)+')',topic===i-1?'selected':'')).join('')+'</div><div id="shelfList">'+matches()+'</div></article>'
}
// Longer readings first. Choosing a subject adds the short passages that fit it.
function matches(){
const fits=tags=>topic===-1||tags.includes(String(topic))
const long=teachings.map(([t,tags,,,,source],i)=>fits(tags)?row('<span>'+t+'<br><span class="sub">'+source.split(' · ')[0]+'</span></span>','teaching('+i+')'):'').filter(Boolean)
const short=topic===-1?[]:wisdom.map((entry,i)=>fits(entry[2])?wisdomRow(entry,i):'').filter(Boolean)
const rows=long.concat(short)
return rows.slice(0,5).join('')+(rows.length>5?'<details><summary>Show '+(rows.length-5)+' more</summary>'+rows.slice(5).join('')+'</details>':'')
}
function filterShelf(i){topic=i;$('#shelves').outerHTML=shelves()}
function wisdomPage(i){
let [author,t,tags,passage,practice,ref,source]=wisdom[i]
let url=source||sourceLinks[author]||'https://suttacentral.net/'+ref.toLowerCase()+'/en/sujato'
show(author,'<h2>'+t+'</h2><blockquote>'+passage+'</blockquote><div class="sub">'+ref+' · '+(['Bashō','Ryōkan','Faith in Mind','Dōgen'].includes(author)?'Free rendering':'Summary')+'</div><hr><small>Tend practice</small><p>'+practice+'</p>'+btn(icon('bell')+' Sit with this · 1 minute',"sit(60,'silent',()=>{finishSession();wisdomPage("+i+")})",'outline')+'<br>'+link('Source text or reference',url))
}
