// A move returns a fresh state or nothing. No clocks, random resets or journal data.
const StillLife=(()=>{
const range=n=>Array.from({length:n},(_,i)=>i)
const places=[
 ['The Tea House','First water','A thread of water runs beneath the bridge.','Steam curls from the kettle.','Through the paper doors, two cups wait in the light.'],
 ['Far Lantern','Rain offshore','A sail unfurls in the harbor.','The beam reaches the outer reef.','From the little boat, a light answers.'],
 ['Amber Junction','The last train','The ticket office opens.','The station clock catches up with the town.','Steam rises above the platform. Every window has a passenger.'],
 ['The High Observatory','After sunset','Light spills from the chart room.','The little sun shines again.','A patch of dust resolves into a sky full of stars.'],
 ['Winter Temple','The first snow','The stone lanterns light the steps.','The brass bell catches the last light.','Snow settles on the lintel. The doors glow all the way down the hill.']
]
const around=(i,n=5)=>[i+1,i+n,i-1,i-n].filter(j=>j>=0&&j<n*n&&Math.abs(i%n-j%n)+Math.abs(Math.floor(j/n)-Math.floor(i/n))===1)
const rotate=x=>((x<<1)&15)|(x>>3)
function flow(s){
 let trail=[],i=0,d=2
 while(!trail.includes(i)&&s[i]&(1<<d)){
  trail.push(i)
  let exit=Math.log2(s[i]^(1<<d)),j=i+[1,4,-1,-4][exit]
  if(i===3&&exit===0)return {trail,ok:trail.length===16}
  if(!around(i,4).includes(j))break
  i=j;d=(exit+2)%4
 }
 return {trail}
}
function swap(s,i){
 let [a,from]=s
 if(from<0)return [a,i]
 let b=a.slice()
 ;[b[i],b[from]]=[b[from],b[i]]
 return [b,-1]
}
const ropes=range(8).map(i=>[i,(i+1)%8]).concat([[0,3],[3,6],[0,6]])
function crossings([order]){
 const lines=ropes.map(pair=>pair.map(k=>order.indexOf(k)).sort((a,b)=>a-b))
 let tangled=new Set(),n=0
 lines.forEach(([a,b],i)=>lines.forEach(([c,d],j)=>{
  if(a<c&&c<b&&b<d){tangled.add(i);tangled.add(j);n++}
 }))
 return {tangled,n}
}
// Travel clockwise from east. A slash swaps east with north.
const mirrors=[11,1,3,18,16,21,24,14]
const gems=[2,13,22]
function beam(s){
 let i=10,d=0,trail=[],seen=new Set()
 while(!seen.has(i*4+d)){
  seen.add(i*4+d);trail.push(i)
  let k=mirrors.indexOf(i)
  if(k>=0)d^=s[k]?3:1
  if(i===14&&d===0)return {trail,ok:gems.every(x=>trail.includes(x)),out:true}
  let j=i+[1,5,-1,-5][d]
  if(!around(i).includes(j))break
  i=j
 }
 return {trail}
}
const signal={A:'· —',E:'·',F:'· · — ·',H:'· · · ·',L:'· — · ·',M:'— —',O:'— — —',P:'· — — ·',R:'· — ·',S:'· · ·',T:'—',V:'· · · —'}
const calls=['· · ·','· —','· · — ·','·']
const cars=['Pine','Moon','Reed','Fox','Hare']
const stops=[[0,14],[1,8],[2,12],[3,9]]
function rails(s,i){
 let [tracks,k]=s,a=tracks.map(t=>t.slice()),start=stops.findIndex(t=>t.includes(i))
 if(k>=0){
  let path=a[k],end=path.at(-1)
  if(path.includes(i))return [a.map((t,j)=>j===k?t.slice(0,t.indexOf(i)+1):t),k]
  if(around(end).includes(i)&&!a.some(t=>t.includes(i))&&(start<0||start===k)){
   path.push(i)
   return [a,start===k?-1:k]
  }
 }
 if(start>=0){a[start]=[i];return [a,start]}
 let j=a.findIndex(t=>t.includes(i))
 if(j>=0){a[j]=a[j].slice(0,a[j].indexOf(i)+1);return [a,j]}
}
const complete=(p,i)=>p.length>1&&stops[i].includes(p.at(-1))
const stars=[[50,9],[15,33],[85,33],[50,43],[13,74],[87,74],[50,90]]
const chain=[0,1,3,2,0,3,4,1,6,5,2,6,4,5]
const edges=chain.slice(1).map((x,i)=>[chain[i],x])
const sameEdge=([a,b],x,y)=>(a===x&&b===y)||(a===y&&b===x)
function used(s,e){return s.some((v,i)=>i&&sameEdge(e,s[i-1],v))}
function moment([a]){return a.reduce((t,x,i)=>t+x*[-3,-2,-1,1,2,3][i],0)}
const chart=['01010','11111','01110','00100','00100']
function runs(row){return row.split(/0+/).filter(Boolean).map(a=>a.length).join(' ')||'0'}
const columns=range(5).map(i=>chart.map(s=>s[i]).join(''))
const stones=[1,21,12,10,13],wicks=[9,23,8]
function glide([p,f],i){
 let d=[1,5,-1,-5][i],q=p,g=f.slice()
 while(around(q).includes(q+d)&&!stones.includes(q+d)){
  q+=d
  if(wicks.includes(q)&&!g.includes(q))g.push(q)
 }
 if(p!==q)return [q,g]
}
const walls={2:2,6:2,9:0,15:1,18:0,22:0}
function shine(s){
 let light=new Set(),bad=new Set(),counts={}
 for(let i of s){
  light.add(i)
  for(let d of [-1,1,5,-5]){
   let j=i
   while(around(j).includes(j+d)&&!(j+d in walls)){
    j+=d;light.add(j)
    if(s.includes(j)){bad.add(i);bad.add(j)}
   }
  }
 }
 for(let i in walls)counts[i]=around(+i).filter(j=>s.includes(j)).length
 return {light,bad,counts,ok:!bad.size&&light.size===19&&Object.keys(walls).every(k=>counts[k]===walls[k])}
}
const puzzles=[]
function puzzle(title,task,initial,move,win,hints){puzzles.push({title,task,initial,move,win,hints})}
puzzle('The bamboo spring','Turn the channels so water enters on the left, passes through every tile once and leaves on the right.',
 [10,12,9,10,6,3,12,3,5,6,12,5,3,6,6,3],
 (s,i)=>s.map((x,j)=>j===i?rotate(x):x),s=>flow(s).ok,
 ['Follow the blue water. A dry tile needs to face the last wet one.','The straight pieces on both sides run vertically. Start right, down, left.','From the inlet go right, down, left, down twice, right, up, right, down, right, up twice, left, up, right.'])
puzzle('Tea for two','Divide eight measures equally between two vessels. Choose a vessel, then its destination. Pour until one empties or the other fills.',
 [[8,0,0],-1],([a,k],i)=>{
  if(k<0)return a[i]?[a,i]:undefined
  if(k===i)return [a,-1]
  let v=Math.min(a[k],[8,5,3][i]-a[i])
  if(v)return [a.map((x,j)=>j===k?x-v:j===i?x+v:x),-1]
 },([a])=>a[0]===4&&a[1]===4,
 ['The smallest pot must be empty at the end. Use it to measure the other two.','Fill the five, pour into the three, empty the three into the eight. Move the remaining two to the three.','From the start, pour 8 → 5, 5 → 3, 3 → 8, 5 → 3, 8 → 5, 5 → 3, then 3 → 8.'])
puzzle('Paper doors','Light the eight outer panes and leave the center dark. Each tap flips a pane and its neighbors along the row and column, one step away.',
 [0,1,1,1,1,1,0,0,1],(s,i)=>s.map((x,j)=>i===j||around(i,3).includes(j)?1-x:x),s=>s.join('')==='111101111',
 ['Flipping a pane twice cancels the change. The order doesn’t matter.','From the start, press the two leftmost panes in the top row. Leave the center alone.','Press the top left, top middle, middle left, middle right and bottom right once each.'])
puzzle('Mooring lines','Free the boat. Swap two brass pins at a time until the ropes no longer cross. Ropes may share a pin.',
 [[0,3,6,1,5,2,7,4],-1],swap,s=>!crossings(s).n,
 ['Look for the long ropes that cut across the entire wheel.','The outer ropes form a continuous loop in alphabetical order.','Put A at the top and arrange B through H clockwise.'])
puzzle('The lens room','Turn the mirrors. Carry the beam from the left through all three prisms and out to the right at the same height.',
 [0,0,1,0,1,1,0,0],(s,i)=>s.map((x,j)=>j===i?1-x:x),s=>beam(s).ok,
 ['Each mirror turns the light a quarter turn. Start by going up.','Go up the second column to the very top, right to the fourth column, then down to the fourth row.','Trace up, right, down, left, down, right, up, right. Turn mirrors as needed to follow that route.'])
puzzle('The reply','The boat is sending four letters. Read the short and long flashes in each group. Tap letters in order to send the same message back.',
 '',(s,i)=>(s.length===4?'':s)+Object.keys(signal)[i],s=>s==='SAFE',
 ['One dot is a brief light. A bar is a longer one. Each group is one letter.','The first two groups spell SA.','Answer SAFE.'])
puzzle('The carriage list','Swap carriages. Pine is in the middle. Fox is immediately before Pine. Reed is after Hare. Moon is at one end, after Reed.',
 [[0,2,1,4,3],-1],swap,([a])=>a.join('')==='43021',
 ['Use the clues that fix a single position first.','Pine is third, Fox second and Moon last.','From the engine, arrange Hare, Fox, Pine, Reed, Moon.'])
puzzle('The station clock','Set the three dials to 3, 6 and 9. Each key advances its own dial one hour and the next dial two. The last key wraps to the first.',
 [10,11,3],(s,i)=>s.map((x,j)=>(x+(j===i?1:j===(i+1)%3?2:0))%12),s=>s.join(',')==='3,6,9',
 ['Each key turns two hands. Twelve presses of one key undo its effect.','From the start, try the left key once. The middle hand will point to 1.','From the start use the left key once, the middle five times, then the right eight times.'])
puzzle('The switchyard','Join matching stations without crossing, using every square. Pick a station and tap adjoining squares. Tap a station again to redraw its line.',
 [[[],[],[],[]],-1],rails,([a])=>a.every(complete)&&a.flat().length===25,
 ['Routes run horizontally or vertically. The route from A needs the outside edge.','Take A down the left edge and along the bottom, then up to A. Run C straight down.','Start each line at the top. A goes down four, right four, up two. B goes down three, right twice, up twice. C goes down twice. D goes right, then down.'])
puzzle('The kite','Trace every thread of the constellation in a single stroke. Tap a star to start, then its neighbors. Revisit stars as often as you like.',
 [],(s,i)=>{if(!s.length||edges.some(e=>sameEdge(e,s.at(-1),i)&&!used(s,e)))return [...s,i]},s=>s.length===edges.length+1,
 ['The lines only meet at stars. Count how many threads touch each star.','The two stars with odd counts are the start and finish. Begin at A.','One route runs A B D C A D E B G F C G E F.'])
puzzle('A small sun','Balance the model by swapping weights. Multiply each weight by its distance from the center. The two sides must have the same total.',
 [[7,4,5,1,2,3],-1],swap,s=>moment(s)===0,
 ['A weight on an outer hook counts three times.','Try moving 1 to the far left and 7 to its innermost hook.','From left to right try 1, 4, 7, 5, 2, 3.'])
puzzle('Deep sky','Find the hidden pattern. Numbers give the lengths of consecutive star groups in each row and column. Leave at least one gap between groups. Tap again to mark a gap.',
 range(25).map(()=>0),(s,i)=>s.map((v,j)=>i===j?(v+1)%3:v),s=>s.map(x=>+(x===1)).join('')===chart.join(''),
 ['A 5 fills a whole line. Mark known gaps with a second tap. Only the stars count.','The second row is full. The three in the middle column begins there.','The top row has stars at positions 2 and 4. Fill the next row, then the middle three. The last two rows each have one central star.'])
puzzle('The frozen path','Slide across the ice to collect three flames, then reach the gate. You stop only at a rock or the edge.',
 [20,[]],glide,([p,f])=>p===4&&f.length===3,
 ['You can pass over a flame without stopping on it.','From the start go up, right, down, then left along the bottom.','From the start slide ↑ → ↓ ← → ↑ ← ↓ → ↑.'])
puzzle('The bronze bells','Rebuild the seven-note call. The first and last notes match. Follow the steps on the ribbon, moving up or down the row of bells by that many places.',
 [],(s,i)=>s.length===7?[i]:[...s,i],s=>s.join('')==='1302431',
 ['The smallest bell is the highest. The numbers describe distances, not bell labels.','The third note is three places below the second. The fifth note is four above the third.','Ring bells 2, 4, 1, 3, 5, 4, 2.'])
puzzle('The night watch','Place lanterns to light every path. Light travels straight until a stone blocks it. Lanterns must not see each other. A stone counts lanterns touching its sides.',
 [],(s,i)=>i in walls?undefined:s.includes(i)?s.filter(v=>v!==i):[...s,i],s=>shine(s).ok,
 ['A zero forbids lanterns on every neighboring square. A lit square can never need another lantern.','The bottom corners need lanterns. To satisfy the top 2, put one below it and one on its right.','Place lanterns in both bottom corners, the first and fourth squares of row one, the center of row two and the second square of row three.'])
return {places,puzzles,range,around,flow,ropes,crossings,mirrors,beam,gems,calls,signal,cars,stops,complete,stars,edges,used,moment,chart,columns,runs,stones,wicks,walls,shine}
})()
if(typeof module!=='undefined')module.exports=StillLife
