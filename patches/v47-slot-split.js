/* V47: reserve real layout space for information entry, never overlay the image. */
(function(){
 const panel=$('slots'),stage=$('stage'),app=document.querySelector('main.app'),head=panel.querySelector('.slot-panel-head');
 if(!panel||!stage||!app||!head)return;
 app.append(panel);
 const fold=document.createElement('button');fold.type='button';fold.id='slot-fold';fold.textContent='طي';fold.setAttribute('aria-expanded','true');
 head.insertBefore(fold,head.lastElementChild);
 fold.onclick=()=>{const folded=panel.classList.toggle('folded');fold.textContent=folded?'توسيع':'طي';fold.setAttribute('aria-expanded',String(!folded));if(folded&&panel.contains(document.activeElement)&&document.activeElement!==fold)document.activeElement.blur()};
 const style=document.createElement('style');style.id='v47-slot-split';style.textContent=`
main.app:has(#slots:not([hidden])){gap:5px}
main.app #slots{position:relative;inset:auto;z-index:auto;flex:0 1 auto;width:100%;max-width:none;margin:0;min-height:0;max-height:38%;overflow:auto;scroll-padding-block:56px 64px}
main.app:has(#slots:not([hidden])) .stage.card{padding:4px!important;min-height:64px;flex:1 1 0;display:flex;align-items:center;justify-content:center;overflow:auto;position:relative}
main.app:has(#slots:not([hidden])) .stage canvas:not([hidden]){display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;flex:0 1 auto}
main.app #slots.folded{flex:0 0 auto;max-height:none;padding:4px 8px;overflow:hidden}
#slots.folded>:not(.slot-panel-head){display:none!important}
#slots.folded .slot-panel-head{position:static;border:0;padding:0}
#slots .slot-panel-head strong{flex:1;min-width:0}
#slots .slot-panel-head button{min-height:36px;padding:4px 10px}
@media(max-height:480px){main.app #slots:not(.folded){max-height:34%}main.app:has(#slots:not([hidden])) .stage.card{min-height:42px}}
`;document.head.append(style);
})();
