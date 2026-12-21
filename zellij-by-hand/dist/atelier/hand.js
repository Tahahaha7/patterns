import {render,clamp} from './studio.js'
import {displayPlate} from '../plate.js'

// Retain incoming links to the two earlier exhibitions.
const old=location.hash.slice(1)
if(/^(star|rosettes|alternating)(\/|$)/.test(old))location.replace('./first.html'+location.hash)
else if(/^(sun|weave|border)\//.test(old))location.replace('./dial.html'+location.hash)
const pieces=['sun','weave','border'].map(name=>{
 const image=new Image()
 image.src='./atelier/'+name+'.webp'
 return image
})
const table=document.getElementById('table'),caption=document.getElementById('tally')
const ctx=table.getContext('2d')
const original=document.getElementById('original')
const stages=Array.from(document.querySelectorAll('[data-stage]'))
const figure=table.closest('figure')
const hotspots=Array.from(document.querySelectorAll('#art a'))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let stops=[],available=0,loading=true,frame=0,last=0,pos=-1,scene=-1,lastDraw=-1
function measure(){
 const stacked=getComputedStyle(document.querySelector('.journey')).display==='block'
 const offset=stacked?figure.getBoundingClientRect().height:0
 available=Math.max(1,innerHeight-offset)
 stops=stages.map((el,i)=>i===0?0:Math.round(el.getBoundingClientRect().top+scrollY-offset))
 const {width,height}=table.getBoundingClientRect()
 const n=Math.max(1,Math.round(Math.min(2100,Math.min(width,height)*Math.min(2.4,devicePixelRatio||1))))
 if(table.width!==n||table.height!==n)table.width=table.height=n
 lastDraw=-1
 paint()
}
function progress(y){
 let i=0
 while(i<stops.length-1&&stops[i+1]<=y)i++
 if(i===stops.length-1)return i
 const distance=stops[i+1]-stops[i]
 const active=Math.max(1,Math.min(distance,available))
 const fraction=1-(stops[i+1]-y)/active
 // Keep the finished illustration visible while its caption passes.
 return i+clamp((fraction-.085)/.83)
}
function paint(){
 if(!frame&&!loading)frame=requestAnimationFrame(draw)
}
function draw(time){
 frame=0
 let value=progress(scrollY)
 const dt=clamp(time-last,9,42)
 last=time
 if(pos<0||reduced.matches||Math.abs(value-pos)>1.5)pos=reduced.matches?Math.round(value):value
 else {
  const dist=value-pos
  const step=dist*(1-Math.exp(-dt/68))
  if(Math.abs(dist)<.0002)pos=value
  else {
   const cap=dt*(.0014+Math.abs(dist)*.003)
   pos+=clamp(step,-cap,cap)
   paint()
  }
 }
 if(pos===lastDraw)return
 lastDraw=pos
 const id=Math.round(pos)
 const hit=pos>=.88&&pos<1.26
 if(hit===hotspots[0].hidden)for(const a of hotspots)a.hidden=!hit
 if(scene!==id){
  scene=id
  table.setAttribute('aria-label',stages[id].dataset.art)
 }
 const status=render(ctx,table.width,table.height,pieces,pos)
 if(caption.textContent!==status)caption.textContent=status
}
window.addEventListener('scroll',paint,{passive:true})
window.addEventListener('resize',measure)
window.addEventListener('pageshow',measure)
reduced.addEventListener('change',paint)
if('ResizeObserver'in window){
 const observer=new ResizeObserver(measure)
 observer.observe(document.querySelector('.text'))
}
document.fonts?.ready.then(measure)
measure()
async function start(){
 pieces.push(original)
 await Promise.all(pieces.map(img=>img.decode()))
 loading=false
 measure()
 try{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const tmp=document.createElement('canvas')
  pieces[3]=await displayPlate(original,tmp)
  lastDraw=-1;paint()
 }catch{pieces[3]=original}
}
start().catch(err=>{
 console.error(err)
 table.hidden=true
 const picture=original.cloneNode()
 picture.removeAttribute('id')
 picture.style.cssText='width:94%;height:auto'
 figure.prepend(picture)
 caption.textContent='The assembly could not load. See the derivations below.'
})
