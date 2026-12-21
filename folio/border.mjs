// Right-hand border of the Tashfinia plate. First solve in units of the
// distance from the centre of a khatem to its tip. Only at serialization
// do we apply the small per-axis correction for the measured lattice.
const cx=738.09444, cy=364.20856, px=14.536596, py=14.432504
const dx=2*px,dy=4*py, sx=px/3, sy=py/3, q=Math.SQRT1_2
const col={ink:'#3b2b29',oxide:'#653628',sage:'#799b80',ochre:'#d49b41',
           ivory:'#f1e7cf', line:'#34291f', guide:'#ad4124'}
const fd=x=>Number(x.toFixed(5))
const pt=([x,y])=>fd(x*sx)+' '+fd(y*sy)
const seq=points=>'M'+points.map(pt).join('L')
const polygon=points=>seq(points)+'Z'
const at=([x,y],points)=>points.map(([u,v])=>[x+u,y+v])
const diamond=[[2,0],[0,2],[-2,0],[0,-2]]
const square=[[q,q],[-q,q],[-q,-q],[q,-q]]
const lozenge=[[1,0],[0,1],[-1,0],[0,-1]]
// Two superposed squares of circumradius 1. Their sides y=q and x+y=1
// meet at (1-q,q), hence sqrt(2-sqrt(2)) for the valley radius.
const star=Array.from({length:16},(_,k)=>{
 const a=k*Math.PI/8,r=k%2?Math.sqrt(2-Math.SQRT2):1
 return [r*Math.cos(a),r*Math.sin(a)]
})
let art='<path fill="'+col.ivory+'" stroke="none" d="'+polygon([[-3,-6],[3,-6],[3,6],[-3,6]])+'"/>'
let paths='', grid='',construction='',rays='',rings='',pins=''
for(let j=-2;j<=2;j++){
 for(let i=-1;i<=1;i++){
  const x=3*i,y=3*j
  const small=!!((i+j)%2)
  const fill=j%2===0 ? (small?col.oxide:col.ink) :
   (j===1)!==small ? col.sage : col.ochre
  const edge=polygon(at([x,y],small?star:diamond))
  paths+=edge
  art+='<path d="'+edge+'" fill="'+fill+'" stroke="'+col.ivory+'" stroke-width=".17" stroke-linejoin="round"/>'
  if(small){
   construction+=polygon(at([x,y],square))+polygon(at([x,y],lozenge))
   for(const [a,b] of [[1,0],[0,1],[q,q],[q,-q]]){
    rays+=seq(at([x,y],[[-a,-b],[a,b]]))
   }
  }
  rings+='<ellipse cx="'+fd(x*sx)+'" cy="'+fd(y*sy)+'" rx="'+fd(sx*(small?1:2))+'" ry="'+fd(sy*(small?1:2))+'"/>'
  pins+='<ellipse cx="'+fd(x*sx)+'" cy="'+fd(y*sy)+'" rx=".32" ry=".32"/>'
 }
 grid+=seq([[-3,j*3],[3,j*3]])
}
for(let i=-1;i<=1;i++)grid+=seq([[3*i,-6],[3*i,6]])
const lines='<path d="'+paths+'" fill="none" stroke="'+col.line+'" stroke-width=".16" stroke-linejoin="round"/>'
const guides='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="'+grid+'" stroke="'+col.line+'" stroke-width=".10" stroke-dasharray=".29 .48"/>'+
 '<g stroke="'+col.guide+'" stroke-width=".10">'+rings+'</g>'+
 '<path d="'+rays+'" stroke="'+col.guide+'" stroke-width=".07"/>'+
 '<path d="'+construction+'" stroke="'+col.guide+'" stroke-width=".19"/>'+
 '<g fill="'+col.guide+'" stroke="none">'+pins+'</g></g>'
export default {cx,cy,dx,dy,art,lines,guides}
