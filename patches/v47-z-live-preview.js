/* V47: all live editing controls share space with the preview, never overlay it. */
(function(){
 const app=document.querySelector('main.app'),stage=$('stage'),sheet=$('sheet'),tools=app?.querySelector('.tools');
 if(!app||!stage||!sheet||!tools)return;
 const style=document.createElement('style');style.id='v47-live-preview';style.textContent=`
main.app{min-height:0;gap:5px}
main.app .top{flex:0 0 auto}
main.app .tools{flex:0 1 auto;min-height:0;max-height:16%;overflow:auto}
main.app .stage.card{position:relative;inset:auto;flex:1 1 0;min-height:48px;padding:4px!important;display:flex;align-items:center;justify-content:center;overflow:auto}
main.app .stage canvas:not([hidden]){width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;flex:0 1 auto}
main.app #sheet:not([hidden]){position:relative;inset:auto;flex:0 1 auto;min-height:0;max-height:35%;margin:0;overflow:auto;overscroll-behavior:contain}
main.app #sheet.min:not([hidden]){flex:0 0 auto;max-height:54px}
main.app #slots:not([hidden]):not(.folded){max-height:35%}
main.app .tools.preview-folded>:not(.preview-tools-toggle){display:none!important}
main.app .tools.preview-folded{flex:0 0 auto;max-height:none;padding:2px 6px}
.preview-tools-toggle{min-height:36px;padding:4px 9px;flex:0 0 auto}
@media(max-height:480px){main.app .tools{max-height:15%}main.app #sheet:not([hidden]):not(.min),main.app #slots:not([hidden]):not(.folded){max-height:30%}main.app .stage.card{min-height:36px}}
`;document.head.append(style);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='preview-tools-toggle';toggle.id='preview-tools-toggle';toggle.textContent='طي الأدوات';toggle.setAttribute('aria-expanded','true');toggle.onclick=()=>{const v=tools.classList.toggle('preview-folded');toggle.textContent=v?'عرض الأدوات':'طي الأدوات';toggle.setAttribute('aria-expanded',String(!v))};tools.prepend(toggle);
 const fit=()=>{if(!stage.clientHeight)return;const canvas=$('cv');if(!canvas||canvas.hidden)return;canvas.style.maxHeight=Math.max(1,stage.clientHeight-10)+'px'};
 if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);window.addEventListener('resize',fit);new MutationObserver(fit).observe($('cv'),{attributes:true,attributeFilter:['hidden','width','height']});fit();
})();
