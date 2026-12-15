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
# Give worker initialization and recognition a bounded lifetime, and surface errors.
replace("let reader=null;", """let reader=null;
async function localReader(){
  let timer,expired=false,rejectFailure;
  const failure=new Promise((_,reject)=>{rejectFailure=reject});
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('OCR_INIT_TIMEOUT')),45000)});
  const root=new URL('vendor/ocr/',location.href).href;
  const urls=[];
  let workerPath=root+'worker.min.js',corePath=root;
  // Android worker requests may bypass WebView asset interception.
  // Supply packaged bytes through the restricted native bridge instead.
  if(window.Android&&typeof Android.readOcrAsset==='function'){
    const files=['worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm','ara.traineddata.gz','eng.traineddata.gz'];
    const map={};
    try{
      for(const name of files){
        const encoded=Android.readOcrAsset(name);
        if(!encoded)throw new Error('Missing OCR asset: '+name);
        const raw=atob(encoded),bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        const url=URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.js')?'application/javascript':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}));
        map[name]=url;urls.push(url);
      }
      const bootstrap='const assets='+JSON.stringify(map)+';const resolveAsset=u=>{const s=typeof u==="string"?u:u.url;return assets[s.split("?")[0].split("/").pop()]||u};const originalFetch=self.fetch.bind(self);self.fetch=(u,o)=>originalFetch(resolveAsset(u),o);const originalImport=self.importScripts.bind(self);self.importScripts=(...a)=>originalImport(...a.map(resolveAsset));self.importScripts(assets["worker.min.js"]);';
      workerPath=URL.createObjectURL(new Blob([bootstrap],{type:'application/javascript'}));urls.push(workerPath);
      corePath=root+'tesseract-core-lstm.wasm.js';
    }catch(e){for(const u of urls)URL.revokeObjectURL(u);clearTimeout(timer);throw e}
  }
  const job=Tesseract.createWorker(['ara','eng'],1,{
    workerPath,corePath,langPath:root.replace(/\\/$/,''),workerBlobURL:false,
    cacheMethod:'none',
    logger:m=>{if(!expired&&m.status)sayOcr('جارٍ تجهيز قارئ النصوص… '+Math.round((m.progress||0)*100)+'%')},
    errorHandler:e=>rejectFailure(new Error(String(e)))
  }).then(w=>{if(expired){w.terminate();throw new Error('OCR_INIT_EXPIRED')}return w});
  try{return await Promise.race([job,failure,deadline])}
  catch(e){expired=true;throw e}
  finally{clearTimeout(timer);expired=true;for(const u of urls)URL.revokeObjectURL(u)}
}
async function boundedOCR(task,ms){
  let timer;
  try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('OCR_TIMEOUT')),ms)})])}
  finally{clearTimeout(timer)}
}""")
# Replace the already-localized worker expression without depending on Python escape spelling.
start_worker=s.index("w=reader||(reader=await Tesseract.createWorker(")
end_worker=s.index("\n",start_worker)
s=s[:start_worker]+"w=reader||(reader=await localReader());"+s[end_worker:]
replace("await loadScript('vendor/ocr/tesseract.min.js')","await boundedOCR(loadScript('vendor/ocr/tesseract.min.js'),15000)")
replace("await readAll(w,pic,(i,n)=>sayOcr('جارٍ قراءة النص… ('+i+'/'+n+')'))","await boundedOCR(readAll(w,pic,(i,n)=>sayOcr('جارٍ قراءة النص… ('+i+'/'+n+')')),90000)")
replace("if(w){w.terminate();reader=null}sayOcr('تعذّرت القراءة. تأكد من اتصال الإنترنت وحاول مرة أخرى.')","if(w){w.terminate();reader=null}console.error('Local OCR failed',e);sayOcr('تعذّرت القراءة المحلية. أعد المحاولة. '+(String(e).includes('TIMEOUT')?'انتهت مهلة القارئ.':''))")
replace("sayOcr('جارٍ قراءة الأرقام الهندية…');","/* No separate Persian model. */")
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
