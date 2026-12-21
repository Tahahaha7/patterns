import {compass,orders,tileField as sheet} from './orbit.js'
import positions from './positions.js'

export const windows = [[31,32,268,185],[344,124,114,150],[495,153,214,119]]
import {draft} from './geometry.js'
const tau=2*Math.PI
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const blend=(x,y,t)=>x+(y-x)*t
const ease=t=>t*t*(3-2*t)
const step=(s,a,b)=>ease(clamp((s-a)/(b-a)))
let current=null
export function releaseLayers(){
 if(current)current.loading.then(t=>{
  for(const c of [t.lines,t.guides,t.color])c.width=c.height=1
 },()=>{})
 current=null
}

// Keep one raster per layer at high resolution. All lengths in the model are
// native plate pixels, independent of the screen's pixel ratio and zoom level.
export async function loadLayers(k,plate){
 if(current&&current.key!==k)releaseLayers()
 if(!current)current={key:k,loading:Promise.all(['guides','lines','color'].map(async key=>{
  const im=new Image()
  im.src='./constructions/'+positions[k].name+'-'+key+'.svg'
  await im.decode()
  const canvas=document.createElement('canvas')
  const factor=window.innerWidth<640 ? .75 : 1
  canvas.width=Math.round(im.naturalWidth*factor)
  canvas.height=Math.round(im.naturalHeight*factor)
  canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height)
  return [key,canvas]
 })).then(parts=>({...positions[k],...Object.fromEntries(parts),plate,k}))}
 const task=current.loading
 await plate.decode()
 return task
}
export function canvasSize(canvas){
 const r=canvas.getBoundingClientRect()
 const d=Math.min(window.devicePixelRatio||1,2.3,3200/Math.max(1,r.width,r.height))
 const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d))
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 return [w,h]
}
function render(ctx,alpha,func){
 if(alpha<=.0001)return
 ctx.save()
 ctx.globalAlpha*=clamp(alpha)
 func()
 ctx.restore()
}
export function scene(canvas,t,s,opening=1,pan={x:0,y:0,zoom:1}){
 const [w,h]=canvasSize(canvas)
 const ctx=canvas.getContext('2d'),d=w/(canvas.clientWidth||w)
 const {cx,cy,dx,dy,plate,k}=t
 const compact=!pan.viewer&&w/d<=700
 const bottom=pan.viewer?0:compact?Math.min(h*.18,52*d):Math.min(h*.14,68*d)*step(s,2.1,2.86)*(1-step(s,3.22,4))
 const room=h-bottom
 const span=Math.min(w*((compact||pan.viewer) ? .97 : .726),room*1.72)
 const ox=w/2+pan.x*d,oy=room/2+pan.y*d
 const fadeIn=step(s,.14,.92),orbit=step(s,2.07,2.9),tile=step(s,3.26,4),end=step(s,4,5)
 const side=blend(Math.min(span,room)*[.946,1.154,1.062][k],Math.min(span,room)*.897,tile)
 const field=Math.min(w,h)/(k===1?2.43:3.16)
 const tw=side*Math.pow(field/side,end)*pan.zoom
 const th=tw
 const cx0=ox,cy0=oy+bottom*end/2
 const atCenter=layer=>ctx.drawImage(layer,cx0-tw/2,cy0-th/2,tw,th)
 ctx.imageSmoothingQuality='high'
 const paint=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w*.55,h*.7))
 paint.addColorStop(0,'#15393a');paint.addColorStop(.72,'#0e2b2c');paint.addColorStop(1,'#0b2628')
 ctx.fillStyle=paint
 ctx.fillRect(0,0,w,h)
 render(ctx,.45*(1-end),()=>{
  ctx.fillStyle='#78b7ac66'
  const spacing=Math.max(15*d,Math.min(32*d,room/20))
  for(let i=ox%spacing;i<w;i+=spacing)for(let j=oy%spacing;j<h;j+=spacing)ctx.fillRect(i,j,1.2*d,1.2*d)
 })
 render(ctx,1-fadeIn,()=>{
  const [left,top,bw,bh]=windows[k]
  const midX=blend(400,left+bw/2,opening),midY=blend(261,top+bh/2,opening)
  const width=blend(800,bw,opening),height=blend(522,bh,opening)
  const z=Math.min(span*.94/width,room*.88/height)*(1+fadeIn*.38)*pan.zoom
  const x=ox-blend(midX,cx,fadeIn)*z,y=oy-blend(midY,cy,fadeIn)*z
  const ix=x+(midX-width/2)*z,iy=y+(midY-height/2)*z
  const sw=width*z,sh=height*z
  const image=t.sampler||plate
  const draw=()=>ctx.drawImage(image,x,y,800*z,522*z)
  render(ctx,.14,draw)
  ctx.save()
  ctx.beginPath();ctx.rect(ix,iy,sw,sh);ctx.clip();draw()
  ctx.restore()
  ctx.strokeStyle='#f9e3b5';ctx.lineWidth=d*1.1
  ctx.strokeRect(ix,iy,sw,sh)
  for(const X of [ix,ix+sw])for(const Y of [iy,iy+sh]){
    ctx.beginPath();ctx.moveTo(X,Y+(Y===iy?-1:1)*10*d);ctx.lineTo(X,Y)
    ctx.lineTo(X+(X===ix?-1:1)*10*d,Y);ctx.stroke()
  }
  if(opening>.99){
   const r=Math.min(dx*[.38,.28,.29][k]*z,sw*.36,sh*.37)
   ctx.strokeStyle='#fff2ceeb';ctx.lineWidth=1.4*d
   ctx.beginPath();ctx.arc(x+cx*z,y+cy*z,r,0,tau);ctx.stroke()
   ctx.beginPath();ctx.arc(x+cx*z,y+cy*z,3*d,0,tau)
   ctx.fillStyle='#fff1c7';ctx.fill()
  }
 })
 render(ctx,fadeIn*(1-orbit),()=>{
  ctx.translate((w-span)/2,room*.045)
  draft(ctx,t,span,room*.91,d,s,pan)
 })
 render(ctx,orbit*(1-step(s,3.97,4.56)),()=>{
  render(ctx,blend(.067,.28,tile),()=>{
   ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(cx0-tw/2,cy0-th/2,tw,th)
   ctx.clip('evenodd')
   sheet(ctx,t.lines,w,h,tw,th,cx0,cy0)
  })
  render(ctx,.085+.81*tile,()=>atCenter(t.lines))
  render(ctx,1-tile,()=>{
   const n=orders[k]
   const amount=s<2.5||s>3.5?1+(n-1)*step(s,2.48,2.99):t.count??n
   compass(ctx,k,cx0,cy0,tw,th,d,{annotate:s>=2.5&&s<=3.48,amount:blend(amount,n,step(s,3.4,3.5))})
  })
 })
 if(s>3.28){
  const radius=step(s,3.28,4)
  if(s<4)render(ctx,radius**.27,()=>{
   ctx.beginPath();ctx.arc(cx0,cy0,Math.hypot(tw,th)*.504*radius,0,tau);ctx.clip()
   atCenter(t.color)
  })
  else{
   if(s<4.78)atCenter(t.color)
   render(ctx,step(s,4,4.76),()=>sheet(ctx,t.color,w,h,tw,th,cx0,cy0))
  }
 }
}
export function inspect(canvas,photo,t,type,pan,mix){
 const [w,h]=canvasSize(canvas),ctx=canvas.getContext('2d'),d=w/(canvas.clientWidth||w)
 ctx.imageSmoothingQuality='high'
 ctx.clearRect(0,0,w,h)
 if(type==='field'){
  scene(canvas,t,pan.stage,1,{...pan,viewer:true})
  return
 }
 const [l,u,bw,bh]=type==='comparison'?windows[t.k]:[0,0,800,522]
 const z=pan.zoom*Math.min(w/bw,h/bh)
 const ox=(w-bw*z)/2+pan.x*d,oy=(h-bh*z)/2+pan.y*d
 ctx.save()
 ctx.beginPath()
 ctx.rect(ox,oy,bw*z,bh*z)
 ctx.clip()
 ctx.drawImage(photo,ox-l*z,oy-u*z,800*z,522*z)
 if(type==='comparison')render(ctx,mix,()=>{
  sheet(ctx,t.color,w,h,t.dx*z,t.dy*z,ox+(t.cx-l)*z,oy+(t.cy-u)*z)
 })
 ctx.restore()
}
