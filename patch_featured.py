from pathlib import Path
path = Path('index.html')
text = path.read_text(encoding='utf-8')
text = text.replace('<div class="box">', '<div class="box swiper-slide">')
path.write_text(text, encoding='utf-8')
print('patched')
