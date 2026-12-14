from pathlib import Path
import re, subprocess, sys
from html.parser import HTMLParser
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set()
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k=='id': self.ids.add(v)
p=Path(sys.argv[1]); s=p.read_text(); page=Page();page.feed(s)
for key in ('b-save','b-undo','b-redo','w-save','w-import','w-export','ocr','shr','w-file'):
    assert key in page.ids, key
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>',s)):
    q=Path('/tmp')/f'final-editor-{i}.js';q.write_text(script)
    subprocess.run(['node','--check',str(q)],check=True)
for name in ('ocr/tesseract.min.js','ocr/worker.min.js','ocr/ara.traineddata.gz','ocr/eng.traineddata.gz','fonts/Amiri-Regular.ttf','fonts/Amiri-Bold.ttf'):
    assert (p.parent/'vendor'/name).stat().st_size>0, name
assert not (p.parent/'vendor/ocr/fas.traineddata.gz').exists()
assert 'Android.shareImage' in s and 'Android.copyText' in s
print('Editor structure, JavaScript and offline asset checks passed')
