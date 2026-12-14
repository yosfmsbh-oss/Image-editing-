/* Choose image format only when saving. */
(function(){
 const save=$('b-save'),format=$('v37-format'),exportImage=save.onclick;
 format.hidden=true;format.style.display='none';
 const modal=document.createElement('dialog');modal.id='save-format-dialog';modal.dir='rtl';
 modal.style.cssText='width:min(340px,90vw);box-sizing:border-box;border:1px solid #888;border-radius:16px;padding:20px;background:Canvas;color:CanvasText;box-shadow:0 8px 32px #0005';
 const title=document.createElement('h3');title.id='save-format-title';title.textContent='اختر صيغة الصورة';modal.setAttribute('aria-labelledby',title.id);modal.append(title);
 const choices=[['image/png','PNG','جودة دون فقدان'],['image/jpeg','JPG','حجم أصغر'],['image/webp','WebP','جودة وحجم مناسب']];
 for(const [mime,label,desc] of choices){
  const b=document.createElement('button');b.type='button';b.dataset.mime=mime;b.textContent=label+' — '+desc;b.style.cssText='display:block;width:100%;margin:8px 0;padding:12px;text-align:right';
  b.onclick=async()=>{if(save.disabled||!base){modal.close();return}format.value=mime;modal.close();await exportImage.call(save);};modal.append(b);
 }
 const cancel=document.createElement('button');cancel.type='button';cancel.id='save-format-cancel';cancel.textContent='إلغاء';cancel.style.cssText='display:block;width:100%;margin-top:12px;padding:10px';cancel.onclick=()=>modal.close();modal.append(cancel);
 document.body.append(modal);
 save.onclick=()=>{if(!base||save.disabled||modal.open)return;modal.showModal();};
})();
