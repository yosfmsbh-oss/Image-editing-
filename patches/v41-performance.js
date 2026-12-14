/* V41: release idle OCR worker and preview resources; preserve editing quality. */
(function(){
 let idleTimer=0,ocrBusy=false;
 const ocr=$('ocr'),read=ocr.onclick;
 async function releaseReader(){
  if(ocrBusy||!reader)return;
  const worker=reader;reader=null;
  try{await worker.terminate()}catch(e){console.warn('OCR cleanup',e)}
 }
 function scheduleRelease(){clearTimeout(idleTimer);idleTimer=setTimeout(releaseReader,60000)}
 ocr.onclick=async function(e){
  if(ocrBusy)return;
  clearTimeout(idleTimer);ocrBusy=true;
  try{await read.call(this,e)}finally{ocrBusy=false;scheduleRelease()}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!ocrBusy){clearTimeout(idleTimer);void releaseReader()}});
 const close=$('outclose'),oldClose=close.onclick;
 close.onclick=function(e){oldClose.call(this,e);if(outputURL){URL.revokeObjectURL(outputURL);outputURL=null;}$('out').removeAttribute('src');lastBlob=null;};
 const originalHistory=hpush;
 hpush=function(){
  originalHistory();
  while(H.a.length>2&&historyBytesV37(H.a)>96*1024*1024){H.a.shift();H.i=Math.max(0,H.i-1)}
  hui();
 };
})();
