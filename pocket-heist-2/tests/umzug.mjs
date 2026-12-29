// The move from github.io: node tests/umzug.mjs. What the old address hands over arrives, adds up and does no harm.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
globalThis.LZString=createRequire(import.meta.url)('../lib/lz-string.min.js')
const shelf=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>void m.set(k,String(v)),key:i=>[...m.keys()][i]??null,get length(){return m.size}}}
globalThis.localStorage=shelf()
const {moveIn,read,store,encode}=await import('../share.js'),{missions}=await import('../engine.js')
const script=readFileSync(new URL('../umzug.js',import.meta.url),'utf8')
// Runs umzug.js on an invented page and says where it goes and what it leaves for the game.
function visit(address,box){
  const u=new URL(address),window={};let to=null,left=null
  const location={hostname:u.hostname,pathname:u.pathname,search:u.search,hash:u.hash,replace:x=>{to=x}}
  new Function('window','location','localStorage','history',script)(window,location,box,{replaceState:(a,b,x)=>{left=x}})
  return {to,left,save:window.UMZUG}
}
const OLD='https://sxxs.github.io/misc-public/pocket-heist-2/',NEW='https://nurnochdreikerne.de/'
const fresh=()=>{globalThis.localStorage=shelf()},link='#'+encode({level:missions[0]})
const run=date=>({level:missions[0],moves:[[3,4,4]],ticks:90,rules:6,won:true,date})

const old=shelf();for(const [k,v] of Object.entries({won0:true,won1:true,film:true,schwer3:true,fehl2:3,funk1:2,saetze:1,sound:false,form:{even:1,seen:0},draft:missions[2],runs:[run(5),run(3)]}))old.setItem('heist2.'+k,JSON.stringify(v))
old.setItem('jumpcat:v2','{"another":"game"}')
let go=visit(OLD+link,old)
assert(go.to.startsWith(NEW+'#umzug='));assert(!go.to.includes('another'))
let come=visit(go.to,shelf());assert.equal(come.left,'/'+link);assert.equal(come.to,null)
moveIn(come.save)
for(const k of ['won0','won1','film','schwer3'])assert.equal(read(k),true,k)
assert.equal(read('sound'),false);assert.equal(read('fehl2'),3);assert.deepEqual(read('form'),{even:1,seen:0});assert.deepEqual(read('draft'),missions[2]);assert.deepEqual(read('runs').map(r=>r.date),[5,3]);assert.equal(read('runs')[0].won,true)
// again, after playing on at the new address: adds, never takes away
store('won2',true);store('won1',false);store('sound',true);store('fehl2',0);store('draft',missions[4]);store('runs',[run(9),...read('runs')]);moveIn(come.save)
assert.equal(read('won2'),true);assert.equal(read('won1'),true);assert.equal(read('sound'),true);assert.equal(read('fehl2'),0);assert.deepEqual(read('draft'),missions[4]);assert.deepEqual(read('runs').map(r=>r.date),[9,5,3])
// a parcel full of replays never pushes out what is here, and none comes from the future
fresh();store('runs',Array.from({length:11},(_,i)=>run(100+i)));moveIn({runs:JSON.stringify([run(Date.now()+1e9),...Array.from({length:11},(_,i)=>run(500+i))])})
assert.equal(read('runs').length,12);assert.equal(read('runs').filter(r=>r.date<200).length,11);assert(read('runs').every(r=>r.date<=Date.now()))
// whether flights are sent: a no comes along, a yes never does, and what was decided here stays
fresh();moveIn({senden:'true'});assert.equal(read('senden',null),null);moveIn({senden:'false'});assert.equal(read('senden'),false)
moveIn({senden:'true'});assert.equal(read('senden'),false);store('senden',true);moveIn({senden:'false'});assert.equal(read('senden'),true)
// nothing stored: a plain address, links and legal pages go through
assert.equal(visit(OLD,shelf()).to,NEW);assert.equal(visit(OLD+link,shelf()).to,NEW+link)
assert.equal(visit(OLD+'impressum.html',old).to,NEW+'impressum.html');assert.equal(visit(OLD+'datenschutz.html',old).to,NEW+'datenschutz.html')
// on the new address without a parcel, and on a computer at home, nothing happens
for(const a of [NEW,NEW+link,'http://localhost:8000/'])assert.deepEqual(visit(a,old),{to:null,left:null,save:undefined})
// too many replays for one address stay behind, the progress goes
const full=shelf();full.setItem('heist2.won0','true');full.setItem('heist2.runs',JSON.stringify('x'.repeat(1e6)));come=visit(visit(OLD,full).to,shelf());assert.deepEqual(come.save,{won0:'true'})
// rubbish and malice
fresh();moveIn({runs:'[{"date":1,"level":{"name":"<b>","rows":["x"]}},7,null]',draft:'{"name":4}',form:'{"even":"<img>"}',won0:'"<img>"',__proto__x:'true','a b':'true',won1:'{',sound:'null'})
assert.deepEqual(read('runs',[]),[]);for(const k of ['draft','form','won0','won1','sound','a b'])assert.equal(localStorage.getItem('heist2.'+k),null,k)
assert.equal(visit(NEW+'#umzug=%E0%A4%A',shelf()).save,undefined)
console.log('move: ok')
