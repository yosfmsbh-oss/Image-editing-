from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
def replace(old,new):
    global s
    assert old in s, old
    s=s.replace(old,new)
replace("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js","vendor/ocr/tesseract.min.js")
replace("Tesseract.createWorker(['ara','eng'])","Tesseract.createWorker(['ara','eng'],1,{workerPath:new URL('vendor/ocr/worker.min.js',location.href).href,corePath:new URL('vendor/ocr/',location.href).href,langPath:new URL('vendor/ocr/',location.href).href.replace(/\\/$/,''),workerBlobURL:false})")
replace("try{await readHindi(pic)}catch(e){}","/* Persian OCR disabled by request. */")
replace("أول مرة تحتاج وقتًا واتصالًا بالإنترنت.","تعمل القراءة محليًا دون اتصال.")
start=s.index("(async()=>{",s.index("/* digits are always drawn in Amiri"))
end=s.index("})();",start)+len("})();")
s=s[:start]+"""(async()=>{
  try{
    for(const [weight,file] of [['400','Amiri-Regular.ttf'],['700','Amiri-Bold.ttf']]){
      for(const [name,range] of [['AmiriDigits','U+30-39,U+660-669,U+6F0-6F9'],['AmiriHindi','U+660-669,U+6F0-6F9']]){
        const f=new FontFace(name,'url(vendor/fonts/'+file+')',{weight,unicodeRange:range});
        document.fonts.add(f);await f.load();
      }
    }
    render();
  }catch(e){console.warn('Local digit font unavailable',e);}
})();"""+s[end:]
# Load optional remote fonts asynchronously so they cannot block editor startup.
import re
s,n=re.subn(r'<link (href="https://fonts\.googleapis\.com/[^"]+") rel="stylesheet">',lambda m: '<link '+m.group(1)+' rel="stylesheet" media="print" onload="this.media=&#39;all&#39;">',s,count=1)
assert n, "remote font stylesheet missing"
p.write_text(s)
