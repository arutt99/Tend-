// Habits are logged from Today or a date's sheet, and summarized in Garden. Habit entries never change data.days.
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
// tendDay is the day being edited. fromSheet returns to that day's sheet after saving.
let fromSheet=false
function habit(name,k,sheet){
 if(!editable(k)||locked)return
 tendDay=k;fromSheet=sheet
 if(name==='weight')weightForm()
 else if(dailyCare(k).sessions?.length)sessionList()
 else sessionForm(-1)
}
function careCommit(){
 if(!fromSheet)return commit()
 save();render();editDay(tendDay)
}
function habitRows(k,sheet=false){
 const d=dailyCare(k),p=data.preferences||{},rows=[]
 const line=(name,label,detail,value,action)=>`<button class="habit" onclick="habit('${name}','${k}',${sheet})">${icon(action)}<span>${label}${detail?`<span class="sub">${detail}</span>`:''}</span><span class="${value?'habitValue':'habitAdd'}">${value||'Log'}</span></button>`
 if(shown('movement')){
  const list=d.sessions||[],minutes=list.reduce((n,x)=>n+x.minutes,0)
  rows.push(line('movement','Movement',!sheet&&p.weekly?weeklySessions(k)+' of '+p.weekly+' this week':'',list.length?amount(list.length,'session')+(minutes?' · '+minutes+' min':''):'','movement'))
 }
 if(shown('food'))rows.push(`<div class="habit">${icon('leaf')}<span>Food</span><span class="pair">${meatOptions.map((v,i)=>`<button aria-pressed="${d.meat===i}" onclick="foodLog('${k}',${d.meat===i?null:i},${sheet})">${v}</button>`).join('')}</span></div>`)
 if(shown('weight'))rows.push(line('weight','Weight','',d.weight!=null?'Weighed in':'','scale'))
 return rows.length?'<div class="habits">'+rows.join('')+'</div>':''
}
function weeklySessions(k){
 const start=shift(k,-((date(k).getDay()+6)%7))
 return Array.from({length:7},(_,i)=>shift(start,i)).filter(day=>(day<'2027')===(k<'2027')&&day<=today).reduce((n,day)=>n+(dailyCare(day).sessions?.length||0),0)
}
function habitLine(k){
 const d=dailyCare(k),bits=[]
 if(shown('movement')&&d.sessions?.length)bits.push(amount(d.sessions.length,'session'))
 if(shown('food')&&d.meat!=null)bits.push(meatOptions[d.meat])
 if(shown('weight')&&d.weight!=null)bits.push('Weigh-in')
 return bits.join(' · ')
}
function habitTrends(m,annual){
 const s=careStats(m),p=data.preferences||{}
 const history=careHistory(m)
 const facts=[]
 if(!annual){
  if(shown('movement')&&s.count)facts.push(['movement','Movement',amount(s.count,'session')+(s.minutes?' · '+s.minutes+' min':'')])
  if(shown('food')&&s.free+s.meat)facts.push(['leaf','Food',s.free+' of '+(s.free+s.meat)+' days meat-free'])
  if(shown('weight')&&s.avg!=null){
   const previous=m==='2027-01'?null:careStats(offsetMonth(m,-1)).avg,delta=previous!=null?rounded(s.avg-previous):null
   facts.push(['scale','Weight',rounded(s.avg)+' lb average'+(delta==null?'':'<span class="sub">'+(delta>0?'+':'')+delta+' lb from last month</span>')])
  }
 }
 const chart=!annual&&shown('weight')?weightChart(m):''
 if(!facts.length&&!history&&!chart)return ''
 return `<article><div class="row"><small>Habits${annual?'':' · '+monthTitle(m)}</small>${btn('Customize','careOptions()','link sub')}</div>
 ${facts.length?'<div class="habits">'+facts.map(([i,name,value])=>`<div class="habit">${icon(i)}<span>${name}</span><span class="habitValue">${value}</span></div>`).join('')+'</div>':annual?'':'<p>Nothing logged this month.</p>'}
 ${chart?chart+(p.goal?'<p class="sub">Personal goal · '+p.goal+' lb</p>':''):''}
 ${history?(annual?history:`<details><summary>Month by month</summary>${history}</details>`):''}</article>`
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
function careHistory(m){
 const rows=Array.from({length:12},(_,i)=>offsetMonth(m,-i)).filter(a=>!(m>='2027'&&a<'2027')&&Object.keys(data.care||{}).some(k=>monthOf(k)===a)).map(a=>{
 const v=careStats(a)
 return '<tr><td>'+btn(date(a+'-01').toLocaleString('en-US',{month:'short',year:'2-digit'}),"openMonth('"+a+"')",'link')+'</td>'+[shown('movement')?v.count:null,shown('weight')?(v.avg==null?'—':rounded(v.avg)):null,shown('food')?(v.free+v.meat?v.free+' / '+v.meat:'—'):null].filter(x=>x!=null).map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 }).join('')
 if(!rows||!['movement','weight','food'].some(shown))return ''
 return `<table class="trends"><thead><tr><th>Month</th>${shown('movement')?'<th>Sessions</th>':''}${shown('weight')?'<th>Avg lb</th>':''}${shown('food')?'<th>Meat-free / Meat</th>':''}</tr></thead><tbody>${rows}</tbody></table>`
}
function openMonth(m){viewedYear=+m.slice(0,4);pickMonth(+m.slice(5)-1)}
function sessionList(){
 show('Movement · '+pretty(tendDay),'<h2>Movement</h2>'+dailyCare(tendDay).sessions.map((x,i)=>row(activities[x.type]+(x.minutes?' · '+x.minutes+' min':''),'sessionForm('+i+')')).join('')+btn('Log another session','sessionForm(-1)','primary'))
}
function sessionForm(i){
 const x=dailyCare(tendDay).sessions?.[i]
 show('Movement · '+pretty(tendDay),`<h2>Exercise session</h2><form onsubmit="event.preventDefault();saveSession(${i},Number(this.activity.value),Number(this.minutes.value))"><label>Activity<select name="activity" class="activitySelect">${activities.map((a,n)=>'<option value="'+n+'" '+(n===x?.type?'selected':'')+'>'+a+'</option>').join('')}</select></label><label>Minutes · optional<input type="number" name="minutes" inputmode="numeric" min="1" max="1440" value="${x?.minutes||''}"></label><button class="primary">Save session</button></form>`+(x?btn('Remove session','removeSession('+i+')','link'):''))
}
function saveSession(i,type,minutes){
 const list=careRecord().sessions??=[]
 list[i<0?list.length:i]={type,minutes};careCommit()
}
function removeSession(i){if(confirm('Remove this session?')){careRecord().sessions.splice(i,1);careCommit()}}
function weightForm(){
 const x=dailyCare(tendDay).weight
 show('Weight · '+pretty(tendDay),`<form onsubmit="event.preventDefault();careRecord().weight=Number(this.lb.value);careCommit()"><label>Weight in pounds<input type="number" step="0.1" inputmode="decimal" name="lb" required min="0.1" max="3000" value="${x||''}"></label><button class="primary">Save weight</button></form>`+(x?btn('Remove weigh-in','if(confirm(\'Remove this weigh-in?\')){delete careRecord().weight;careCommit()}','link'):''))
}
function foodLog(k,v,sheet=false){
 if(!editable(k)||locked)return
 tendDay=k;fromSheet=sheet
 if(v==null)delete careRecord().meat
 else careRecord().meat=v
 if(sheet)careCommit()
 else{save();render()}
}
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
