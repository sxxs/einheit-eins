import {validate,create,RULES} from './engine.js'
export function store(key,obj){
  try{localStorage.setItem('heist2.'+key,JSON.stringify(obj));return true}
  catch{return false}
}
export function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('heist2.'+key))??fallback}
  catch{return fallback}
}
export function encode(payload){
  return (payload.moves?'PH2R-':'PH2-')+LZString.compressToEncodedURIComponent(JSON.stringify(payload))
}
export function decode(value){
  const code=value.trim().split('#').at(-1)
  if(!/^PH2R?-[A-Za-z0-9+$-]{1,64000}$/.test(code))throw Error('Das ist kein Code aus Einheit Eins.')
  let obj
  try{obj=JSON.parse(LZString.decompressFromEncodedURIComponent(code.slice(code.indexOf('-')+1)))}
  catch{throw Error('Der Code ist beschädigt.')}
  const problem=validate(obj?.level)
  if(problem)throw Error(problem)
  if(code.startsWith('PH2R-')){
    const valid=n=>Number.isSafeInteger(n)&&n>=0
    const {moves,ticks}=obj
    const before=i=>!moves[i][0]&&moves.slice(0,i).every(m=>/^(mercy|strict|rest)$/.test(m[1])) // what is settled before the first step
    const tired=n=>valid(n)&&moves.filter(m=>m?.[1]==='rest'&&m[2]===n).length===1&&(b=>b&&!b.back)(create(obj.level).guards[n])
    if(!valid(ticks)||ticks>5e6||!Array.isArray(moves)||moves.length>30000||
       moves.some((m,i)=>!Array.isArray(m)||m.length!==3||!valid(m[0])||m[0]>ticks||i&&m[0]<moves[i-1][0]||
         !(m[1]==='cloak'||/^(wake|swap)$/.test(m[1])&&obj.level.rows.some(r=>/[WZ]/.test(r))||/^(mercy|strict)$/.test(m[1])&&!i&&!m[0]&&[1,2,3].includes(m[2])&&m[1]+m[2]!=='strict3'||m[1]==='rest'&&before(i)&&tired(m[2])||m[1]==='use'&&valid(m[2])&&/[FOV]/.test(obj.level.rows[m[2]>>5]?.[m[2]%32])||m[1]==='past'&&!!obj.level.porch&&!m[0]&&m[2]===1&&moves.slice(0,i).every(q=>/^(mercy|strict)$/.test(q[1]))||m[1]==='pin'&&typeof m[2]==='string'&&m[2].length<=3||
           valid(m[1])&&valid(m[2])&&obj.level.rows[m[2]]?.[m[1]])))throw Error('Ungültiges Replay.')
    const rules=obj.rules??1
    if(!Number.isInteger(rules)||rules<1)throw Error('Ungültiges Replay.')
    if(rules>RULES)throw Error('Dieses Replay braucht eine neuere Version. Lade die Seite neu.')
    return {level:obj.level,moves,ticks,rules}
  }
  return {level:obj.level}
}
// What the old address handed over (umzug.js). Anybody can write such a link, so everything is checked. It only ever adds:
// won stays won, nothing that is here gets overwritten, and it may come again at every visit of the old address.
export function moveIn(save){
  for(const [key,text] of Object.entries(save)){
    try{
      const v=JSON.parse(text),here=read(key,null)
      if(key==='runs'){
        const runs=(Array.isArray(v)?v:[]).slice(0,12).flatMap(r=>{
          try{return Number.isSafeInteger(r.date)&&r.date>0&&r.date<=Date.now()?[{...decode(encode({level:r.level,moves:r.moves,ticks:r.ticks,rules:r.rules})),won:r.won===true,date:r.date}]:[]}catch{return []}
        }),mine=here||[]
        const more=runs.filter(r=>!mine.some(m=>m.date===r.date)).slice(0,Math.max(0,12-mine.length)) // only into free places
        if(more.length)store(key,[...mine,...more].sort((a,b)=>b.date-a.date))
      }else if(key==='draft'){if(here===null&&v&&validate(v)!=='Ungültiges Level.')store(key,v)} // a draft may be unfinished
      else if(key==='form'){if(here===null&&Number.isFinite(v?.even)&&Number.isFinite(v?.seen))store(key,{even:v.even,seen:v.seen})}
      else if(key==='senden'){if(here===null&&v===false)store(key,false)} // only a no comes along, a link must never switch the sending on
      else if(/^[a-z][a-z0-9]{1,11}$/.test(key)&&(typeof v==='boolean'||Number.isFinite(v))&&(here===null||v===true&&here===false&&key!=='sound'))store(key,v)
    }catch{}
  }
}
if(globalThis.UMZUG){moveIn(globalThis.UMZUG);delete globalThis.UMZUG}
