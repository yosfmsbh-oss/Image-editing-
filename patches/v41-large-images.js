/* V41: downsample oversized imports to existing editor resolution. */
(function(){
 const original=bindImageV37;
 bindImageV37=function(im,file){
  if(!file||file.size<2*1024*1024||typeof createImageBitmap!=='function'){original(im,file);return;}
  (async()=>{
   let bitmap,c;
   try{
    bitmap=await createImageBitmap(file);
    const scale=Math.min(1,4096/Math.max(bitmap.width,bitmap.height));
    if(scale===1){bitmap.close();bitmap=null;original(im,file);return;}
    c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));
    c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();bitmap=null;
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
    if(!blob)throw Error('Image resize failed');
    original(im,blob);
   }catch(e){original(im,file)}
   finally{if(bitmap)bitmap.close();if(c){c.width=1;c.height=1}}
  })();
 };
})();
