"""Package only the project content needed to inspect or reproduce this edition."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
output=root/'dist/atelier/workshop.zip'
inputs=[root/'package.json',root/'fold.mjs',root/'typeset.py']
for folder in ['dist','kiln','measurements']:
    for f in (root/folder).rglob('*'):
        if not f.is_file() or f==output or f.suffix in {'.pyc','.tmp'}: continue
        if any(s.startswith('.') for s in f.relative_to(root).parts):continue
        inputs.append(f)
with ZipFile(output,'w',ZIP_DEFLATED,compresslevel=8) as archive:
    for f in sorted(inputs):
        archive.write(f,f.relative_to(root))
    archive.write(root/'kiln/README.md','README.md')
with ZipFile(output) as archive:
    assert archive.testzip() is None
    print(len(archive.namelist()),'files,',output.stat().st_size,'bytes')
