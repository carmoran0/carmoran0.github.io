"""Genera las miniaturas de fotos/ (120x120, recorte centrado) en fotos/mini/.

Solo crea las que faltan. Herramienta local: la web no depende de ella.
Uso: pip install pillow && python developer/fotos.py
"""
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent / 'fotos'
(RAIZ / 'mini').mkdir(exist_ok=True)
for foto in sorted(RAIZ.glob('*.jpg')):
    mini = RAIZ / 'mini' / foto.name
    if mini.exists():
        continue
    with Image.open(foto) as im:
        # Sin EXIF no se guarda nada más que los píxeles; transpose por si una foto futura trae orientación
        ImageOps.fit(ImageOps.exif_transpose(im).convert('RGB'), (120, 120)).save(mini, 'JPEG', quality=80)
    print(mini.name, mini.stat().st_size, 'bytes')
