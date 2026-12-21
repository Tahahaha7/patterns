import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {pieces,counts}=JSON.parse(readFileSync(process.argv[2]||'weave.json'))
const key=p=>p.map(x=>x.toFixed(8)).join(',')
const fold=x=>x-Math.floor(x+.5)
const canonical=new Set(pieces.filter(p=>p.unit).map(p=>key(p.center)+'_'+p.color))
assert.equal(canonical.size,200)
for(const p of pieces){
 const id=key(p.center.map(fold))+'_'+p.color
 assert(canonical.has(id),id+' invalid color across seam')
}
const EPS=2e-8, sub=([x,y],[u,v])=>[x-u,y-v],cross=([x,y],[u,v])=>x*v-y*u
const pts=pieces.map(p=>p.points)
const segments=pts.flatMap(path=>path.map((p,j)=>[p,path[(j+1)%path.length]]))
const ys=[-.5,.5]
for(let i=0;i<segments.length;i++){
 const [p,q]=segments[i],v=sub(q,p)
 ys.push(p[1])
 if(v[0])for(const x of [-.5,.5]){
  const t=(x-p[0])/v[0]
  if(t>0&&t<1)ys.push(p[1]+t*v[1])
 }
 for(let j=0;j<i;j++){
  const [u,w]=segments[j],d=sub(w,u),r=sub(u,p),s=cross(v,d)
  if(Math.abs(s)<1e-11)continue
  const t=cross(r,d)/s,a=cross(r,v)/s
  if(t>EPS&&t<1-EPS&&a>EPS&&a<1-EPS)throw Error('unresolved edge crossing')
 }
}
// Between consecutive event heights, interval endpoints are affine in y;
// midpoint quadrature integrates all gaps and multiplicities exactly.
const heights=Array.from(new Set(ys.filter(y=>y>=-.5&&y<=.5))).sort((a,b)=>a-b)
let missing=0,overlap=0
for(let i=1;i<heights.length;i++){
 const a=heights[i-1],b=heights[i],y=(a+b)/2,d=b-a
 if(d<1e-15)continue
 const x=[]
 for(const poly of pts){
  const hits=[]
  for(let j=0;j<poly.length;j++){
   const [u,v]=poly[j],[p,q]=poly[(j+1)%poly.length]
   if((v>=y)!==(q>=y))hits.push(u+(y-v)*(p-u)/(q-v))
  }
  hits.sort((m,n)=>m-n)
  assert.equal(hits.length%2,0)
  for(let j=0;j<hits.length;j+=2){
   const l=Math.max(-.5,hits[j]),r=Math.min(.5,hits[j+1])
   if(r>l)x.push([l,1],[r,-1])
  }
 }
 x.sort(([a],[b])=>a-b)
 let n=0,p=-.5
 for(const [u,sign] of x.concat([[.5,0]])){
  if(!n)missing+=d*(u-p)
  if(n>1)overlap+=d*(u-p)*(n-1)
  n+=sign;p=u
 }
 assert.equal(n,0)
}
console.log('Uncovered area',missing,'overlap area',overlap,'in units D².')
assert(missing<EPS&&overlap<EPS)
console.log('No interior crossings. All periodic seam colors agree.')
// Each vertex coordinate, measured in valley radii, equals (u+v√2)/2.
// Extract integer coordinates for the exact shoelace area in Q(√2).
function pair(x){
 const candidates=[]
 for(let v=-24;v<=24;v++){
  const u=16*(1+Math.SQRT2)*x-v*Math.SQRT2
  if(Math.abs(u-Math.round(u))<1e-7&&Math.abs(Math.round(u))<=24)candidates.push([Math.round(u),v])
 }
 assert.equal(candidates.length,1)
 return candidates[0]
}
const mul=([a,b],[c,d])=>[a*c+2*b*d,a*d+b*c]
const plus=([a,b],[c,d])=>[a+c,b+d]
let sum=[0,0],areas={}
for(const p of pieces.filter(p=>p.unit)){
 const points=p.points.map(([x,y])=>[pair(x),pair(y)])
 let S=[0,0]
 points.forEach(([x,y],i)=>{
  const [X,Y]=points[(i+1)%points.length]
  S=plus(S,sub(mul(x,Y),mul(X,y)))
 })
 if(areas[p.family])assert.deepEqual(areas[p.family],S)
 areas[p.family]=S
 sum=plus(sum,S)
}
assert.deepEqual(sum,[192*8,128*8])
console.log('Coefficients of the per-template areas (u+v√2)a²')
console.log(Object.fromEntries(Object.entries(areas).map(([k,v])=>[k,v.map(x=>x/8)])))
console.log('Weighted area = (192+128√2)a² = D² exactly.')
