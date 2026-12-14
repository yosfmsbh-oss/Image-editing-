/* V39 stage 4: bound history and preserve project settings in dirty checks. */
(function(){
 const originalPush=hpush;
 hpush=function(){
  originalPush();
  if(H.a.length>30){const count=H.a.length-30;H.a.splice(0,count);H.i=Math.max(0,H.i-count);hui();}
 };
 const oldClone=hclone;
 // History snapshots retain immutable image references rather than re-encoding bitmaps.
 const oldGo=hgo;
 hgo=function(delta){
  if(H.busy||!base)return;
  oldGo(delta);
  hui();
 };
 document.addEventListener('pointerup',()=>{if(base&&!H.busy)hpush();});
 document.addEventListener('change',()=>{if(base&&!H.busy)hpush();});
})();
