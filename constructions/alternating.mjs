// Tashfinia. Twelve-fold rosettes alternating with gold medallions.
// Cartesian coordinates below are in units of one petal half-width.
// The final projection absorbs the small difference in the surveyed pitches.
const cx=570.6868, cy=224.3314, dx=67.1619, dy=66.7991
const pi=Math.PI, a=Math.sqrt(2), b=Math.sqrt(3), q=1/b
const shoulder=2+b, tip=4+4*q, H=tip+b+1+a
const sx=dx/(2*H), sy=dy/(2*H)
const fixed=u=>+u.toFixed(4)
const rotate=([x,y],u)=>[x*Math.cos(u)-y*Math.sin(u),x*Math.sin(u)+y*Math.cos(u)]
const swap=([x,y])=>[y,x]
const off=([x,y],[u,v])=>[x+u,y+v]
const line=points=>'M'+points.map(([x,y])=>fixed(x*sx)+','+fixed(y*sy)).join(' ')
const store=new Map()
function tile(color,points,angle=0,center=[0,0]){
  const data=line(points.map(p=>off(center,rotate(p,angle))))+'Z'
  store.set(color,(store.get(color)||'')+data)
}
function reflected(half){return [...half,...half.slice(1,-1).reverse().map(([x,y])=>[x,-y])]}
function star(n,r,R) {
  return Array.from({length:2*n},(_,i)=>rotate([i%2?r:R,0],i*pi/n))
}
const deep='#302722', dark='#493128', amber='#d4a348', teal='#286b6a', blue='#61929a'
const azure='#8bafb0', green='#58786e', sienna='#60382e'
// A 12-point star, 12 inner kites, 12 straight-sided petals.
// From a side at y=1 and its 30° image the junction is x=cot(15°).
const inner=[(1+b)/2,(b-1)/2]
tile(deep,star(12,a,2))
const petal=reflected([[2,0],[shoulder,1],[tip-q,1],[tip,0]])
const capStart=[tip+b,1], notch=[tip+2*q,2], capEnd=[tip*b/2+2,tip/2]
const tooth=[[shoulder,1],[tip-q,1],[tip,0],[tip+q,1],capStart,notch,
 capEnd,[tip*b/2+1,tip/2-q],[tip*b/2,tip/2],[tip*b/2,tip/2-2*q]]
for(let i=0;i<12;i++){
  const u=i*pi/6
  tile(dark,petal,u)
  tile(dark,[[2,0],[shoulder,1],[b,1],inner],u)
  tile(deep,tooth,u)
  const end=i%3===0 ? H-a : tip+4*q
  tile(i%3===0?green:blue,reflected([[tip,0],[tip+q,1],capStart,[end,0]]),u)
}
// Intersections with the axial 8-point stars and the oblique octagon.
// Gold edges run at ±30° and ±60°, giving unequal axial and diagonal radii.
const t=rotate(capStart,pi/6), s=rotate(notch,pi/6)
const join=(H+a-capEnd[0]-capEnd[1])/(1+q)
const corner=[capEnd[0]+join,capEnd[1]+q*join]
const top=t[1], outer=H-top, innerGold=outer-b
const at=r=>H-r+q
const oblique=[capEnd[0],top+(H-capEnd[0])*q]
const lobe=[capStart,notch,capEnd,corner,[H-1,1+a],[H-1,1]]
const link=[capEnd,corner,[H-1,1+a],[H-1,at(outer)],oblique,
 [capEnd[0],t[1]+q],t,[capEnd[0],t[1]-q]]
const v=H-outer/(1+q)
const crown=[t,s,swap(t),[t[1]+q,capEnd[0]],swap(oblique),[v,v],
 oblique,[capEnd[0],t[1]+q]]
for(let i=0;i<4;i++){
  const u=i*pi/2
  for(const mirror of [p=>p,swap]){
    tile(azure,lobe.map(mirror),u)
    tile(teal,link.map(mirror),u)
  }
  tile(blue,crown,u)
  const axis=rotate([H,0],u)
  tile(sienna,star(8,Math.hypot(1,a-1),a),u,axis)
  for(const sign of [-1,1]){
    tile(dark,[[-a,0],[-1,a-1],[-1,1],[-1-a,1]].map(([x,y])=>[x,y*sign]),u,axis)
    tile(dark,[[0,sign*a],[a-1,sign],[1,sign],[1,sign*(a+1)]].map(([x,y])=>[-x,y]),u,axis)
  }
  // Keep axial pieces whole across the repeat boundary.
  tile(dark,[[H,a],[H-1,1+a],[H-1,at(outer)],[H,top],
     [H+1,at(outer)],[H+1,1+a]],u)
  tile(dark,[[H,-a],[H-1,-1-a],[H-1,-at(outer)],[H,-top],
     [H+1,-at(outer)],[H+1,-1-a]],u)
  const med=rotate([H,H],u)
  const medallion=(color,coords,rot=0)=>tile(color,coords,u+rot,med)
  medallion(deep,star(8,Math.hypot(1,a-1),a))
  const r=innerGold, h=r/(1+q), f=outer/(1+q)
  for(const rot of [pi,3*pi/2]){
    medallion('#dbb461',reflected([[outer,0],[outer-q,1],[r-q,1],[r,0]]),rot)
    medallion(dark,reflected([[a,0],[1+a,1],[r-q,1],[r,0]]),rot)
  }
  medallion(amber,[[outer-q,1],[f,f],[1,outer-q],[1,r-q],[h,h],[r-q,1]],pi)
  medallion(dark,[[a,0],[1+a,1],[r-q,1],[h,h],[1,r-q],[1,1+a],[0,a],
    [a-1,1],[1,1],[1,a-1]],pi)
}
const art=Array.from(store,([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')
const ring=r=>'<ellipse rx="'+fixed(r*sx)+'" ry="'+fixed(r*sy)+'"/>'
let g=''
for(let i=0;i<12;i++) g+=line([[0,0],rotate([i%3?tip+4*q:H,0],i*pi/6)])
for(let i=0;i<4;i++){
  const u=i*pi/2
  for(const points of [[[0,0],[H,H]],[[H,0],[H,H],[0,H]],
    [[H,top],[v,v],[top,H]],[[H,H-innerGold],[H-innerGold/(1+q),H-innerGold/(1+q)],[H-innerGold,H]]])
      g+=line(points.map(p=>rotate(p,u)))
}
const guides=ring(2)+ring(shoulder/Math.cos(pi/12))+ring(tip)+ring(tip+4*q)+'<path d="'+g+'"/>'
export default {cx,cy,dx,dy,art,guides}
