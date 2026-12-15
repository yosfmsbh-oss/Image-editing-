const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:430,height:900},acceptDownloads:true});
 const errors=[], results=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.dismiss());
 await page.addInitScript(()=>{window.nativeCalls=[];window.Android={save:(...a)=>{nativeCalls.push(['save',a[0],a[1],a[2].length]);return true},shareImage:(...a)=>{nativeCalls.push(['share',a[0]]);return true},copyText:t=>{nativeCalls.push(['copy',t]);return true}}});
 await page.goto('http://127.0.0.1:8765/index.html');
 const run=async(name,fn)=>{try{await fn();results.push({name,pass:true});console.log('PASS',name)}catch(e){results.push({name,pass:false,error:e.message});console.error('FAIL',name,e.message)}};
 const click=async(id)=>{const b=page.locator('#'+id);assert(await b.isEnabled(),id+' disabled');await b.evaluate(el=>el.click());};
 const state=()=>page.evaluate(()=>({count:layers.length,selected:sel,text:cur()?.t,bold:cur()?.bold,size:cur()?.size,x:cur()?.x,y:cur()?.y,color:cur()?.color,hasBase:!!base}));
 const fixture=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=320;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,640,320);x.fillStyle='black';x.font='64px Arial';x.fillText('HELLO 123',25,125);return c.toDataURL().split(',')[1]});
 const upload=async(id)=>page.locator('#'+id).setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
 await run('pick / background',async()=>{await click('pick');await upload('file');await page.waitForFunction(()=>!!base);assert((await state()).hasBase)});
 await run('add text',async()=>{const n=(await state()).count;await click('b-text');assert.equal((await state()).count,n+1);await page.locator('#txt').fill('TEST 123');assert.equal((await state()).text,'TEST 123')});
 await run('bold',async()=>{const b=(await state()).bold;await click('bold');assert.notEqual((await state()).bold,b)});
 await run('size plus/minus',async()=>{const b=(await state()).size;await click('sp');assert((await state()).size>b);await click('sm');assert.equal((await state()).size,b)});
 await run('color swatches',async()=>{for(const b of await page.locator('#swatches button').all()){const c=await b.getAttribute('data-c');await b.evaluate(e=>e.click());assert.equal((await state()).color,c)}});
 await run('text tabs',async()=>{for(const b of await page.locator('#s-text .tabs button').all())await b.evaluate(e=>e.click())});
 await run('center / zoom reset / minimize',async()=>{await click('center');assert.equal((await state()).x,320);assert(await page.locator('#zreset').isDisabled());await page.locator('#zoom').evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});assert.equal(await page.evaluate(()=>view.z),2);await click('zreset');assert.equal(await page.evaluate(()=>view.z),1);assert(await page.locator('#zreset').isDisabled());const minimized=await page.locator('#sheet').evaluate(el=>el.classList.contains('min'));await click('sheetmin');assert.notEqual(await page.locator('#sheet').evaluate(el=>el.classList.contains('min')),minimized);await click('sheetmin');assert.equal(await page.locator('#sheet').evaluate(el=>el.classList.contains('min')),minimized)});
 await run('undo redo',async()=>{await page.evaluate(()=>hpush());const n=(await state()).count;await click('b-text');await page.evaluate(()=>hpush());await click('b-undo');assert.equal((await state()).count,n);await click('b-redo');assert.equal((await state()).count,n+1)});
 await run('add image / layer order / delete',async()=>{const n=(await state()).count;await click('b-img');await upload('imgfile');await page.waitForFunction(n=>layers.length===n+1,n);await click('back');await click('front');await click('del');assert.equal((await state()).count,n)});
 await run('barcode and logo',async()=>{const n=(await state()).count;await click('b-bc');await page.waitForFunction(n=>layers.length===n+1,n);await click('logobtn');await upload('logo');await page.waitForFunction(()=>!!cur()?.bc?.logo);await click('logodel');assert(!await page.evaluate(()=>cur()?.bc?.logo))});
 await run('advanced export and share bridge',async()=>{assert(!await page.locator('#v37-format').isVisible());await click('b-save');assert(await page.locator('#save-format-dialog').isVisible());await click('save-format-cancel');assert(!await page.locator('#save-format-dialog').isVisible());for(const [mime,ext] of [['image/png','.png'],['image/jpeg','.jpg'],['image/webp','.webp']]){const n=await page.evaluate(()=>nativeCalls.length);await click('b-save');await page.locator('#export-name').fill('test-export');await page.locator('#export-mime').selectOption(mime);await page.locator('#export-resolution').selectOption('0.5');assert.equal(await page.locator('#export-quality').isDisabled(),mime==='image/png');await page.waitForFunction(()=>document.getElementById('export-estimate').textContent.includes('KB'));await click('export-confirm');await page.waitForFunction(({mime,ext,n})=>nativeCalls.slice(n).some(x=>x[0]==='save'&&x[2]===mime&&x[1]==='test-export'+ext),{mime,ext,n});await page.waitForFunction(()=>!document.getElementById('b-save').disabled);assert(!await page.locator('#save-format-dialog').isVisible());}await click('shr');await page.waitForFunction(()=>nativeCalls.some(x=>x[0]==='share'));await click('outclose')});
 await run('works save and copy',async()=>{await click('b-works');await page.locator('#w-name').fill('Test project');await click('w-save');await page.waitForFunction(()=>!!workId);await click('w-copy');await page.waitForFunction(async()=> (await tx('readonly',s=>s.getAll())).filter(d=>d.name==='Test project').length>=2)});
 await run('project revision backup',async()=>{await click('w-save');await page.waitForFunction(()=>document.getElementById('w-msg').textContent.includes('تم الحفظ'));await click('project-backups');await page.getByText('استعادة كنسخة',{exact:true}).first().waitFor({state:'visible'});await click('project-backups')});
 await run('project export/import',async()=>{await click('w-export');await page.waitForFunction(()=>nativeCalls.some(x=>x[0]==='save'&&x[2]==='application/json'));const d=await page.evaluate(()=>JSON.stringify(pack()));await click('w-import');await page.locator('#w-file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(d)});await page.waitForFunction(()=>document.getElementById('w-msg').textContent.includes('تم استيراد المشروع'));await click('w-close')});
 await run('slots save and next',async()=>{await click('slot-save');await click('slot-enter')});
 await run('responsive layout / dark mode / dialog',async()=>{
  for(const [width,height] of [[320,640],[360,800],[430,900],[823,384],[768,1024]]){
   await page.setViewportSize({width,height});
   for(const mode of ['light','dark']){
    await page.emulateMedia({colorScheme:mode});
    await page.waitForFunction(()=>document.documentElement.style.getPropertyValue('--usable-height')===Math.round(window.visualViewport?.height||innerHeight)+'px');
    const layout=await page.evaluate(()=>{const rect=id=>document.getElementById(id).getBoundingClientRect();const stage=rect('stage'),sheet=rect('sheet'),nav=document.querySelector('nav').getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>innerWidth+1,stage:stage.height,stageBottom:stage.bottom,sheetTop:sheet.top,sheetBottom:sheet.bottom,navTop:nav.top,sheetVisible:!document.getElementById('sheet').hidden,save:rect('b-save').width}});
    assert(!layout.overflow,'Horizontal overflow '+width+' '+mode);
    assert(layout.stage>=40,'Image area too small '+width+' '+mode);
    assert(layout.save>=43,'Save target too small');
    if(layout.sheetVisible){assert(layout.stageBottom<=layout.sheetTop+1,'Sheet overlaps image');assert(layout.sheetBottom<=layout.navTop+1,'Sheet overlaps navigation');}
    await click('b-save');assert(await page.locator('#save-format-dialog').isVisible());const box=await page.locator('#save-format-dialog').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'Dialog outside viewport');await click('save-format-cancel');
   }
  }
  await page.setViewportSize({width:430,height:900});await page.emulateMedia({colorScheme:'light'});
 });
 await run('OCR offline and copy',async()=>{await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')||route.request().url().startsWith('blob:')?route.continue():route.abort());await click('ocr');await page.waitForFunction(()=>!document.getElementById('ocr').disabled,{},{timeout:160000});assert(await page.evaluate(()=>found.some(f=>/HELLO|123/i.test(f.t))),'No expected OCR result');await page.getByRole('button',{name:'نسخ الكل',exact:true}).evaluate(e=>e.click());await page.waitForFunction(()=>nativeCalls.some(x=>x[0]==='copy'))});
 await run('OCR initialization failure releases button and allows retry',async()=>{await page.evaluate(async()=>{if(reader){await reader.terminate();reader=null;}window.__ocrCreateWorker=Tesseract.createWorker;Tesseract.createWorker=(_langs,_oem,options)=>{queueMicrotask(()=>options.errorHandler('test worker failure'));return new Promise(()=>{})}});try{await click('ocr');await page.waitForFunction(()=>!document.getElementById('ocr').disabled&&document.getElementById('ocrmsg').textContent.includes('تعذّرت القراءة المحلية'),{},{timeout:10000});}finally{await page.evaluate(()=>{Tesseract.createWorker=window.__ocrCreateWorker;delete window.__ocrCreateWorker})}});
 console.log(JSON.stringify({results,errors},null,2));await browser.close();if(errors.length||results.some(r=>!r.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
