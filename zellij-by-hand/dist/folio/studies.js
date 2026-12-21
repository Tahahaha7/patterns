// Both the interactive edition and the printable edition use these sources.
const tex=String.raw
export default [
 {
  name:'Eighteen petals',short:'Petals',part:'Lower left',tag:'Petal half-width',param:['w / d',.034,.056,.0462,.0001],source:'A row of dark flowers between turquoise stars.',
  lead:tex`\frac{|OC|}{|OT|}=2\cos\frac{\pi}{18}`,
  stages:[
   ['Count the petals','Follow one dark petal around a full flower in the lower strip. There are eighteen. Each petal takes up one eighteenth of a turn. Its mirror axis cuts that angle in half.',
    tex`\alpha=\frac{\pi}{18},\qquad\theta_k=2k\alpha`,
    'Here k runs from 0 to 17. Set the distance d between neighboring large flowers to one unit. Our fitted petal half-width is w = 0.0462d.',
    tex`R_k=\begin{pmatrix}\cos\theta_k&-\sin\theta_k\\\sin\theta_k&\cos\theta_k\end{pmatrix}`],
   ['Find the shoulder','Take O as the center. The line at height w meets the bisector at C. The edge from C back to the axis runs parallel to the next petal and meets the axis at T.',
    tex`C=(w\cot\alpha,w),\quad |OT|=\frac{w}{\sin 2\alpha}`,
    'Subtract the horizontal run of the sloping edge from the first coordinate of C. The ratio of the two radii stays fixed as the width changes.',
    tex`\begin{aligned}|OT|&=w(\cot\alpha-\cot 2\alpha)\\&=w\csc 2\alpha\\[3pt]\frac{|OC|}{|OT|}&=\frac{\sin 2\alpha}{\sin\alpha}=2\cos\alpha\end{aligned}`],
   ['Join two rows','The next row sits half a step across. Six lobes are visible on a clipped half-flower. We complete it with twelve petals and place its center a distance d from its two large neighbors.',
    tex`h^2+\left(\frac{d}{2}\right)^2=d^2`,
    'The ideal height follows from a right triangle. In the watercolor the row height measures about 0.853d. The ideal height is about 0.866d. The comparison uses the measured spacing.',
    tex`h=\frac{\sqrt{3}}{2}d,\qquad B=\left(\frac d2,h\right)`],
   ['Extend the border','A half-step takes a large flower to a small one. A full color repeat takes two rows. One rectangle of width d and height 2h holds one flower of each kind.',
    tex`\Lambda=\left\{(md,2nh):m,n\in\mathbb Z\right\}`,
    'The large centers lie on the lattice and the smaller centers on its translate by B. The interior flowers have different rotational orders. Only multiples of a sixth of a turn preserve both isolated cores.',
    tex`\mathcal C=\Lambda\cup(B+\Lambda),\quad A=2dh=\sqrt3\,d^2`]
  ],
  extra:['Complete a single petal','Let a be the distance to the outer tip M. Join T to C, then to G and M. Reflect that path about the axis and copy it around O. The end lengths, little stars and outer joins are fitted to the painting.',
   tex`\begin{aligned}G&=(a-w/\sqrt3,w),\quad M=(a,0)\\a_{18}&=d/2-2w\\a_{12}&=a_{18}-4w/\sqrt3\end{aligned}`],
  check:'Three complete flowers in the lower row have a dominant angular frequency of 18 in the sampled brightness. Three centers give only a short baseline. The upper row and the vertical continuation are inferred.',
  refs:[1,0]
 },
 {
  name:'Blue and gold',short:'Lattice',part:'Middle left',tag:'Distance to M',param:['m / D',.083,.17,.125,.001],source:'Blue and gold flowers inside a brown lattice.',
  lead:tex`D=8(1+\sqrt2)\,a`,
  stages:[
   ['Two colors, one grid','Find a blue flower in the middle-left panel. The next blue flower is one distance D across. The nearest gold flower lies halfway across and halfway up.',
    tex`\boldsymbol{\delta}=\frac D2(1,1),\quad \|\boldsymbol{\delta}\|=\frac D{\sqrt2}`,
    'For the colored model, one square contains a central blue flower and four quarters of gold flowers. The tiny stars at their hearts reverse these colors.',
    tex`B_{ij}=D(i,j),\qquad G_{ij}=B_{ij}+\boldsymbol{\delta}`],
   ['Cross two rays','Let M be a distance m to the right of O. Draw two rays of opposite slope from O and M. Their common height puts V exactly halfway across. V is a tip of the small central star.',
    tex`y=tx=t(m-x),\quad t=\tan\frac{\pi}{8}`,
    'Let a be the valley radius. The fitted distance m is (1 + √2)a, so multiplying it by t gives a. Solving for the intersection fixes both coordinates.',
    tex`\begin{aligned}t&=\sqrt2-1,\quad m=(1+\sqrt2)a\\V&=\frac m2(1,t)=\frac a2(1+\sqrt2,1)\end{aligned}`],
   ['Fold one petal','Follow the edge from V through M and G to the bend H. Reflect it about the line through O and V. Eight rotations of the completed petal close the flower.',
    tex`F=\frac{1}{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}`,
    'The line of reflection has slope t. It fixes V and H. The bends are chosen to follow the painted joins. Each rotation advances through one eighth of a turn.',
    tex`\begin{aligned}G/a&=(1+2\sqrt2,\,2-\sqrt2)\\H/a&=(1+2\sqrt2,\,3-\sqrt2)\\F^2&=I,\qquad FH=H\end{aligned}`],
   ['Exchange the colors','The fitted octagon has apothem b = (1 + 2√2)a. The joining star sits b + a across and as far up. Four such horizontal steps reach the next blue center.',
    tex`D=4(b+a)=8(1+\sqrt2)a`,
    'For one colored square T, translate by any whole number of side lengths along either axis. The painted band above these flowers has its own design and is excluded.',
    tex`\mathcal P=\bigcup_{i,j\in\mathbb Z}\left(T+D(i,j)\right)`]
  ],
  extra:['Check the reflection','The reflection matrix is symmetric and squares to the identity. Its unit eigenvector along the fold makes an angle of one sixteenth of a turn to the horizontal. The orthogonal direction reverses.',
   tex`F\binom{1}{t}=\binom{1}{t},\quad F\binom{-t}{1}=-\binom{-t}{1}`],
  check:'Ten measured flower centers fit the two offset grids with a root-mean-square error of 0.23% of D. The damaged lower edge and the pale left edge make the fit less certain. The factor eight in the mesh is a modeling choice.',
  refs:[2,1]
 },
 {
  name:'Diamonds and stars',short:'Diamonds',part:'Far right',tag:'Turn the second square',param:['θ / π',0,.25,.25,.001],source:'A narrow border of sage, ochre and brown.',
  lead:tex`\frac{|OV|}{b}=\sqrt{2-\sqrt2}`,
  stages:[
   ['Divide the strip','On the right edge, a large diamond touches a small star point to point. Let p be the spacing of their centers and b the star radius. The fitted model gives the diamond twice that radius.',
    tex`p=2b+b=3b`,
    'Relative to its center, the diamond is the intersection of four half-planes. The two-to-one ratio is a simplifying fit to the drawing.',
    tex`D=\{(x,y):|x|+|y|\le 2b\}`],
   ['Turn a square','Start with a square of corner radius b. Turn a copy by one eighth of a revolution. Their union makes an eight-pointed star. At the fitted angle its valley V lies on two edges.',
    tex`S=Q\cup R_{\pi/4}Q`,
    'Intersect the upright edge x = b/√2 with the diagonal x + y = b. For any turn up to π/4, the bisector projects OV onto the horizontal distance b/√2.',
    tex`\begin{aligned}|OV|&=\frac{b}{\sqrt2\cos(\theta/2)}\\[3pt] V_{\pi/4}&=b\left(\frac1{\sqrt2},1-\frac1{\sqrt2}\right)\\|OV_{\pi/4}|^2&=b^2(2-\sqrt2)\end{aligned}`],
   ['Read the rows','Number the columns i from the central dark diamond and count rows j downward. An even sum gives a diamond. An odd sum gives a star. Every step changes the shape.',
    tex`C_{ij}=p(i,j),\qquad s_{ij}=(-1)^{i+j}`,
    'The signs +1 and −1 mark diamonds and stars. A shift of one column and one row preserves the sign. It can still change the color of the tile.',
    tex`s_{i+u,j+v}=s_{ij}\iff u+v\equiv0\pmod 2`],
   ['Wait for the colors','Every other row is dark. In the rows between, sage and ochre exchange places after two steps down. The colors return after four. One repeat contains eight sites.',
    tex`\Lambda=\{(2mp,4np):m,n\in\mathbb Z\}`,
    'A block two columns wide and four rows high contains four of each shape. The illustration extends the strip sideways to display the periodic rule. The watercolor shows only a narrow band.',
    tex`A=(2p)(4p)=8p^2=72b^2`]
  ],
  extra:['How much of the strip carries color?','Divide the star into sixteen triangles. Each has adjacent radii b and |OV| and included angle π/8. One diamond and one star occupy two squares of pitch p. Ignoring grout, the predicted colored area is about 57.5%.',
   tex`\begin{aligned}A_S&=8b|OV|\sin(\pi/8)\\&=4(2-\sqrt2)b^2\\[3pt]\frac{8b^2+A_S}{2p^2}&=\frac{16-4\sqrt2}{18}\end{aligned}`],
  check:'Fitting 39 centers along the lower section gives a root-mean-square displacement of 1.47% of p. The ratio b/p = 1/3 approximates the painted outlines. The model restores irregular colors and joins.',
  refs:[0,1]
 }
]
