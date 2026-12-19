// Local calendar keys are shared with Today. Habit entries never change data.days.
const amount=(n,noun)=>n+' '+noun+(n===1?'':'s')
let tendDay
const monthOf=k=>k.slice(0,7)
function offsetMonth(m,n){
 const d=date(m+'-01'); d.setMonth(d.getMonth()+n);return monthOf(key(d))
}
const monthTitle=m=>date(m+'-01').toLocaleString('en-US',{month:'long',year:'numeric'})
const shown=t=>!data.preferences?.[t]
const dailyCare=k=>data.care?.[k]||{}
function careRecord(){return (data.care??={})[tendDay]??={}}
const activities=['Exercise','Cycling','Strength','Walking','Other']
const meatOptions=['Meat-free','Ate meat']
const rounded=x=>Number(x.toFixed(1))
function careStats(m){
 const entries=Object.entries(data.care||{}).filter(([k])=>monthOf(k)===m&&editable(k)).sort(([a],[b])=>a.localeCompare(b))
 const days=entries.map(([,v])=>v),sessions=days.flatMap(d=>d.sessions||[])
 const weights=entries.filter(([,d])=>d.weight!=null).map(([k,d])=>[k,d.weight])
 const free=days.filter(d=>d.meat===0).length, meat=days.filter(d=>d.meat===1).length
 return {entries,count:sessions.length,active:days.filter(d=>d.sessions?.length).length,minutes:sessions.reduce((s,x)=>s+x.minutes,0),weights,avg:weights.length?weights.reduce((s,x)=>s+x[1],0)/weights.length:null,free,meat,rate:free+meat?Math.round(100*free/(free+meat))+'%':'—'}
}
function openHabits(k){
 if(!editable(k))return
 modal.close();finishSession();page=2;tendDay=k;render();scrollTo(0,0)
}
function habitLine(k){
 const d=dailyCare(k),bits=[]
 if(shown('movement')&&d.sessions?.length)bits.push(amount(d.sessions.length,'session'))
 if(shown('food')&&d.meat!=null)bits.push(meatOptions[d.meat])
 if(shown('weight')&&d.weight!=null)bits.push('Weigh-in')
 return bits.join(' · ')
}
function selectCare(k){
 if(!editable(k)||k<'1000-01-01'){render();return}
 tendDay=k;render()
}
function tend(){
 if(!editable(tendDay))tendDay=today
 const k=tendDay,d=dailyCare(k),m=monthOf(k),s=careStats(m),p=data.preferences||{}
 const start=shift(k,-((date(k).getDay()+6)%7))
 let weekly=0
 for(let i=0;i<7;i++){
 const day=shift(start,i)
 if((day<'2027')===(k<'2027')&&day<=today)weekly+=dailyCare(day).sessions?.length||0
 }
 const previous=m==='2027-01'?null:careStats(offsetMonth(m,-1)).avg
 const delta=previous!=null&&s.avg!=null?rounded(s.avg-previous):null
 return `<section class="page stack tend"><div class="row"><h1>Habits</h1>${btn(icon('settings')+' Customize','careOptions()','link')}</div>
 ${k<'2027'?'<small>Practice entries</small>':''}<div class="datebar">${btn('‹',"selectCare(shift(tendDay,-1))",'','Previous day')}<label>${k===today?'Today · ':''}${date(k).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}<input aria-label="Choose a day" type="date" min="1000-01-01" max="${today}" value="${k}" onchange="selectCare(this.value)"></label>${k<today?btn('›',"selectCare(shift(tendDay,1))",'','Next day'):'<span></span>'}</div>
 <div class="row dayLink">${btn(icon('Year')+' View this day in Journal',"openJournal('"+k+"')",'link')}${k===today?'':btn('Today','selectCare(today)','link')}</div>
 ${shown('movement')?`<article><small>${icon('movement')} Movement</small><h3>How did you move?</h3>
 <div class="row wrap">${btn('Log a session','sessionForm(-1)','primary')}${btn('Quick log','saveSession(-1,0,0)','link')}</div>
 ${(d.sessions||[]).map((x,i)=>row(activities[x.type]+(x.minutes?' · '+x.minutes+' min':''),'sessionForm('+i+')')).join('')}
 <p>Week of ${date(start).toLocaleDateString('en-US',{month:'short',day:'numeric'})} · ${weekly} session${weekly===1?'':'s'}${p.weekly?' of '+p.weekly+' intended':''}</p>
 <details><summary>${monthTitle(m)} totals</summary><div class="facts"><span>${amount(s.count,'session')}</span><span>${amount(s.active,'active day')}</span><span>${s.minutes} min logged</span></div></details></article>`:''}
 ${shown('weight')?`<article><small>${icon('scale')} Weight</small><div class="row"><h3>${d.weight!=null?d.weight+' lb':'No entry'}</h3>${btn(d.weight!=null?'Edit':'Weigh in','weightForm()','outline')}</div>
 ${weightChart(m)}
 <p>${monthTitle(m)} · ${s.avg==null?'No weigh-ins':rounded(s.avg)+' lb average'}${delta==null?'':' · '+(delta>0?'+':'')+delta+' lb from last month'}</p>${p.goal?'<p class="sub">Personal goal · '+p.goal+' lb</p>':''}</article>`:''}
 ${shown('food')?`<article><small>${icon('leaf')} Food</small><h3>Did you eat meat?</h3><div class="choices">${meatOptions.map((v,i)=>btn(v,'foodLog('+i+')','choice '+(d.meat===i?'chosen':''))).join('')}</div>
 ${d.meat!=null?btn('Clear entry','foodLog(null)','link'):''}
 <p>${monthTitle(m)} · ${amount(s.free,'meat-free day')} · ${amount(s.meat,'day')} with meat</p><p class="sub">${s.rate==='—'?'Unrecorded days stay blank.':s.rate+' meat-free among recorded days.'}</p></article>`:''}
 ${['movement','weight','food'].some(shown)?careHistory(m,s):'<article>All trackers are hidden. Choose Customize to show them again.</article>'}
 <article>${row('Review · '+monthTitle(m),"lookBack('"+m+"')")}${row('Monthly journal','journalMonths()')}</article></section>`
}
function weightChart(m){
 const points=Array.from({length:6},(_,i)=>{let month=offsetMonth(m,i-5);return [date(month+'-01').toLocaleString('en-US',{month:'short'}),m>='2027'&&month<'2027'?null:careStats(month).avg]})
 const values=points.map(x=>x[1]).filter(v=>v!=null)
 if(!values.length)return ''
 const low=Math.min(...values),high=Math.max(...values),mid=(low+high)/2
 let line='',dots='',pen=false
 points.forEach(([name,v],i)=>{
 const x=25+54*i,y=52-28*(v-mid)/Math.max(3,(high-low)/2)
 dots+='<text x="'+x+'" y="107">'+name+'</text>'
 if(v!=null){
 line+=(pen?'L':'M')+x+' '+y
 dots+='<circle cx="'+x+'" cy="'+y+'" r="3.5"/><text x="'+x+'" y="'+(y-10)+'">'+rounded(v)+'</text>'
 }
 pen=v!=null
 })
 return `<svg class="trend" viewBox="0 0 320 116" aria-label="Monthly averages in pounds" text-anchor="middle"><path d="M15 90H305" stroke="var(--line)"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2"/>${dots}</svg>`
}
function careHistory(m,s){
 const rows=Array.from({length:6},(_,i)=>{
 const a=offsetMonth(m,-i),v=careStats(a)
 if(m>='2027'&&a<'2027')return ''
 return '<tr><td>'+btn(date(a+'-01').toLocaleString('en-US',{month:'short',year:'2-digit'}),"selectCare('"+a+"-01')",'link')+'</td>'+[shown('movement')?v.count:null,shown('weight')?(v.avg==null?'—':rounded(v.avg)):null,shown('food')?v.free+' / '+v.meat+'<br>'+v.rate:null].filter(x=>x!=null).map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 }).join('')
 const days=s.entries.slice().reverse().map(([k,v])=>{
 let info=[]
 if(shown('movement')&&v.sessions?.length)info.push(v.sessions.length+'× exercise')
 if(shown('weight')&&v.weight!=null)info.push(v.weight+' lb')
 if(shown('food')&&v.meat!=null)info.push(meatOptions[v.meat])
 return info.length?row(k.slice(8)+' · '+info.join(' · '),"selectCare('"+k+"');scrollTo(0,0)"):''
 }).join('')
 return `<article><small>Monthly trends</small><table class="trends"><thead><tr><th>Month</th>${shown('movement')?'<th>Sessions</th>':''}${shown('weight')?'<th>Avg lb</th>':''}${shown('food')?'<th>Meat-free / Meat</th>':''}</tr></thead><tbody>${rows}</tbody></table><details><summary>Entries · ${monthTitle(m)}</summary>${days||'<p>No entries yet.</p>'}</details></article>`
}
function sessionForm(i){
 const x=dailyCare(tendDay).sessions?.[i]
 show('Movement · '+tendDay,`<h2>Exercise session</h2><form onsubmit="event.preventDefault();saveSession(${i},Number(this.activity.value),Number(this.minutes.value))"><label>Activity<select name="activity" class="activitySelect">${activities.map((a,n)=>'<option value="'+n+'" '+(n===x?.type?'selected':'')+'>'+a+'</option>').join('')}</select></label><label>Minutes · optional<input type="number" name="minutes" inputmode="numeric" min="1" max="1440" value="${x?.minutes||''}"></label><button class="primary">Save session</button></form>`+(x?btn('Remove session','removeSession('+i+')','link'):''))
}
function saveSession(i,type,minutes){
 const list=careRecord().sessions??=[]
 list[i<0?list.length:i]={type,minutes};commit()
}
function removeSession(i){if(confirm('Remove this session?')){careRecord().sessions.splice(i,1);commit()}}
function weightForm(){
 const x=dailyCare(tendDay).weight
 show('Weight · '+tendDay,`<form onsubmit="event.preventDefault();careRecord().weight=Number(this.lb.value);commit()"><label>Weight in pounds<input type="number" step="0.1" inputmode="decimal" name="lb" required min="0.1" max="3000" value="${x||''}"></label><button class="primary">Save weight</button></form>`+(x?btn('Remove weigh-in','if(confirm(\'Remove this weigh-in?\')){delete careRecord().weight;commit()}','link'):''))
}
function foodLog(v){careRecord().meat=v;commit()}
function careOptions(){
 const p=data.preferences||{}
 show('Habits',`<h2>Choose what to track</h2><p>Hidden entries stay saved.</p><form onsubmit="event.preventDefault();setCare(this)">
 ${[['movement','Movement'],['weight','Weight'],['food','Food'],['average','Include weight in monthly reviews']].map(([k,t])=>'<label class="toggle"><input type="checkbox" name="'+k+'" '+((k==='average'?p.average:shown(k))?'checked':'')+'>'+t+'</label>').join('')}
 <label>Sessions per week · optional<input type="number" name="weekly" min="1" inputmode="numeric" value="${p.weekly||''}"></label>
 <label>Weight goal in lb · optional<input type="number" name="goal" min="0.1" max="3000" step="0.1" inputmode="decimal" value="${p.goal||''}"></label><button class="primary">Save preferences</button></form>`)
}
function setCare(f){
 data.preferences={movement:!f.movement.checked,weight:!f.weight.checked,food:!f.food.checked,average:f.average.checked,weekly:Number(f.weekly.value),goal:Number(f.goal.value)}
 commit()
}
