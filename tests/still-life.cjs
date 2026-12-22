// Run from the repo root with node tests/still-life.cjs. Contains puzzle solutions.
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.join(__dirname,require('node:fs').existsSync(path.join(__dirname,'../dist/mechanisms.js'))?'../dist':'..')
global.StillLife=require(path.join(root,'mechanisms.js'))
const render=require(path.join(root,'boards.js'))
const miniature=require(path.join(root,'miniatures.js'))
const solutions=[
 [0,1,1,1,2,3,4,4,4,5,5,6,7,8,9,9,9,10,10,10,11,12,12,12,13,14,14,15,15],
 [0,1,1,2,2,0,1,2,0,1,1,2,2,0],
 [0,1,3,5,8],
 [1,3,2,5,4,7,5,7,6,7],
 [0,1,2,3,5,6,7],
 [9,0,2,1],
 [0,3,1,4,2,3,3,4],
 [0,1,1,1,1,1,2,2,2,2,2,2,2,2],
 [0,5,10,15,20,21,22,23,24,19,14,1,6,11,16,17,18,13,8,2,7,12,3,4,9],
 [0,1,3,2,0,3,4,1,6,5,2,6,4,5],
 [0,3,2,3],
 [1,3,5,6,7,8,9,11,12,13,17,22],
 [3,0,1,2,0,3,2,1,0,3],
 [1,3,0,2,4,3,1],
 [0,3,7,11,20,24]
]
for(let [i,puzzle] of StillLife.puzzles.entries()){
 let state=structuredClone(puzzle.initial)
 for(const input of solutions[i]){
  let board=render(i,state)
  assert.ok(!/NaN|undefined/.test(board),puzzle.title+' board')
  assert.ok(board.includes('data-move="'+input+'"'),puzzle.title+' missing input '+input)
  assert.ok(!puzzle.win(state),puzzle.title+' solved early')
  let before=JSON.stringify(state)
  let next=puzzle.move(state,input)
  assert.equal(JSON.stringify(state),before,'mutated undo state')
  assert.notEqual(next,undefined,puzzle.title+' invalid move '+input)
  state=JSON.parse(JSON.stringify(next))
 }
 assert.ok(puzzle.win(state),puzzle.title+' unreachable '+JSON.stringify(state))
 console.log('Solved',puzzle.title)
}
for(let p=0;p<5;p++){
 const hashes=new Set()
 for(let stage=0;stage<=3;stage++){
  const m=miniature(p,stage)
  assert.equal(m.markers.length,3)
  const ctx={canvas:{width:216,height:220},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){this.image=img.data}}
  const view=m.render(ctx,.48,.46,1)
  assert.ok(ctx.image.filter((n,i)=>i%4===3&&n===255).length>4000)
  hashes.add(require('node:crypto').createHash('sha256').update(ctx.image).digest('hex'))
  for(let marker of m.markers)assert.ok(view.project(...marker).every(Number.isFinite))
  if(stage&&hashes.size!==stage+1)assert.ok(m.lights.length||m.mist.length)
 }
}
console.log('All 20 miniature states rendered')

// Exercise the actual game controller, reload at every board and test replay.
// Canvas rendering is covered separately above. The DOM stub is only for state.
const vm=require('node:vm'),fs=require('node:fs')
const saved=new Map([['stillwater.1/','untouched']])
function boot(){
 const nodes={}
 const q=k=>nodes[k]??={style:{},dataset:{},setAttribute(){},focus(){},querySelector:q,
  getContext(){return new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{get:(obj,k)=>obj[k]||(()=>{})})},
  showModal(){this.open=true},close(){this.open=false},scrollIntoView(){}}
 const document={querySelector:q,querySelectorAll:()=>[]}
 const context={document,performance,localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
  innerWidth:390,innerHeight:844,devicePixelRatio:2,requestAnimationFrame(){},matchMedia:()=>({matches:true}),
  window:{addEventListener(){}},setTimeout(){},clearTimeout(){},miniature:()=>({}),StillLife,puzzleBoard:render}
 vm.runInNewContext(fs.readFileSync(path.join(root,'still-life.js'),'utf8'),context)
 const click=dataset=>document.onclick({target:{closest:()=>({dataset})},detail:1})
 return {q,click,act:name=>click({do:name}),move:i=>click({move:String(i)})}
}
let game=boot()
for(let [i,moves] of solutions.entries()){
 if(i&&i%3===0)game.act('play')
 game.act('play')
 assert.ok(game.q('dialog').innerHTML.includes(StillLife.puzzles[i].title))
 game.move(moves[0]);game.act('undo');game.move(moves[0])
 let partial=game.q('#board').innerHTML
 game=boot()
 assert.match(game.q('#action').innerHTML,/Resume/)
 game.act('play')
 assert.equal(game.q('#board').innerHTML,partial)
 game.act('hint');game.act('hint');game.act('hint')
 assert.ok(game.q('aside').innerHTML.includes(StillLife.puzzles[i].hints[2]))
 moves.slice(1).forEach(game.move)
 assert.equal(game.q('dialog').open,false)
}
game.act('atlas')
assert.match(game.q('dialog').innerHTML,/15 of 15/)
game.click({replay:'14'});solutions[14].forEach(game.move)
game.act('atlas')
assert.match(game.q('dialog').innerHTML,/15 of 15/)
assert.equal(saved.size,2)
assert.equal(saved.get('stillwater.1/'),'untouched')
console.log('Passed controller progression, undo, hint stages, mid-puzzle resumes, replay and storage isolation')
