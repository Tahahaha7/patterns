const tau=Math.PI*2,slice=tau/3
export const wrap=(i,n=3)=>(i%n+n)%n
export const sectors=slice
export const lensWidth=[76,76,55]
export function res(canvas,limit=2500){
 const {width,height}=canvas.getBoundingClientRect()
 const d=Math.min(window.devicePixelRatio||1,2.4,limit/Math.max(1,width,height))
 const w=Math.max(1,Math.round(width*d)),h=Math.max(1,Math.round(height*d))
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 return [w,h,d]
}
// Choose a power-of-two scale once for each repeated image. This keeps
// downsampling work out of the inner loop while scrolling or zooming.
const cache=new WeakMap()
function sample(img,span){
 if(typeof document==='undefined'||img.width<2*span||img.width<100)return img
 if(!cache.has(img)){
  const c=document.createElement('canvas')
  c.width=Math.round(img.width/2);c.height=Math.round(img.height/2)
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  cache.set(img,c)
 }
 return sample(cache.get(img),span)
}
// Rounding shared edges once keeps every tessellation continuous on the display.
export function field(ctx,img,ox,oy,w,h,x0,y0,x1,y1){
 if(!img||!(w>0&&h>0))return
 const m=ctx.getTransform()
 img=sample(img,w*Math.hypot(m.a,m.b))
 for(let j=Math.floor((y0-oy)/h+.5);oy+(j-.5)*h<y1;j++){
  const y=Math.round(oy+(j-.5)*h),b=Math.round(oy+(j+.5)*h)
  for(let i=Math.floor((x0-ox)/w+.5);ox+(i-.5)*w<x1;i++){
   const x=Math.round(ox+(i-.5)*w),r=Math.round(ox+(i+.5)*w)
   ctx.drawImage(img,x,y,r-x,b-y)
  }
 }
}
export function photo(ctx,src,cx,cy,sw,sh,x,y,width,height){
 const f=(src.naturalWidth||src.width)/800
 ctx.drawImage(src,(cx-sw/2)*f,(cy-sh/2)*f,sw*f,sh*f,x,y,width,height)
}
const coord=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
// Downsample the three ring textures once at the current display density.
// The central lens retains the full-resolution vectors.
function bandTexture(t,width,d){
 const target=Math.min(t.art.width,Math.ceil(width*d*1.25))
 if(typeof document==='undefined'||!target||target>=t.art.width)return t.art
 if(t.band?.width===target)return t.band
 const small=document.createElement('canvas')
 small.width=target;small.height=Math.ceil(target*t.ratio)
 const ctx=small.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(t.art,0,0,small.width,small.height)
 t.band=small
 return small
}
export function renderDial(ctx,w,models,img,chosen,angle,opening=.2){
 const R=w/1000
 ctx.setTransform(R,0,0,R,w/2,w/2)
 ctx.clearRect(-500,-500,1000,1000)
 ctx.imageSmoothingQuality='high'
 const brass='#e4be83',rim='#99694a',ink='#221319',ivory='#ffe9bc'
 function arc(r,stroke,weight=1,fill=null,from=0,to=tau){
  ctx.beginPath();ctx.arc(0,0,r,from,to)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}
 }
 function rule(from,to,col=brass,size=1){
  ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.lineWidth=size;ctx.strokeStyle=col;ctx.stroke()
 }
 function sector(a,b,r){
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,a,b);ctx.closePath()
 }
 function pin(a,r,radius,fill){
  ctx.beginPath();ctx.arc(...coord(a,r),radius,0,tau);ctx.fillStyle=fill;ctx.fill()
 }
 arc(476,rim,1.2,ink)
 arc(468,brass,1.25)
 arc(435,brass,1)
 arc(431,brass,2)
 for(let k=0;k<3;k++){
  const t=models[k],dir=Math.PI+k*slice+angle
  ctx.save()
  sector(dir-slice/2+.005,dir+slice/2-.005,426)
  ctx.clip()
  const [cx,cy]=coord(dir,342)
  const width=[174,161,78][k],height=width*t.dy/t.dx
  // The pattern window always stays upright as the ring turns.
  ctx.imageSmoothingQuality='low'
  field(ctx,bandTexture(t,width,R),cx,cy,width,height,-430,-430,430,430)
  if(k!==chosen){
   ctx.fillStyle='rgba(39,13,19,.26)';ctx.fillRect(-430,-430,860,860)
  }
  ctx.restore()
  rule(coord(dir+slice/2,253),coord(dir+slice/2,431),ivory,1.4)
  pin(dir+slice/2,429,4,brass)
 }
 const shade=ctx.createRadialGradient(0,0,258,0,0,430)
 shade.addColorStop(0,'#230806ac');shade.addColorStop(.13,'#2107070f')
 shade.addColorStop(.85,'#33131104');shade.addColorStop(1,'#28100599')
 arc(427,brass,1.25,shade)
 for(let i=0;i<216;i++){
  const a=i*tau/216+angle
  const heavy=i%9===0
  rule(coord(a,441),coord(a,heavy?463:i%3===0?456:450),heavy?ivory:brass,heavy?1.8:.85)
 }
 for(let k=0;k<3;k++){
  const dir=Math.PI+k*slice+angle
  ctx.save()
  ctx.translate(...coord(dir,454))
  arc(27,ink,3,ink)
  arc(24,brass,1.65,k===chosen?brass:ink)
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='23px Georgia,serif'
  ctx.fillStyle=k===chosen?ink:ivory
  ctx.fillText(['I','II','III'][k],0,1)
  ctx.restore()
 }
 arc(268,ivory,1.8,ink)
 arc(261,brass,1.2)
 arc(245,brass,2)
 for(let i=0;i<108;i++){
  const a=i*tau/108-angle
  if(i%3===0)rule(coord(a,248),coord(a,258),brass,1.15)
  else pin(a,253,1.2,rim)
 }
 const t=models[chosen],L=lensWidth[chosen],width=480*t.dx/L
 ctx.save()
 arc(240)
 ctx.clip()
 // The gold flower in the second row lies clear of the unrelated brown border.
 const dx=chosen===1?t.dx/2:0,dy=chosen===1?t.dy/2:0
 photo(ctx,img,t.cx-dx,t.cy+dy,L,L,-240,-240,480,480)
 const dist=ctx.createRadialGradient(0,0,90,0,0,240)
 dist.addColorStop(0,'#320e0600');dist.addColorStop(.84,'#431c0810');dist.addColorStop(1,'#1d080982')
 ctx.fillStyle=dist;ctx.fillRect(-240,-240,480,480)
 const a=-Math.PI/2,b=a+tau*opening
 ctx.save()
 sector(a,b,242);ctx.clip()
 field(ctx,t.art,480*dx/L,-480*dy/L,width,width*t.dy/t.dx,-245,-245,245,245)
 ctx.restore()
 rule([0,0],coord(a,240),ivory,2)
 rule([0,0],coord(b,240),ivory,2)
 arc(9,ink,1,brass);arc(3,ink,1,ink)
 ctx.restore()
 arc(240,brass,1.2)
 ctx.setTransform(1,0,0,1,0,0)
}
