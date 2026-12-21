// All polygons are specified at the middle of a joint in units of d, D or p.
// Positive y points up. The location of a piece is defined by its vertices.
import {pieces} from './sun.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync,unlinkSync} from 'node:fs'
import assert from 'node:assert/strict'
export const area=p=>p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2
const Q=Math.SQRT1_2
const star=Array.from({length:16},(_,i)=>{
 const a=i*Math.PI/8,r=i%2?Math.sqrt(2-Math.SQRT2):1
 return [r*Math.cos(a),r*Math.sin(a)]
})
const ivory=[[2,0],[3-Q,1-Q],[3-Q,Q],[2+Q,Q],[3,1],[1,3],[Q,2+Q],[Q,3-Q],[1-Q,3-Q],[0,2]]
const diamond=[[2,0],[0,2],[-2,0],[0,-2]]
export function border(){
 const out=[]
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){
  const small=(i+j)%2===1
  const color=j%2===0?(small?'#653628':'#3b2b29'):((j===1)!==small?'#799b80':'#d49b41')
  for(const pale of [false,true]){
   const p=(pale?ivory:small?star:diamond).map(([x,y])=>[i+(small&&pale?3-x:x)/3,-j-y/3])
   out.push({p,col:i,row:j,family:pale?'ivory':small?'star':'diamond',color:pale?'#f2e8ce':color})
  }
 }
 return out
}
export function shapes(){
 execFileSync(process.execPath,['kiln/split.mjs','dist/folio/weave.mjs','kiln/.rings.json'])
 const blue=JSON.parse(readFileSync('kiln/.rings.json','utf8'))
 unlinkSync('kiln/.rings.json')
 const sets=[pieces().filter(t=>t.unit),blue.pieces.filter(t=>t.unit).map(t=>({p:t.points.map(([x,y])=>[x,-y]),family:t.family,color:t.color,order:t.order})),border()]
 for(const [k,set] of sets.entries()){
  const sum=set.reduce((s,t)=>s+Math.abs(area(t.p)),0)
  assert.equal(set.length,[174,200,16][k])
  assert(Math.abs(sum-[Math.sqrt(3),1,8][k])<1e-7)
  console.log('Full cell',k,set.length,'total area',sum)
 }
 // Four offcuts from a single rectangular glazed strip, ready for the first lesson.
 const leaf=sets[0].find(t=>t.family==='petal'&&t.k===0)
 const [[T],[C],[G],[M]]=[...leaf.p].filter(([x,y])=>y>=0).sort(([a],[b])=>a-b)
 const w=Math.max(...leaf.p.map(p=>p[1]))
 for(const sign of [1,-1])for(const [a,b] of [[T,C],[M,G]]){
  sets[0].push({p:[[a,0],[a,w*sign],[b,w*sign]],family:'offcut',color:leaf.color,sign})
 }
 const cut=sets[0].slice(-4).reduce((a,t)=>a+Math.abs(area(t.p)),0)
 assert(Math.abs(cut+Math.abs(area(leaf.p))-2*w*(M-T))<1e-7)
 return sets
}
