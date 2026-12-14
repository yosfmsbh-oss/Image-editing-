/* V39 stage 3: project import/export safeguards. */
(function(){
 const originalPack=pack;
 pack=function(){const d=originalPack();d.name=String(d.name||'عمل بدون اسم').slice(0,500);return d;};
 const originalUnpack=unpack;
 unpack=async function(d){
  if(!d||typeof d.name!=='string'||d.name.length>500)throw Error('invalid project name');
  let bytes=0;
  for(const x of [d.base,...(Array.isArray(d.layers)?d.layers.flatMap(l=>l?[l.im,l.bc&&l.bc.logo]:[]):[])]){
   if(typeof x==='string')bytes+=x.length;
   if(bytes>100*1024*1024)throw Error('project too large');
  }
  await originalUnpack(d);
  H.a=[];H.i=-1;H.last='';hpush();ui2();
 };
 const input=$('w-file');
 input.onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>100*1024*1024)throw Error('حجم المشروع يتجاوز الحد المسموح');const d=JSON.parse(await f.text());await unpack(d);workId=null;ui2();say('تم استيراد المشروع');}
  catch(err){say('تعذر استيراد المشروع: '+(err.message||'ملف غير صالح'));}
 };
 const btn=$('w-export'),old=btn.onclick;
 btn.onclick=async function(e){if(btn.disabled||!base)return;btn.disabled=true;try{await old.call(this,e)}finally{btn.disabled=!base}};
})();
