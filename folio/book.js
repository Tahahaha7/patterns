import data from './studies.js'
import map from './map.js'
import {displayPlate} from '../plate.js'
import {renderDial,res,wrap,sectors} from './dial.js'
import {drawing,limit} from './trace.js'
import {story,eq,notes} from './notes.js'

const $=id=>document.getElementById(id)
const all=q=>Array.from(document.querySelectorAll(q))
const dial=$('dial'),view=$('view'),source=$('source'),sheet=$('sheet'),steps=all('[data-step]')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const behavior=()=>reduce.matches?'instant':'smooth'
let choice=0,study=-1,frame=0,ready=false,photo=source,angle=0,desired=0,turning=null,aperture=.2,aim=.2
let chapter=0,drag=null,dragID=null,stops=[],panel='',savedChapter=0,compare=false,comparison=.5,values=[],fieldZoom=1
const ids=['source','construct','join','repeat']
if('scrollRestoration' in history)history.scrollRestoration='manual'
function schedule(){
 if(frame)return
 frame=requestAnimationFrame(t=>{frame=0;if(study<0)cover(t);else scene();if(sheet.open&&panel==='expand')fullView()})
}
function cover(){
 if(!ready)return
 if(!turning){
  const diff=desired-angle
  if(Math.abs(diff)>.002&&!reduce.matches){angle+=.21*diff;schedule()}
  else angle=desired
 }
 if(Math.abs(aim-aperture)>.002&&!reduce.matches){aperture+=(aim-aperture)*.16;schedule()}
 else aperture=aim
 const [w]=res(dial,1800)
 renderDial(dial.getContext('2d'),w,map,photo,choice,angle,aperture)
}
function select(i){
 choice=wrap(i)
 const t=data[choice]
 desired=-choice*sectors+Math.round((angle+choice*sectors)/(Math.PI*2))*Math.PI*2
 $('selected').textContent=t.name
 $('intro-math').innerHTML=eq(choice+'l')
 $('counter').textContent='Study 0'+(choice+1)+' / 03'
 $('open-study').href='#'+map[choice].id
 $('enter').setAttribute('aria-label','Explore '+t.name)
 dial.setAttribute('aria-valuenow',choice+1)
 dial.setAttribute('aria-valuetext',t.name)
 schedule()
}
function theta(e){
 const b=dial.getBoundingClientRect()
 return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)
}
$('prev').onclick=()=>select(choice-1)
$('next').onclick=()=>select(choice+1)
$('enter').addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||turning)return
 const rect=$('enter').getBoundingClientRect()
 aim=.06+.88*limit((e.clientX-rect.left)/rect.width)
 schedule()
})
$('enter').addEventListener('pointerleave',()=>{aim=.2;schedule()})
$('enter').onclick=()=>jump(map[choice].id)
dial.addEventListener('pointerdown',e=>{
 if(e.button!==0||turning)return
 dial.setPointerCapture(e.pointerId)
 turning={id:e.pointerId,last:theta(e),move:0}
})
dial.addEventListener('pointermove',e=>{
 if(turning?.id!==e.pointerId)return
 const a=theta(e),change=wrap(a-turning.last+Math.PI,Math.PI*2)-Math.PI
 turning.move+=Math.abs(change)
 turning.last=a;angle+=change
 const i=wrap(Math.round(-angle/sectors))
 if(i!==choice)select(i)
 schedule()
})
function release(e){
 if(turning?.id!==e.pointerId)return
 const i=turning.move>.065||e.type!=='pointerup'?Math.round(-angle/sectors):Math.round((theta(e)-Math.PI-angle)/sectors)
 turning=null
 select(i)
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])dial.addEventListener(ev,release)
dial.addEventListener('keydown',e=>{
 const jumpTo={ArrowRight:choice+1,ArrowUp:choice+1,ArrowLeft:choice-1,ArrowDown:choice-1,Home:0,End:2}[e.key]
 if(jumpTo!==undefined){e.preventDefault();select(jumpTo)}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();$('enter').click()}
})
function updateControl(j,value){
 const el=$('knob'+j)
 if(value!==undefined)el.value=value
 const v=values[j]=Number(el.value)
 const unit=data[study].param[0]
 let label=[Math.round(v*100)+'% model',unit+' = '+v.toFixed(study===0?4:3),Math.round(v*100)+'%',v.toFixed(2)+'×'][j]
 if(j===1&&study===0)label+='  ·  OT / d = '+(v/Math.sin(Math.PI/9)).toFixed(3)
 if(j===1&&study===1)label+='  ·  Vₓ / D = '+(v/2).toFixed(4)
 if(j===1&&study===2)label+='  ·  OV / b = '+(Math.SQRT1_2/Math.cos(Math.PI*v/2)).toFixed(3)
 $('output'+j).textContent=label
 el.setAttribute('aria-valuetext',label)
 if(compare)toggleCompare()
 schedule()
}
function measure(){
 if(study<0)return
 stops=ids.map((_,i)=>$('step'+i).getBoundingClientRect().top+scrollY)
 const top=stops[0]
 stops=stops.map(s=>s-top)
}
function move(i,smooth=true){
 if(study<0||i<0||i>3)return
 if(compare)toggleCompare()
 window.scrollTo({top:stops[i],behavior:smooth?behavior():'instant'})
 schedule()
}
function scene(){
 if(study<0||!stops.length)return
 const y=scrollY
 let v=0
 for(let j=0;j<3;j++)v+=limit((y-stops[j])/Math.max(1,stops[j+1]-stops[j]))
 const focus=Math.round(v)
 if(focus!==chapter){
  chapter=focus
  steps.forEach((el,j)=>{if(j===focus)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})
  if(compare)toggleCompare()
  view.setAttribute('aria-label',data[study].name+'. '+data[study].stages[focus].slice(0,2).join('. '))
  $('surface-note').textContent=['Watercolor','Geometric construction','Line drawing','Reconstructed field'][focus]
 }
 $('progress').style.transform='scaleX('+((v+.2)/3.2)+')'
 if(!ready)return
 const state=compare?[comparison,...values.slice(1)]:values
 const p=reduce.matches?focus:v
 drag=drawing(view,map[study],compare?source:photo,study,p,state,compare)
 view.classList.toggle('adjustable',Boolean(drag&&chapter===1))
}
function toggleCompare(){
 compare=!compare
 $('compare').setAttribute('aria-pressed',String(compare))
 $('compare').textContent=compare?'Return':'Compare'
 $('surface-note').hidden=compare
 $('opacity').hidden=!compare
 if(compare){comparison=.5;$('mix').value=.5}
 schedule()
}
$('compare').onclick=toggleCompare
$('mix').oninput=e=>{comparison=Number(e.target.value);schedule()}
function pointer(e){
 const r=view.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
view.addEventListener('pointerdown',e=>{
 if(!drag||chapter!==1||e.button!==0)return
 const [x,y]=pointer(e)
 if(Math.hypot(x-drag.x,y-drag.y)>36)return
 dragID=e.pointerId
 view.setPointerCapture(dragID)
})
view.addEventListener('pointermove',e=>{
 if(!drag||dragID!==e.pointerId)return
 const [,min,max]=data[study].param
 updateControl(1,limit(drag.solve(...pointer(e)),min,max))
})
for(const key of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(key,e=>{if(dragID===e.pointerId)dragID=null})
function jump(dest){
 const hash='#'+dest
 if(location.hash!==hash)history.pushState(null,'',hash)
 route()
}
function route(){
 const [slug,part]=location.hash.slice(1).split('/')
 if(['rosettes','star','alternating'].includes(slug)){
  location.replace('./first.html'+location.hash)
  return
 }
 if(sheet.open)sheet.close()
 if(compare)toggleCompare()
 study=map.findIndex(t=>t.id===slug)
 const book=study!==-1
 aim=.2
 $('cover').hidden=book
 $('essay').hidden=!book
 document.body.classList.toggle('reading',book)
 document.querySelector('meta[name="theme-color"]').content=book?'#f7f1e6':'#29151c'
 if(!book){
  document.title='Zellij · The turning plate'
  window.scrollTo({top:0,behavior:'instant'})
  select(choice)
  return
 }
 choice=study
 const item=data[study]
 document.title=item.name+' · Zellij'
 $('book-title').textContent=item.name+'  ⌄'
 $('story').innerHTML=story(study)
 chapter=-1
 values=[]
 ids.forEach((_,i)=>updateControl(i))
 for(const input of all('[data-n]'))input.oninput=()=>updateControl(+input.dataset.n)
 for(const btn of all('[data-reset]'))btn.onclick=()=>{
  const j=+btn.dataset.reset
  updateControl(j,[0,item.param[3],1,1][j])
 }
 for(const btn of all('[data-derive]'))btn.onclick=()=>modal('math',+btn.dataset.derive)
 for(const btn of all('[data-forward]'))btn.onclick=()=>move(+btn.dataset.forward)
 measure()
 const dest=Math.max(0,ids.indexOf(part))
 move(dest,false)
 $('book-title').focus({preventScroll:true})
}
function fullView(){
 if(!ready||study<0||!$('full'))return
 const v=[...values];v[3]=fieldZoom
 if(compare)v[0]=comparison
 drawing($('full'),map[study],compare?source:photo,study,savedChapter,v,compare)
}
function drawPlate(){
 const c=$('large-plate')
 if(!c||!ready)return
 c.width=photo.naturalWidth||photo.width;c.height=photo.naturalHeight||photo.height
 c.getContext('2d').drawImage(photo,0,0)
}
function modal(mode,j=0){
 panel=mode
 savedChapter=Math.max(0,chapter)
 const [title,html]=notes(study,mode,savedChapter)
 $('modal-title').textContent=title
 $('pages').innerHTML=html
 sheet.dataset.panel=mode
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 if(mode==='math'){
  const section=$('proof'+j)
  if(j>0)sheet.scrollTop=section.offsetTop-95
  for(const btn of all('.copy'))btn.onclick=async()=>{
   const pre=btn.previousElementSibling
   try{await navigator.clipboard.writeText(pre.textContent);btn.textContent='Copied'}
   catch{const range=document.createRange();range.selectNodeContents(pre);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);btn.textContent='Selected for copying'}
  }
 }
 if(mode==='plate'){
  drawPlate()
  $('hide-marks').onclick=e=>{
   const on=document.querySelector('.whole').classList.toggle('plain')
   e.currentTarget.textContent=on?'Show selections':'Hide selections'
  }
 }
 if(mode==='expand'){
  fieldZoom=values[3]
  const zoom=savedChapter===3&&!compare
  $('wide-tools').innerHTML=(zoom?'<label for="full-scale">Scale</label><input type="range" min=".4" max="5" step=".01" value="'+fieldZoom+'" id="full-scale">':'')+'<a download href="./folio/'+map[study].id+'-art.svg">Save tile SVG</a>'
  if(zoom)$('full-scale').oninput=e=>{fieldZoom=+e.target.value;fullView()}
  fullView()
 }
}
$('expand').onclick=()=>modal('expand')
$('close').onclick=()=>sheet.close()
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()})
sheet.addEventListener('close',()=>{$('pages').innerHTML='';panel='';schedule()})
for(const btn of all('[data-panel]'))btn.onclick=()=>modal(btn.dataset.panel)
steps.forEach((btn,j)=>btn.onclick=()=>move(j))
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 jump(a.getAttribute('href').slice(1))
})
window.addEventListener('scroll',()=>{if(study>=0)schedule()},{passive:true})
window.addEventListener('resize',()=>{measure();schedule()})
window.addEventListener('hashchange',route)
window.addEventListener('keydown',e=>{
 if(sheet.open||study<0||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape'){jump('home');return}
 if(e.target.closest('input'))return
 const dest={ArrowRight:chapter+1,ArrowLeft:chapter-1,PageUp:chapter-1,PageDown:chapter+1,Home:0,End:3}[e.key]
 if(dest!==undefined){e.preventDefault();move(limit(dest,0,3))}
})
route()
document.fonts?.ready.then(()=>{measure();schedule()})
async function load(){
 await Promise.all([source.decode(),...map.flatMap(t=>['art','lines','guides'].map(async type=>{
  const img=new Image()
  img.src='./folio/'+t.id+'-'+type+'.svg'
  await img.decode()
  const layer=document.createElement('canvas')
  layer.width=img.naturalWidth;layer.height=img.naturalHeight
  layer.getContext('2d').drawImage(img,0,0)
  t[type]=layer
 }))])
 ready=true;drawPlate();schedule()
 try{photo=await displayPlate(source,$('sampler'));drawPlate();schedule()}catch{photo=source}
}
load().catch(e=>{
 console.error(e)
 const fallback=document.createElement('a')
 fallback.href='./folio/tex/Zellij.pdf';fallback.className='fallback'
 fallback.textContent='The drawings could not load. Read the equations in the PDF.'
 document.body.append(fallback)
})
