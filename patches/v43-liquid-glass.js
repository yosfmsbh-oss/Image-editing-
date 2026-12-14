/* V43: Liquid Glass inspired visual theme for Android WebView. */
(function(){
 const style=document.createElement('style');style.id='v43-liquid-glass';
 style.textContent=`
:root{--bg:#e8edf5;--panel:#f8faff;--ink:#152035;--mute:#526078;--line:#b7c4d5;--acc:#1768d5;--accink:#fff;--glass:rgba(250,252,255,.76);--glass-edge:rgba(255,255,255,.88);--glass-button:rgba(255,255,255,.70);--glass-shadow:rgba(41,65,100,.15);--glass-glow:#fff;--glass-sky:#c8dafa;--glass-floor:#dce6ef}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#10141c;--panel:#202633;--ink:#f4f6fb;--mute:#b5c2d7;--line:#475267;--acc:#8abaff;--accink:#081a33;--glass:rgba(31,39,54,.82);--glass-edge:rgba(203,221,255,.24);--glass-button:rgba(103,125,159,.19);--glass-shadow:rgba(0,0,0,.32);--glass-glow:#495c7e;--glass-sky:#263752;--glass-floor:#151f30}}
:root[data-theme="dark"]{--bg:#10141c;--panel:#202633;--ink:#f4f6fb;--mute:#b5c2d7;--line:#475267;--acc:#8abaff;--accink:#081a33;--glass:rgba(31,39,54,.82);--glass-edge:rgba(203,221,255,.24);--glass-button:rgba(103,125,159,.19);--glass-shadow:rgba(0,0,0,.32);--glass-glow:#495c7e;--glass-sky:#263752;--glass-floor:#151f30}
body{background:radial-gradient(ellipse at 10% 0%,var(--glass-sky),transparent 55%),linear-gradient(150deg,var(--bg),var(--glass-floor));font-family:system-ui,sans-serif}
.top,.tools,#sheet,nav,#slots,#save-format-dialog,#works .card{background:var(--glass);border:1px solid var(--glass-edge);box-shadow:inset 0 1px 0 var(--glass-edge),0 4px 16px var(--glass-shadow);border-radius:22px}
@supports(backdrop-filter:blur(10px)){nav,#save-format-dialog,#slots{backdrop-filter:blur(12px) saturate(125%);-webkit-backdrop-filter:blur(12px) saturate(125%)}}
.top{padding:4px 7px;flex-shrink:0;gap:4px}
.top h1{font-weight:700;letter-spacing:-.02em}
.logo{background:linear-gradient(155deg,#75baff,#2666ce);color:white;box-shadow:inset 0 1px 1px #ffffff99,0 3px 8px var(--glass-shadow)}
.tools{padding:4px 7px}
#sheet{border-radius:24px;padding:9px}
#sheet .shead{background:var(--panel);border-radius:14px}
button:not(.sw){border-radius:17px;background:var(--glass-button);border:1px solid var(--glass-edge);box-shadow:inset 0 1px 0 var(--glass-edge);transition:background .16s ease,transform .12s ease}
button.main,#b-save:not(:disabled),#export-confirm{background:linear-gradient(155deg,#418ff1,#175bbb)!important;color:#fff!important;border:1px solid #ffffff55!important;box-shadow:inset 0 1px 0 #ffffff66,0 4px 10px var(--glass-shadow)}
button.on,#sheet .tabs button.on{background:var(--acc)!important;color:var(--accink)!important}
button:disabled{opacity:.48}
button.danger{color:#b42318}
nav{left:8px;right:8px;bottom:calc(3px + env(safe-area-inset-bottom,0px));height:calc(var(--nav-h) - 6px);padding:4px;gap:3px;max-width:700px;margin:auto;border-radius:26px}
nav button{background:transparent!important;border-color:transparent!important;box-shadow:none!important;min-width:0;border-radius:20px;color:var(--ink)}
nav button.on{background:var(--acc)!important;color:var(--accink)!important}
nav button span{font-weight:600}
.stage.card{background:color-mix(in srgb,var(--ink) 8%,var(--bg));border:1px solid var(--glass-edge);border-radius:20px}
.stage canvas{border-radius:10px}
input[type=text],select,textarea{background:var(--glass-button);border:1px solid var(--line);border-radius:13px;color:var(--ink)}
#sheet .tabs{border-top:0;background:var(--glass-button);border-radius:17px;padding:3px}
#sheet .tabs button{background:transparent;border-color:transparent;box-shadow:none;border-radius:14px}
#save-format-dialog{background:var(--glass)!important;color:var(--ink)!important;border-color:var(--glass-edge)!important;border-radius:28px!important;width:min(400px,92vw)!important;box-shadow:inset 0 1px 0 var(--glass-edge),0 12px 42px var(--glass-shadow)!important}
#save-format-dialog::backdrop{background:rgba(10,20,38,.48)}
#save-format-dialog h3{font-size:1.2rem;letter-spacing:-.02em}
#save-format-dialog button{border-radius:17px}
#export-estimate{background:var(--glass-button);padding:9px;border-radius:12px;margin:0;text-align:center}
#works,#outbox{background:var(--bg)}
#works>div{gap:10px}
#works .work{border-radius:20px}
#works .work img{border-radius:13px}
@media(max-width:360px){.top{padding:3px 4px;gap:3px}.tools{padding:3px 4px}nav{left:4px;right:4px}#sheet{padding:6px}}
@media(max-height:480px){nav{border-radius:20px}nav button{min-height:40px}.top{padding-block:2px}}
@media(prefers-reduced-motion:reduce){button{transition:none!important}}
`;
 style.textContent+=`
:root{--glass:rgba(255,255,255,.23);--glass-edge:rgba(255,255,255,.85);--glass-button:rgba(255,255,255,.24);--glass-sky:#e8e9ec;--glass-floor:#f4f4f6;--glass-shadow:rgba(0,0,0,.13)}
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--glass:rgba(24,24,26,.38);--glass-edge:rgba(255,255,255,.27);--glass-button:rgba(255,255,255,.08);--glass-sky:#29292d;--glass-floor:#101012}}
:root[data-theme="dark"]{--glass:rgba(24,24,26,.38);--glass-edge:rgba(255,255,255,.27);--glass-button:rgba(255,255,255,.08);--glass-sky:#29292d;--glass-floor:#101012}
.top,.tools,#sheet,nav,#slots,#save-format-dialog{box-shadow:inset 0 1px 1px rgba(255,255,255,.7),inset 0 -1px 2px rgba(255,255,255,.15),0 5px 18px var(--glass-shadow)}
.top,.tools,#sheet{background:var(--glass)}
.top{border-radius:28px}.tools{border-radius:25px}
.logo,button.main,#b-save:not(:disabled),#export-confirm{background:var(--glass-button)!important;color:var(--ink)!important;border-color:var(--glass-edge)!important}
button.on,#sheet .tabs button.on,nav button.on{background:var(--glass-button)!important;color:var(--acc)!important}
nav{isolation:isolate;overflow:hidden;border-radius:999px;background:var(--glass);backdrop-filter:blur(5px) saturate(145%);-webkit-backdrop-filter:blur(5px) saturate(145%)}
nav button{position:relative;z-index:1;border-radius:999px;transition:transform .26s cubic-bezier(.2,1.7,.4,1),background .18s ease}
nav button:active,button:not(.sw):active{transform:scale(.94)}
nav .glass-optics{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit}
nav.optics-ready{background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none}
#sheet .shead{background:var(--glass-button)}
#save-format-dialog{backdrop-filter:blur(16px) saturate(145%);-webkit-backdrop-filter:blur(16px) saturate(145%)}
@media(prefers-reduced-motion:reduce){nav button,button{transition:none!important}nav button:active,button:not(.sw):active{transform:none}}
`;
 document.head.append(style);
 document.documentElement.dataset.design='liquid-glass';
 const theme=document.createElement('button');theme.type='button';theme.id='glass-theme';theme.textContent='المظهر: تلقائي';theme.setAttribute('aria-label','تغيير مظهر التطبيق');
 const modes=['auto','light','dark'],names={auto:'تلقائي',light:'فاتح',dark:'داكن'};
 let mode='auto';try{const v=localStorage.getItem('glass-theme');if(modes.includes(v))mode=v}catch(e){}
 function apply(){if(mode==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=mode;theme.textContent='المظهر: '+names[mode];try{localStorage.setItem('glass-theme',mode)}catch(e){}}
 theme.onclick=()=>{mode=modes[(modes.indexOf(mode)+1)%modes.length];apply()};
 $('w-list').before(theme);apply();
})();
