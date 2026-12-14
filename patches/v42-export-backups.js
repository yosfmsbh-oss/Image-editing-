/* Advanced export settings and rolling local project backups. */
(function(){
 const modal=$('save-format-dialog'),save=$('b-save'),cancel=$('save-format-cancel');
 const title=$('save-format-title');title.textContent='حفظ الصورة';
 const fields=document.createElement('div');fields.style.cssText='display:grid;gap:10px';
 function field(label,node){const l=document.createElement('label');l.textContent=label;l.append(node);fields.append(l);return node}
 const name=field('اسم الصورة',document.createElement('input'));name.type='text';name.id='export-name';name.maxLength=120;
 const format=field('الصيغة',document.createElement('select'));format.id='export-mime';
 for(const [v,t] of [['image/png','PNG'],['image/jpeg','JPG'],['image/webp','WebP']])format.add(new Option(t,v));
 const quality=field('الجودة',document.createElement('input'));quality.type='range';quality.min='10';quality.max='100';quality.value='96';quality.id='export-quality';
 const qualityText=document.createElement('output');quality.after(qualityText);
 const resolution=field('دقة التصدير',document.createElement('select'));resolution.id='export-resolution';
 for(const [v,t] of [['1','الدقة الحالية 100%'],['0.75','75%'],['0.5','50%'],['0.25','25%']])resolution.add(new Option(t,v));
 const size=document.createElement('p');size.id='export-estimate';size.setAttribute('role','status');fields.append(size);
 const submit=document.createElement('button');submit.id='export-confirm';submit.type='button';submit.className='main';submit.textContent='حفظ الصورة';fields.append(submit);
 for(const b of modal.querySelectorAll('button[data-mime]'))b.remove();
 modal.insertBefore(fields,cancel);
 let seq=0,timer=0,cache=null,busy=false;
 function dims(){const k=Number(resolution.value);return [Math.max(1,Math.round(cv.width*k)),Math.max(1,Math.round(cv.height*k))]}
 function settings(){return [sig(),format.value,quality.value,resolution.value].join('|')}
 async function encode(){
  const [w,h]=dims(),c=document.createElement('canvas');c.width=w;c.height=h;
  try{const g=c.getContext('2d');if(format.value==='image/jpeg'){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
   render(false);try{g.drawImage(cv,0,0,w,h)}finally{render(true)}
   const type=format.value,q=Number(quality.value)/100;
   const b=await new Promise(r=>c.toBlob(r,type,q));if(!b||b.type!==type)throw Error('صيغة غير مدعومة');return b;
  }finally{c.width=1;c.height=1}
 }
 function refresh(){
  clearTimeout(timer);const token=++seq;cache=null;
  quality.disabled=format.value==='image/png';qualityText.textContent=quality.disabled?'PNG: دون فقدان':quality.value+'%';
  const [w,h]=dims();size.textContent=w+' × '+h+' بكسل — جارٍ حساب الحجم…';
  timer=setTimeout(async()=>{try{const key=settings(),blob=await encode();if(token!==seq||!modal.open||key!==settings())return;cache={key,blob};size.textContent=w+' × '+h+' بكسل — '+(blob.size/1024).toFixed(1)+' KB';}catch(e){if(token===seq)size.textContent='تعذر حساب الحجم';}},300);
 }
 for(const el of [format,quality,resolution])el.addEventListener('input',refresh);
 save.onclick=()=>{if(!base||save.disabled||busy||modal.open)return;name.value=$('w-name').value.trim()||'image-with-text';format.value=$('v37-format').value;modal.showModal();refresh()};
 modal.addEventListener('close',()=>{clearTimeout(timer);seq++;cache=null});
 submit.onclick=async()=>{
  if(busy||!base)return;
  const safe=name.value.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/\.(png|jpe?g|webp)$/i,'').trim();
  if(!safe||safe==='.'||safe==='..'){size.textContent='أدخل اسمًا صالحًا';return}
  busy=true;submit.disabled=true;save.disabled=true;clearTimeout(timer);seq++;
  try{
   await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))]);
   const blob=cache?.key===settings()?cache.blob:await encode();
   const ext=blob.type==='image/jpeg'?'jpg':blob.type==='image/webp'?'webp':'png';
   const filename=safe+'.'+ext;
   $('v37-format').value=blob.type;
   if(!await saveNativeV38(blob,filename)){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
   lastName=filename;lastBlob=blob;if(outputURL)URL.revokeObjectURL(outputURL);outputURL=URL.createObjectURL(blob);
   $('out').src=outputURL;$('outbox').hidden=false;
   $('shr').hidden=!(window.Android&&typeof Android.shareImage==='function'||navigator.canShare?.({files:[new File([blob],filename,{type:blob.type})]}));
   modal.close();
  }catch(e){size.textContent='تعذر الحفظ: '+e.message}
  finally{busy=false;submit.disabled=false;save.disabled=!base;render(true)}
 };
 /* Keep previous saved revisions in a separate database, not mixed with projects. */
 const backupDB=new Promise((ok,no)=>{const q=indexedDB.open('text-on-image-backups',1);q.onupgradeneeded=()=>q.result.createObjectStore('revisions',{keyPath:'backupId'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});backupDB.catch(()=>{});
 async function backupTx(mode,fn){const d=await backupDB;return new Promise((ok,no)=>{const t=d.transaction('revisions',mode),r=fn(t.objectStore('revisions'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}
 async function backup(d){
  if(!d)return;
  const rev={...d,backupId:Date.now()+'-'+Math.random().toString(36).slice(2),backupDate:Date.now()};
  await backupTx('readwrite',s=>s.put(rev));
  const all=(await backupTx('readonly',s=>s.getAll())).sort((a,b)=>b.backupDate-a.backupDate);
  for(const item of all.slice(10))await backupTx('readwrite',s=>s.delete(item.backupId));
 }
 const oldSave=saveWork;let saving=false;
 saveWork=async function(asNew){if(saving)return;saving=true;try{if(base&&workId&&!asNew){const prev=await tx('readonly',s=>s.get(workId));try{await backup(prev)}catch(e){console.warn('Backup failed',e)}}await oldSave(asNew)}finally{saving=false}};
 const open=document.createElement('button');open.type='button';open.id='project-backups';open.textContent='النسخ الاحتياطية';$('w-list').before(open);
 const box=document.createElement('div');box.hidden=true;box.className='card';open.after(box);
 open.onclick=async()=>{box.hidden=!box.hidden;if(box.hidden)return;box.textContent='';try{
  const all=(await backupTx('readonly',s=>s.getAll())).sort((a,b)=>b.backupDate-a.backupDate);
  if(!all.length){box.textContent='لا توجد نسخ احتياطية بعد';return}
  for(const d of all){const row=document.createElement('div');row.className='row';const label=document.createElement('span');label.className='grow';label.textContent=d.name+' — '+new Date(d.backupDate).toLocaleString('ar-SA');row.append(label);
   const restore=document.createElement('button');restore.textContent='استعادة كنسخة';restore.onclick=async()=>{if(unsaved()&&!sure(restore,'يوجد تعديل غير محفوظ، تابع؟'))return;try{await unpack(d);workId=null;await saveWork(true);say('تمت استعادة النسخة')}catch(e){say('تعذرت الاستعادة')}};row.append(restore);
   const download=document.createElement('button');download.textContent='تصدير';download.onclick=async()=>{try{const blob=new Blob([JSON.stringify(d)],{type:'application/json'}),filename='backup-'+d.backupDate+'.json';if(!await saveNativeV38(blob,filename)){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}}catch(e){say('تعذر تصدير النسخة')}};row.append(download);box.append(row);
  }
 }catch(e){box.textContent='تعذر فتح النسخ الاحتياطية'}};
})();
