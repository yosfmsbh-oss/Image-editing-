/* V46: compact, readable information entry panel without hiding editing controls. */
(function(){
 const panel=$('slots'),toggle=$('slots-on');if(!panel||!toggle)return;
 const head=document.createElement('div');head.className='slot-panel-head';
 const title=document.createElement('strong');title.textContent='إدخال المعلومات';
 const close=document.createElement('button');close.type='button';close.textContent='إغلاق';close.onclick=()=>{toggle.checked=false;toggle.dispatchEvent(new Event('change',{bubbles:true}))};
 head.append(title,close);panel.prepend(head);
 const footer=$('slot-save').parentElement;footer.classList.add('slot-panel-footer');
 for(const [id,label] of [['slot-save','حفظ المواقع'],['slot-enter','التالي']]){const b=$(id);const t=document.createElement('span');t.textContent=label;b.append(t)}
 const style=document.createElement('style');style.textContent=`
#slots[hidden]{display:none!important}
#slots{box-sizing:border-box;bottom:calc(var(--nav-h) + env(safe-area-inset-bottom,0px) + 4px);max-height:min(48dvh,calc(var(--usable-height,100dvh) * .48));padding:8px;gap:8px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scroll-padding-block:52px 64px;background:var(--panel);border-radius:20px;grid-auto-rows:max-content;align-content:start}
#slots .slot-panel-head,#slots .slot-panel-footer{position:sticky;background:var(--panel);z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0}
#slots .slot-panel-head{top:-8px;border-bottom:1px solid var(--line)}
#slots .slot-panel-footer{bottom:-8px;border-top:1px solid var(--line)}
#slots .slot-panel-footer button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px}
#slots .cols,#slots .mixsel{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}
#slots .cols>div,#slots .sbox,#slots .sctl,#slots label{min-width:0}
#slots select,#slots textarea{width:100%;max-width:100%;min-width:0;box-sizing:border-box;font-size:14px;background:var(--bg);color:var(--ink);border:1px solid var(--line)}
#slots textarea{min-height:44px;scroll-margin-block:8px}
#slots .srow button,#slots .sctl button{min-width:40px;min-height:40px;padding:4px 9px}
#slots .srow,#slots .sctl>div{gap:4px}
#slots .sbox{padding-bottom:8px}
.tools{display:flex;align-content:center;justify-content:flex-start;gap:5px;padding:4px 6px}
.tools #ocrmsg:empty,.tools #ocrlist:empty{display:none}
.tools #ocrmsg{flex:1 0 100%;margin:0}
nav .glass-optics{display:none}
nav.optics-ready{background:var(--glass);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
@media(max-height:480px){#slots{max-height:43dvh}}
`;document.head.append(style);
 panel.addEventListener('focusin',e=>{if(e.target.matches('textarea,select'))requestAnimationFrame(()=>e.target.scrollIntoView({block:'nearest',inline:'nearest'}))});
})();
