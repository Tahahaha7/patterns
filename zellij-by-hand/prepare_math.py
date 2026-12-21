"""Render six STIX formulas with scalable path-only SVG, including a 2×2 array.

Run python prepare_math.py to update the formulas and their dimension index.
Run python prepare_math.py --test to exercise the renderer in a temporary directory.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
import cmath
import json
import math
import os
import sys
import unittest

sys.dont_write_bytecode = True
import equations

ROOT = Path(__file__).resolve().parent
ORDERS = (20, 8, 12)
COLOR = "#193f39"
SVGNS = "http://www.w3.org/2000/svg"
EM = 100
PAD = .5

def num(x):
    return f"{x:.4f}".rstrip("0").rstrip(".")

def atom(key, folder):
    root = ET.parse(folder / (key + ".svg")).getroot()
    _, _, w, h = map(float, root.attrib["viewBox"].split())
    path = root.find(f"{{{SVGNS}}}path").attrib["d"]
    return w, h, path

def placed(a, center_x, center_y, size=1):
    w, h, path = a
    tx, ty = center_x-w*size/2, center_y-h*size/2
    return (f'<path transform="translate({num(tx)} {num(ty)}) scale({num(size)})" '
            f'fill="{COLOR}" d="{path}"/>')

def bracket(x, top, bottom, mirror=1):
    """Scaled square delimiter. Tips taper from the stem into the serifs."""
    y = top
    end = bottom
    xcoord = lambda d: num(x+mirror*d)
    return (f'<path fill="{COLOR}" d="M{xcoord(0)} {num(y)}'
            f'H{xcoord(28)}v3.5H{xcoord(7)}V{num(end-3.5)}H{xcoord(28)}v3.5'
            f'H{xcoord(0)}Z"/>')

def matrix(folder, n):
    prefix = atom('R', folder)
    cosine = atom('c', folder)
    sine = atom('s', folder)
    negsin = atom('ns', folder)
    note = atom(f'angle{n}', folder)
    c1 = max(cosine[0], sine[0])
    c2 = max(negsin[0], cosine[0])
    # Offsets in units of 1/100 em.
    space = 54
    edge = 46
    gap = 36
    left = prefix[0]+gap
    right = left+edge*2+c1+c2+space
    width = right+2*PAD
    top = PAD
    body = 246
    row1, row2 = top+body/2-58, top+body/2+58
    z = min(.88, (width-2*PAD)/note[0])
    height = top+body+44+note[1]*z+PAD
    x1, x2 = PAD+left+edge+c1/2, PAD+right-edge-c2/2
    # Match the optical math axis of the subscripts and the relation sign.
    parts = [
        placed(prefix, PAD+prefix[0]/2, top+body/2+1),
        bracket(PAD+left, top, top+body),
        placed(cosine, x1, row1), placed(negsin, x2, row1),
        placed(sine, x1, row2), placed(cosine, x2, row2),
        bracket(PAD+right, top, top+body, -1),
        placed(note,width/2,height-PAD-note[1]*z/2,z)
    ]
    return width, height, "".join(parts)

def build(out, temp):
    formulas = dict(R=r"R_k=", c=r"\cos\theta_k", s=r"\sin\theta_k", ns=r"-\sin\theta_k")
    for n in ORDERS:
        formulas['angle'+str(n)] = rf"\theta_k=\frac{{2\pi k}}{{{n}}},\quad k=0,\ldots,{n-1}"
        formulas['exp'+str(n)] = rf"z_k=z_0\,e^{{2\pi\mathrm{{i}}k/{n}}}"
    equations.render(formulas, temp)
    out.mkdir(exist_ok=True, parents=True)
    sizes = {}
    for n in ORDERS:
        ew, eh, exponent = atom('exp'+str(n), temp)
        for key, (w, h, contents) in [
                (f"matrix{n}", matrix(temp, n)),
                (f"complex{n}", (ew, eh, f'<path fill="{COLOR}" d="{exponent}"/>'))]:
            w, h = round(w,4), round(h,4)
            a,b = round(w/EM,6),round(h/EM,6)
            svg = (f'<svg xmlns="{SVGNS}" width="{a}em" height="{b}em" '
                   f'viewBox="0 0 {w} {h}">{contents}</svg>\n')
            (out / (key+".svg")).write_text(svg, encoding="utf-8")
            sizes[key] = [a,b]
    (out/"sizes.json").write_text(json.dumps(sizes,indent=2)+"\n",encoding="utf-8")

class TestEquations(unittest.TestCase):
    def test_assets(self):
        sizes = json.loads((self.assets/"sizes.json").read_text())
        self.assertEqual(set(sizes),{f"{t}{n}" for n in ORDERS for t in ("matrix","complex")})
        for key,(w,h) in sizes.items():
            with self.subTest(asset=key):
                root = ET.parse(self.assets/(key+".svg")).getroot()
                self.assertEqual(root.get("width"),str(w)+"em")
                self.assertEqual(root.get("height"),str(h)+"em")
                _,_,vw,vh = map(float,root.get("viewBox").split())
                self.assertAlmostEqual(vw,100*w,places=4)
                self.assertAlmostEqual(vh,100*h,places=4)
                self.assertTrue(2<w<14 and .5<h<6)
                self.assertEqual(len(root), 8 if key.startswith("matrix") else 1)
                for p in root:
                    self.assertEqual(p.tag,"{"+SVGNS+"}path")
                    self.assertEqual(p.get("fill"),COLOR)
                    self.assertTrue(p.get("d").startswith("M"))
        for t in ("matrix","complex"):
            self.assertEqual(len({(self.assets/f"{t}{n}.svg").read_bytes() for n in ORDERS}),3)

    def test_rotation(self):
        for n in ORDERS:
            z0 = 1.25-.5j
            for k in range(n):
                t=math.tau*k/n
                s,c = math.sin(t),math.cos(t)
                z=complex(c*z0.real-s*z0.imag,s*z0.real+c*z0.imag)
                self.assertAlmostEqual(z,z0*cmath.exp(1j*t),places=12)

if __name__ == "__main__":
    if sys.argv[1:] not in ([],["--test"]):
        raise SystemExit("Usage: python prepare_math.py [--test]")
    with TemporaryDirectory(dir=ROOT) as tmp:
        tmp = Path(tmp)
        os.environ["MPLCONFIGDIR"] = str(tmp/"mpl")
        assets = tmp/"extra"
        build(assets, tmp/"parts")
        TestEquations.assets=assets
        suite=unittest.defaultTestLoader.loadTestsFromTestCase(TestEquations)
        if not unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful():
            raise SystemExit(1)
        if "--test" not in sys.argv:
            out = ROOT/"dist"/"math"
            equations.render(json.loads((ROOT/"formulas.json").read_text()), out)
            sizes = json.loads((out/"sizes.json").read_text())
            sizes.update(json.loads((assets/"sizes.json").read_text()))
            for p in assets.glob("*.svg"):
                (out/p.name).write_bytes(p.read_bytes())
            (out/"sizes.json").write_text(json.dumps(sizes,indent=2)+"\n")
            (out.parent/"sizes.js").write_text("export default "+json.dumps(sizes,separators=(',',':'))+"\n")
            print("Rendered",len(sizes),"equations")
