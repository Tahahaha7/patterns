// Unit lengths are multiples of the half width of one ribbon.
const a=3.35, cx=401.29,cy=182.95, R=Math.SQRT2;
const b=1+R, c=b+2, q=b+R, d=q+2, e=d+R, f=e+2, g=f+R, h=g+2;
const w=2*b,z=w*R, t=2*w+z, p=t+w;
const dx=2*p*a,dy=dx;
const lines=[];
// Rotate a segment and its reflection in 45° steps. Every offset belongs to Z[√2].
function orbit(x0,x1,y,N=8){
  for(let i=0;i<N;i++){
    const c=Math.cos(2*Math.PI*i/N),s=Math.sin(2*Math.PI*i/N);
    for(let k of [-1,1]) lines.push([x0*c-y*k*s,x0*s+y*k*c,x1*c-y*k*s,x1*s+y*k*c]);
  }
}
orbit(0,d,1)
orbit(1,q,q)
orbit(1,f,d)
orbit(0,c,e)
orbit(0,c,f)
orbit(0,1,f+2)
orbit(g,t-3,b)
orbit(e,t-3,c)
orbit(c,h,g)
const B=t-1,L=t-R,M=t+R;
// Continue with quarter turns where the gold fringe meets the square mesh.
function oct(x,y,X,Y){
 for(let i=0;i<4;i++) {
   for(let k of [1,-1]) lines.push([x,y*k,X,Y*k]);
   [x,y,X,Y]=[-y,x,-Y,X]
 }
}
orbit(d,2*w-1,2*w-1)
oct(f+3,1,p,1)
oct(f+3,1,f+4,0)
oct(f+3,1,f+4-b,b)
oct(t-3,b,t-2,b+1)
oct(t-2,b+1,t-3,c)
oct(h,g,p,g)
oct(0,B,p,B)
oct(0,t+1,p,t+1)
oct(0,p-1,p,p-1)
oct(d,h,p,h)
oct(g,d,p,d)
oct(g,d+2,p,d+2)
oct(M,0,M/2,M/2)
oct(L,0,g,c)
oct((t+z-R)/2,(t+z-R)/2,p,t+z-R-p)
oct((t+z+R)/2,(t+z+R)/2,p,t+z+R-p)
oct(t-R/2,t-R/2,p,2*t-R-p)
oct(t+R/2,t+R/2,p,2*t+R-p)
oct((t+g+1)/2,(t+g+1)/2,p,t+g+1-p)
oct(p-w/2,p-w/2,p,p-w)
oct(g,d,p,p-w)
oct(p-R/2,p-R/2,p,p-R)
for(const off of [R,2*w-R,2*w+R,t-R,t+R]){
 const x=off===R?t/2+R:off<13?B:off;
 oct(x,x-off,p,p-off)
}
const n=x=>Number((a*x).toFixed(4));
const path=lines.map(l=>'M'+l.map(n).join(' ')).join('');
// Split the line arrangement into polygonal faces.
const vv=new Map();
const node=(x,y)=>{
  const id=n(x)+','+n(y);
  if(!vv.has(id))vv.set(id,{x,y,neighbors:new Set(),v:new Set()});
  return vv.get(id);
};
for(let l of lines) {
  const [x,y,u,v]=l,X=u-x,Y=v-y;
  const set=new Set([node(x,y),node(u,v)]);
  for(let [xx,yy,uu,vv] of lines){
    const U=uu-xx,V=vv-yy,den=X*V-Y*U;
    if(Math.abs(den)<.00001) continue;
    const a=((xx-x)*V-(yy-y)*U)/den,b=((xx-x)*Y-(yy-y)*X)/den;
    if(Math.min(a,b)>-1e-6&&Math.max(a,b)<1.000001) set.add(node(x+a*X,y+a*Y));
  }
  let prev;
  for(const pt of [...set].sort((a,b)=>(a.x-b.x)*X+(a.y-b.y)*Y)) {
    if(prev){prev.neighbors.add(pt);pt.neighbors.add(prev);}
    prev=pt;
  }
}
for(const pt of vv.values()){
 const ang=p=>Math.atan2(p.y-pt.y,p.x-pt.x)
 pt.edges=[...pt.neighbors].sort((a,b)=>ang(a)-ang(b));
}
// Walk consecutive directed edges in angular order to recover each bounded face.
const palette={};
for(const pt of vv.values())for(const next of pt.edges) {
  let u=pt,v=next,area=0,x=0,y=0,face='';
  if(u.v.has(v))continue;
  while(!u.v.has(v)){
    u.v.add(v);
    let cross=u.x*v.y-u.y*v.x;
    area+=cross;x+=(u.x+v.x)*cross;y+=(u.y+v.y)*cross;
    face+=(face?' ':'M')+n(u.x)+','+n(u.y);
    [u,v]=[v,v.edges[(v.edges.indexOf(u)+v.edges.length-1)%v.edges.length]];
  }
  if(area<=1e-4)continue;
  x/=3*area;y/=3*area;
  const r=Math.hypot(x,y);
  const phi=Math.atan2(Math.min(Math.abs(x),Math.abs(y)),Math.max(Math.abs(x),Math.abs(y)))
  const color=paint(r,phi,area/2);
  if(color)(palette[color]??=[]).push(face+'Z');
}
// Colors are grouped by radius, angle and area for visual correspondence to the plate.
function paint(r,phi,area){
 if(area<.5)return;
 if(r<4)return;
 if(r<5.4)return '#d4a348'
 if(r<7)return '#849064'
 if(r<8)return;
 if(r>8.75&&r<10.5)return;
 if(r<11.1)return '#61929a'
 if(r>13&&r<13.8&&area>3)return;
 if(r>12&&r<13.1&&phi>.32)return "#61929a";
 if(r>15.3&&r<15.6&&phi>.4)return "#dba744";
 if(r<15.5)return '#d4a348'
}
const art='<g stroke="none"><rect fill="#493128" x="'+(-dx/2)+'" y="'+(-dy/2)+'" width="'+dx+'" height="'+dy+'"/>'+Object.entries(palette).map(([k,v])=>'<path fill="'+k+'" d="'+v.join('')+'"/>').join('')+'</g><path fill="none" d="'+path+'"/>';
// The crossing of the rotated and unrotated ribbons at (g,c) defines
// the eight secondary axes. Two concentric squares pass through these
// midpoints on the blue bands. The outer frame is a proposed repeat.
const rho=Math.hypot(g,c);
let construction='';
for(let j=0;j<16;j++) {
 const theta=j*Math.PI/8;
 construction+='M0 0L'+n(B*Math.cos(theta))+','+n(B*Math.sin(theta));
}
function polygon(r,phase,count){
 let d='';
 for(let i=0;i<count;i++){
   const theta=phase+i*2*Math.PI/count;
   d+=(i?'L':'M')+n(r*Math.cos(theta))+','+n(r*Math.sin(theta));
 }
 return d+'Z';
}
for(const k of [0,1]) {
 construction+=polygon(rho,Math.PI/8+k*Math.PI/4,4);
 construction+=polygon(R,k*Math.PI/4,4);
}
construction+=polygon(B*R,Math.PI/4,4);
const guides=[R,2+R,4+R,t/2,rho,B].map(v=>'<circle r="'+n(v)+'"/>').join('')+'<path d="'+construction+'"/>';
export default {cx,cy,dx,dy,art,guides};
