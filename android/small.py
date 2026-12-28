"""Prints small copies of the pictures as text, so that they can be read from the log of a build."""
import base64, io, os, sys
from PIL import Image

for path in sys.argv[1:]:
    if not os.path.getsize(path):
        continue
    picture = Image.open(path).convert('RGB')
    picture.thumbnail((400, 900))
    out = io.BytesIO()
    picture.save(out, 'JPEG', quality=70)
    print(f"PICTURE {os.path.basename(path)[:-4]} {base64.b64encode(out.getvalue()).decode()}")
