// Usage: node split.mjs /path/to/folio/weave.mjs [output.json]
// The source stores ungrouted polygon boundaries projected onto Danjoy's plate.
// Recover the original radical lattice, node all segments and walk planar faces.
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {default:t}=await import(pathToFileURL(resolve(process.argv[2]||'../zellij/dist/folio/weave.mjs')))
const R=Math.SQRT2, D=8*(1+R), eps=1e-8
const add=([x,y],[u,v])=>[x+u,y+v], sub=([x,y],[u,v])=>[x-u,y-v]
const scale=([x,y],s)=>[x*s,y*s], dot=([x,y],[u,v])=>x*u+y*v
const cross=([x,y],[u,v])=>x*v-y*u
const near=(x,y)=>Math.abs(x-y)<eps
const key=p=>p.map(x=>Math.round(x/eps)).join(',')
const matches=(s,re)=>Array.from(s.matchAll(re))
// All endpoints are of form (u+v√2)/2; the d attribute rounds to 4 decimals.
// Require unique recovery within the known rounding tolerance.
function radical(x,s){
 const a=[]
 for(let v=-24;v<=24;v++){
  const u=Math.round(x*2*D/s-v*R), b=(u+v*R)/2
  if(Math.abs(u)<=24&&Math.abs(b*s/D-x)<.0000501)a.push(b/D)
 }
 assert.equal(a.length,1,'invalid radical at '+x)
 return a[0]
}
const decode=s=>s.split(/[ML]/).filter(Boolean).map(pt=>pt.split(' ').map((x,i)=>radical(+x,i?t.dy:t.dx)))
const raw=matches(t.lines,/M([-\d. ]+L[-\d. ]+)/g).map(x=>decode(x[1]))
const colors=matches(t.art,/path d="([^"]+)" fill="(#[\da-f]+)"/g)
const fill=colors.slice(1).flatMap(([,d,col])=>d.split('Z').filter(Boolean).map(s=>[decode(s),col]))
const overlaps=(pts,b=.501)=>[0,1].every(k=>Math.min(...pts.map(p=>p[k]))<b-eps&&Math.max(...pts.map(p=>p[k]))>-b+eps)
const base=new Map()
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(const seg of raw){
 const pair=seg.map(p=>add(p,[x,y]))
 if(overlaps(pair,.84))base.set(pair.map(key).sort().join(';'),pair)
}
const edges=[...base.values()].map(([p,q])=>({p,a:sub(q,p),bins:[0,1]}))
function insert(e,x){if(x>-eps&&x<1+eps)e.bins.push(x)}
for(let i=0;i<edges.length;i++)for(let j=0;j<i;j++){
 const e=edges[i], f=edges[j], a=e.a,b=f.a,v=sub(f.p,e.p),z=cross(a,b)
 if(Math.abs(z)<eps){
  if(Math.abs(cross(v,a))>eps)continue
  for(const point of [v,add(v,b)])insert(e,dot(point,a)/dot(a,a))
  for(const point of [scale(v,-1),sub(a,v)])insert(f,dot(point,b)/dot(b,b))
  continue
 }
 const u=cross(v,b)/z,w=cross(v,a)/z
 if(u>-eps&&u<1+eps&&w>-eps&&w<1+eps){insert(e,u);insert(f,w)}
}
const nodes=new Map()
function node(p){
 const k=key(p)
 if(!nodes.has(k))nodes.set(k,{p,next:new Set(),done:new Set()})
 return nodes.get(k)
}
for(const {p,a,bins} of edges){
 let prev
 for(const u of bins.sort((a,b)=>a-b)){
  const curr=node(add(p,scale(a,u)))
  if(prev&&prev!==curr){prev.next.add(curr);curr.next.add(prev)}
  prev=curr
 }
}
for(const n of nodes.values()){
 const angle=m=>Math.atan2(m.p[1]-n.p[1],m.p[0]-n.p[0])
 n.fan=[...n.next].sort((p,q)=>angle(p)-angle(q))
}
const pieces=[]
function inside(poly,p){
 let hit=false
 for(let i=0;i<poly.length;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length]
  if((y>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)hit=!hit
 }
 return hit
}
function area(pts){return pts.reduce((n,p,i)=>n+cross(p,pts[(i+1)%pts.length]),0)/2}
function centroid(pts){
 let s=[0,0]
 pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];s=add(s,scale(add(p,q),cross(p,q)))})
 return scale(s,1/(6*area(pts)))
}
for(const n of nodes.values())for(const m of n.next){
 if(n.done.has(m))continue
 let a=n,b=m
 const cycle=[]
 do{
  a.done.add(b);cycle.push(a.p)
  const fan=b.fan
  ;[a,b]=[b,fan[(fan.indexOf(a)+fan.length-1)%fan.length]]
 }while(a!==n||b!==m)
 if(area(cycle)<eps)continue
 const points=cycle.filter((p,i)=>Math.abs(cross(sub(cycle[(i+cycle.length-1)%cycle.length],p),sub(cycle[(i+1)%cycle.length],p)))>eps)
 if(!overlaps(points,.5))continue
 const center=centroid(points)
 const test=add(scale(add(points[0],points[1]),.5),scale([points[0][1]-points[1][1],points[1][0]-points[0][0]],.00001))
 assert(inside(points,test))
 const wrap=test.map(a=>a-Math.floor(a+.5))
 const color=fill.find(([poly])=>inside(poly,wrap))?.[1]||colors[0][2]
 const unit=center.every(x=>x>=-.5-eps&&x<.5-eps)
 pieces.push({points,center,color,unit})
}
// Classify by the complete congruence invariant of ordered pairwise distances,
// minimizing over every starting point and both traversal directions.
function signature(points){
 const n=points.length,items=[]
 for(const sign of [1,-1])for(let i=0;i<n;i++){
  const p=points.map((_,j)=>points[(n+i+j*sign)%n])
  items.push(p.flatMap((a,j)=>p.slice(j+1).map(b=>Math.round(Math.hypot(...sub(a,b))/eps))).join(','))
 }
 return items.sort()[0]
}
const templates={}
const family=p=>{
 const n=p.points.length,A=area(p.points)*D*D
 if(n===16)return A>4.1?'joining-star':'core'
 if(n===6)return A<3.8?'short-hexagon':A<5?'petal':'long-hexagon'
 if(n===4)return A<.5?'small-square':A<.8?'wedge':A<1?'kite':'square'
 return {3:'triangle',8:'octagon',10:'decagon',12:'dodecagon'}[n]
}
for(const p of pieces){
 p.family=family(p)
 const sig=signature(p.points)
 if(!templates[p.family])templates[p.family]=sig
 assert.equal(sig,templates[p.family])
}
assert.equal(new Set(Object.values(templates)).size,13)
const phases=['core','petal','wedge','joining-star']
const radial=p=>Math.hypot(...p.center)
function stage(p){
 const n=phases.indexOf(p.family)
 return n<0?7:n===3?6:n+(radial(p)>.3?3:0)
}
const az=({center:[x,y]})=>(Math.atan2(y,x)+Math.PI*2+.001)%(Math.PI*2)
pieces.sort((a,b)=>stage(a)-stage(b)||(near(radial(a),radial(b))?az(a)-az(b):radial(a)-radial(b)))
const round=x=>+x.toFixed(10)
pieces.forEach((p,j)=>{
 p.points=p.points.map(q=>q.map(round)); p.center=p.center.map(round)
 p.order=j
})
const reps=pieces.filter(p=>p.unit)
const counts=Object.fromEntries(Object.entries(Object.groupBy(reps,p=>p.family)).map(([k,v])=>[k,v.length]))
const out={window:[-.5,-.5,.5,.5],y:'down',counts,pieces}
fs.writeFileSync(process.argv[3]||'weave.json',JSON.stringify(out))
console.log('Families by number of whole pieces in a periodic cell',counts)
console.log('Visible pieces, full representatives, unit area:',pieces.length,reps.length,reps.reduce((a,p)=>a+area(p.points),0))
