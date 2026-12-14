/* V40: responsive layout and accessible controls, retaining editor behavior. */
(function(){
const style=document.createElement('style');style.id='v40-responsive';
style.textContent=`
:root{color-scheme:light dark;--nav-h:64px}
:root[data-theme="light"]{color-scheme:light}
:root[data-theme="dark"]{color-scheme:dark}
html,body{width:100%;max-width:100%;overscroll-behavior:none}
main.app{height:calc(var(--usable-height,100dvh) - env(safe-area-inset-top,0px));width:100%;max-width:900px;padding:6px 10px calc(var(--nav-h) + env(safe-area-inset-bottom,0px));gap:8px;min-width:0}
main.app>*{min-width:0}
.top{display:grid;grid-template-columns:30px minmax(0,1fr) 44px 44px 48px;gap:5px;align-items:center}
.top h1{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.logo{width:30px;height:30px}
#b-save,#b-undo,#b-redo{width:100%;min-width:0;min-height:44px;padding:0;border-radius:12px}
.tools{max-height:26dvh;overflow:auto;min-height:0;align-items:center;gap:6px;padding:3px 0;flex-shrink:1}
.tools #chips{flex:1 1 120px!important;min-width:0;max-width:100%}
.tools .sz{flex:1 1 150px;min-width:0}
.tools .sz input{min-width:0}
.tools #del,.tools #ocr,#zreset{min-width:44px;min-height:44px}
.tools #ocrlist{max-height:48px;min-width:0}
.stage.card{flex:1 1 0;min-height:72px;overflow:auto;overscroll-behavior:contain;place-items:start center;align-content:start;padding:4px!important}
.stage canvas{width:100%;height:auto;max-width:100%;max-height:none;display:block}
.stage .empty{align-self:start;max-height:none;min-height:100%;align-content:center;justify-items:center}
main.app:has(#sheet:not([hidden]):not(.min)) .stage{padding-bottom:4px}
#sheet{position:relative;inset:auto;margin:0;max-width:none;max-height:35%;min-height:0;width:100%;flex:0 1 auto;overflow:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:16px;padding:8px;box-shadow:none;gap:8px}
#sheet.min{flex:0 0 auto;max-height:54px;padding:4px 8px}
.shead{top:-8px;padding:2px 0;min-width:0}
.shead button,#sheetmin{min-height:44px;min-width:44px}
#sheet.min #sheetmin{transform:rotate(180deg)}
#sheet .row>*{max-width:100%}
#sheet .row .grow{min-width:0}
#sheet .tabs{display:flex;gap:4px;overflow:auto}
#sheet .tabs button{min-width:44px;min-height:44px}
#sheet textarea{max-width:100%;min-height:60px}
#sheet button.sw{width:44px;height:44px;min-height:44px}
#sheet input[type=color]{width:44px;height:44px;flex-shrink:0}
#sheet input[type=range]{min-width:0}
#sheet .panel{min-width:0}
#sheet .shead+div:not([id]){flex-wrap:wrap!important;min-width:0}
#sheet .shead+div:not([id]) button{min-height:40px;padding:6px 9px}
#sheet .shead+div:not([id]) select{width:auto;max-width:100%}
nav{height:calc(var(--nav-h) + env(safe-area-inset-bottom,0px));padding:4px 8px calc(4px + env(safe-area-inset-bottom,0px));gap:4px;align-items:center}
nav button{min-height:48px;min-width:44px;gap:2px;font-size:.72rem;line-height:1.2}
nav button b{height:22px}
nav button b svg{width:22px;height:22px}
#slots{bottom:calc(var(--nav-h) + env(safe-area-inset-bottom,0px));max-height:40dvh;max-width:min(520px,calc(100% - 16px));z-index:8;overscroll-behavior:contain}
main.app:has(~#slots:not([hidden])) .stage{padding-bottom:40dvh!important}
#works,#outbox{overscroll-behavior:contain;max-height:var(--usable-height,100dvh);padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}
.work{min-width:0;flex-wrap:wrap}.work span{overflow-wrap:anywhere;min-width:80px}
#outbox img{max-width:100%;height:auto;object-fit:contain}
#save-format-dialog{background:var(--panel)!important;color:var(--ink)!important;border-color:var(--line)!important;max-height:calc(var(--usable-height,100dvh) - 24px);overflow:auto}
#save-format-dialog::backdrop{background:rgba(0,0,0,.52)}
#save-format-dialog h3{margin:0 0 14px;text-align:center}
#save-format-dialog button{min-height:48px;border-radius:12px;background:var(--bg);color:var(--ink)}
#save-format-dialog button[data-mime]{text-align:start!important}
button.danger{color:#b42318}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) button.danger{color:#ff9189}}
:root[data-theme="dark"] button.danger{color:#ff9189}
@media(max-width:360px){main.app{padding-inline:6px;gap:5px}.top{grid-template-columns:24px minmax(0,1fr) 44px 44px 44px;gap:3px}.logo{width:24px;height:24px}.top h1{font-size:.8rem}#sheet{padding:6px}.tools{max-height:24dvh}nav{padding-inline:4px;gap:2px}nav button{font-size:.65rem}}
@media(max-height:480px){:root{--nav-h:54px}main.app{gap:4px}.tools{max-height:20dvh}#sheet{max-height:34%}.stage.card{min-height:48px}nav button{min-height:44px}nav button b{height:18px}nav button b svg{width:18px;height:18px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important}}
`;
document.head.append(style);
for(const b of document.querySelectorAll('nav button')){
 const label=document.createElement('span');label.textContent=b.getAttribute('aria-label')||'';b.append(label);
}
const sync=()=>{const h=window.visualViewport?.height||window.innerHeight;document.documentElement.style.setProperty('--usable-height',Math.round(h)+'px');};
sync();window.addEventListener('resize',sync);window.visualViewport?.addEventListener('resize',sync);
})();
