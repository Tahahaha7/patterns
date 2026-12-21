# The Geometry of Zellij

## Zellij by hand

The home page at dist/index.html shows the individual ceramic pieces and the math behind their assembly. See [the workshop notes](kiln/README.md) for the build, sources and checks.

## Folio II

The previous home page is dist/dial.html. The dial, comparisons and interactive studies are in dist/folio. See [measurement notes](measurements/README.md) for the three new reconstructions. Run `node fold.mjs`, then `python3 typeset.py` and `python3 folio_archive.py` to regenerate the artwork, LaTeX equations and download bundle. The deployed site serves the finished files directly.

## Folio I

The first three studies are preserved at dist/first.html. The instructions below apply to these earlier studies.

This study uses the supplied 800 × 522 reproduction of the Tashfinia Madrasa watercolor. Wikimedia Commons attributes the drawing to Édouard Danjoy and marks it as public domain.

[Watercolor record](https://commons.wikimedia.org/wiki/File:Madrasa_Tachfinia_16-572162.jpg)

## Reproduce the measurements

Run the following commands from the extracted folder. All calculations take place locally. The script samples the original raster from the upper left and reports the measured distances in tile widths or radii. The construction diagrams use a Cartesian y axis that points upward. The file formulas.json contains the typeset equations as LaTeX. The file dist/geometry.js defines the analytical diagrams in units of a petal or band half-width.

```sh
python3 -m pip install Pillow numpy scipy
python3 measure.py
```

The strongest nonconstant angular frequencies in the three central flowers should be 20, 8 and 12. For the rosettes, the RMS distance between nine centers and the fitted lattice is about 0.38% of the repeat width. For the inner flower of the eight-pointed star, an octagon fitted to the eight dark centroids has an RMS residual of about 0.83% of its radius. This checks the regularity of the painting independently of the model. The model radius is 2.5% smaller. The eleven alternating landmarks have a joint RMS residual of about 0.23% of one repeat.

## Scale-free geometry

- For a 20-petal rosette, let w be the petal half-width. Intersection j has radius w / sin(jπ/20), with j = 1, 2, 3. The petal ends are trimmed to the separate caps visible in the plate.
- In the star, take the half-side of the center square as the unit. The inner crossing is Q = (1, √2 − 1). The outer crossing is P = (5 + 4√2)Q in the fitted band grid.
- In the twelve-petal core, set the half-width to one. The two passes of contact rays meet at A = (2, 0) and B = ((1 + √3)/2, (√3 − 1)/2). Their distances from the center are 2 and √2.
- The square field consists of copies of the entire tile T placed at T + d(m, n) for all pairs of integers m and n, where d is the edge length. The source comparison alone uses a small independent scale correction on each axis.

## Generate the tiles

Each .mjs file in dist/constructions generates vector paths about its own center. The ideal square in studies one and three receives a small axis-dependent scale to match the painted spacing. Study two uses a proposed repetition distance, since the plate only shows a single medallion. With Node.js installed, run the command below to write four layers per study to dist/constructions.

```sh
node prepare.mjs
```

The generated files ending in -color.svg are the repeating units. Their original-coordinate spans are dx and dy in dist/positions.js. The -guides.svg and -lines.svg layers have transparent backgrounds. The -etch.svg layer shows the geometric drawing in the gallery.

## Rotate a sector

In dist/orbit.js each flower begins with a single sector. Express each vertex as z = x + iy. The counterclockwise copies are zₖ = z exp(2πik/N), for k from 0 through N − 1. The values of N are 20, 8 and 12. Gallery coordinates align with the painting. The drafting view uses square cells.

Run the commands below to typeset the equations and test the equivalence of the matrix and complex forms.

```sh
python3 -m pip install matplotlib
python3 prepare_math.py
```

## Check registration

The check below requires Node.js 22.12 or later and the sharp package. It uses the original RGB values before color profile conversion. It renders at 8× resolution, averages 8 × 8 samples per image sample, then compares luminance across 289 positions.

```sh
npm install --no-save sharp@0.35.6
node audit.cjs
```

The best position should be (0, 0) for all three. Approximate Pearson correlations are 0.777, 0.644 and 0.683, respectively. These scores depend on coloring, line width, rendering and image quality. The script masks the rectangular interruption in the third panel. The shape of every hidden tile and the exact historical construction sequence remain unknown.

## Geometric background

- Brian Wichmann, [A very simple introduction to the geometry of Islamic patterns](https://tilingsearch.mit.edu/intro.pdf), 2021, pp. 2–5.
- Craig S. Kaplan and David H. Salesin, [Islamic Star Patterns in Absolute Geometry](https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf), 2004, sections 4.1–4.3.
- Craig S. Kaplan, [Islamic Star Patterns from Polygons in Contact](https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf), 2005, section 3.

