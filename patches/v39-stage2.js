/* V39 stage 2: native sharing; browser fallback. */
(function(){
 const share=$('shr'),originalShare=share.onclick,originalExport=$('b-save').onclick;
 $('b-save').onclick=async function(e){await originalExport.call(this,e);if(lastBlob&&window.Android&&typeof Android.shareImage==='function')share.hidden=false;};
 share.onclick=async function(e){
  if(!lastBlob)return;
  if(window.Android&&typeof Android.shareImage==='function'){
   try{
    const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(lastBlob)});
    if(Android.shareImage(lastName,lastBlob.type,data))return;
   }catch(err){console.warn('Native share failed',err)}
   alert('تعذرت مشاركة الصورة');return;
  }
  await originalShare.call(this,e);
 };
})();
