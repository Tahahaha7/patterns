// In the radial construction x,y are normalized to a cell of side one.
// A positive angle turns counterclockwise, including on a downward canvas axis.
const pi=Math.PI, tau=2*pi, root=Math.SQRT2, rt3=Math.sqrt(3)
export const orders=[20,8,12]
const half=5+root+rt3+4/rt3
const scale=[3.22/88,1/(20+16*root),1/(2*half)]
const alpha=pi/20
const p=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
const rot=([x,y],t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]
const reflect=([x,y])=>[x,-y]
const complete=path=>path.concat(path.slice(1,-1).reverse().map(reflect))
const rays=[
 [32.92/3.22,29.70/3.22,1/Math.sin(alpha),1/Math.sin(2*alpha),1/Math.sin(3*alpha)],
 [Math.hypot(5+4*root,3+root), 4+root,root,Math.hypot(1,root-1)],
 [4+4/rt3,4,2,root]
]
const contact=[
 [32.92/3.22,0],
 [5+4*root,3+root],
 [2,0]
]
const leaf=[
 complete([[1/Math.sin(2*alpha),0],[1/Math.tan(alpha),1],[29.7/3.22,1],contact[0]]),
 complete([[root,0],[1+root,1],[3+root,1],[4+root,0]]),
 complete([[2,0],[2+rt3,1],[4+rt3,1],[4+4/rt3,0]])
]
const corner=[null,[1,root-1],[(1+rt3)/2,(rt3-1)/2]]
function polygon(n,r,offset=0){return Array.from({length:n},(_,i)=>p(r,offset+i*tau/n))}
function drawPath(ctx,coords,stroke,width,fill,close=true,progress=1){
 ctx.beginPath()
 const list=close?[...coords,coords[0]]:coords
 ctx.moveTo(...list[0])
 let left=0
 if(progress<1)for(let i=1;i<list.length;i++)left+=Math.hypot(list[i][0]-list[i-1][0],list[i][1]-list[i-1][1])*progress
 for(let i=1;i<list.length;i++){
  let [x,y]=list[i]
  if(progress<1){
   const [xx,yy]=list[i-1],d=Math.hypot(x-xx,y-yy)
   if(left<d){ctx.lineTo(xx+(x-xx)*left/d,yy+(y-yy)*left/d);break}
   left-=d
  }
  ctx.lineTo(x,y)
 }
 if(fill&&progress>=1){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
export function compass(ctx,k,x,y,width,height,density,options={}){
 const {gallery=false,amount=orders[k],annotate=false}=options
 const n=orders[k],size=width*scale[k],sy=height*scale[k],u=density/size
 const [stroke,guide,cyan,hot]=['#fce5ab','#80b7ad9a','#8de5d1','#ff9063']
 ctx.save()
 ctx.translate(x,y);ctx.scale(size,-sy)
 ctx.lineJoin='round';ctx.lineCap='round'
 const circle=(r,col,w=.75,dashed=false)=>{
  ctx.beginPath()
  ctx.arc(0,0,r,0,tau)
  ctx.strokeStyle=col;ctx.lineWidth=w*u
  if(dashed)ctx.setLineDash([4*u,5*u])
  ctx.stroke();ctx.setLineDash([])
 }
 const line=(a,b,col=guide,w=.72)=>drawPath(ctx,[a,b],col,w*u,null,false)
 const pin=(point,r,col,fill)=>{
  ctx.beginPath();ctx.arc(...point,u*r,0,tau);ctx.fillStyle=fill||col;ctx.fill()
  ctx.lineWidth=u;ctx.strokeStyle=col;ctx.stroke()
 }
 const radii=rays[k],limit=radii[0],ring=limit*(k===1?1.40:k===0?1.24:1.47)
 const phase=k===1?pi/8:0
 const base=contact[k]
 const radius=Math.hypot(...base)
 ctx.setLineDash([4*u,7*u])
 for(let i=0;i<n;i++)line([0,0],p(ring*1.17,phase+i*tau/n),gallery?'#90ead65c':'#84cab883')
 ctx.setLineDash([])
 radii.forEach((r,i)=>circle(r,i===0?'#a0dfcdb5':'#72cebb85',i===0 ? .95 : .65,i%2===1))
 circle(ring,guide,.6)
 circle(ring*1.035,guide,.45)
 for(let i=0;i<n*6;i++){
  const t=phase+i*tau/(6*n)
  line(p(ring*(i%6===0 ? .972 : .994),t),p(ring*(i%6===0?1.055:1.021),t),i%6===0?stroke:guide,i%6===0?1:.7)
 }
 if(k===1){
  for(const off of [0,pi/4]){
   drawPath(ctx,polygon(4,radius,phase+off),'#79cbb595',u*.95)
   drawPath(ctx,polygon(4,root,off),stroke,u*1.1)
  }
 }else{
  drawPath(ctx,polygon(n,k===0?limit/Math.cos(alpha):4,k===0?alpha:0),'#77cbbba6',u*.9)
 }
 for(let i=0;i<n;i++){
  ctx.save()
  ctx.rotate(tau*i/n)
  const f=Math.max(0,Math.min(1,amount-i))
  if(f>0){
   const highlight=annotate&&i===Math.ceil(amount)-1
   const pen=highlight?hot:stroke
   const strong=gallery?1.05:highlight?2.4:1.52
   drawPath(ctx,leaf[k],pen,strong*u,highlight?'#ed804439':gallery?'#ecb7590c':'#e7ae5825',true,f)
   if(k===0){
    for(const sign of [-1,1]){
     const pts=[base,[29.7/3.22,sign],[1/Math.tan(3*alpha),sign]]
     drawPath(ctx,pts,highlight?hot:gallery?'#ffe7ae':'#c9eedc',u*(gallery ? .78 : 1.15),null,false,f)
    }
   }else{
    drawPath(ctx,[leaf[k][0],corner[k],rot(leaf[k][0],tau/n)],pen,u*1.18,null,false,f)
   }
   if(k===1){
    const b=3+root,g=5+4*root
    // The two crossing ribbons at P and their copies at the other seven axes.
    drawPath(ctx,[[g-2*root,b],base,[g+2*root,b]],pen,u*strong,null,false,f)
    drawPath(ctx,[[g-2,b-2],base,[g+2,b+2]],pen,u*strong,null,false,f)
    if(!gallery)drawPath(ctx,[corner[1],base],highlight?hot:'#79cbbb9a',u*1.15,null,false,f)
   }
   if(highlight)line([0,0],base,hot,1.45)
   if(f>=.97||highlight)pin(base,gallery?1.93:highlight?4.6:3.2,highlight?hot:cyan,highlight?hot:'#11363a')
  }
  ctx.restore()
 }
 if(annotate){
  const index=Math.max(0,Math.ceil(amount)-1)
  const theta=index*tau/n,phi=phase+theta
  if(index){
   line([0,0],base,'#8de5d1aa',1.35)
   const inner=[1.5,2.26,.93][k]
   ctx.beginPath();ctx.arc(0,0,inner,phase,phi)
   ctx.strokeStyle=hot;ctx.lineWidth=u*1.6;ctx.stroke()
   pin(p(inner,phi),2.55,hot)
  }
  // Keep the letters upright in the y-up coordinate system, and use
  // the actual integer index on the highlighted image of the seed.
  const label=(j,a,color)=>{
   const bump=k===1?(ring-radius)*.745:Math.min((ring-radius)*.59,21*u)
   ctx.save()
   ctx.translate(...p(radius+bump,a))
   ctx.scale(u,-u)
   const mark=String(j)
   ctx.lineWidth=4.5;ctx.strokeStyle='#123335';ctx.fillStyle=color
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='italic 20px Georgia,serif'
   ctx.strokeText('z',-4,0);ctx.fillText('z',-4,0)
   ctx.font='13px Georgia,serif'
   ctx.strokeText(mark,5+3*(mark.length-1),6);ctx.fillText(mark,5+3*(mark.length-1),6)
   ctx.restore()
  }
  if(index&&radius/u*Math.sin(tau/n)>23)label(0,phase,cyan)
  label(index,phi,hot)
 }
 pin([0,0],gallery?2.3:3.1,stroke,'#e9b460')
 ctx.restore()
}
export function tileField(ctx,art,w,h,tw,th,ox,oy){
 const i0=Math.floor(-ox/tw+.5),j0=Math.floor(-oy/th+.5)
 for(let j=j0;oy+(j-.5)*th<h;j++){
  const y=Math.round(oy+(j-.5)*th),b=Math.round(oy+(j+.5)*th)
  for(let i=i0;ox+(i-.5)*tw<w;i++){
   const x=Math.round(ox+(i-.5)*tw),r=Math.round(ox+(i+.5)*tw)
   ctx.drawImage(art,x,y,r-x,b-y)
  }
 }
}
// Register both halves at the same plate center. Only the clipping line moves.
export function galleryCanvas(ctx,t,w,h,density,split=.5){
 const {cx,cy,dx,dy,k,plate,etch}=t
 const target=[111,111,92][k]
 const z=Math.max(w,h)/target
 const ox=w/2,oy=h/2
 const tilt=.095*h,cut=(w+tilt*2)*split-tilt
 ctx.save()
 ctx.fillStyle='#0c282a';ctx.fillRect(0,0,w,h)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 if(split>0){
  const sx=(plate.naturalWidth||plate.width)/800,sy=(plate.naturalHeight||plate.height)/522
  ctx.drawImage(plate,(cx-ox/z)*sx,(cy-oy/z)*sy,w/z*sx,h/z*sy,0,0,w,h)
 }
 if(split<1){
  ctx.save()
  ctx.beginPath();ctx.moveTo(cut+tilt,0);ctx.lineTo(w,0);ctx.lineTo(w,h);ctx.lineTo(cut-tilt,h);ctx.closePath();ctx.clip()
  tileField(ctx,etch,w,h,z*dx,z*dy,ox,oy)
  ctx.fillStyle='#001f233a';ctx.fillRect(0,0,w,h)
  compass(ctx,k,ox,oy,dx*z,dy*z,density,{gallery:true})
  ctx.restore()
  if(split>0){
   ctx.beginPath();ctx.moveTo(cut+tilt,0);ctx.lineTo(cut-tilt,h)
   ctx.strokeStyle='#f9efcf';ctx.lineWidth=1.3*density;ctx.stroke()
  }
 }
 ctx.restore()
}
