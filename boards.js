function puzzleBoard(n,s){
 const {range,flow,ropes,crossings,mirrors,beam,gems,calls,signal,cars,stops,complete,stars,edges,used,moment,chart,columns,runs,stones,wicks,walls,shine}=StillLife
 const sq=(i,n=5)=>[(i%n+.5)*100/n,(Math.floor(i/n)+.5)*100/n]
 const label=(i,n=5)=>'Row '+(1+Math.floor(i/n))+' column '+(1+i%n)
 const letter=i=>'ABCDEFG'[i]||'H'
 const svg=(body,cls='')=>'<svg class="'+cls+'" viewBox="0 0 100 100" aria-hidden="true">'+body+'</svg>'
 const line=(a,b,color,w=1,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>'
 const tap=(i,t,cls='',desc='',style='')=>'<button data-move="'+i+'" class="'+cls+'" '+(desc?'aria-label="'+desc+'"':'')+' style="'+style+'">'+t+'</button>'
 const point=(i,p,t,cls,desc)=>tap(i,t,'point '+cls,desc,'left:'+p[0]+'%;top:'+p[1]+'%')
 const grid=(m,f,cls='')=>'<div class="grid '+cls+'" style="--n:'+m+'">'+range(m*m).map(f).join('')+'</div>'
 const dull='#877f6e',gold='#ffd584',water='#87eee0',coral='#ff937d'
 let body='',note=''
 if(n===0){
  let {trail}=flow(s)
  body=grid(4,i=>{
   let wet=trail.includes(i),ends=range(4).filter(j=>(1<<j)&s[i])
   let points=[[101,50],[50,101],[-1,50],[50,-1]]
   return tap(i,svg('<path d="M'+points[ends[0]]+' Q50 50 50 50 L'+points[ends[1]]+'" fill="none" stroke="'+(wet?water:dull)+'" stroke-width="16" stroke-linejoin="round"/>'),(i===0?'in ':i===3?'out ':'')+(wet?'wet':''),label(i,4)+' '+ends.map(j=>['right','down','left','up'][j]).join(' and ')+(wet?', flowing':''))
  },'pipes')
  note=trail.length+' of 16 channels flowing'
 }else if(n===1){
  let [v,k]=s
  body='<div class="pots">'+v.map((x,i)=>{
   let size=[8,5,3][i]
   return tap(i,'<span style="height:'+(size*15+42)+'px;--level:'+x/size*100+'%"><b>'+x+'</b></span><small>Holds '+size+'</small>',i===k?'selected':'','Vessel of '+size+' holding '+x)
  }).join('')+'</div>'
  note=k<0?'Choose a vessel with water':'Pour from the '+[8,5,3][k]+' into another vessel'
 }else if(n===2){
  body=grid(3,i=>tap(i,'<span></span>',s[i]?'on':'',label(i,3)+(s[i]?' lit':' dark')),'paper')
  note=s.filter((v,i)=>i!==4&&v).length+' of 8 outside panes lit · center '+(s[4]?'lit':'dark')
 }else if(n===3||n===9){
  let net=n===3,points=net?range(8).map(i=>[50+41*Math.sin(i*Math.PI/4),50-41*Math.cos(i*Math.PI/4)]):stars
  let {tangled,n:count}=net?crossings(s):{}
  let lines=(net?ropes:edges).map((e,i)=>{
   let [a,b]=net?e.map(j=>s[0].indexOf(j)):e,hot=net?tangled.has(i):used(s,e)
   return line(points[a],points[b],hot?(net?coral:gold):net?water:dull,hot?1.15:.68,net||hot?'':'2 1')
  })
  body='<div class="map '+(net?'coil':'night')+'">'+svg(lines.join(''))+points.map((p,i)=>point(i,p,letter(net?s[0][i]:i),(net?s[1]===i:s.at(-1)===i)?'selected':'')).join('')+'</div>'
  note=net?count+' crossings'+(s[1]>=0?' · choose a second pin':''):Math.max(s.length-1,0)+' of '+edges.length+' threads traced'
 }else if(n===4){
  let {trail,out}=beam(s)
  let pts=[[-2,50],...trail.map(i=>sq(i))]
  if(out)pts.push([102,50])
  body='<div class="map glass">'+svg('<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+gold+'" stroke-width="1.4"/>')+gems.map(i=>'<span class="prism '+(trail.includes(i)?'hit':'')+'" style="left:'+sq(i)[0]+'%;top:'+sq(i)[1]+'%">◆</span>').join('')+mirrors.map((i,k)=>point(k,sq(i),svg(line(s[k]?[20,80]:[20,20],s[k]?[80,20]:[80,80],water,9)),'mirror',label(i)+(s[k]?' ascending':' descending'))).join('')+'</div>'
  note=gems.filter(i=>trail.includes(i)).length+' of 3 prisms · '+(out?'beam exits':'find the right edge')
 }else if(n===5){
  body='<div class="ribbon">'+calls.map((v,i)=>'<div><b>'+v+'</b><strong>'+(s[i]||'–')+'</strong></div>').join('')+'</div><div class="alphabet">'+Object.keys(signal).map((c,i)=>tap(i,c+'<small>'+signal[c]+'</small>')).join('')+'</div>'
  note=s.length===4?'No answer yet. Undo or start a new word.':'Read from left to right'
 }else if(n===6){
  body='<div class="carriages">'+s[0].map((v,i)=>tap(i,'<small>0'+(i+1)+'</small>'+cars[v]+'<span>⇅</span>',s[1]===i?'selected':'')).join('')+'</div>'
  note=s[1]===-1?'The first carriage is at the top':'Choose another carriage to swap'
 }else if(n===7){
  body='<div class="clocks">'+s.map((h,i)=>{
   let pt=(t,r)=>[50+Math.sin(t*Math.PI/6)*r,50-Math.cos(t*Math.PI/6)*r]
   return tap(i,svg('<circle cx="50" cy="50" r="46" stroke="'+dull+'" fill="none"/>'+range(12).map(t=>line(pt(t,43),pt(t,37),gold,2)).join('')+line([50,50],pt(h,29),gold,4)+'<circle cx="50" cy="50" r="4" fill="'+gold+'"/>')+'<b>'+(h||12)+'</b><small>Goal '+(i+1)*3+'</small>',h===(i+1)*3?'selected':'')
  }).join('')+'</div>'
  note='Left → middle → right → left'
 }else if(n===8){
  const colors=[gold,water,coral,'#bbb3ff']
  body='<div class="map">'+grid(5,i=>{
   let station=stops.findIndex(p=>p.includes(i)),path=s[0].findIndex(t=>t.includes(i)),j=station>=0?station:path
   return tap(i,station>=0?letter(station):path>=0?'•':'',s[0][s[1]]?.at(-1)===i?'selected':'',label(i)+(j<0?' empty':(station>=0?' station ':' track ')+letter(j)),j>=0?'color:'+colors[j]:'')
  },'rails')+svg(s[0].map((t,k)=>t.slice(1).map((v,i)=>line(sq(t[i]),sq(v),colors[k],2.8)).join('')).join(''),'overlay')+'</div>'
  note=s[0].filter(complete).length+' of 4 routes · '+s[0].flat().length+' of 25 squares'
 }else if(n===10){
  let tilt=Math.max(-12,Math.min(12,moment(s)))
  body='<div class="scale">'+svg('<path d="M38 65 L50 32 L62 65 Z" fill="'+dull+'"/>'+line([2,32-tilt],[98,32+tilt],gold,3))+'<div class="weights">'+s[0].map((v,i)=>tap(i,'<small>×'+[3,2,1,1,2,3][i]+'</small>'+v,s[1]===i?'selected':'')).join('')+'</div></div>'
  let score=i=>s[0].slice(i,i+3).reduce((a,v,j)=>a+v*(i?j+1:3-j),0)
  note='Left '+score(0)+' · Right '+score(3)
 }else if(n===11){
  body=grid(6,i=>{
   let a=i%6,b=Math.floor(i/6),j=(b-1)*5+a-1
   if(!a||!b)return '<small>'+(!i?'':runs(a?columns[a-1]:chart[b-1]).replace(' ',a?'<br>':' '))+'</small>'
   return tap(j,['','✦','×'][s[j]],s[j]===1?'selected':'',label(j)+[' empty',' star',' gap'][s[j]])
  },'chart')
  note='Tap to cycle · star, gap, blank'
 }else if(n===12){
  body=grid(5,i=>'<span class="'+(stones.includes(i)?'stone':s[0]===i?'skater':'')+'">'+(s[0]===i?'●':stones.includes(i)?'◆':i===4?'⛩':wicks.includes(i)&&!s[1].includes(i)?'✦':'')+'</span>','ice')+
    '<div class="dirs">'+[2,3,1,0].map(i=>tap(i,['→','↓','←','↑'][i],'',['Right','Down','Left','Up'][i])).join('')+'</div>'
  note=s[1].length+' of 3 flames · gate at top right'
 }else if(n===13){
  body='<div class="ribbon tune">'+[2,-3,2,2,-1,-2].map(d=>'<div>'+(d>0?'↑':'↓')+Math.abs(d)+'</div>').join('')+'</div><div class="melody">'+range(7).map(i=>s[i]===undefined?'–':s[i]+1).join('  ')+'</div><div class="bells">'+range(5).map(i=>tap(i,svg('<g transform="translate('+i*4+' '+i*5+') scale('+(1-i*.08)+')"><path fill="#d7a766" d="M10 80Q23 66 23 42A27 27 0 0 1 77 42Q77 66 90 80Z"/><circle cx="50" cy="84" r="8" fill="#ffdd99"/></g>')+(i+1))).join('')+'</div>'
  note=s.length===7?'Try another starting note or undo.':'Higher is right · lower is left'
 }else{
  let {light,bad,counts}=shine(s)
  body=grid(5,i=>i in walls?'<span class="stone '+(counts[i]===walls[i]?'match':counts[i]>walls[i]?'bad':'')+'">'+walls[i]+'</span>':tap(i,s.includes(i)?'✦':'',bad.has(i)?'bad':light.has(i)?'on':'',label(i)+(s.includes(i)?' lantern':light.has(i)?' lit':' dark')),'lamps')
  note=bad.size?'Two lanterns share a line of sight':light.size+' of 19 lit · '+Object.keys(walls).filter(i=>walls[i]===counts[i]).length+' of 6 stones'
 }
 return body+'<div class="count" role="status">'+note+'</div>'
}
if(typeof module!=='undefined')module.exports=puzzleBoard
