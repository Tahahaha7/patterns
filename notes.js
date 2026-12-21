import dims from './sizes.js'
import positions from './positions.js'
const names={
 periodic:'The pattern is the tile T repeated on the square lattice d times Z squared',
 r0:'r sub j divided by w equals one over sine of j pi over twenty',
 r1:'y equals w, and y equals x tangent of j alpha',
 r2:'Q sub j equals the point (w cotangent of j alpha, w)',
 r3:'Union of twenty rotations of the path L and its reflection F L',
 r4:'w over d equals 3.22 over 88, approximately 0.0366',
 r5:'A quarter turn maps (m,n) to (−n,m)',
 s0:'The distance OP divided by OQ equals 5 plus 4 times the square root of 2',
 s1:'Q equals a times (1, square root of 2 minus 1)',
 s2:'P equals b times (1 plus square root of 2, 1)',
 s3:'P sub k is the rotation of P by k pi over 4, for k from zero through seven',
 s4:'b over a equals 3 plus the square root of 2',
 s5:'d over a equals twice the quantity 10 plus 8 times the square root of 2',
 t0:'The radius of B divided by the radius of A equals one over the square root of two',
 t1:'M plus or minus equals w times (2 plus square root of 3, plus or minus 1)',
 t2:'B equals w over two times (1 plus square root of three, square root of three minus 1)',
 t3:'Rotate both A and B by k pi over 6',
 t4:'d over twice w equals 5 plus square root of 2 plus square root of 3 plus 4 over square root of 3',
 t5:'G sub m n equals C sub m n plus d over 2 times (1,1)',
 rA:'Alpha equals pi over twenty. G equals (a minus w, w)',
 rB:'r sub j squared equals w squared times cotangent squared of j alpha plus w squared',
 rC:'r third over r second equals sine of twice alpha over sine of three alpha, about 0.681',
 rD:'F reflects across the x axis, and R turns a complex number z by theta',
 rE:'a over d equals 32.92 over 88 and w over a equals 3.22 over 32.92',
 sA:'a equals R cosine of pi over four which equals R over square root of 2',
 sB:'x equals a and x plus y equals square root of two times a',
 sC:'y equals b and x minus y equals square root of two times b',
 sD:'OP over OQ equals (3 plus square root of two) times (1 plus square root of two)',
 sE:'OQ over R equals the square root of 2 minus the square root of 2',
 tA:'The two unit directions are half of (negative square root of 3, minus or plus 1)',
 tB:'A equals M plus two w in the ray direction and has coordinates (2w, 0)',
 tC:'B equals A plus (square root of three minus 1) w times the upward unit direction',
 tD:'The square of the distance OB equals twice w squared',
 tE:'A prime is w times (square root of 3, 1). The other ray points along half of (minus one, minus square root of 3)',
 tF:'B is A prime plus (square root of three minus 1) w times v',
 tG:'The half spacing in units of w equals the petal length 4 plus 4 over square root of 3, plus square root of 3 plus 1 plus square root of 2',
 trans:'Repeat the tile T with displacements d times (m,n) for all integers m,n',
 lattice:'Center C sub m n is d times the vector (m,n) for all integers m,n',
 ray:'The ray parameter is the determinant of N minus M and v divided by the determinant of u and v'
}
for(const n of [20,8,12]){
 names['complex'+n]='z sub k equals z sub zero times e to the power two pi i k divided by '+n
 names['matrix'+n]='R sub k is the rotation matrix with rows cosine theta, negative sine theta and sine theta, cosine theta. Theta is two pi k divided by '+n+', k from zero to '+(n-1)
}
export function eq(id){
 const [width,height]=dims[id]
 return '<img class="equation" src="./math/'+id+'.svg" alt="'+names[id]+'" style="width:'+width+'em;aspect-ratio:'+width+'/'+height+'">'
}
const urls=['https://tilingsearch.mit.edu/intro.pdf','https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf','https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf']
const cite=(i,page,name)=>'<a target="_blank" rel="noopener" href="'+urls[i]+'#page='+page+'">'+name+'</a>'
const w=cite(0,4,'Wichmann · p. 4')
const k=cite(1,9,'Kaplan &amp; Salesin · §4.2')
const st=cite(1,19,'Kaplan &amp; Salesin · Appendix B')
const h=cite(2,2,'Kaplan · §3')
const hk=cite(2,4,'Kaplan · Fig. 4')
const body=(id)=>'<div class="math">'+eq(id)+'</div>'
export const studies=[
 {
  title:'Radial rosettes',
  key:'r',
  steps:[
   ['Twenty petals share a center. The same straight edge crosses three mirror axes. Each distance rⱼ from the center depends on just one length, the petal half-width w.','The three radii',k],
   ['Start at M and bend at G. The horizontal edge lies at height w. Each mirror axis has slope tan(jα), where α = π/20 and j runs from 1 to 3.','Set up one petal',cite(1,10,'Kaplan &amp; Salesin · §4.2.2')],
   ['Set the two heights equal. The crossing Q₂, shown in orange, fixes the inner tip of a petal. Its distance from O is about 3.236 times w.','Solve for the crossings',k],
   ['The orange point zₖ starts at the tip M. Each step of k turns it through one twentieth of a circle. Rotate the reflected pair of edges with it to draw all twenty petals.','Reflect and rotate',cite(1,10,'Kaplan &amp; Salesin · Fig. 7')],
   ['Let d be the distance between neighboring flower centers. The fitted half-width is 3.66% of d. Flat caps and small corner stars join the flower to its square.','Fit the square',w],
   ['Copy tile T in steps of its width d. After five petal turns, every integer pair (m, n) lands back on this square grid.','Why the grid repeats',w]
  ],
  compare:'The nine centers miss the fitted grid by 0.38% of one repeat on average (RMS). Compare the outer caps and corner stars, where more choices were needed.',
  detail:`
  <p>Choose the distance between two flower centers as one unit, d = 1. Use O as the origin and let the horizontal axis pass through the middle of a petal.</p>
  <h3>One bent path</h3>
  <p>In the path construction of ${cite(1,10,'Kaplan and Salesin, Figs. 7 and 9')}, a line starts at a polygon edge midpoint, bends and crosses its rotated copies. Our auxiliary polygon has twenty sides. Its center-to-edge distance is a. The edge midpoint is M = (a, 0). The fitted bend G lies one half-width inward and one half-width above M.</p>
  ${body('rA')}
  <p>The virtual tip M lies just beyond the flat end of the painted petal. The fitted ratios below set the width and tip position. They come from the drawing and are free choices in the general path method.</p>
  ${body('rE')}
  <h3>Three intersections</h3>
  <p>Follow the line from G toward the center at constant height w. The successive mirror axes make angles jα with the horizontal. Equating the two heights gives the first coordinate of each intersection.</p>
  ${body('r1')}${body('r2')}
  <p>Use the Pythagorean theorem on the triangle from O to Qⱼ. The identity 1 + cot² u = csc² u gives all three distances.</p>
  ${body('rB')}${body('r0')}
  <table><thead><tr><th>Point</th><th>rⱼ / w</th><th>Role</th></tr></thead><tbody><tr><td>Q₁</td><td>6.392</td><td>Two flanks meet</td></tr><tr><td>Q₂</td><td>3.236</td><td>Inner petal tip</td></tr><tr><td>Q₃</td><td>2.203</td><td>Star valley</td></tr></tbody></table>
  <p>A direct prediction is the ratio of the valley and tip radii. It does not depend on the scale chosen for the flower.</p>${body('rC')}
  <h3>From one edge to a rosette</h3>
  <p>Let L follow M, G and Q₃. Reflect it with F and rotate each copy around O. In complex coordinates z = x + iy the rotation R is multiplication by a unit complex number.</p>
  ${body('rD')}${body('r3')}
  <p>The union gives the core linework. To match the painting, the outer tip is trimmed at x/d = 31.24/88 and capped. Fourfold corner pieces are fitted separately. A twentyfold flower can live inside a square even though the entire tiling has no twentyfold rotation.</p>`
 },
 {
  title:'Eight-pointed star',
  key:'s',
  steps:[
   ['A ray from the center O passes through two crossings. Q is on the tiny inner star and P lies in the blue ring. The construction predicts how much farther out P sits.','A hidden proportion',k],
   ['Overlay two squares of half-side a. The vertical edge x = a meets the sloping edge x + y = √2 a at Q. The point V is one tip of the star.','Intersect two squares',st],
   ['In the blue ring, y = b crosses x − y = √2 b at P. Divide the coordinates and both P and Q give the same slope, √2 − 1.','Follow the same ray',k],
   ['Start z₀ at P, where two lines cross in the blue ring. Each step of k turns the orange dot and both lines by an eighth of a circle. Eight copies give the ring.','Locate eight crossings',cite(0,2,'Wichmann · p. 2')],
   ['The ribbon grid places the blue line at b = (3 + √2)a. Multiplying this by the factor 1 + √2 from the two squares gives the distance ratio 5 + 4√2.','Recover the blue band',k],
   ['Repeat tile T in steps of d along each axis. The mesh suggests this spacing in units of a, but the plate shows only one medallion.','A proposed extension',w]
  ],
  compare:'The modeled inner petal radius is 2.5% smaller than the measured radius. Look for the largest differences in the outer gold band.',
  detail:`
  <p>Start with the two overlapping squares of the small <em>khatem</em> at the center, following ${cite(0,2,'Wichmann’s description of an eight-pointed star')}. Each square has half-side a and corner radius R = OV.</p>
  <h3>From a square to a crossing</h3>
  <p>${cite(1,19,'Kaplan and Salesin, Appendix B')} give the projection from a regular polygon’s circumradius to the midpoint of a side. For a square in the Euclidean plane this becomes</p>
  ${body('sA')}
  <p>Keep one square upright and rotate its copy by π/4. One edge of each meets at Q.</p>
  ${body('sB')}${body('s1')}
  <p>The angular bisector gives a second check. Project OQ onto the horizontal axis. Its projection is a, so the ratio of the two radii is fixed.</p>
  ${body('sE')}
  <h3>Find the blue crossing</h3>
  <p>The fitted grid uses parallel bands offset by whole and diagonal multiples of a. In the first sector, a straight offset of 3a and a diagonal offset of √2 a place the blue line at b = (3 + √2)a. Use the horizontal line and its reflected, rotated partner.</p>
  ${body('sC')}${body('s2')}
  <p>The slope of OP is 1/(1 + √2), equal to √2 − 1, the slope of OQ. Compare their horizontal components to obtain the distance ratio.</p>
  ${body('sD')}${body('s0')}
  <p>This value follows from the fitted band spacing and the geometry of the squares. A different choice of b would preserve the shared ray and change the ratio.</p>
  <h3>Build the frame</h3>
  <p>Rotate the selected junction through eight positions. The outer bands meet a square grid, so the full colored cell repeats under quarter turns.</p>
  ${body('s3')}
  <p>For the proposed extension let the mesh interval be u = 2a(1 + √2). Three intervals and one diagonal give the half-span d/2 = (3 + √2)u. The plate does not show another large star to confirm this choice.</p>${body('s5')}`
 },
 {
  title:'Alternating motifs',
  key:'t',
  steps:[
   ['Look inside a dark flower between the gold rings. The tips A and valleys B of its inner star lie on two circles. Their radii have a fixed ratio.','Two circles, one star',h],
   ['Place rays at the midpoints M₊ and M₋ of two adjacent sides of a regular dodecagon. Their heights are ±w. They meet at A, two half-widths from O.','The first intersection',h],
   ['Continue one ray from A. Its neighbor from A′ meets it at B. The squared length of OB is 2w², so the valley is √2 w from the center.','The second intersection',hk],
   ['Start z₀ at the inner tip A. Each step of k rotates it and the valley B by a twelfth of a circle. The twelve pairs trace the inner star.','Complete the flower',hk],
   ['Add the distance to the petal tip, the cap and the joining star. Together they span half the distance d between flowers.','Close the tile',cite(0,3,'Wichmann · p. 3')],
   ['Move tile T in steps of d. Offset each gold ring G half a step right and up from a flower C. This fills the pale square by inference.','Offset the second grid',w]
  ],
  compare:'Five flowers and six gold rings fit the staggered grid to 0.23% of one repeat (RMS). The part hidden by the pale square is a prediction.',
  detail:`
  <p>Use the petal half-width w as a unit. The inner flower can be drawn using the midpoint rays in ${cite(2,2,'Kaplan’s polygons-in-contact method')}. Each pair meets once. Continue selected rays for a second intersection, as in ${cite(2,4,'Fig. 4')}.</p>
  <h3>First pass</h3>
  <p>The two nearest edge midpoints of a regular twelve-sided polygon lie at angles ±π/12. At height w, their horizontal distance from O must be w cot(π/12). The half-angle identity gives cot(π/12) = 2 + √3.</p>
  ${body('t1')}
  <p>The inward unit vectors below give a contact angle of 5π/12 relative to the corresponding edges. The vertical components cancel the initial heights after a distance 2w.</p>
  ${body('tA')}${body('tB')}
  <h3>Second pass</h3>
  <p>Keep the upward ray from A. Its neighbor begins at the next tip A′ and follows v. Solving the two line equations gives the same travel distance (√3 − 1)w along each ray.</p>
  ${body('tE')}${body('tC')}${body('tF')}
  <p>Substitution gives the valley B. Square and add its coordinates to find its distance from O.</p>
  ${body('t2')}${body('tD')}
  <p>The tip and valley radii are 2w and √2 w. Both scale by w, so their ratio survives at every size.</p>
  ${body('t0')}
  <h3>Join the square grid</h3>
  <p>From O, the petal tip lies at (4 + 4/√3)w on a horizontal axis. The cap and connecting star span another (√3 + 1 + √2)w. Adding these lengths gives the half-spacing in the reconstruction.</p>
  ${body('tG')}${body('lattice')}${body('t5')}
  <p>The two passes determine the inner star. The outer cap lengths and the gold octagons use the painted joins as additional constraints. The staggered grid places a flower one full step right and one step up from the selected center, beneath the pale square.</p>`
 }
]
export function mathematics(k){
 const {detail}=studies[k],name=positions[k].name
 const [fit,r]=[
  ['Nine visible centers have a root-mean-square distance of 0.38% of one repeat from the fitted lattice. The partial flowers near the edges make the fit less certain.','0.777'],
  ['The eight dark petal centroids fit a regular octagon to within 0.83% of its radius (RMS). The model predicts a radius 2.5% smaller than the measured value. This check concerns the inner flower.','0.644'],
  ['Five flower centers and six ring centers lie within 0.23% of one repeat (RMS) of their two fitted grids. The covered part is excluded from the image check.','0.683']
 ][k]
 const ratio=['88w / 3.22','2a(10 + 8√2)','2w(5 + √2 + √3 + 4/√3)'][k]
 const n=[20,8,12][k],base=['the virtual tip M of the reflected petal','the crossing P on the blue band','the inner tip A of a petal'][k]
 return detail+`<h3>Two ways to rotate a point</h3>
 <p>Take O as the origin and mark ${base}. Write its coordinates as one complex number z₀ = x + iy, where i² = −1. Multiplication by a unit complex number turns the point without changing its distance from O.</p>
 ${body('complex'+n)}
 <p>The starting point counts as k = 0. Increase k by one to move counterclockwise by a fraction 1/${n} of a turn. At k = ${n} the point returns to its start.</p>
 <p>To use ordinary coordinates, multiply the column vector (x, y) by the following matrix. Expanding the complex exponential as cos θ + i sin θ gives the same two components.</p>
 ${body('matrix'+n)}
 <p>Apply this matrix to every vertex in the selected sector. The resulting rotational symmetry belongs to the central motif. The corners where adjoining tiles meet obey the symmetry of a square.</p>
 ${k===2?body('t3'):''}
 <h3>The complete pattern</h3>
 <p>Let T be the fully drawn square, including its corner pieces. With d = ${ratio}, the reconstruction consists of all integer translates of T. Set d = 1 to express every location in tile widths.</p>
 ${body('trans')}
 <p>Each pair (m, n) places a copy m steps across and n steps up. ${k===1?'This field illustrates one possible extension of the single surviving medallion.':'For the comparison overlay, a small adjustment along each image axis matches the measured spacing of the watercolor.'}</p>
 <h3>Agreement with the plate</h3><p>${fit} The brightness correlation for the whole comparison region is ${r}. It peaks at the fitted position among 289 translations. Color and grout affect this score. The score does not measure the percentage of tiles that match.</p>
 <hr><p><a href="./constructions/${name}-color.svg" download>Save tile SVG</a> &nbsp; · &nbsp; <a href="./constructions/${name}.mjs" download>Construction code</a></p>`
}
export const method=`
<p>The slider in the gallery moves all three cuts across the same watercolor. Select a study and scroll in either direction, or choose a stage by name. In <strong>Rotate</strong>, drag the slider to place each copy and switch between complex numbers and a matrix. <strong>Full derivation</strong> shows the algebra.</p>
<h3>Choose a natural unit</h3>
<p>A petal half-width w or a square half-side a sets the scale. Divide every other length by that unit. Enlarge the drawing and those ratios stay fixed. We use x to the right and y upward, with O at the chosen center.</p>
<h3>Find a crossing</h3>
<p>${cite(2,2,'Kaplan’s contact method')} sends rays inward from the middle of a polygon edge. Suppose one ray starts at M along u and another starts at N along v. At their intersection M + tu = N + sv. Taking the two-dimensional cross product with v eliminates s.</p>
${body('ray')}
<p>Here u × v is the signed area u₁v₂ − u₂v₁. The formula requires nonparallel lines. Both parameters must be nonnegative for the rays to meet. The alternating flower uses this construction twice.</p>
<h3>Make a pattern</h3>
<p>Use reflections and rotations to generate each flower. For a square tile T of side d, translate it by every integer combination of the two edge vectors. The union covers the plane.</p>
${body('trans')}
<p>This distinction between a motif and its repeat explains how a twenty-petal flower can occupy a square grid. ${cite(0,4,'Wichmann illustrates the same distinction')} with a different pattern.</p>
<h3>Check against the watercolor</h3>
<p>We estimated the local symmetry by sampling brightness around each center at 120 equally spaced positions on concentric circles. The dominant angular frequencies were 20, 8 and 12. We fitted the grid spacings separately along the two image axes, then mapped the ideal square construction onto that grid for comparison.</p>
<p>The plate viewer uses high-resolution interpolation for smoother edges. <strong>Compare</strong> uses the unprocessed upload. The coloring, hidden tiles and some joining shapes are interpretive. The original artisans’ construction sequence remains unknown.</p>
<hr><p><a href="./zellij-study.zip" download>Download the research files (ZIP)</a></p>
<p>Includes the original image, geometry code, tile vectors and scripts for repeating the measurements.</p>`
export const sources=`
<h3>The watercolor</h3>
<p><a href="https://commons.wikimedia.org/wiki/File:Madrasa_Tachfinia_16-572162.jpg" target="_blank" rel="noopener">Tashfinia Madrasa, Tlemcen, Algeria</a><br>Édouard Danjoy</p>
<p>Wikimedia Commons attributes this public-domain watercolor to Danjoy and cites French heritage record AP04R01300. The date belongs to the watercolor. The supplied reproduction is the source of the three measurements.</p>
<hr><h3>Geometric references</h3>
<p>Brian Wichmann, 2021<br>${cite(0,1,'A very simple introduction to the geometry of Islamic patterns')}</p>
<p>Pages 2–5 describe stars, petals and the distinction between local symmetry and the symmetry of a repeating field.</p>
<hr><p>Craig S. Kaplan and David H. Salesin, 2004<br>${cite(1,9,'Islamic Star Patterns in Absolute Geometry')}</p>
<p>Section 4.2 supplies the reflected path construction and truncation at successive crossings. Appendix B gives the projection used for the two squares.</p>
<hr><p>Craig S. Kaplan, 2005<br>${cite(2,2,'Islamic Star Patterns from Polygons in Contact')}</p>
<p>Section 3 and Figures 1 and 4 inform the two passes of midpoint rays in the twelve-petal flower. The equations specific to the painted panels are derived here from the chosen geometric models.</p>`
