import {field,photo,res} from './dial.js'
const ink='#35241e',carmine='#ac3e25',jade='#126a6a',light='#b3a38d',paper='#f7f1e6'
const pi=Math.PI,tau=2*pi,root=Math.SQRT2
export const limit=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const step=(n,a,b)=>{const t=limit((n-a)/(b-a));return t*t*(3-2*t)}
const xy=(a,r)=>[r*Math.cos(a),r*Math.sin(a)]
const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
function layer(ctx,f,paint){
 if(f<.00001)return
 ctx.save()
 ctx.globalAlpha*=limit(f)
 paint()
 ctx.restore()
}
function chart(ctx,k,w,h,d,p){
 const r=Math.min(w,h),u=d*limit(r/d/540,.77,1.41)
 const s=[r*1.72,r*3.78,r*.391][k],ox=k===2?w/2:w/2-r*.34,oy=k===2?h/2:h/2+r*.036
 const O=[0,0],at=([x,y])=>[ox+x*s,oy-y*s]
 const scaleQ=r/d
 const line=(points,col=ink,size=1.6,dash=false,fill=null)=>{
  ctx.beginPath()
  points.forEach((p,i)=>i?ctx.lineTo(...at(p)):ctx.moveTo(...at(p)))
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  ctx.setLineDash(dash?[5*u,6*u]:[]);ctx.lineWidth=size*u;ctx.strokeStyle=col
  ctx.stroke();ctx.setLineDash([])
 }
 const circle=(rad,col=light,dashed=false)=>{
  ctx.beginPath();ctx.arc(ox,oy,rad*s,0,tau);ctx.strokeStyle=col;ctx.lineWidth=u
  ctx.setLineDash(dashed?[4*u,5*u]:[]);ctx.stroke();ctx.setLineDash([])
 }
 const mark=(a,name,dx,dy,col=ink,handle=false)=>{
  const [x,y]=at(a)
  ctx.beginPath();ctx.arc(x,y,(handle?7:4)*u,0,tau)
  ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=paper;ctx.lineWidth=u*1.7;ctx.stroke()
  if(handle){
   ctx.beginPath();ctx.arc(x,y,13*u,0,tau);ctx.lineWidth=u*1.1;ctx.strokeStyle=col;ctx.stroke()
  }
  if(!name)return
  ctx.fillStyle=col;ctx.strokeStyle=paper;ctx.lineWidth=5*u
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='italic '+(23*u)+'px Georgia,serif'
  ctx.strokeText(name,x+dx*u,y+dy*u);ctx.fillText(name,x+dx*u,y+dy*u)
 }
 ctx.lineCap='round';ctx.lineJoin='round'
 line([[-r/s,0],[r/s,0]],light,1,true)
 let knob,solve
 if(k===0){
  const a=pi/18,z=p/Math.tan(a),radius=p/Math.sin(2*a)
  const T=[radius,0],C=[z,p],M=[.5-2*p,0],G=[M[0]-p/Math.sqrt(3),p]
  const leaf=[T,C,G,M,[G[0],-p],[z,-p],T]
  circle(radius,light,true);circle(p/Math.sin(a),light);circle(M[0],light,true)
  for(let j=-9;j<9;j++){
   line([O,xy(2*j*a,.6)],'#c7b7a393',.9,true)
   line(leaf.map(point=>rot(point,2*j*a)),'#9b8a755e',1.2)
  }
  line(leaf,ink,2.2,false,'#e4af5331')
  line([O,xy(a,.55)],jade,1.6,true)
  line([O,T],carmine,2.7)
  line([T,C],carmine,2.7)
  line([C,[z,0]],jade,1.7)
  line([[z-.01,0],[z-.01,.01],[z,.01]],jade,1.1)
  mark(O,'O',-15,19);mark(T,'T',1,22,carmine)
  mark(G,'G',2,-21);mark(M,'M',17,4)
  mark(C,'C',-2,-27,jade,true)
  knob=C;solve=([x])=>x*Math.tan(a)
 }else if(k===1){
  const t=root-1,V=[p/2,p*t/2],M=[p,0],W=[p*t,0],b=(1+2*root)*p*t
  const G=[b,(2-root)*p*t],H=[b,(3-root)*p*t],reflect=([x,y])=>[(x+y)/root,(x-y)/root]
  const petal=[V,M,G,H,reflect(G),reflect(M),V]
  const star=[]
  for(let i=0;i<8;i++){
   const a=i*pi/4
   star.push(rot(W,a),rot(V,a))
   line(petal.map(x=>rot(x,a)),'#b9aa99',1.16)
  }
  line(star,ink,1.4,false,'#e6b95c50')
  circle(p,light,true);circle(Math.hypot(...V),light,true)
  line([O,[.26,.26*t]],jade,1.8)
  line([[0,p*t],M,[.23,(p-.23)*t]],carmine,2)
  line([V,[V[0],0]],carmine,1.3,true)
  line([V,M,G,H,reflect(G),reflect(M),V],ink,1.7,false,'#247e8d32')
  mark(O,'O',-15,19);mark(V,'V',-1,-19,carmine)
  mark(M,'M',0,27,carmine,true)
  if(b<.206){mark(G,'G',16,0);mark(H,'H',11,-16)}
  knob=M;solve=([x])=>x
 }else{
  const a=p*pi,q=1/root
  const shape=Array.from({length:4},(_,i)=>xy(i*pi/2+pi/4,1))
  const V=[q,q*Math.tan(a/2)],R=xy(pi/4+a,1)
  for(let i=0;i<8;i++)line([O,xy(i*pi/4,1.19)],light,.95,true)
  circle(1);circle(Math.hypot(...V),light,true)
  line(shape,jade,2,false,'#37899024')
  line(shape.map(pt=>rot(pt,a)),carmine,2.1,false,'#cc64282e')
  line([O,V],ink,1.9)
  line([O,R],carmine,1.3,true)
  mark(O,'O',-19,15);mark(V,'V',17,-15,jade)
  mark(R,'',0,0,carmine,true)
  knob=R;solve=([x,y])=>Math.atan2(y,x)/pi-.25
 }
 const [hx,hy]=at(knob)
 return {x:hx/d,y:hy/d,size:scaleQ,solve:(x,y)=>solve([(x*d-ox)/s,(oy-y*d)/s])}
}
function original(ctx,k,t,img,w,h,d,pct,opening){
 const [left,top,sw,sh]=t.window
 const z=Math.min(.9*w/sw,.89*h/sh)*(1+.3*opening)
 const x=(w-sw*z)/2,y=(h-sh*z)/2
 const ox=x+(t.cx-left)*z,oy=y+(t.cy-top)*z
 layer(ctx,.136,()=>{
  field(ctx,t.lines,ox,oy,t.dx*z,t.dy*z,0,0,w,h)
 })
 ctx.save()
 ctx.beginPath();ctx.rect(x,y,sw*z,sh*z);ctx.clip()
 photo(ctx,img,left+sw/2,top+sh/2,sw,sh,x,y,sw*z,sh*z)
 if(pct>0){
  layer(ctx,pct,()=>field(ctx,t.art,ox,oy,t.dx*z,t.dy*z,x,y,x+sw*z,y+sh*z))
 }
 ctx.restore()
 ctx.lineWidth=d;ctx.strokeStyle='#714b3080';ctx.strokeRect(x,y,sw*z,sh*z)
 if(!pct){
  const size=t.dx*z*[.416,.232,.36][k]
  ctx.beginPath();ctx.arc(ox,oy,size,0,tau);ctx.strokeStyle='#fff2d3'
  ctx.lineWidth=1.55*d;ctx.stroke()
  ctx.beginPath();ctx.arc(ox,oy,2.88*d,0,tau);ctx.fillStyle='#fff2d3';ctx.fill()
 }
}
function join(ctx,k,w,h,d,tw,th,ox,oy){
 const u=d*limit(Math.min(w,h)/d/550,.74,1.55)
 const text=(x,y,s,col=carmine)=>{
  ctx.font='italic '+(22*u)+'px Georgia,serif';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.lineJoin='round';ctx.lineWidth=6*u;ctx.strokeStyle=paper;ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y)
 }
 const line=(ax,ay,bx,by,color,dash=false)=>{
  ctx.setLineDash(dash?[5*u,4*u]:[]);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by)
  ctx.strokeStyle=color;ctx.lineWidth=2.1*u;ctx.stroke();ctx.setLineDash([])
 }
 const dot=(x,y)=>{
  ctx.beginPath();ctx.arc(x,y,5*u,0,tau);ctx.fillStyle=carmine;ctx.fill()
  ctx.lineWidth=2*u;ctx.strokeStyle=paper;ctx.stroke()
 }
 if(k===0){
  const left=ox-tw/2,right=ox+tw/2,top=oy-th/2
  line(ox,oy,left,top,carmine);line(ox,oy,right,top,carmine);line(left,top,right,top,carmine)
  line(ox,top,ox,oy,jade,true)
  line(ox,top+10*u,ox+10*u,top+10*u,jade);line(ox+10*u,top+10*u,ox+10*u,top,jade)
  dot(ox,oy);dot(left,top);dot(right,top)
  text(ox+16*u,oy-th/4,'h',jade);text(ox-tw/4,top-17*u,'d / 2')
  text(ox+tw/4+13*u,oy-th/4+9*u,'d')
 }else if(k===2){
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
   const x=ox+i*tw/2, y=oy+j*th/4
   if(x<0||x>w||y<0||y>h)continue
   text(x,y,(i+j)%2?'−1':'+1',(i+j)%2?jade:carmine)
  }
 }
}
export function drawing(canvas,t,img,k,scroll,state,comparison=false){
 const [w,h,d]=res(canvas)
 const ctx=canvas.getContext('2d'),r=Math.min(w,h)
 ctx.imageSmoothingQuality='high'
 ctx.clearRect(0,0,w,h)
 const [mix,value,guide,zoom]=state
 const a=comparison?0:step(scroll,.14,.8),b=comparison?0:step(scroll,1.23,1.89),c=comparison?0:step(scroll,2.15,2.95)
 let drag=null
 layer(ctx,1-a,()=>original(ctx,k,t,img,w,h,d,comparison?mix:mix*(1-step(scroll,0,.3)),a))
 layer(ctx,a*(1-b),()=>{drag=chart(ctx,k,w,h,d,value)})
 layer(ctx,b,()=>{
  const tw=r*[.563,.94,.535][k]*Math.pow([.48,.34,.42][k]*zoom,c)
  const th=tw*t.ratio
  const x=w/2,y=h/2+(k===0?(1-c)*th/4:0)
  const paint=art=>field(ctx,art,x,y,tw,th,0,0,w,h)
  layer(ctx,1-c,()=>{
   layer(ctx,k===0 ? .51 : .71,()=>paint(t.lines))
   layer(ctx,guide,()=>{
    layer(ctx,[.46,1,.8][k],()=>paint(t.guides))
    join(ctx,k,w,h,d,tw,th,x,y)
   })
  })
  if(c>0){
   const radius=Math.hypot(w,h)*.53*c
   if(c<1){ctx.beginPath();ctx.arc(w/2,h/2,radius,0,tau);ctx.clip()}
   paint(t.art)
  }
 })
 return drag
}
