import {writeFileSync} from 'node:fs'
const info=[]
for (const [i,id] of ['sun','weave','border'].entries()){
 const {default:m}=await import('./dist/folio/'+id+'.mjs')
 const {cx,cy,dx,dy}=m
 const ratio=[Math.sqrt(3),1,2][i]
 const w=[1000,1260,640][i], h=Math.round(w*ratio)
 const box=[-dx/2,-dy/2,dx,dy].join(' ')
 for(const kind of ['art','lines','guides']){
  const bg=kind==='art'?'<rect x="'+(-dx/2)+'" y="'+(-dy/2)+'" width="'+dx+'" height="'+dy+'" fill="#f1e7cf"/>':''
  if(!m[kind]||/NaN|undefined|Infinity/.test(m[kind]))throw Error(id+' '+kind)
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+box+'" preserveAspectRatio="none">'+bg+m[kind]+'</svg>'
  writeFileSync('dist/folio/'+id+'-'+kind+'.svg',svg)
 }
 const window=[[84,381,217,96],[92,259,209,97],[711,283,56,193]][i]
 info.push({id,cx,cy,dx,dy,ratio,window})
}
writeFileSync('dist/folio/map.js','export default '+JSON.stringify(info,null,1)+'\n')
