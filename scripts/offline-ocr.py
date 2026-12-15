from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
def replace(old,new):
    global s
    assert old in s, old
    s=s.replace(old,new)
# Restore network-loaded Tesseract, with bounded initialization.
replace("let reader=null;", """let reader=null;
async function onlineReader(){
  let timer,expired=false,rejectFailure;
  const failure=new Promise((_,reject)=>{rejectFailure=reject});
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('OCR_INIT_TIMEOUT')),90000)});
  try{
    const job=Tesseract.createWorker(['ara','eng'],1,{
      workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
      corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
      langPath:'https://tessdata.projectnaptha.com/4.0.0_fast',
      workerBlobURL:true,
      logger:m=>{if(!expired&&m.status)sayOcr('جارٍ تجهيز قارئ النصوص… '+Math.round((m.progress||0)*100)+'%')},
      errorHandler:e=>rejectFailure(new Error(String(e)))
    }).then(w=>{if(expired){w.terminate();throw new Error('OCR_INIT_EXPIRED')}return w});
    return await Promise.race([job,failure,deadline])
  }finally{clearTimeout(timer);expired=true}
}
async function boundedOCR(task,ms){
  let timer;
  try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('OCR_TIMEOUT')),ms)})])}
  finally{clearTimeout(timer)}
}""")
replace("w=reader||(reader=await Tesseract.createWorker(['ara','eng']));","w=reader||(reader=await onlineReader());")
replace("await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js')","await boundedOCR(loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'),30000)")
replace("await readAll(w,pic,(i,n)=>sayOcr('جارٍ قراءة النص… ('+i+'/'+n+')'))","await boundedOCR(readAll(w,pic,(i,n)=>sayOcr('جارٍ قراءة النص… ('+i+'/'+n+')')),120000)")
replace("if(w){w.terminate();reader=null}sayOcr('تعذّرت القراءة. تأكد من اتصال الإنترنت وحاول مرة أخرى.')","if(w){w.terminate();reader=null}console.warn('OCR failed',e);sayOcr('تعذّرت القراءة. تأكد من اتصال الإنترنت وأعد المحاولة.')")
replace("sayOcr('جارٍ قراءة الأرقام الهندية…');","/* No separate Persian model. */")
replace("try{await readHindi(pic)}catch(e){}","/* Persian OCR disabled by request. */")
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
