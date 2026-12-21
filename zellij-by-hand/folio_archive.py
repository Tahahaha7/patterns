from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from os import chdir
chdir(Path(__file__).resolve().parent)
root=Path('dist/folio')
with ZipFile(root/'research.zip','w',ZIP_DEFLATED) as z:
    for p in ['package.json','fold.mjs','typeset.py','dist/assets/tashfinia.webp',
              root/'studies.js',root/'trace.js',root/'dial.js',root/'map.js',
              root/'tex/Zellij.tex',root/'tex/Zellij.pdf',
              *sorted(root.glob('*.mjs')),*sorted(root.glob('*.svg')),*sorted(Path('measurements').glob('*.py'))]:
        z.write(p,'Zellij/'+str(p))
    z.write('measurements/README.md','Zellij/README.md')
