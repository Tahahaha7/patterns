"""Typeset the actual workshop equations and the annotated print edition."""
from pathlib import Path
import subprocess, json, fitz, tempfile, os, shutil, re
root=Path(__file__).resolve().parent.parent
target=root/'dist/atelier'
cmd="import {lessons,groups,sources,image} from './kiln/lessons.mjs'; console.log(JSON.stringify({lessons,groups,sources,image}))"
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',cmd],cwd=root))
items=data['groups']
keys={s[1]:s[4] for s in data['lessons']}
intro=r'''\documentclass[11pt]{article}
\usepackage{amsmath,amssymb}
\pagestyle{empty}
\setlength{\parindent}{0pt}
\begin{document}
'''
def literal(s):
    for a,b in {'&':r'\&','’':"'",'′':r"$'$",'§':'sec. ','π':r'$\pi$','α':r'$\alpha$','√2':r'$\sqrt{2}$','–':'--','ℓ':r'$\ell$','−':'-','É':r"\'E",'é':r"\'e",'è':r"\`e",'×':r'$\times$','%':r'\%'}.items():
        s=s.replace(a,b)
    return s
def link(pair):
    name,url=pair
    return r'\href{'+url.replace('#',r'\#')+'}{'+literal(name)+'}'
notes=intro.replace('11pt','10pt').replace(r'\begin{document}',r'''\usepackage[colorlinks=true,urlcolor=teal]{hyperref}
\usepackage{xcolor}
\pdfpagewidth=210mm
\pdfpageheight=297mm
\setlength{\textwidth}{167mm}
\setlength{\textheight}{259mm}
\setlength{\oddsidemargin}{-4mm}
\setlength{\topmargin}{-20mm}
\setlength{\headheight}{0pt}
\setlength{\headsep}{10mm}
\begin{document}
\setlength{\abovedisplayskip}{6pt}
\setlength{\belowdisplayskip}{6pt}
\setlength{\abovedisplayshortskip}{4pt}
\setlength{\belowdisplayshortskip}{5pt}
''')
for k,(letter,name,loc,slug) in enumerate(items):
    notes+=r'{\small PATTERN ATLAS \hfill ZELLIJ BY HAND \enspace / \enspace '+letter+r'}\par\medskip\hrule\bigskip'+'\n'
    notes+=r'{\LARGE '+name+r'}\hfill '+loc+r"\par\smallskip"+'\n'
    notes+=link(['Tashfinia Madrasa, Tlemcen, Algeria',data['image']])+r". Watercolor by \'Edouard Danjoy.\par\medskip"+'\n'
    for row in data['lessons']:
        if row[0]!=k:continue
        _,slug,title,action,form,note,meth,ref,proof,extra,see,alt=row
        notes+=r'\bigskip{\large\textbf{'+title+r'}}\par\smallskip '+literal(action)+'\n'
        notes+=r'\['+form+r'\]'+'\n'+literal(proof)+'\n'+r'\['+extra+r'\]'+'\n'
        notes+=r'{\small '+literal(meth)+' '+link(ref)+r'.\quad See also '+link(see)+r'.}\par\medskip'+'\n'
    notes+=r'\vfill\hrule\smallskip {\small The cited papers supply geometric methods. Dimensions, cut counts and setting order are reconstructed here.}\clearpage'+'\n'
notes+=r'''{\small PATTERN ATLAS \hfill ZELLIJ BY HAND}\par\medskip\hrule\bigskip
{\LARGE Evidence and methods}\par\bigskip
{\large\textbf{What survives}}\par\smallskip
Danjoy's watercolor records the patterns. The order of assembly remains unknown. At the Meshouar Palace in the same city, Charpentier and colleagues document tile cut after firing, beveled backs and guidelines scored into lime mortar before individual pieces were set. We borrow this direct setting method as a local comparison. See \href{https://journals.openedition.org/archeosciences/pdf/6947\#page=5}{section 3, printed page 268}.\par\medskip
Louis Werner reports a cutter using a finished piece as a template in a Fez workshop. That account describes a different place and a later practice. The order shown here is one way to work outward from a known center.\par\bigskip
{\large\textbf{What the image can test}}\par\smallskip
In the lower-left strip the strongest nonconstant brightness frequency around each of the three main centers is 18. The complete small flower is inferred from the cut-off fans above. In the middle-left panel the root-mean-square displacement of ten observed flower centers is about 0.23\% of the color period. For the right strip the corresponding error at 39 centers is about 1.47\% of one center spacing. These checks measure center positions only.\par\medskip
We work at the centers of ideal joints before allowing for grout. In the drawing program each polygon has an ordered loop of vertices. The area of each face is computed by the shoelace formula with cyclic indexing.
\[
  A_i=\frac12\left|\sum_{j=0}^{n_i-1}
  (x_j y_{j+1}-x_{j+1}y_j)\right|.
\]
The three cells contain 174, 200 and 16 outlines respectively in this model. A single physical piece could have been split differently. In the blue lattice, two outlines count as the same template when one can be translated, rotated or reflected onto the other.\par\bigskip
{\large\textbf{Reading list}}\par\medskip
'''
for authors,title,url,description in data['sources']:
    notes+=r'\textbf{'+literal(authors)+'} '+link([title,url])+r'\par '+literal(description)+r'\par\medskip'+'\n'
notes+=r'\end{document}'+'\n'

src=intro+r'''
\newbox\artbox
\pdfhorigin=0pt
\pdfvorigin=0pt
\def\one#1{\setbox\artbox=\hbox{\kern1pt$\displaystyle #1$\kern1pt}%
\pdfpagewidth=\wd\artbox
\pdfpageheight=\dimexpr\ht\artbox+\dp\artbox+2pt\relax
\shipout\vbox{\kern1pt\box\artbox\kern1pt}}
'''
src+=''.join(r'\one{'+s+'}\n' for s in keys.values())+r'\end{document}'
with tempfile.TemporaryDirectory() as tmp:
    cwd=Path(tmp)
    env=os.environ.copy()
    if 'LOCAL_LATEX' in env:
        home=Path(env['LOCAL_LATEX']).resolve()
        env.update(TEXMF='{'+str(home)+',/usr/share/texlive/texmf-dist,/usr/share/texmf}',TEXFORMATS=str(home)+':',TEXFONTMAPS=str(home)+':')
    def build(base,tex):
        (cwd/(base+'.tex')).write_text(tex)
        r=subprocess.run(['pdflatex','-no-shell-escape','-halt-on-error','-interaction=nonstopmode',base+'.tex'],env=env,cwd=cwd,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        out=r.stdout.decode('utf8',errors='replace')
        if r.returncode:raise RuntimeError(out[-1000:])
        print(base,' '.join(a for a in out.splitlines() if 'Overfull' in a or 'warning' in a))
        return fitz.open(cwd/(base+'.pdf'))
    dims={}
    with build('formula',src) as book:
        assert len(book)==len(keys)
        for key,page in zip(keys,book):
            size=page.rect
            dims[key]=[round(size.width/10.96,5),round(size.height/10.96,5)]
            svg=page.get_svg_image(text_as_path=True).replace('<svg ','<svg fill="#34291f" ',1)
            svg=svg.replace('#000000','#34291f')
            if '<image' in svg:raise ValueError('Expected vector fonts')
            (target/(key+'.svg')).write_text(svg)
    (target/'sizes.json').write_text(json.dumps(dims,separators=(',',':'))+'\n')
    with build('Zellij-by-hand',notes) as book:
        assert len(book)==len(items)+1, 'Expected one printed page per study'
        print('pages',len(book))
        for p in book:
            print(p.get_text()[:52],p.get_text()[-49:])
        shutil.copy(cwd/'Zellij-by-hand.pdf',target/'Zellij-by-hand.pdf')
        shutil.copy(cwd/'Zellij-by-hand.tex',target/'Zellij-by-hand.tex')

