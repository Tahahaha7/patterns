# Reconstruct three details from Danjoy’s watercolor

The source is the user-supplied reproduction. [Wikimedia Commons has the attribution and date](https://commons.wikimedia.org/wiki/File:Madrasa_Tachfinia_16-572162.jpg). The PDF in dist/folio/tex explains how the drawing units are defined. The renderers use measured coordinates internally for registration. The period, radii and displayed equations are expressed in natural geometric units.

## Measure the three panels

From the extracted directory with Python 3, run

```sh
python3 -m pip install numpy scipy Pillow
python3 measurements/sun.py dist/assets/tashfinia.webp
python3 measurements/weave.py dist/assets/tashfinia.webp
python3 measurements/border.py dist/assets/tashfinia.webp
```

The first check reads circular brightness profiles and compares Fourier orders. We fit centers near the 18-fold model, so the maxima are a consistency check. The upper cut-off motifs are a proposed 12-fold reconstruction. For the blue flowers, the offsets from the least-squares two-color lattice have RMS 0.00226 of one repeat. The diamond strip fits 39 centers to 0.01466 of its nearest-neighbor spacing. Position errors describe the centers alone. Tile boundaries, grout, colors and unseen repeats have additional uncertainty.

## Build the figures

With Node.js 22 or later, execute `node fold.mjs`. The files in dist/folio ending in .mjs are the model sources. Each exports the original projection, colored tessellation, outlines and guide construction. Plate overlays use independent horizontal and vertical pitches. Vector outputs have the ideal physical proportions.

## Typeset the work

The LaTeX article is dist/folio/tex/Zellij.tex. Compile it with pdfLaTeX. To rebuild all vector equations and the article from the same text used by the interactive viewer, install PyMuPDF and TeX Live with AMS packages, and run `python3 typeset.py`.

## Reading

- [Brian Wichmann, A very simple introduction to the geometry of Islamic patterns](https://tilingsearch.mit.edu/intro.pdf), 2021, pp. 2–5.
- [Craig S. Kaplan and David H. Salesin, Islamic Star Patterns in Absolute Geometry](https://grail.cs.washington.edu/wp-content/uploads/2015/08/kaplan-2004-isp.pdf), 2004, §4.2.
- [Craig S. Kaplan, Islamic Star Patterns from Polygons in Contact](https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf), 2005, §3.
