// Lower-left border from Danjoy's Tashfinia plate.
// Geometry agrees with the Folio II reconstruction, before grout and the
// independent y projection. Coordinates in the output use y up, d = 1.
// Run node sun.mjs [window width in horizontal repeats].
import {writeFileSync} from 'node:fs'

const d=67.11556, D=d/2, sqrt3=Math.sqrt(3), H=sqrt3*D
const deg=Math.PI/180,w=d*.0462,q=w/sqrt3,A=D-2*w,B=D-w
const large=A,small=A-4*q
const brown='#59362c', deep='#362426', red='#773f2e',clay='#60382a', ochre='#bb844c'
const blue='#5c969a', teal='#387677', green='#798977', pale='#b4a581'
const R=([x,y],a)=>[x*Math.cos(a*deg)-y*Math.sin(a*deg),x*Math.sin(a*deg)+y*Math.cos(a*deg)]
const ray=(r,a)=>R([r,0],a)
const reflect=([x,y])=>[x,-y]
const mirror=(p,a)=>R(reflect(p),2*a)
const star=(n,r,s,angle=0)=>Array.from({length:n*2},(_,i)=>ray(i%2?s:r,angle+i*180/n))
const paired=(p,a=0)=>[...p,...p.slice(1,-1).reverse().map(v=>mirror(v,a))]
const rounded=v=>+v.toFixed(9)
const area=p=>p.reduce((a,[x,y],i)=>a+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2

export function pieces(span=2.3){
 const tiles=[]
 function flower(col,row){
  const odd=Math.abs(row)%2
  const n=odd?12:18
  const x=(col+odd/2)*d,y=-row*H
  const unit=col===0&&(row===0||row===1)
  const set=(poly,color,family,phase,k=0,a=0)=>{
   const p=poly.map(pt=>{
    const [u,v]=R(pt,a)
    return [rounded((x+u)/d),rounded(-(y+v)/d)]
   })
   if(!unit&&[0,1].some(axis=>[-1,1].some(sign=>p.every(pt=>pt[axis]*sign>span/2))))return
   const s=area(p)
   if(Math.abs(s)<1e-10)throw Error('degenerate '+family)
   if(s<0)p.reverse()
   tiles.push({p,color,family,col,row,n,k,phase,unit})
  }
  const alpha=180/n,tip=n===18?large:small
  const shoulder=w/Math.tan(alpha*deg),apex=w/Math.sin(2*alpha*deg),valley=w/Math.sin(3*alpha*deg)
  const C=[shoulder,w],G=[tip-q,w],M=[tip,0],T=[apex,0]
  const leaf=paired([T,C,G,M])
  set(star(n,apex,valley),deep,'core',0)
  for(let j=0;j<n;j++){
   set(leaf,n===18?brown:clay,'petal',2,j,-j*2*alpha)
   set([ray(valley,alpha),T,C,R(T,2*alpha)],red,'kite',1,j,-(j+1)*2*alpha)
  }
  for(let i=0;i<6;i++){
   const a=i*60
   const k=(6-i)%6
   const pair=(P,color,name,phase)=>{
    set(P,color,name,phase,2*k,a)
    set(P.map(reflect),color,name,phase,2*k+1,a)
   }
   const V=ray(large,20),corner=[V[0],V[0]/sqrt3],U=[B,B/sqrt3]
   const gate=[B,V[1]-(B-V[0])/sqrt3]
   const barr=[B,3*q]
   const mid=mirror(G,alpha),edge=mirror(M,alpha)
   const cut=[B,q],P=[A,0]
   if(n===18){
    pair([C,G,mid],green,'wedge',3)
    pair([G,P,cut,barr,gate,V,mid],i%3===0?teal:blue,'shoulder',4)
    const L=R(C,20),J=R(G,20)
    set(paired([L,J,V,corner],30),deep,'spear',3,k,a)
   }else{
    // The upper flowers are clipped on the painting. The cap and
    // surrounding bends are a fitted completion in the original units.
    const notch=ray(15.4,15),end=ray(25.75,15),e=[21.8,w]
    pair(paired([notch,[17.5,4.06],G,[19.65,2.9],e,[21.6,4.4],end],15),deep,'fan-tip',3)
    pair(paired([C,G,[17.5,4.06],notch],15),green,'fan-wedge',3)
    const cap=[M,G,[19.65,2.9],e,[23.8,1.3],[23.8,0]]
    set(paired(cap),i%3===0?brown:green,'fan-cap',3,k,a)
    pair([[23.8,0],[23.8,1.3],e,[21.6,4.4],end,V,gate,barr,cut,P],i%3===0?teal:blue,'fan-shoulder',4)
    set(paired([edge,mid,mirror([19.65,2.9],15),mirror(e,15),mirror([21.6,4.4],15),end,V,corner],30),green,'fan-spear',3,k,a)
   }
   set(paired([corner,V,gate,U],30),brown,'cap',4,k,a)
   // A center owns the three shared edge junctions with positive plate
   // axis angles and two adjacent hexagonal nodes. Never duplicate them.
   if(i<3){
    const add=(P,c,family,z)=>set(P.map(([u,v])=>[u+D,v]),c,family,5,z,a)
    add(star(6,2*w,2*q),deep,'star',k)
    for(const sign of [1,-1])add([[0,2*q],[w,3*q],[w,B/sqrt3],[0,D/sqrt3-2*q],[-w,B/sqrt3],[-w,3*q]].map(([u,v])=>[u,v*sign]),brown,'strap',k*2+(sign+1)/2)
   }
   if(i<2)set(star(3,2*q,2*q,30).map(([u,v])=>[u+D,v+D/sqrt3]),n===18?ochre:pale,'node',6,k,a)
  }
 }
 for(let row=-Math.ceil(span/sqrt3)-2;row<=Math.ceil(span/sqrt3)+2;row++)
  for(let col=-Math.ceil(span/2)-2;col<=Math.ceil(span/2)+2;col++)flower(col,row)
 const r2=t=>(t.col+Math.abs(t.row)%2*.5)**2+.75*t.row**2
 return tiles.sort((a,b)=>r2(a)-r2(b)||a.row-b.row||a.col-b.col||a.phase-b.phase||a.family.localeCompare(b.family)||a.k-b.k)
}
if(import.meta.url===new URL('file://'+process.argv[1]).href){
 const tiles=pieces(+process.argv[2]||2.3)
 const unit=tiles.filter(t=>t.unit)
 console.log('full window',tiles.length,'repeat',unit.length,'area',unit.reduce((s,t)=>s+area(t.p),0),'expected',sqrt3)
 writeFileSync('sun.json',JSON.stringify(tiles))
}
