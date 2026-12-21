import {galleryCanvas,orders} from './orbit.js'
import {displayPlate} from './plate.js'
import {studies,method,sources,mathematics,eq} from './notes.js'
import positions from './positions.js'
import {clamp,canvasSize,loadLayers,releaseLayers,scene,inspect,windows} from './drawing.js'

const get=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
const plate=get('watercolor'),screen=get('drawing'),sheet=get('sheet'),viewer=get('viewer')
const tabs=all('[data-step]'),split=get('split')
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
let sampler=null,original=false
const hires=get('plate-display')
const ready=()=>displayPlate(plate,hires).then(surface=>{
 sampler=surface
 if(tile){tile.sampler=sampler;redraw()}
 drawView()
 paintGallery()
}).catch(()=>{})
let study=-1,tile=null,step=-1,frame=0,start=0,progress=0,mode='',homeControl=null,routeId=0
if('scrollRestoration' in history)history.scrollRestoration='manual'
document.fonts?.ready.then(()=>redraw())

const prints=[],printArt=positions.map((t,k)=>({...t,k,plate,canvas:get('print'+k)}))
let queued=0
function paintGallery(){
 if(study>=0||queued)return
 queued=requestAnimationFrame(()=>{
  queued=0
  if(study>=0)return
  const pct=Number(split.value)
  split.setAttribute('aria-valuetext',pct+'% geometry')
  for(const t of prints){
   const canvas=t.canvas
   if(!canvas.clientWidth)continue
   t.plate=sampler||plate
   const [w,h]=canvasSize(canvas)
   galleryCanvas(canvas.getContext('2d'),t,w,h,w/canvas.clientWidth,1-pct/100)
  }
 })
}
async function loadPrint(t){
 const img=new Image()
 img.src='./constructions/'+t.name+'-etch.svg'
 try{
  await Promise.all([img.decode(),plate.decode()])
  const c=document.createElement('canvas')
  c.width=c.height=Math.min(1536,img.naturalWidth)
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  t.etch=c
  prints.push(t)
  paintGallery()
 }catch(e){
  t.canvas.style.background='center/cover url("./constructions/'+t.name+'-color.svg")'
  console.error(e)
 }
}
split.addEventListener('input',paintGallery)
get('paint').onclick=()=>{split.value=0;paintGallery()}
get('construct').onclick=()=>{split.value=100;paintGallery()}

const copies=get('copies'),play=get('play'),angle=get('angle')
let matrix=false,manual=null,playing=false,playStart=0
function setPlaying(value){
 playing=value
 const title=playing?'Pause rotations':'Play rotations'
 get('play-icon').setAttribute('href',playing?'#stopmark':'#playmark')
 play.title=title
 play.setAttribute('aria-label',title)
}
copies.addEventListener('input',()=>{
 setPlaying(false)
 manual=Number(copies.value)
 redraw()
})
play.onclick=()=>{
 if(step!==3)return
 if(playing)setPlaying(false)
 else{
  if(manual===null||manual>=orders[study]-1)manual=0
  playStart=performance.now()-manual*3600/orders[study]
  setPlaying(true)
 }
 redraw()
}
function orbitControls(time,position){
 const n=orders[study]
 if(playing){
  const v=(time-playStart)*n/3600
  manual=Math.max(0,Math.min(n-1,v))
  if(v>=n-1)setPlaying(false)
 }
 const value=manual??(n-1)*clamp((position-2.5)/.46)
 const index=Math.min(n-1,Math.ceil(value))
 copies.max=n-1
 copies.value=index
 angle.textContent='k = '+index
 if(tile)tile.count=1+value
}
function caption(){
 const [text,heading,reference]=studies[study].steps[step]
 const rotation=step===3
 const formula=rotation?eq((matrix?'matrix':'complex')+orders[study]):eq(studies[study].key+step)+(step===5?eq('periodic'):'')
 const toggle=rotation?'<button id="notation" aria-label="Change rotation notation">'+(matrix?'Show complex form':'Show matrix')+'</button>':''
 const box=get('step-copy')
 box.dataset.stage=step
 box.innerHTML='<div class="caption-heading"><h2>'+heading+'</h2><div class="reference">'+reference+' <svg class="ic"><use href="#go"/></svg></div></div><div class="formula'+(rotation&&matrix?' matrix':'')+'">'+formula+toggle+'</div><p>'+text+'</p>'
 if(rotation){
  get('notation').onclick=()=>{
   matrix=!matrix
   caption()
   get('notation').focus({preventScroll:true})
   redraw()
  }
 }
 screen.setAttribute('aria-label',studies[study].title+'. '+tabs[step].textContent+'. '+text)
}
function redraw(){
 if(study<0||frame)return
 frame=requestAnimationFrame(time=>{
  frame=0
  if(study<0)return
  const total=document.documentElement.scrollHeight-innerHeight
  progress=clamp(5*scrollY/Math.max(1,total),0,5)
  const active=Math.round(progress)
  if(active!==step){
   step=active
   setPlaying(false)
   manual=null
   get('orbit').hidden=step!==3
   caption()
   for(const [i,tab] of tabs.entries()){
    if(active===i)tab.setAttribute('aria-current','step')
    else tab.removeAttribute('aria-current')
    tab.classList.toggle('passed',i<active)
   }
   get('scroll-help').lastElementChild.textContent=active===0?'Scroll to construct':active===4?'Scroll to repeat':'Scroll to continue'
   get('scroll-help').hidden=active===5
   get('full-pattern').hidden=active!==5
   get('next').hidden=active!==5
  }
  document.querySelector('.thread div').style.setProperty('--progress',(progress*20)+'%')
  const opening=reduce.matches?1:1-(1-clamp((time-start)/850))**4
  const position=reduce.matches||manual!==null?active:progress
  if(step===3)orbitControls(time,position)
  if(tile)scene(screen,tile,position,opening)
  if((opening<1&&tile)||playing)redraw()
 })
}

function goTo(n){
 if(study<0||viewer.open||sheet.open)return
 const top=Math.round((document.documentElement.scrollHeight-innerHeight)*clamp(n,0,5)/5)
 window.scrollTo({top,behavior:reduce.matches?'instant':'smooth'})
}

async function route(){
 const [slug,section]=location.hash.slice(1).split('/')
 const index=positions.findIndex(t=>t.name===slug)
 const target=Math.max(0,['source','setup','solve','rotate','tile','repeat'].indexOf(section))
 if(viewer.open)viewer.close()
 if(sheet.open)sheet.close()
 if(study===index&&index===-1)return
 const request=++routeId
 releaseLayers()
 study=index
 tile=null
 setPlaying(false)
 manual=null
 document.body.classList.toggle('studying',study>=0)
 get('plate').hidden=study>=0
 get('return').hidden=study<0
 get('journey').hidden=study<0
 const entry=index<0?0:target/5*(document.documentElement.scrollHeight-innerHeight)
 window.scrollTo({top:Math.round(entry),behavior:'instant'})
 if(index<0){
  screen.width=screen.height=1
  document.title='The Geometry of Zellij · Pattern Atlas'
  paintGallery()
  if(homeControl){
   homeControl.focus({preventScroll:true})
   if(homeControl.getBoundingClientRect().top>innerHeight*.66)homeControl.scrollIntoView({block:'center'})
  }
  return
 }
 step=-1
 const data=studies[index]
 document.title=data.title+' · Pattern Atlas'
 get('study-icon').src='./assets/motif'+index+'.svg'
 get('study-name').textContent=data.title
 get('study-name').focus({preventScroll:true})
 get('next').href='#'+positions[(index+1)%3].name
 get('next').textContent=index===2?'First study':'Next study'
 screen.width=screen.width
 screen.setAttribute('aria-busy','true')
 redraw()
 try{
  const loaded=await loadLayers(index,plate)
  if(request!==routeId)return
  tile=loaded
  tile.sampler=sampler
  start=performance.now()
  redraw()
 }catch(e){
  if(request!==routeId)return
  get('step-copy').innerHTML='<p>The drawing could not load. <a href="./constructions/'+positions[index].name+'-color.svg">Open the vector tile</a> or refresh this study.</p>'
  console.error(e)
 }finally{if(request===routeId)screen.removeAttribute('aria-busy')}
}
for(const link of all('a[href^="#"]')){
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  if(link.hasAttribute('data-id'))homeControl=link
  const hash=link.getAttribute('href')
  if(hash!==location.hash)history.pushState(null,'',hash)
  else if(study<0){window.scrollTo({top:0,behavior:'smooth'});return}
  route()
 })
}
window.addEventListener('hashchange',route)
window.addEventListener('scroll',redraw,{passive:true})
get('scroll-help').onclick=()=>goTo(step+1)
window.addEventListener('resize',()=>{redraw();paintGallery();drawView()})
window.addEventListener('pageshow',()=>{if(study>=0)redraw()})
tabs.forEach((tab,i)=>tab.addEventListener('click',()=>goTo(i)))

function openNotes(kind){
 if(playing)setPlaying(false)
 const [label,title,content]=kind==='method'?['Pattern Atlas','From paint to geometry',method]:kind==='sources'?['Pattern Atlas','Sources',sources]:['Mathematics',studies[study].title,mathematics(study)]
 get('sheet-label').textContent=label
 get('sheet-title').textContent=title
 get('notes').innerHTML=content
 sheet.showModal()
 sheet.scrollTop=0
}
let pan={x:0,y:0,zoom:1,stage:0}
const surface=get('detail'),slider=get('balance'),points=new Map()
function drawView(){
 if(!viewer.open)return
 inspect(surface,mode==='lightbox'&&!original&&sampler?sampler:plate,tile,mode,pan,Number(slider.value)/100)
 get('out').disabled=pan.zoom<=minZoom()
 get('in').disabled=pan.zoom>=maxZoom()
}
const reset=()=>{pan.x=0;pan.y=0;pan.zoom=1;drawView()}
const fieldOpen=()=>mode==='field'&&pan.stage===5
const minZoom=()=>fieldOpen() ? .42 : 1
const maxZoom=()=>mode==='lightbox'?6:fieldOpen()?8:4
function restrict(){
 if(fieldOpen()){
  // Keep long pans inexpensive even on a plane without a visible edge.
  const size=Math.min(surface.clientWidth/tile.dx,surface.clientHeight/tile.dy)/(study===1?2.43:3.16)
  pan.x%=size*pan.zoom*tile.dx
  pan.y%=size*pan.zoom*tile.dy
  return
 }
 const w=surface.clientWidth,h=surface.clientHeight
 let x=w*(pan.zoom-1)/2,y=h*(pan.zoom-1)/2
 if(mode!=='field'){
  const [,,bw,bh]=mode==='lightbox'?[0,0,800,522]:windows[study]
  const z=pan.zoom*Math.min(w/bw,h/bh)
  x=Math.max(0,(bw*z-w)/2)
  y=Math.max(0,(bh*z-h)/2)
 }
 pan.x=clamp(pan.x,-x,x);pan.y=clamp(pan.y,-y,y)
}
function zoomBy(factor,x=0,y=0){
 const current=pan.zoom
 pan.zoom=clamp(current*factor,minZoom(),maxZoom())
 pan.x=x+(pan.x-x)*pan.zoom/current
 pan.y=y+(pan.y-y)*pan.zoom/current
 restrict()
 drawView()
}
async function openView(which){
 const request=routeId
 if(which!=='lightbox'&&!tile){
  let loaded
  try{loaded=await loadLayers(study,plate)}catch{return}
  if(request!==routeId)return
  tile=loaded
 }
 if(which==='lightbox'&&!plate.complete)await plate.decode()
 if(request!==routeId||viewer.open)return
 mode=which
 original=false
 get('original-view').textContent='View original'
 get('original-view').hidden=which!=='lightbox'||!sampler
 points.clear()
 const viewing=which==='lightbox',comparing=which==='comparison'
 pan.stage=which==='field'?Math.max(0,step):0
 if(playing)setPlaying(false)
 get('viewer-title').textContent=viewing?'Tashfinia Madrasa':studies[study].title+(comparing?' · Compare':'')
 surface.setAttribute('aria-label',viewing?plate.alt:comparing?studies[study].compare:screen.getAttribute('aria-label'))
 get('mix').hidden=!comparing
 slider.value=50
 get('export').hidden=which!=='field'||pan.stage<3
 get('export').textContent=pan.stage===3?'Save tile outlines':'Save tile as SVG'
 get('view-caption').textContent=viewing?'Édouard Danjoy · Tlemcen, Algeria':comparing?studies[study].compare:fieldOpen()?'Drag to pan. Use the wheel, pinch or zoom controls to change scale.':studies[study].steps[pan.stage][0]
 viewer.showModal()
 reset()
}
for(const button of all('[data-open]'))button.addEventListener('click',()=>{
 const panel=button.dataset.open
 if(['method','math','sources'].includes(panel))openNotes(panel)
 else openView(panel)
})
for(const control of all('[data-close]'))control.addEventListener('click',()=>control.closest('dialog').close())
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return
 const r=sheet.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
})
viewer.addEventListener('close',()=>{points.clear();mode='';surface.width=1;surface.height=1;redraw()})
sheet.addEventListener('close',redraw)
get('original-view').onclick=()=>{
 original=!original
 get('original-view').textContent=original?'Smooth view':'View original'
 drawView()
}
get('in').onclick=()=>zoomBy(1.4)
get('out').onclick=()=>zoomBy(1/1.4)
get('reset').onclick=reset
slider.addEventListener('input',drawView)
get('export').onclick=()=>{
 const a=document.createElement('a')
 const name=positions[study].name+'-'+(pan.stage===3?'lines':'color')+'.svg'
 a.download=name;a.href='./constructions/'+name
 document.body.append(a);a.click();a.remove()
}
function local(e){
 const r=surface.getBoundingClientRect()
 return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}
}
surface.addEventListener('wheel',e=>{
 e.preventDefault()
 const {x,y}=local(e)
 zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1)*.0017,-.33,.33)),x,y)
},{passive:false})
surface.addEventListener('dblclick',e=>{
 if(pan.zoom>1)reset()
 else {const p=local(e);zoomBy(2,p.x,p.y)}
})
surface.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 surface.setPointerCapture(e.pointerId)
 points.set(e.pointerId,local(e))
})
const span=()=>{const [p,q]=points.values();return Math.hypot(p.x-q.x,p.y-q.y)}
surface.addEventListener('pointermove',e=>{
 if(!points.has(e.pointerId))return
 const p=points.get(e.pointerId),q=local(e),prior=points.size===2?span():0
 points.set(e.pointerId,q)
 if(points.size===2&&prior>2){
  const [a,b]=points.values()
  zoomBy(span()/prior,(a.x+b.x)/2,(a.y+b.y)/2)
 }else if(points.size===1){
  pan.x+=q.x-p.x;pan.y+=q.y-p.y;restrict();drawView()
 }
})
for(const e of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(e,evt=>points.delete(evt.pointerId))
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||sheet.open||e.target===slider||e.target===copies&&e.key!=='Escape')return
 if(viewer.open){
  if(['=','+','-','0'].includes(e.key)){
   e.preventDefault()
   if(e.key==='0')reset()
   else zoomBy(e.key==='-'?1/1.4:1.4)
  }
  if(e.key.startsWith('Arrow')){
   e.preventDefault()
   pan.x+=({ArrowLeft:42,ArrowRight:-42}[e.key]||0)
   pan.y+=({ArrowUp:42,ArrowDown:-42}[e.key]||0)
   restrict();drawView()
  }
  return
 }
 if(study<0)return
 const key=e.key
 if(key==='Escape'){get('return').click();return}
 if(key===' '&&e.target.closest('button,a'))return
 const dest={ArrowUp:step-1,ArrowLeft:step-1,PageUp:step-1,ArrowDown:step+1,ArrowRight:step+1,PageDown:step+1,Home:0,End:5,' ':step+(e.shiftKey?-1:1)}[key]
 if(typeof dest==='number'){e.preventDefault();goTo(dest)}
})
route()
printArt.forEach(loadPrint)
ready()
