// Rasterize glazed faces once. Signed distance to the exact shard boundary
// gives the recessed seam, clay edge and bevel normal. Grain is seeded.
import {shapes} from './shapes.mjs'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
import {writeFileSync} from 'node:fs'
const path='dist/atelier/'
const palette={
 '#362426':'29232a','#59362c':'592920','#773f2e':'9a462c','#60382a':'85432b',
 '#5c969a':'277f81','#387677':'176562','#798977':'7f9270','#bb844c':'c38432',
 '#719ca6':'358899','#dda849':'dc9427','#493429':'563429','#684232':'925133',
 '#3b2b29':'352226','#653628':'7b3723','#799b80':'629779','#d49b41':'d39737',
 '#f2e8ce':'f6edd4'
}
let seed=20319
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const grid=Float32Array.from({length:65536},()=>rand()-.5)
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 const ix=(a&255)+256*(b&255)
 return (1-v)*((1-u)*grid[ix]+u*grid[(ix+1)&65535])+v*((1-u)*grid[(ix+256)&65535]+u*grid[(ix+257)&65535])
}
const clamp=x=>Math.max(0,Math.min(1,x))
const data=shapes()
for(const [k,tiles] of data.entries()){
 const ppu=[1290,1740,404][k],W=2680
 let rx=1,ry=1,h=0
 for(const [i,t] of tiles.entries()){
  const {p}=t
  const X=p.map(v=>v[0]),Y=p.map(v=>v[1])
  const l=Math.min(...X),r=Math.max(...X),top=Math.max(...Y),bt=Math.min(...Y)
  t.c=[(l+r)/2,(top+bt)/2]
  t.a=[Math.ceil((r-l)*ppu)+4,Math.ceil((top-bt)*ppu)+4]
  t.id=i
 }
 for(const t of [...tiles].sort((a,b)=>b.a[1]-a.a[1])){
  const [w,height]=t.a
  if(rx+w>=W){ry+=h+2;rx=1;h=0}
  h=Math.max(height,h)
  t.box=[rx,ry,w,height];rx+=w+2;delete t.a
 }
 const H=ry+h+1
 console.log(W,H)
 const raster=new Uint8ClampedArray(W*H*4)
 for(const t of tiles){
  const [X,Y,w,h]=t.box,p=t.p.map(([x,y])=>[(x-t.c[0])*ppu+w/2,(t.c[1]-y)*ppu+h/2])
  const edges=p.map(([x,y],n)=>{
   const [xx,yy]=p[(n+1)%p.length]
   return {x,y,dx:xx-x,dy:yy-y,inv:1/((xx-x)**2+(yy-y)**2)}
  })
  const color=(palette[t.color]||t.color.slice(1)).match(/../g).map(n=>parseInt(n,16))
  const tx=rand()*4400,ty=rand()*4500,mult=rand()*.22+.89
  const tint=rand()*10-5,amount=rand()*.47+.42
  const gap=[4.65,4.12,4.16][k],round=6.4+rand()*2
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const fx=i+.5,fy=j+.5
   let best=1e9,nx,ny,inside=0
   for(const e of edges){
    const u=fx-e.x,v=fy-e.y
    if((v>0)!==(v>e.dy)&&u<e.dx*v/e.dy)inside=1-inside
    const a=clamp((u*e.dx+v*e.dy)*e.inv)
    const x=u-a*e.dx,y=v-a*e.dy,d=x*x+y*y
    if(d<best){best=d;nx=x;ny=y}
   }
   if(!inside)continue
   const x=tx+i,y=ty+j
   const fine=rand()-.5,rough=noise(x*.165,y*.165),pits=rand()
   const r=Math.sqrt(best)
   const d=r-gap+1.9*rough+noise(x*.046,y*.046)*2+fine*.9
   if(d<-.55)continue
   const cloud=noise(x*.018,y*.018)*.48+noise(x*.038,y*.038)*.235+noise(x*.081,y*.081)*.17+rough*.12
   const bevel=clamp(1-Math.abs(d-round*.47)/(round*.65))
   const normal=(nx*.56+ny*.83)/r
   const spot=clamp(1-Math.abs((i/w)*.51+(j/h)*.49-.27+cloud*.37)*2.9)
   const glaze=mult*(1+cloud*.55+(i/w*.3-j/h)*.16+noise(x*.008,y*.008)*.2)
   const gloss=amount*spot*spot*42+14*cloud+fine*9+rough*12+(pits<.011?-34:pits>.994?27:0)
   const mix=clamp((d-1.75+rough*2)/1.65)
   const shine=bevel*(normal*52+Math.pow(Math.max(0,normal),10)*80+rough*22)
   const n=((j+Y)*W+i+X)*4
   for(let c=0;c<3;c++){
    const clay=(c===0?133:c===1?77:43)*(1+normal*.38+fine*.28+rough*.4)
    const base=color[c]*glaze+(1-c)*tint
    raster[n+c]=(base+gloss+shine-18*clamp(1-d/round))*mix+(1-mix)*clay
   }
   raster[n+3]=255*clamp(d+.55)
  }
 }
 await sharp(Buffer.from(raster.buffer),{raw:{width:W,height:H,channels:4}}).webp({quality:89,alphaQuality:93}).toFile(path+['sun','weave','border'][k]+'.webp')
}
writeFileSync(path+'forms.js','export default '+JSON.stringify(data,(_,x)=>typeof x==='number'?+x.toFixed(9):x)+'\n')
