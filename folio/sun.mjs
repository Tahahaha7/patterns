// Danjoy plate, lower left border. Coordinates use a horizontal repeat as the
// reference length. The final y projection registers the two painted rows.
const cx=186.99369, cy=440.39047, dx=67.11556, dy=2*57.215
const sqrt3=Math.sqrt(3), D=dx/2, H=sqrt3*D
const deg=Math.PI/180, w=dx*.0462, q=w/sqrt3, A=D-2*w, B=D-w
const large=A,small=A-4*q
const brown='#59362c', deep='#362426', red='#773f2e',clay='#60382a', ochre='#bb844c'
const blue='#5c969a', teal='#387677', green='#798977', pale='#b4a581'
const raw=new Map(), shape=[], ink='#34291f', hot='#ad4124'
const fixed=n=>Number(n.toFixed(4))
const R=([x,y],a)=>[x*Math.cos(a*deg)-y*Math.sin(a*deg),x*Math.sin(a*deg)+y*Math.cos(a*deg)]
const ray=(r,a)=>R([r,0],a)
const reflect=([x,y])=>[x,-y]
const mirror=(p,a)=>R(reflect(p),2*a)
const star=(n,r,s,angle=0)=>Array.from({length:n*2},(_,i)=>ray(i%2?s:r,angle+i*180/n))
const paired=(p,a=0)=>[...p,...p.slice(1,-1).reverse().map(v=>mirror(v,a))]
const stroke=(c,width,d,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none" stroke-linejoin="round" stroke-linecap="round" '+dash+'/>'
const path=P=>'M'+P.map(([x,y])=>fixed(x)+' '+fixed(y)).join('L')
const project=([x,y])=>[x,y*dy/(2*H)]
function tile(poly,c){
 const P=poly.map(project)
 if([0,1].some(axis=>[-1,1].some(k=>P.every(p=>k*p[axis]>[D,dy/2][axis]+.7))))return
 const item=path(P)+'Z'
 raw.set(c,(raw.get(c)||'')+item)
 shape.push(item)
}
let light='',heavy='',construction=''
const line=P=>path(P.map(project))
function flower(x,y,n){
 const place=(p,a=0)=>{const [u,v]=R(p,a);return [x+u,y+v]}
 const set=(poly,c,a)=>tile(poly.map(pt=>place(pt,a)),c)
 const alpha=180/n, tip=n===18?large:small
 const shoulder=w/Math.tan(alpha*deg), apex=w/Math.sin(2*alpha*deg),valley=w/Math.sin(3*alpha*deg)
 const C=[shoulder,w],G=[tip-q,w],M=[tip,0],T=[apex,0]
 const leaf=paired([T,C,G,M])
 set(star(n,apex,valley),deep)
 for(let j=0;j<n;j++){
  const a=j*2*alpha
  set(leaf,n===18?brown:clay,a)
  set([ray(valley,alpha),T,C,R(T,2*alpha)],red,a)
 }
 for(let i=0;i<6;i++){
  const a=i*60
  const pair=(P,color)=>{set(P,color,a);set(P.map(reflect),color,a)}
  const V=ray(large,20),corner=[V[0],V[0]/sqrt3], U=[B,B/sqrt3]
  const gate=[B,V[1]-(B-V[0])/sqrt3]
  const barr=[B,3*q]
  const mid=mirror(G,alpha)
  const edge=mirror(M,alpha)
  const cut=[B,q], P=[A,0]
  if(n===18){
   pair([C,G,mid],green)
   pair([G,P,cut,barr,gate,V,mid],i%3===0?teal:blue)
   const L=R(C,20), J=R(G,20)
   set(paired([L,J,V,corner],30),deep,a)
  }else{
   const notch=ray(15.4,15)
   const end=ray(25.75,15)
   const e=[21.8,w],m=[23.1,3.9],o=[21.9,4.9]
   pair(paired([notch,[17.5,4.06],G,[19.65,2.9],e,[21.6,4.4],end],15),deep)
   pair(paired([C,G,[17.5,4.06],notch],15),green)
   const cap=[M,G,[19.65,2.9],e,[23.8,1.3],[23.8,0]]
   set(paired(cap),i%3===0?brown:green,a)
   pair([[23.8,0],[23.8,1.3],e,[21.6,4.4],end,V,gate,barr,cut,P],i%3===0?teal:blue)
   set(paired([edge,mid,mirror([19.65,2.9],15),mirror(e,15),mirror([21.6,4.4],15),end,V,corner],30),green,a)
  }
  set(paired([corner,V,gate,U],30),brown,a)
  // Each shared star, transverse band and hexagonal node is drawn once.
  if(i<3){
   const add=(P,c)=>set(P.map(([u,v])=>[u+D,v]),c,a)
   add(star(6,2*w,2*q),deep)
   for(const sign of [1,-1])add([[0,2*q],[w,3*q],[w,B/sqrt3],[0,D/sqrt3-2*q],[-w,B/sqrt3],[-w,3*q]].map(([u,v])=>[u,v*sign]),brown)
  }
  if(i<2){
   set(star(3,2*q,2*q,30).map(([u,v])=>[u+D,v+D/sqrt3]),n===18?ochre:pale,a)
  }
 }
 const hex=star(3,2*D/sqrt3,2*D/sqrt3,30).map(v=>place(v))
 light+=line(hex)+'Z'
 const circle=r=>'<ellipse cx="'+fixed(x)+'" cy="'+fixed(y*dy/(2*H))+'" rx="'+fixed(r)+'" ry="'+fixed(r*dy/(2*H))+'" fill="none" stroke="'+ink+'" stroke-width=".105"/>'
 construction+=circle(tip)+circle(apex)+circle(Math.hypot(...C))
 for(let j=0;j<n;j++)light+=line([[x,y],place(ray(tip+2,2*alpha*j))])
 heavy+=line(leaf.map(p=>place(p)))+'Z'+line([place([0,w]),place(G)])+line([[x,y],place(C)])
 for(const point of [[0,0],C,T,M,G]){
  const [u,v]=project(place(point))
  construction+='<circle cx="'+fixed(u)+'" cy="'+fixed(v)+'" r=".39" fill="'+hot+'"/>'
 }
}
// One centered flower and the corner quarters; guard centers contribute
// shared edge polygons intersecting the frame.
for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
 const x=(i+Math.abs(j)*.5)*dx
 if(x>D*2+.1)continue
 flower(x,j*H,j===0?18:12)
}
const art='<g stroke="#f1e7cf" stroke-width="1.13" stroke-linejoin="round">'+[...raw].map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</g>'
const lines=stroke(ink,.176,shape.join(''))
const guides=stroke(ink,.095,light,'stroke-dasharray=".7 .6"')+construction+stroke(hot,.3,heavy)
export default {cx,cy,dx,dy,art,lines,guides}
