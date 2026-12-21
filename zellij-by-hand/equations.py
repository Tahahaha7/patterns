"""Typeset a JSON object of bare LaTeX expressions as STIX SVG paths.

Usage: python equations.py input.json outdir
The nominal em is the main (unscripted) font size. All artwork is self-contained.
"""
import argparse
import json
from pathlib import Path
import re
import tempfile
import os
import sys

def render(items, out):
    from matplotlib import rc_context
    from matplotlib.font_manager import FontProperties
    from matplotlib.path import Path as P
    from matplotlib.textpath import TextPath
    from matplotlib.transforms import Affine2D

    em = 100.0
    pad = .5  # .005em of antialiasing clearance per edge
    codes = {P.MOVETO: "M", P.LINETO: "L", P.CURVE3: "Q",
             P.CURVE4: "C", P.CLOSEPOLY: "Z"}
    dimensions = {}
    svg_files = {}
    with rc_context({"mathtext.fontset":"stix", "mathtext.default":"it", "text.usetex":False}):
        prop = FontProperties(family="STIXGeneral", math_fontfamily="stix", size=em)
        for name, formula in items.items():
            if not re.fullmatch(r"[A-Za-z0-9_-]+", name):
                raise ValueError(f"Unexpected formula id {name!r}")
            if not isinstance(formula, str) or not formula.strip() or "$" in formula:
                raise ValueError(f"{name}: expected nonempty LaTeX without $ delimiters")
            try:
                glyphs = TextPath((0,0), f"${formula}$", size=em, prop=prop)
            except ValueError as exc:
                raise ValueError(f"Failed to typeset {name}: {exc}") from exc
            b = glyphs.get_extents()
            width = round(b.width+2*pad, 4)
            height = round(b.height+2*pad, 4)
            if not (0 < width < 1e7 and 0 < height < 1e7):
                raise ValueError(f"{name}: formula has no visible glyphs")
            xy = Affine2D().scale(1, -1).translate(pad-b.x0, pad+b.y1)
            parts = []
            for pts, code in glyphs.iter_segments(transform=xy, simplify=False, curves=True):
                parts.append(codes[code])
                if code != P.CLOSEPOLY:
                    parts.append(" ".join(f"{x:.3f}".rstrip("0").rstrip(".") for x in pts))
            w, h = round(width/em,6), round(height/em,6)
            dimensions[name] = [w, h]
            svg_files[name] = (
                f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
                f'width="{w}em" height="{h}em"><path fill="#193f39" d="'
                + "".join(parts) + '"/></svg>\n'
            )
    out.mkdir(parents=True, exist_ok=True)
    for name, svg in svg_files.items():
        (out / (name+".svg")).write_text(svg,encoding="utf-8")
    (out / "sizes.json").write_text(json.dumps(dimensions,indent=2)+"\n",encoding="utf-8")
    (out.parent / "sizes.js").write_text("export default "+json.dumps(dimensions,separators=(',',':'))+"\n",encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input",type=Path)
    parser.add_argument("outdir",type=Path)
    args = parser.parse_args()
    items = json.loads(args.input.read_text(encoding="utf-8"))
    if not isinstance(items,dict):
        sys.exit("Input must be a JSON object mapping ids to formulas.")
    with tempfile.TemporaryDirectory(dir=args.input.resolve().parent) as scratch:
        os.environ["MPLCONFIGDIR"] = scratch
        render(items,args.outdir)
