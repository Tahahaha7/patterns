// Precompute paths once so that a visitor only needs the SVGs for their chosen study.
// Regenerate using node prepare.mjs from the repository root.
import {writeFileSync} from 'node:fs'
const results=[];
for (const [index,name] of ['rosettes','star','alternating'].entries()) {
 const {default:tile}=await import('./dist/constructions/'+name+'.mjs')
 const {cx,cy,dx,dy,art,guides}=tile;
 const grout=[1.23,.72,.72][index]
 const make=(layer,d,strokeWidth,color,size)=>{
  const backing=layer==='color'?'<rect width="'+dx+'" height="'+dy+'" x="'+(-dx/2)+'" y="'+(-dy/2)+'" fill="'+color+'"/>':''
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+Math.round(size*dy/dx)+'" viewBox="'+[-dx/2,-dy/2,dx,dy].join(' ')+'" preserveAspectRatio="none">'+backing+'<g fill="none" stroke="'+color+'" stroke-width="'+strokeWidth+'" stroke-linejoin="round" stroke-linecap="round">'+d+'</g></svg>'
  if(/NaN|undefined|Infinity/.test(svg)||!d.length) throw Error('Invalid '+name+' '+layer)
  writeFileSync('dist/constructions/'+name+'-'+layer+'.svg',svg)
 }
 make('color',art,grout,'#f6edd7',2048)
 const scheme={'#493128':'#123335','#302722':'#0a272b','#5f4030':'#295958','#d4a348':'#776141','#dba744':'#896c42','#849064':'#32665f','#61929a':'#32746c','#286b6a':'#558f79','#8bafb0':'#397a75','#58786e':'#2b6661','#60382e':'#1e5048','#dbb461':'#937747'}
 const enamel=art.replace(/#[\da-f]{6}/ig,c=>scheme[c]||c)
 make('etch',enamel,dx*.0024,'#ebd49c',1536)
 const lines=art.replace(/<g stroke="none">[\s\S]*?<\/g>/g,'').replace(/ fill="[^"]*"/g,' fill="none"')
 make('lines',lines,dx*.00285,'#e5d29d',1536)
 make('guides',guides,dx*.0023,'#65b9ac',1536)
 results.push({name,cx,cy,dx,dy,grout})
}
writeFileSync('dist/positions.js','// Measured coordinates in the 800 × 522 watercolor.\nexport default '+JSON.stringify(results,null,2)+'\n')
