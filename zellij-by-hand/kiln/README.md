# Zellij by hand

This edition follows three details of Édouard Danjoy’s watercolor of the Tashfinia Madrasa in Tlemcen. Open the hosted edition or serve the included dist directory as a static website with ES module support. The browser uses only the finished assets. All fonts and all diagrams are local.

## Evidence and interpretation

The image is the supplied reproduction of [Danjoy’s watercolor](https://commons.wikimedia.org/wiki/File:Madrasa_Tachfinia_16-572162.jpg). The template sizes, joints and reconstructed colors rely on this copy. [Charpentier et al., §3, p. 268](https://journals.openedition.org/archeosciences/pdf/6947#page=5) describe cutting fired tiles, beveling, marking lime mortar and setting individual pieces at the Meshouar Palace in the same city. [Werner, 2001](https://archive.aramcoworld.com/issue/200103/zillij.in.fez.htm) describes template reuse in Fez. This edition models a plausible assembly sequence. The actual cutting plans, inventory and working order at the madrasa are unknown.

See dist/atelier/Zellij-by-hand.pdf for page-specific references in each construction. Its editable LaTeX source is in the same folder. In kiln/lessons.mjs each step has a main formula, an explanation, a source for the method, a separate derivation and a second reference. Each on-screen equation is typeset from this file. The links below distinguish source methods from their application to this particular watercolor.

* **Eighteen petals.** [Kaplan and Salesin, fig. 9](https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf#page=11) report Lee’s rosette construction. Our fitted petal uses an inner flank parallel to its neighbor’s axis, with an additional outer trim. [Figure 7](https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf#page=10) shows the use of rotation and reflection. [Wichmann, p. 3](https://tilingsearch.mit.edu/intro.pdf#page=3) supplies the terms for the parts. The cut diagram removes four triangular corners from one rectangular strip. Its six-sided petal repeats in a 37-piece flower. The clipped fans in the source motivate the inferred twelve-petal neighbors.
* **Blue and gold.** [Kaplan, §3, figs. 1–2](https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf#page=2) constructs rays at edge midpoints. The top-right octagons in [fig. 3](https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf#page=3) supply the contact-angle example. We calculate the intersection, apply a reflection across the first angular bisector, fit the outer bend and divide the resulting network into faces. There are 13 congruence classes allowing reflections. This count includes the interstitial brown pieces.
* **Diamonds and stars.** [Kaplan and Salesin, Appendix B](https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf#page=19) gives polygon extents. The radius ratio 2 to 1, the single ten-sided pale piece and the color order are our choices based on the image. [Wichmann, p. 4](https://tilingsearch.mit.edu/intro.pdf#page=4) gives the repeat principle used across all three reconstructions.

## Geometry

dist/atelier/forms.js stores one array per study. The vertices p are ordered pairs with positive y upward. The origin for each piece is c. The model uses the centerline of the intended joint. The renderer leaves a narrow visible seam and adds a simulated bevel, glaze and clay edge. Physical cutting would need allowance for the width of joints.

| Study | Unit length | Horizontal period | Vertical period | Area | Pieces per cell |
|---|---|---|---|---|---|
| A | large flower spacing d | d | √3 d | √3 d² | 174 |
| B | full color period D | D | D | D² | 200 |
| C | adjacent center spacing p | 2p | 4p | 8p² | 16 |

A cell owns entire pieces even where their vertices extend past its boundary. Four additional objects labeled offcut in study A appear only in the cutting demonstration. They are excluded from every tiling count.

## Reproduce the calculations

Run from the extracted root with Node.js 22.12 or later and Python 3.10 or later. The geometric union check uses the GEOS C library. The notes require pdfLaTeX with AMS fonts, amsmath, amssymb, hyperref and xcolor.

```sh
npm install --no-save sharp@0.35.6
python3 -m pip install PyMuPDF numpy scipy Pillow
python3 measurements/sun.py dist/assets/tashfinia.webp
python3 measurements/weave.py dist/assets/tashfinia.webp
python3 measurements/border.py dist/assets/tashfinia.webp
node kiln/fire.mjs
python3 kiln/verify.py
node kiln/split.mjs dist/folio/weave.mjs weave.json
node kiln/verify-weave.mjs weave.json
python3 kiln/notes.py
node kiln/edition.mjs
python3 kiln/archive.py
```

The face checks use ideal geometry before grout. The blue lattice has a second check that sweeps horizontal intervals through every change of polygon edge. The measurement scripts test the registration of selected landmarks on the watercolor. Neither test establishes the individual historical cuts.

The earlier editions are available in dist/dial.html and dist/first.html. Their original source bundles are included. The generated archive itself is omitted to avoid recursion.
