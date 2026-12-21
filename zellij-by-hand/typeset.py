"""Typeset Folio II using real LaTeX. Run with Node, TeX Live and PyMuPDF."""
import os, sys, subprocess, tempfile, json, re, shutil
from pathlib import Path
import fitz
root=Path(__file__).resolve().parent
target=root/'dist/folio/tex'
target.mkdir(exist_ok=True,parents=True)
items=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import data from './dist/folio/studies.js';console.log(JSON.stringify(data))"],cwd=root))
intro=r'''\documentclass[11pt]{article}
\usepackage{amsmath,amssymb}
\usepackage[T1]{fontenc}
\pagestyle{empty}
\setlength{\parindent}{0pt}
\begin{document}
'''.replace('\\usepackage[T1]{fontenc}\n','')
def literal(s):
    for k,v in {'%':r'\%','√2':r'$\sqrt2$','π/8':r'$\pi/8$','−':r'$-$','’':"'",'π/4':r'$\pi/4$','√3':r'$\sqrt3$','É':r"\'E",'−1':r'$-1$','θ':r'$\theta$'}.items():
        s=s.replace(k,v)
    return s
keys={}
notes=intro.replace(r'\begin{document}',r'''\pdfpagewidth=210mm
\pdfpageheight=297mm
\setlength{\textwidth}{162mm}
\setlength{\textheight}{252mm}
\setlength{\oddsidemargin}{-1.4mm}
\setlength{\topmargin}{-19mm}
\setlength{\headheight}{0pt}
\setlength{\headsep}{11mm}
\begin{document}''')
notes+=r'''\small
\setlength{\abovedisplayskip}{5pt}
\setlength{\belowdisplayskip}{5pt}
\setlength{\abovedisplayshortskip}{4pt}
\setlength{\belowdisplayshortskip}{4pt}
'''
for i,item in enumerate(items):
    k=str(i)
    keys[k+'l']=item['lead']
    notes+=r"{\small PATTERN ATLAS \hfill FOLIO II \enspace / \enspace 0"+str(i+1)+r"}\par\medskip\hrule\bigskip"+'\n'
    notes+=r'{\LARGE '+item['name']+r'}\hfill '+literal(item['part'])+r"\par\smallskip"+'\n'
    notes+=r"Tashfinia Madrasa, Tlemcen, Algeria. Watercolor by \'Edouard Danjoy.\par\medskip"+'\n'
    notes+=r"{\small "+literal(item['check'])+r"}\par"+'\n'
    for j,(title,body,form,detail,extra) in enumerate(item['stages']):
        keys[k+str(j)]=form
        keys[k+str(j)+'d']=extra
        notes+=r"\medskip\textbf{"+str(j+1)+'. '+title+r"}\quad "+literal(body)+r"\par"+'\n'
        notes+=r"\[ "+form+r"\]"+'\n'
        notes+=literal(detail)+r"\par"+'\n'
        notes+=r"\[ "+extra+r"\]"+'\n'
    title,body,form=item['extra']
    keys[k+'x']=form
    notes+=r"\medskip\textbf{"+title+r"}\quad "+literal(body)+r"\par"+'\n'
    notes+=r"\[ "+form+r"\]"+'\n'
    notes+=r"\vfill\hrule\smallskip {\small After B. Wichmann (2021), C. S. Kaplan and D. H. Salesin (2004), and C. S. Kaplan (2005).}\clearpage"+'\n'
notes+=r'\end{document}'+'\n'
notes=notes.replace('\\par\n\\[','\n\\[')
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
    (target/'sizes.js').write_text('export default '+json.dumps(dims,separators=(',',':'))+'\n')
    with build('Zellij',notes) as book:
        assert len(book)==len(items), 'Expected one printed page per study'
        print('pages',len(book))
        for p in book:
            print(p.get_text()[:52],p.get_text()[-49:])
        shutil.copy(cwd/'Zellij.pdf',target/'Zellij.pdf')
        shutil.copy(cwd/'Zellij.tex',target/'Zellij.tex')

