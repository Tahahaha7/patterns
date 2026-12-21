// Euclidean study diagrams. Coordinates here have upward y.
// Each construction is in multiples of a band or petal half-width.
const pi=Math.PI, tau=pi*2
const ink='#ffe3a5', blue='#86ebda', faint='#7dbab2', accent='#ff9363'
const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
const R=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
const circlePoints=(r,sides,start=0)=>Array.from({length:sides},(_,i)=>polar(r,start+tau*i/sides))
const mirror=([x,y])=>[x,-y]
const O=[0,0]
const mix=(a,b,t)=>a+(b-a)*t

export function draft(ctx,t,w,h,d,stage,pan){
 const k=t.k, solve=Math.min(1,Math.max(0,stage-1))
 const v=solve*solve*(3-2*solve)
 // Center and span in the diagram's local units. Pull back to the whole
 // repeat as the dihedral orbit appears.
 const box=[
   [[4.9,0,13,7.6],[3.2,.4,9,5.7]],
   [[0,0,4.65,3.85],[4.7,1.95,16,10.7]],
   [[1.8,0,6.1,4.25],[1.05,.44,3.8,3.05]]
 ][k]
 const [cx,cy,xspan,yspan]=box[0].map((start,i)=>mix(start,box[1][i],v))
 const scale=Math.min(w/xspan,h/yspan)*pan.zoom
 const point=([x,y])=>[w/2+pan.x*d+(x-cx)*scale,h/2+pan.y*d-(y-cy)*scale]
 const u=d*Math.min(1.35,Math.max(.84,Math.min(w,h)/d/450))
 const line=(coords,color=ink,width=1.35,dash=false,fill=false)=>{
  ctx.beginPath()
  coords.forEach((p,i)=>i?ctx.lineTo(...point(p)):ctx.moveTo(...point(p)))
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  ctx.setLineDash(dash?[5*u,4*u]:[])
  ctx.lineWidth=width*u;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([])
 }
 const ring=(r,c=faint,weight=.8)=>{
  ctx.beginPath();ctx.arc(...point(O),r*scale,0,tau)
  ctx.lineWidth=weight*u;ctx.strokeStyle=c;ctx.stroke()
 }
 const dot=(p,label,dx=0,dy=-18,color=ink,r=4.1)=>{
  const [x,y]=point(p)
  if(r){
    ctx.beginPath();ctx.arc(x,y,r*u,0,tau)
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.4*u;ctx.strokeStyle='#12363a';ctx.stroke()
  }
  if(!label)return
  ctx.font='italic '+Math.round(19*u)+'px Georgia, serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.lineWidth=4*u;ctx.strokeStyle='#12363a';ctx.lineJoin='round'
  const sub={'₁':'1','₂':'2','₃':'3','₊':'+','₋':'−'}[label.at(-1)]
  const main=sub?label.slice(0,-1):label
  const tx=x+u*(dx-(sub?3:0)),ty=y+u*dy
  ctx.strokeText(main,tx,ty)
  ctx.fillStyle=color;ctx.fillText(main,tx,ty)
  if(sub){
   ctx.font=Math.round(14*u)+'px Georgia, serif'
   ctx.strokeText(sub,tx+11*u,ty+7*u)
   ctx.fillText(sub,tx+11*u,ty+7*u)
  }
 }
 const fade=(strength,fn)=>{
   if(strength<=0)return
   ctx.save();ctx.globalAlpha*=strength;fn();ctx.restore()
 }
 const ghost=(side,alpha=.18)=>{
   let [x,y]=point([-side/2,side/2])
   fade(alpha,()=>ctx.drawImage(t.lines,x,y,side*scale,side*scale))
 }
 const axis=(span)=>line([[-span,0],[span,0]],'#8ac7b9',1.1,true)
 ctx.save()
 ctx.lineJoin='round';ctx.lineCap='round'
 if(k===0){
   const a=32.92/3.22,M=[a,0],G=[a-1,1],alpha=pi/20
   const Q=j=>[1/Math.tan(j*alpha),1]
   ghost(88/3.22,.145)
   axis(14)
   fade(1-v,()=>{
    const frame=circlePoints(a/Math.cos(alpha),20,alpha)
    line([...frame,frame[0]],faint,1.25,true)
    const half=[M,G,Q(1),polar(1/Math.sin(2*alpha),0)]
    line([...half,...half.slice(0,-1).reverse().map(mirror)],blue,1.75,false,'#81e9ca1a')
    line([[a,2],[a,-2]],ink,1.3,true)
    line([G,[G[0],0]],accent,1.7)
    dot([G[0],.5],'w',-14,0,accent,0)
    dot(M,'M',17,0)
    dot(G,'G',0,-18)
   })
   line([M,G,Q(3)],blue,2.5)
   for(let j=1;j<=3;j++){
    const q=Q(j),r=1/Math.sin(j*alpha)
    fade(.48+.52*v,()=>line([O,polar(r+1.45,j*alpha)],faint,1.2,true))
    fade(v,()=>{
      ring(r,'#87beb4',.9)
      line([O,q],j===2?accent:blue,j===2?2.4:1.35)
      dot(q,['','Q₁','Q₂','Q₃'][j],j===3?-9:3,-23,j===2?accent:blue)
    })
   }
   fade(v,()=>{
    const base=[Q(2)[0],0]
    line([base,Q(2)],accent,1.7,true)
    line([[base[0]-.15,0],[base[0]-.15,.15],[base[0],.15]],ink,1)
    dot([base[0],.5],'w',16,0,accent,0)
    dot([1.48,.48],'r₂',-14,-18,accent,0)
   })
   dot(O,'O',-12,16)
 }else if(k===1){
   const a=Math.SQRT2,b=3+a
   const Q=[1,a-1],P=[b*(1+a),b]
   ghost(20+16*a,.15)
   axis(19)
   fade(1-v,()=>{
    ring(a)
    for(const start of [pi/4,0]){
     const sq=circlePoints(a,4,start)
     line(sq,start?blue:ink,2,false,start?'#81e9ca18':'#eeb65e16')
    }
    line([O,[1,0]],blue,2.5)
    dot([.52,0],'a',0,16,blue,0)
    dot([a,0],'V',17,4,ink)
    line([[1,0],Q],blue,2.8)
   })
   fade(v,()=>{
    ring(Math.hypot(...P))
    line([[0,b],[14,b]],blue,2)
    line([[5,5-Math.SQRT2*b],[13,13-Math.SQRT2*b]],blue,2)
    line([[0,b],O],ink,1.25,true)
    dot([0,b/2],'b',-16,0,blue,0)
    const star=Array.from({length:16},(_,i)=>polar(i%2?Math.hypot(...Q):a,i*pi/8))
    line(star,ink,1.7,false,'#eba9582c')
    dot(P,'P',2,-19,accent,4.5)
   })
   line([O,v<.015?Q:polar(mix(Math.hypot(...Q),Math.hypot(...P),v),pi/8)],accent,2)
   dot(O,'O',-13,15)
   dot(Q,'Q',mix(17,6,v),-18,accent,4.5)
 }else{
   const r=Math.sqrt(3),U=[2+r,1],A=[2,0],Ap=[r,1],B=[(1+r)/2,(r-1)/2]
   ghost(2*(5+Math.SQRT2+r+4/r),.16)
   axis(8)
   const frame=circlePoints(4,12)
   line([...frame,frame[0]],faint,1.4,true)
   fade(1-v,()=>{
    ring(4*Math.cos(pi/12))
    line([A,U,mirror(U)],blue,1,false,'#76e7c221')
    line([U,O,mirror(U)],faint,1.5,true)
    line([U,A,mirror(U)],blue,2.4)
    dot(U,'M₊',0,-19,blue)
    dot(mirror(U),'M₋',0,20,blue)
   })
   fade(v,()=>{
    ring(Math.SQRT2);ring(2)
    line([A,B,Ap,O],blue,1.3,false,'#86ebda17')
    line([A,mirror(U)],faint,1.4,true)
    line([Ap,R(U,pi/6)],faint,1.4,true)
    line([Ap,B,A],blue,2.4)
    line([O,B],accent,2.4)
    dot(Ap,'A′',12,-16,blue)
    dot(B,'B',-11,-18,accent,4.4)
   })
   dot(O,'O',-14,15)
   dot(A,'A',9,20,ink,4.4)
 }
 ctx.restore()
}
