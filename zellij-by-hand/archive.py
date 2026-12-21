"""Bundle only the reproducibility files linked from Method."""
from zipfile import ZipFile, ZIP_DEFLATED
from pathlib import Path
from os import chdir
chdir(Path(__file__).parent)
with ZipFile('dist/zellij-study.zip','w',ZIP_DEFLATED) as bundle:
    for item in ['formulas.json','dist/geometry.js','dist/orbit.js','equations.py','prepare_math.py','measure.py','audit.cjs','README.md','prepare.mjs','dist/assets/tashfinia.webp','dist/positions.js',*sorted(Path('dist/constructions').glob('*'))]:
        bundle.write(item,'zellij-study/'+str(item))
