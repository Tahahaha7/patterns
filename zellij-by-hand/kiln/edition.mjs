import {lessons,groups,sources,image} from './lessons.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const size=JSON.parse(readFileSync('dist/atelier/sizes.json','utf8'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>'
const html=(s,...a)=>s.map((x,i)=>x+(a[i]??'')).join('')
const part=([k,id,title,action,formula,explanation,attribute,ref,details,extra,see,alt])=>{
 const [letter,group,loc,slug]=groups[k]
 const [w,h]=size[id]
 const secondary=['sun','cut','rosette','weave','border'].includes(id)
 const extraLabel=id==='cut'?'Template practice':id==='rosette'?'Piece names':id==='border'?'Star name':id==='sun'?'Right triangle':'Octagon example'
 return html`
 <section id="${id}" class="leaf" data-stage data-art="${esc(alt)}">
  <div class="copy">
   <div class="fragment"><span data-piece="${slug}" aria-hidden="true"></span><div><em>${letter} &nbsp; ${group}</em>${loc} of the plate</div></div>
   <h2>${title}</h2>
   <p>${action}</p>
   <div class="equation"><img src="./atelier/${id}.svg" style="width:${w}em;aspect-ratio:${w}/${h}" alt="${esc(formula)}"></div>
   <p class="relation">${explanation}</p>
   <div class="footnote">${attribute} · ${link(ref)}${secondary?'<br>'+extraLabel+' · '+link(see):''}</div>
  </div>
 </section>`
}
const output=html`<!doctype html>
<html lang="en">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 <meta name="theme-color" content="#f5f1e9">
 <meta name="author" content="Taha Bouhoun">
 <title>Zellij by hand · Pattern Atlas</title>
 <meta property="og:title" content="Zellij by hand · Pattern Atlas">
 <meta property="og:description" content="Cut a petal, turn each pair and set the rows. Explore the geometry of three Tlemcen mosaics.">
 <meta property="og:image" content="./atelier/Zellij-by-hand.jpg">
 <meta property="og:image:alt" content="One petal, the rosette and the complete field with their equations">
 <meta name="description" content="A scroll through the making of three Tlemcen mosaics, from cut ceramic pieces to complete fields. After the watercolor by Édouard Danjoy.">
 <link rel="icon" href="./assets/mark.svg">
 <link rel="preload" href="./assets/serif.woff" as="font" type="font/woff" crossorigin>
 <link rel="preload" href="./assets/italic.woff" as="font" type="font/woff" crossorigin>
 <link rel="preload" href="./assets/sans.woff" as="font" type="font/woff" crossorigin>
 <link rel="preload" as="image" href="./atelier/sun.webp">
 <link rel="stylesheet" href="./atelier/hand.css">
 <script type="module" src="./atelier/hand.js"></script>
</head>
<body>
<header>
 <span class="byline">A project by <a rel="author" href="https://tahabouhoun.github.io/">Taha Bouhoun</a></span>
 <a href="#sources">Sources</a>
</header>
<main id="top">
 <div class="journey">
  <figure aria-label="An animated reconstruction of the mosaic">
   <div id="art">
   <canvas id="table" width="1120" height="1120" role="img" aria-label="An eighteen-petal flower with loose tiles resting beside it"></canvas>
   ${groups.map(([l,name,loc,slug])=>'<a hidden aria-label="Study '+name+'" class="'+l+'" href="#'+slug+'"></a>').join('')}
   </div>
   <figcaption id="tally"></figcaption>
   <noscript><img src="./assets/tashfinia.webp" alt="The Tashfinia watercolor"></noscript>
  </figure>
  <div class="text">
   <section class="cover" data-stage data-art="An eighteen-petal flower with loose cut tiles ready to be set along the radial guides.">
    <div class="cover-text">
     <div class="place">Tlemcen, Algeria</div>
     <h1>Zellij<br><em>by hand</em></h1>
     <a class="stamp" href="#plate">
      <img src="./assets/tashfinia.webp" id="original" width="800" height="522" alt="Danjoy’s watercolor of the Tashfinia Madrasa">
      <span>Three mosaics from the<br>Tashfinia Madrasa<small>Watercolor by Édouard Danjoy</small></span>
     </a>
    </div>
    <a class="hint" href="#plate"><i></i>Scroll to set the tiles</a>
   </section>
   <section id="plate" data-stage data-art="Danjoy’s watercolor, marked at the lower left, middle left, and far right.">
    <div class="copy">
     <div class="place">The watercolor</div>
     <h2>Before the first tile</h2>
     <p>At Tlemcen’s Meshouar Palace, artisans cut fired tiles, beveled the edges and scratched guidelines into lime mortar. They set the pieces one by one.</p>
     <p>Danjoy painted a different building in the same city. His watercolor preserves the patterns. The cutting plans and the order you’ll see are our reconstruction.</p>
     <div class="footnote">Local evidence · ${link(['Charpentier et al., §3, p. 268','https://journals.openedition.org/archeosciences/pdf/6947#page=5'])}<br>Image · ${link(['Danjoy',image])}</div>
     <nav aria-label="Jump to a mosaic">${groups.map(([l,name,loc,slug])=>'<a href="#'+slug+'"><em>'+l+'</em>'+name+'</a>').join('')}</nav>
    </div>
   </section>
   ${lessons.map(part).join('')}
  </div>
 </div>
 <section id="sources">
  <div class="notes">
   <div>
    <div class="place">Pattern Atlas</div>
    <h2>Sources <em>&amp; derivations</em></h2>
    <p>Each equation links to the geometric idea behind it. We derived the coordinates, dimensions and tile counts for this watercolor. The original cutters may have divided a shape differently.</p>
    <p class="files"><a href="./atelier/Zellij-by-hand.pdf" target="_blank">Derivations in PDF</a> <a href="./atelier/Zellij-by-hand.tex" download>LaTeX</a> <a href="./atelier/workshop.zip" download>Research files</a></p>
   </div>
   <div class="books">${sources.map(([name,title,url,desc])=>'<article><h3>'+link([name,url])+'</h3><p><em>'+esc(title)+'.</em> '+esc(desc)+'</p></article>').join('')}
   <article><h3>${link(['Édouard Danjoy',image])}</h3><p>Tashfinia Madrasa, Tlemcen, Algeria. Wikimedia Commons records the public-domain watercolor under French heritage reference AP04R01300.</p></article>
   </div>
  </div>
  <footer><a href="#top">Back to the start</a><div>Earlier editions &nbsp; <a href="./first.html">Gallery</a> &nbsp; <a href="./dial.html">Turning dial</a></div></footer>
 </section>
</main>
</body>
</html>`
writeFileSync('dist/index.html',output.replace(/[ \t]+$/gm,'')+'\n')
