let viewedYear,historyMode='Month'
function durationText(seconds){
 return [Math.floor(seconds/60)?Math.floor(seconds/60)+' min':'',seconds%60?seconds%60+' sec':''].filter(Boolean).join(' ')
}
function openJournal(k){
 if(!editable(k))return
 modal.close();finishSession();page=1;historyMode='Month';viewedYear=+k.slice(0,4);month=+k.slice(5,7)-1;render();scrollTo(0,0);editDay(k)
}
function changePeriod(step){
 if(historyMode==='Year'){
  const y=viewedYear+step
  if(y<1000||y>year)return
  viewedYear=y;month=y===year?date(today).getMonth():11
 }else{
  const m=offsetMonth(viewedYear+'-'+pad(month+1),step)
  if(!editable(m+'-01')||m<'1000')return
  viewedYear=+m.slice(0,4);month=+m.slice(5)-1
 }
 render()
}
function pickMonth(m){
 historyMode='Month';month=m;render();scrollTo(0,0)
}
function changeHistory(s){historyMode=s;render()}
function hasWriting(k){
 const d=data.days[k]||{}
 return !!(d.note||Object.keys(titles).some(t=>d[t]?.some(Boolean))||Object.values(d.responses||{}).some(Boolean))
}
function dayState(k){return ['yes','no'][data.days[k]?.drink]||''}
function monthDays(y,m){
 return Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>key(new Date(y,m,i+1)))
}
function calendar(){
 const y=viewedYear,m=y+'-'+pad(month+1),annual=historyMode==='Year'
 const keys=daysFor(y).filter(k=>annual||monthOf(k)===m)
 const count=keys.filter(k=>data.days[k].drink===0).length
 const end=annual?year===y:monthOf(today)===m
 const title=annual?y:monthTitle(m)
 const selector=`<div class="row period">${btn('‹','changePeriod(-1)','','Previous '+historyMode.toLowerCase())}<h2>${title}</h2><button onclick="changePeriod(1)" aria-label="Next ${historyMode.toLowerCase()}" ${end?'disabled':''}>›</button></div>`
 const summary=`<div class="tally"><strong>${count}</strong><span>alcohol-free ${count===1?'day':'days'}<span class="sub">${amount(keys.length,'check-in')} · ${amount(keys.length-count,'day')} with alcohol</span></span></div>`
 const legend='<div class="legend sub"><span><i class="dot yes"></i>No alcohol</span><span><i class="dot no"></i>I drank</span><span><i class="dot"></i>Unmarked</span></div>'
 const grid=annual?Array.from({length:12},(_,i)=>{
  const name=new Date(y,i,1).toLocaleString('en-US',{month:'short'})
  return `<button class="month" onclick="pickMonth(${i})" ${y===year&&i>date(today).getMonth()?'disabled':''}><span>${name}</span><span class="dots">${monthDays(y,i).map(k=>'<i class="'+dayState(k)+'"></i>').join('')}</span></button>`
 }).join(''):`<div class="calendar">${[...'SMTWTFS'].map(s=>'<span>'+s+'</span>').join('')+'<span></span>'.repeat(new Date(y,month,1).getDay())+monthDays(y,month).map((k,i)=>{
  const dot=hasWriting(k)||habitLine(k)||data.sitting?.[k]||data.days[k]?.passed
  return `<button class="${dayState(k)} ${dot?'annotated':''}" ${k===today?'aria-current="date"':''} aria-label="${pretty(k)} · ${['No alcohol','I drank'][data.days[k]?.drink]||'Unmarked'}${dot?', includes entries':''}" ${k>today?'disabled':''} onclick="editDay('${k}')">${i+1}</button>`
 }).join('')}</div>`
 const more=annual?stats(y):`<article><small>In your own words</small>${journalList(m,3)||'<p>Notes, intentions and reading responses for this month will appear here.</p>'}${row('All journal entries','archive()')}${row((data.reviews?.[m]?'Revisit':'Review')+' '+monthTitle(m),`lookBack('${m}')`)}${row('All monthly reviews','journalMonths()')}</article>`
 return `<section class="page stack"><div class="row"><h1>Journal</h1>${btn(icon('Year')+' Past day','pastDay()','link')}</div>
 ${segments(['Month','Year'],historyMode,'changeHistory')}
 <article class="dateCard">${selector}${y<2027?'<small>Practice calendar</small>':''}${summary}${grid}${legend}
 <p class="sub">${annual?'Choose a month to see its dates.':'Tap a date to view or edit it. A small dot marks a note, practice or habit.'}</p></article>
 ${more}${btn(icon('leaf')+' My garden · '+y,'garden('+y+')','outline')}</section>`
}
function journalList(m,limit=Infinity,preview=false){
 const keys=Object.keys(data.days).filter(k=>editable(k)&&hasWriting(k)&&(!m||monthOf(k)===m)).sort().reverse()
 return keys.slice(0,limit).map(k=>{
  const d=data.days[k],excerpt=d.note||d.evening?.[0]||d.morning?.[0]||Object.values(d.responses||{}).find(Boolean)||d.again?.find(Boolean)||d.weekly?.find(Boolean)
  if(preview)return `<p class="preserve"><span class="sub">${pretty(k)}</span><br>${esc(excerpt||'')}</p>`
  return row(`<span><span class="sub">${pretty(k)}${m?'':', '+k.slice(0,4)}</span><span class="excerpt">${esc(excerpt||'')}</span></span>`,`editDay('${k}')`)
 }).join('')
}
