// Screen sampler for the plate viewer. A separable six-tap Lanczos kernel
// reconstructs between original samples without moving the registration grid.
// The comparison viewer and the research files use the untouched original.
const sinc=x=>x===0?1:Math.sin(x*Math.PI)/(x*Math.PI)
function weights(scale){
 return Array.from({length:scale},(_,i)=>{
   const p=(i+.5)/scale-.5, start=Math.floor(p)-2
   const a=Array.from({length:6},(_,j)=>sinc(start+j-p)*sinc((start+j-p)/3))
   const sum=a.reduce((x,y)=>x+y,0)
   return [start,a.map(x=>x/sum)]
 })
}
function interpolate(src,n,lineCount,ch,stride,hop,dest,step,lineJump,scale,p){
 for(let i=0;i<n*scale;i++){
   const [off,f]=p[i%scale],start=Math.floor(i/scale)+off
   const [a,b,c,d,e,g]=f
   const [l0,l1,l2,l3,l4,l5]=f.map((_,i)=>Math.min(n-1,Math.max(0,start+i))*stride)
   for(let j=0;j<lineCount;j++){
    const pos=j*hop,out=j*lineJump+i*step
    for(let k=0;k<ch;k++){
     const u=pos+k
     const v=src[u+l0]*a+src[u+l1]*b+src[u+l2]*c+src[u+l3]*d+src[u+l4]*e+src[u+l5]*g
     // Keep ringing under the texture of the paper.
     const lo=src[u+l2],hi=src[u+l3]
     dest[out+k]=Math.max(Math.min(lo,hi)-4,Math.min(Math.max(lo,hi)+4,v))
    }
    if(step!==3)dest[out+3]=255
   }
 }
}
export async function displayPlate(img,target){
 await img.decode()
 const scale=window.innerWidth<640?2:3
 const w=img.naturalWidth,h=img.naturalHeight,W=w*scale,H=h*scale
 target.width=W;target.height=H
 const ctx=target.getContext('2d',{alpha:false})
 ctx.drawImage(img,0,0)
 const src=ctx.getImageData(0,0,w,h).data
 const p=weights(scale),tmp=new Float32Array(W*h*3)
 const dest=ctx.createImageData(W,H)
 interpolate(src,w,h,3,4,w*4,tmp,3,3*W,scale,p)
 interpolate(tmp,h,W,3,W*3,3,dest.data,W*4,4,scale,p)
 ctx.putImageData(dest,0,0)
 target.dataset.ready='yes'
 return target
}
