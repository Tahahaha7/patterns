// Middle left panel. Lengths are measured in radii of the central star valleys.
// The drawing is symmetric under reflection, so orientation of the vertical
// axis is immaterial. The projection uses the two fitted plate intervals.
const cx=201.30718922,cy=275.56368660,dx=62.80800575,dy=62.42206265
const r=Math.SQRT2,a=1+r,c=2*a,q=2*c,d=4*c
const id=([x,y])=>[x,y],rev=([x,y])=>[y,x],flip=([x,y])=>[x,-y]
const bis=([x,y])=>[(x+y)/r,(x-y)/r]
const polar=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
const rot=([x,y],t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]
const add=([x,y],[p,s])=>[x+p,y+s]
const O=[0,0],M=[a,0],G=[c-1,2-r],H=[c-1,3-r],V=[a/2,.5],W=[1,0]
const blue='#719ca6',gold='#dda849',brown='#493429',dust='#684232'
const ivory='#f1e7cf',ink='#34291f',red='#ad4124'
const z=n=>+n.toFixed(4)
const project=([x,y])=>z(x*dx/d)+' '+z(y*dy/d)
const path=(pts,closed=false)=>'M'+pts.map(project).join('L')+(closed?'Z':'')
const paint=(data,fill,stroke,width)=>'<path d="'+data+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>'
const fills=new Map(),segments=new Map()
function contour(points,fill){
 const [X,Y]=[0,1].map(i=>points.map(p=>p[i]))
 if(Math.min(...X)>q+.5||Math.max(...X)<-q-.5||Math.min(...Y)>q+.5||Math.max(...Y)<-q-.5)return
 if(fill)fills.set(fill,(fills.get(fill)||'')+path(points,true))
 for(let i=1;i<points.length+(fill?1:0);i++){
  const u=points[i-1],v=points[i%points.length]
  const key=[project(u),project(v)].sort().join('|')
  segments.set(key,path([u,v]))
 }
}
// One eighth of the center, reflected within the sector. The two lines
// passing through M have slopes ±tan(π/8). The star vertices alternate.
const petal=[V,M,G,H,bis(G),bis(M)]
function flower(C,swap=false){
 const center=[],turn=(p,t)=>add(rot(p,t),C)
 for(let j=0;j<8;j++){
  const t=j*Math.PI/4
  center.push(turn(W,t),turn(V,t))
  contour(petal.map(p=>turn(p,t)),swap?gold:blue)
 }
 contour(center,swap?blue:gold)
}
// The corner flowers are the opposite color. Their centers are at (±q,±q).
flower(O)
for(const i of [-1,1])for(const j of [-1,1])flower([q*i,q*j],true)
// The narrow grout lines turn at 45° or follow the sides of the square.
// Generate the interstices by reflecting the triangle bounded by the x-axis,
// x=y and x+y=q, then copying it about the origin.
const seed=[
 [G,[c-1,a],[c,c-r]],
 [bis(G),[3+r,1]],
 [[c-1,1],[q-r+1,1]],
 [[c+1,r-1],[c+1,c-1],[c+r-1,c-1],[c,c-r]],
 [[c+1,r-1],[c+2,r]],
 [[q-r,0],[c,c-r]],
 [[q-r,0],[q-r+1,1]],
 [[q-1,r-1],[q-1,1]],
 [[c+1-(r-1),0],[c+1,r-1],[c+r,0]]
]
for(let j=0;j<4;j++){
 const t=j*Math.PI/2
 for(const transform of [id,rev]){
  for(const other of [id,([x,y])=>[q-y,q-x]]){
   for(const chain of seed)contour(chain.map(p=>rot(transform(other(p)),t)))
  }
 }
}
// Eight-point stars at intermediate lattice positions. Distinct color
// choices reflect a tonal variation in the painted brown tracery.
for(const C of [[c,c],[c,-c],[-c,-c],[-c,c],[q,0],[-q,0],[0,q],[0,-q]]){
 const star=Array.from({length:16},(_,j)=>add(polar(j%2?Math.hypot(1,r-1):r,j*Math.PI/8),C))
 contour(star,C[0]&&C[1]?'#372723':dust)
}
const mesh=Array.from(segments.values()).join('')
let art=paint(path([[-q-1,-q-1],[q+1,-q-1],[q+1,q+1],[-q-1,q+1]],true),brown,'none',0)
for(const [color,face] of fills)art+=paint(face,color,'none',0)
art+=paint(mesh,'none',ivory,1.135)
const lines=paint(mesh,'none',ink,.164)
const circ=(R,color,w)=>'<ellipse cx="0" cy="0" rx="'+z(R*dx/d)+'" ry="'+z(R*dy/d)+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>'
const frame=Array.from({length:8},(_,i)=>rot(H,i*Math.PI/4))
let guides=circ(Math.hypot(...V),red,.117)+circ(a,ink,.103)+circ(Math.hypot(...H),red,.146)
guides+=paint(path(frame,true),'none',ink,.105)
let axes='',details=''
for(let j=0;j<8;j++){
 const u=j*Math.PI/4
 axes+=path([O,rot([c,0],u)])+path([O,rot(H,u)])
 details+=path(petal.map(p=>rot(p,u)),true)
}
guides+='<g stroke-dasharray=".54 .41">'+paint(axes,'none',ink,.115)+'</g>'
guides+=paint(details,'none',ink,.153)
guides+=paint(path([flip(G),M,V,W])+path([G,M,flip(V),W])+path([O,H]),'none',red,.239)
guides+=paint(path(petal,true),'rgba(173,65,36,.10)',red,.217)
for(const p of [O,V,M,G,H,W])guides+='<circle cx="'+z(p[0]*dx/d)+'" cy="'+z(p[1]*dy/d)+'" r=".30" fill="'+red+'"/>'
export default {cx,cy,dx,dy,art,lines,guides}
