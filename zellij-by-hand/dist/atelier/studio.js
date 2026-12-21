import forms from './forms.js'
const PI=Math.PI,TAU=2*PI,R2=Math.SQRT2
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const mix=(x,y,p)=>x+(y-x)*p
const t=(p,a,b)=>clamp((p-a)/(b-a))
const ease=p=>p*p*(3-2*p)
const step=(p,a,b)=>ease(t(p,a,b))
const polar=(a,r)=>[r*Math.cos(a),r*Math.sin(a)]
const turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
const rnd=i=>{const x=Math.sin(i*124.7+52.789)*46343.54;return x-Math.floor(x)}
const ink='#49382e',copper='#a74424',sea='#0c695f',faint='#78563666',sand='#f5efe2'
const pp=[1290,1740,404]
const period=[[1,Math.sqrt(3)],[1,1],[2,4]]
const geom=forms.map(list=>list.map(o=>({...o,pts:o.p.map(([x,y])=>[x-o.c[0],y-o.c[1]])})))
export function placement(k,extent=1.18){
 const [dx,dy]=period[k],all=[]
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const f of geom[k]){
  if(f.family==='offcut')continue
  const x=f.c[0]+dx*i,y=f.c[1]+dy*j
  if(Math.max(Math.abs(x),Math.abs(y))>extent+1e-5)continue
  const r=Math.hypot(x,y),own=i===0&&j===0
  const first=own&&f.id<[37,17,16][k]
  let order=first?f.id:100+r*200+(Math.atan2(y,x)+PI)
  if(k===0&&first&&f.id>0)order=f.k*2+(f.family==='petal'?1:2)
  if(k===1&&!first)order=(own?100:400)+r*170+f.id*.001
  if(k===2)order=own?[0,4,1,10,3,6,2,11,5,8,7,12,9,14,13,15][f.id]:100+r*20+y
  all.push({f,x,y,order,own})
 }
 return all.sort((a,b)=>a.order-b.order)
}
const banks=[placement(0,1.8),placement(1,1.1),placement(2,8.5)]
export function render(ctx,w,h,images,position){
 const size=Math.min(w,h),a=size/1000
 const x0=w*.5,y0=h*.5
 ctx.setTransform(a,0,0,-a,x0,y0)
 ctx.clearRect(-w/a,-h/a,2*w/a,2*h/a)
 ctx.lineJoin='round';ctx.lineCap='round';ctx.imageSmoothingQuality='medium'
 let readout=''
 const layer=(strength,fn)=>{
  if(strength<=.0001)return
  ctx.save();ctx.globalAlpha*=clamp(strength);fn();ctx.restore()
 }
 const path=pts=>{
  ctx.beginPath()
  for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i])
 }
 const stroke=(color,width,dash)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash?[7,8]:[])
  ctx.stroke();ctx.setLineDash([])
 }
 const line=(pts,col=ink,n=1.7,dash=false,fill='')=>{
  path(pts)
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  stroke(col,n,dash)
 }
 const circle=(r,col=faint,n=1,dash=false,x=0,y=0)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);stroke(col,n,dash)
 }
 const mark=(p,name,dx,dy,color=ink,dot=true)=>{
  ctx.save();ctx.translate(...p);ctx.scale(1,-1)
  if(dot){
   ctx.beginPath();ctx.arc(0,0,5.7,0,TAU);ctx.fillStyle=color;ctx.fill()
   ctx.strokeStyle=sand;ctx.lineWidth=2;ctx.stroke()
  }
  if(name){
   ctx.font='italic 35px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle'
   if(color!==sand&&color!=='#fff6e1'){ctx.strokeStyle=sand;ctx.lineWidth=6;ctx.strokeText(name,dx,-dy)}
   ctx.fillStyle=color;ctx.fillText(name,dx,-dy)
  }
  ctx.restore()
 }
 const poly=(f,z,X,Y,col=faint,width=1)=>line([...f.pts,f.pts[0]].map(([x,y])=>[X+x*z,Y+y*z]),col,width)
 function tile(k,f,z,X,Y,lift=0,angle=0,shadow=true){
  const [u,v,sw,sh]=f.box
  const bw=sw*z/pp[k],bh=sh*z/pp[k]
  const depth=Math.min(7,z*(k===2 ? .017 : .006))*(1+lift*.52)
  ctx.save()
  ctx.translate(X,Y)
  const draw=()=>{ctx.rotate(angle);ctx.scale(1,-1);ctx.drawImage(images[k],u,v,sw,sh,-bw/2,-bh/2,bw,bh)}
  if(shadow){
   ctx.save()
   const shift=depth*.62+lift*19
   ctx.translate(shift*.63,-shift)
   ctx.rotate(angle);ctx.scale(z,z)
   path(f.pts);ctx.closePath()
   ctx.fillStyle=lift>.25?'#42190016':'#3b1c0925'
   ctx.shadowColor='#361f0b66'
   ctx.shadowOffsetX=a*shift*.3;ctx.shadowOffsetY=a*shift*.52
   ctx.shadowBlur=Math.max(1,a*(depth*1.23+lift*29))
   ctx.fill();ctx.restore()
   ctx.save();ctx.translate(1,-depth*(.44+.57*lift));ctx.rotate(angle);ctx.scale(z*.984,z*.984)
   path(f.pts);ctx.closePath();ctx.fillStyle=lift>.06?'#733e29':'#71453289';ctx.fill()
   ctx.restore()
  }
  draw();ctx.restore()
 }
 function set(k,f,z,x,y,amount,cast=true){
  const i=f.id
  if(amount<.001)return
  const rise=1-ease(clamp(amount))
  if(rise===0){tile(k,f,z,x,y,0,0,cast);return}
  const theta=1.05+1.22*rnd(i)+.25*Math.sin(i)
  const [sx,sy]=polar(theta,(145+90*rnd(i+1))*rise)
  layer(clamp(amount*4),()=>tile(k,f,z*(1+.035*rise),x+sx,y+sy,rise,.41*rise*(rnd(i+7)-.47),true))
 }
 const rings=(r,n)=>{for(let j=0;j<n;j++)line([[0,0],polar(TAU*j/n,r)],faint,1.05,true)}
 function hero(q){
  const z=714+52*q
  ctx.rotate(PI*.045)
  const group=geom[0]
  const airborne={19:[113,-40,-.29],20:[183,77,.08],21:[87,123,.03],22:[12,110,-.15],23:[-20,81,.08],18:[47,-20,.1],1:[56,23,.08],2:[27,31,-.13],62:[112,-21,.1],63:[95,158,.25],44:[38,-4,.21],37:[38,-15,.03],57:[-8,90,.05],43:[25,-23,-.02]}
  const keep=group.filter(f=>f.id<73&&![18,38,45,46,56,61,64].includes(f.id))
  layer(.72*(1-q),()=>{
   for(const r of [.13508,.266,.4076,.5])circle(z*r,faint,1.16)
   rings(z*.53,18)
   for(const f of group.slice(0,73))poly(f,z,f.c[0]*z,f.c[1]*z,faint,.96)
   circle(.5*z/Math.cos(PI/6),faint,1,true)
  })
  keep.sort((x,y)=>Number(!!airborne[x.id])-Number(!!airborne[y.id]))
  for(const f of keep){
   const [x,y]=f.c
   const [dx,dy,rot]=airborne[f.id]||[0,0,0]
   const r=1-q
   tile(0,f,z,x*z+r*dx,y*z+r*dy,dx?r*.54:0,r*rot)
  }
 }
 function plate(){
  const width=928,height=width*522/800
  ctx.save();ctx.scale(1,-1)
  ctx.shadowColor='#3d210e36';ctx.shadowBlur=23*a;ctx.shadowOffsetY=a*14
  ctx.drawImage(images[3],-width/2,-height/2,width,height);ctx.restore()
  const f=width/800
  for(const [i,[x,y,b,l]] of [[84,381,217,96],[92,259,209,97],[711,283,56,193]].entries()){
   const X=(x-400)*f,Y=(261-y)*f
   ctx.strokeStyle='#fff2d1';ctx.lineWidth=2.2;ctx.strokeRect(X,Y,b*f,-l*f)
   const m=X+(i===2?b*f/2:0),n=i===2?Y:Y-l*f/2
   ctx.beginPath();ctx.arc(m,n,21,0,TAU);ctx.fillStyle='#6c2e1e';ctx.fill()
   mark([m,n],['A','B','C'][i],0,-1,'#fff6e1',false)
  }
 }
 function grid(){
  const alpha=PI/18,z=942,w=z*.0462,T=w/Math.sin(2*alpha),C=w/Math.tan(alpha)
  const leaf=geom[0][19]
  for(const r of [z*.4076,Math.hypot(C,w),T])circle(r,faint,1.6)
  rings(448,18)
  for(const f of geom[0].slice(0,37))poly(f,z,z*f.c[0],z*f.c[1],faint,1.28)
  const half=[...leaf.p.map(([x,y])=>[x*z,y*z])]
  line(half,copper,3,false,'#de733029')
  line([[0,0],polar(alpha,448)],sea,2.2,true)
  line([[0,0],[T,0]],ink,2.8);line([[T,0],[C,w],[C,0]],copper,2.4)
  line([[C-15,0],[C-15,15],[C,15]],ink,1.5)
  mark([0,0],'O',-24,-24);mark([T,0],'T',0,-33,copper);mark([C,w],'C',-4,36,sea)
  mark([C,w*.5],'w',24,1,ink,false)
 }
 function cut(q){
  const leaf=geom[0][19],z=2690
  const x=leaf.c[0],w=.0462*z
  const shape=leaf.p.map(([X,Y])=>[(X-x)*z,Y*z])
  ctx.rotate(.12)
  const L=shape[0][0],R=shape[3][0]
  ctx.strokeStyle=faint;ctx.lineWidth=1.8;ctx.setLineDash([8,9]);ctx.strokeRect(L,-w,R-L,2*w);ctx.setLineDash([])
  line([[L-83,0],[R+83,0]],faint,1,true)
  tile(0,leaf,z,0,0)
  geom[0].slice(-4).forEach((f,i)=>{
   const X=(f.c[0]-x)*z,Y=f.c[1]*z,r=step(q,i*.18,i*.18+.44)
   tile(0,f,z,X+Math.sign(X)*r*(48+5*i),Y+Math.sign(Y)*r*(78+i*11),.3*r,r*(i%2?.3:-.36))
  })
  const [T,, ,M,G,C]=shape
  mark(T,'T',-17,-31);mark(M,'M',-2,33);mark(C,'C',8,31);mark(G,'G',-8,33)
  line([[C[0],C[1]+12],[G[0],G[1]+12]],sea,1.9)
  const E=R+39
  line([[E,-w],[E,w]],sea,1.7)
  for(const side of [w,-w])line([[E-10,side],[E+10,side]],sea,1.7)
  mark([E,1],'2w',34,0,sea,false)
 }
 function rays(q){
  const s=285,a=PI/8,m=s,[x,y]=polar(PI/4,s),t=R2-1,V=[s/2,s*t/2]
  const pts=Array.from({length:8},(_,j)=>polar(a+2*a*j,m/Math.cos(a)))
  line(pts,ink,1.75,false,'#f5efdf2c')
  circle(m,faint,1.7,true);circle(Math.hypot(...V),faint,1.5)
  for(let j=0;j<8;j++){
   const O=polar(j*PI/4,m)
   const P=turn(V,j*PI/4),Q=turn([V[0],-V[1]],j*PI/4)
   line([O,P],faint,1.6);line([O,Q],faint,1.6)
   line([[0,0],O],faint,1.2,true)
  }
  line([[0,0],polar(a,460)],sea,2.1,true)
  const M=[m,0],N=[x,y]
  for(const R of [M,N])line([R,R.map((v,i)=>mix(v,V[i],q))],copper,4.5)
  mark([0,0],'O',-24,-22);mark(M,'M',36,-4);mark(N,'M′',22,29)
  mark(V,'V',0,30,sea)
 }
 function fold(q){
  // Half a petal hinged about OV. Orthographic projection of a half-turn
  // about this axis ends at the reflected linework F(x,y).
  const b=PI/8,z=2780
  const m=z/8,a=m*(R2-1),B=a*(1+2*R2)
  const pts=[[m/2,a/2],[m,0],[B,a*(2-R2)],[B,a*(3-R2)]]
  const reflection=pt=>{
   const [x,y]=turn(pt,-b)
   return turn([x,y*Math.cos(PI*q)],b)
  }
  ctx.translate(-235,-95)
  line([[0,0],polar(b,704)],sea,2,true)
  line(pts,ink,3)
  line(pts.map(reflection),copper,3)
  const shape=pts.concat(pts.slice(1,3).reverse().map(reflection))
  line(shape,sea,1.4,false,'#348b9534')
  for(const [j,T] of pts.entries())mark(T,['V','M','G','H'][j],j===0?-20:20,j===1?-24:23,ink)
  mark([0,0],'O',-22,-20)
 }
 function squares(q){
  const r=274,theta=q*PI/4,v=r/R2
  circle(r,ink,1.7);rings(r+42,8)
  for(const u of [0,theta]){
   line(Array.from({length:4},(_,i)=>polar(PI/4+i*PI/2+u,r)),u?copper:sea,3,false,u?'#d866322e':'#12766b20')
  }
  const V=[v,v*Math.tan(theta/2)]
  line([[0,0],[v,0],V,[0,0]],ink,2.4)
  mark([0,0],'O',-26,-22);mark(V,'V',28,13,ink)
  mark([v,-5],'',0,0,ink);mark([v/2,-34],'ℓ',0,0,ink,false)
  layer(step(q,.75,1),()=>{
   const f=geom[2][2];tile(2,f,3*r,0,-5,0,0,true)
   mark([0,0],'O',-25,-25,sand);mark(V,'V',26,17,copper)
   line([[0,0],V],sand,2.2)
  })
 }
 function build(k,p){
  const first=[37,17,16][k],all=banks[k],n=all.length
  if(k===1&&p<1)p=clamp((p-.34)/.61)
  const sp=step(p,1.08,2),z=mix([1090,1815,182][k],[460,493,102][k],sp)
  const half=k===2?mix(.5,1,sp):0
  const xoff=-half*z-(k===0?sp*z/2:0),yoff=k===2?z*1.5:0
  let count=p<=1?mix(1,first,clamp((p-.04)/.81)):first+(n-first)*step(p,1.04,1.97)
  if(k===1&&p>1){
   count=p<1.72?mix(17,200,step(p,1,1.7)):mix(200,n,step(p,1.72,2))
  }
  const full=Math.floor(count+.000001)
  const placed=Math.min(full,first)
  readout=k===2?placed+' of 16 pieces in the repeat':p<1.06?placed+' of '+first+' pieces in the flower':k===1?Math.min(200,full)+' of 200 pieces in one repeat':'Two alternating rows'
  const guides=(1-step(p,.92,1.48))
  layer(guides,()=>{
   if(k<2){
    circle(z*[.4076,.215][k],faint,1.6)
    rings(z*[.43,.24][k],k?8:18)
   }
   for(let j=0;j<first;j++){
    const b=all[j];poly(b.f,z,b.x*z+xoff,b.y*z+yoff,'#78563685',1.6)
   }
  })
  const limitX=w/a/2,limitY=h/a/2
  const total=Math.min(n,Math.ceil(count))
  for(let i=0;i<total;i++){
   const b=all[i],x=b.x*z+xoff,y=b.y*z+yoff
   if(Math.abs(x)>limitX+z||Math.abs(y)>limitY+z)continue
   set(k,b.f,z,x,y,count-i,p<1.09||i>=full)
  }
  if(k===0&&p>1.4)layer(step(p,1.45,1.8)*(1-step(p,1.91,2)),()=>{
   ctx.translate(xoff,0)
   const H=z*Math.sqrt(3)/2
   const tri=[[0,0],[z/2,H],[z,0],[0,0]]
   line(tri,sand,6);line(tri,copper,2.6)
   line([[z/2,0],[z/2,H]],sand,5);line([[z/2,0],[z/2,H]],sea,2.7,true)
   mark([z/2+23,H/2],'h',0,0,ink,false)
   mark([z/2,0],'d',-32,30,ink,false)
  })
 }
 const s=position
 layer(1-step(s,.32,.8),()=>hero(step(s,0,.66)))
 layer(step(s,.47,.9)*(1-step(s,1.1,1.75)),()=>plate())
 layer(step(s,1.35,1.91)*(1-step(s,2.23,2.8)),()=>grid())
 layer(step(s,2.32,2.78)*(1-step(s,3.04,3.34)),()=>cut(step(s,2.54,2.99)))
 layer(step(s,3.04,3.27)*(1-step(s,5.12,5.67)),()=>build(0,(s-3.16)/.92))
 layer(step(s,5.28,5.82)*(1-step(s,6.02,6.24)),()=>rays(step(s,5.65,5.98)))
 layer(step(s,6.08,6.25)*(1-step(s,6.45,6.64)),()=>fold(step(s,6.17,6.44)))
 layer(step(s,6.49,6.62)*(1-step(s,8.12,8.7)),()=>build(1,(s-6.23)/.885))
 layer(step(s,8.3,8.7)*(1-step(s,9.14,9.48)),()=>squares(step(s,8.55,9.0)))
 layer(step(s,9.22,9.5),()=>build(2,(s-9.24)/.88))
 ctx.setTransform(1,0,0,1,0,0)
 return readout
}
