import data from './studies.js'
import sizes from './tex/sizes.js'
import map from './map.js'
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const e=svg('out')
const link=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+' '+e+'</a>'
const urls=['https://tilingsearch.mit.edu/intro.pdf#page=4','https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf#page=9','https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf#page=2']
const refs=['Wichmann · pp. 2–5','Kaplan &amp; Salesin · §4.2','Kaplan · §3']
const pdf='<div class="buttons"><a href="./folio/tex/Zellij.pdf" target="_blank" rel="noopener">Read PDF '+e+'</a><a href="./folio/tex/Zellij.tex" download>Download .tex</a></div>'
const control=(i,n,hint,value,min,max,step,note)=>'<div class="adjust"><label for="knob'+n+'">'+hint+'</label><output id="output'+n+'" for="knob'+n+'"></output></div><input type="range" id="knob'+n+'" data-n="'+n+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><div class="small-row"><span>'+note+'</span><button data-reset="'+n+'">Reset</button></div>'
const eqText=key=>{
 const t=data[+key[0]]
 return key[1]==='l'?t.lead:key[1]==='x'?t.extra[2]:t.stages[+key[1]][key[2]?4:2]
}
export function eq(key,code=false){
 const [w,h]=sizes[key],tex=escape(eqText(key))
 const im='<img class="formula-img" style="width:'+w+'em;aspect-ratio:'+w+'/'+h+'" src="./folio/tex/'+key+'.svg" alt="'+tex+'">'
 return code?'<div class="proof">'+im+'<details><summary>LaTeX</summary><pre><code>'+tex+'</code></pre><button class="copy">Copy LaTeX</button></details></div>':im
}
const sources='<p>The three studies begin with '+link('https://commons.wikimedia.org/wiki/File:Madrasa_Tachfinia_16-572162.jpg','Édouard Danjoy’s watercolor')+' of the Tashfinia Madrasa in Tlemcen, Algeria. The Wikimedia Commons record cites French heritage reference AP04R01300.</p>'+
 '<h3>Geometry</h3><p>'+link(urls[0],'Brian Wichmann, 2021')+'<br><em>A very simple introduction to the geometry of Islamic patterns.</em> Pages 2–5 distinguish rotational symmetry of a single flower from repetition across a field.</p>'+
 '<p>'+link(urls[1],'Craig S. Kaplan and David H. Salesin, 2004')+'<br><em>Islamic Star Patterns in Absolute Geometry.</em> Section 4.2 describes how intersections of reflected paths build stars and rosettes. The lower border and blue flower use this idea.</p>'+
 '<p>'+link(urls[2],'Craig S. Kaplan, 2005')+'<br><em>Islamic Star Patterns from Polygons in Contact.</em> Section 3 describes paired rays and how to choose intersections inside a polygon.</p>'+
 '<h3>Reading the reconstructions</h3><p>The constructions apply these methods to the uploaded reproduction. The equations describe fitted models. The artisans’ original procedures remain unknown. Each comparison uses measured spacings along both axes. The completed drawings use ideal proportions.</p>'+
 '<p>The source viewer interpolates the image for smooth enlargement. The comparison uses the original samples. Color choices, damaged areas and continuations beyond the painted fragments are interpretive.</p>'+pdf+
 '<p><a href="./folio/research.zip" download>Research archive</a> · Watercolor, measurements, equations and construction code.</p>'+
 '<h3>Exhibition design</h3><p>The turning plate brings together the close viewing of '+link('https://www.fabrique.com/cases/museums-and-heritage/rijksmuseum-vermeer/','Closer to Johannes Vermeer')+', the moving lens of '+link('https://2s-archive.rzrfs.com/work/poem-scroll-with-deer/','Poem Scroll with Deer')+' and the draggable drawings in '+link('https://ciechanow.ski/curves-and-surfaces/','Curves and Surfaces')+'.</p>'
export const plateHTML='<div class="whole"><img src="./assets/tashfinia.webp" width="800" height="522" alt="The complete watercolor. The three numbered windows mark the selected panels."><canvas id="large-plate" aria-hidden="true"></canvas>'+map.map((t,k)=>{
 const [x,y,w,h]=t.window
 return '<a href="#'+t.id+'" aria-label="'+data[k].name+'" style="left:'+x/8+'%;top:'+y/5.22+'%;width:'+w/8+'%;height:'+h/5.22+'%"><span>0'+(k+1)+'</span></a>'
}).join('')+'</div><p>Édouard Danjoy · Tashfinia Madrasa, Tlemcen, Algeria</p><div class="buttons"><button id="hide-marks">Hide selections</button><a href="./assets/tashfinia.webp" download>Original image</a></div>'
export const listHTML=map.map((t,i)=>'<a class="listing" href="#'+t.id+'"><span style="background-image:url(./folio/'+t.id+'-art.svg)"></span><div><small>'+data[i].part+'</small><h3>'+data[i].name+'</h3></div>'+svg('arrow')+'</a>').join('')+'<p><a href="./first.html">Visit the first three studies '+e+'</a></p>'
export function notes(k,mode,chapter){
 const t=data[k]
 if(mode==='index')return ['Three studies',listHTML]
 if(mode==='sources')return ['Sources and method',sources]
 if(mode==='plate')return ['The original plate',plateHTML]
 if(mode==='expand')return [t.name,'<div class="enlarged"><canvas id="full" role="img" aria-label="'+t.stages[chapter][0]+'"></canvas></div><div class="buttons" id="wide-tools"></div>']
 return [t.name,'<p>'+t.check+'</p>'+eq(k+'l',true)+pdf+t.stages.map(([title,p,f,detail],j)=>'<section id="proof'+j+'"><h3>'+title+'</h3><p>'+p+'</p>'+eq(''+k+j,true)+'<p>'+detail+'</p>'+eq(''+k+j+'d',true)+'</section>').join('')+
 '<h3>'+t.extra[0]+'</h3><p>'+t.extra[1]+'</p>'+eq(k+'x',true)+'<h3>Geometric background</h3><p>'+t.refs.map(i=>link(urls[i],refs[i])).join('<br>')+'</p><p>These sources explain the construction methods. The specific spacings and joins are inferred from the watercolor.</p>']
}
export function story(i){
 const t=data[i]
 const [label,min,max,start,step]=t.param
 return t.stages.map(([title,p],j)=>{
  const controls=[
   control(i,0,'Watercolor to model',0,0,1,.01,'Slide to check the fit'),
   control(i,1,t.tag,start,min,max,step,'Drag the circled point'),
   control(i,2,'Construction lines',1,0,1,.01,'Fade the guides'),
   control(i,3,'Tile scale',1,.56,2.8,.01,'Zoom into the repeat')
  ]
  return '<article id="step'+j+'"><div class="block"><div class="cap">'+['01 &nbsp; / &nbsp; '+t.part,'02 &nbsp; / &nbsp; Construction','03 &nbsp; / &nbsp; Connections','04 &nbsp; / &nbsp; Repeat'][j]+'</div><h2>'+title+'</h2><p>'+p+'</p>'+
  '<div class="equation">'+eq(''+i+j)+'</div><div class="controls">'+controls[j]+'</div>'+
  '<div class="buttons"><button data-derive="'+j+'">'+svg('paper')+' Derivation &amp; LaTeX</button>'+
  (j<3?'<button data-forward="'+(j+1)+'">Continue '+svg('arrow')+'</button>':'<a href="./folio/'+map[i].id+'-art.svg" download>Save tile</a>')+'</div>'+
  (j===3?'<a class="solid" href="#'+map[(i+1)%3].id+'">Next pattern '+svg('arrow')+'</a>':'')+
  '</div></article>'
 }).join('')
}
