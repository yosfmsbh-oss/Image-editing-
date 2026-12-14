/* V39 stage 1: recovery and dirty state; loaded after V38 editor. */
(function(){
  const originalUnsaved = unsaved;
  let savedSettings = JSON.stringify([$('w-name').value,slotsData()]);
  const settingsSignature=()=>JSON.stringify([$('w-name').value,slotsData()]);
  const originalSave=saveWork;
  saveWork=async function(asNew){
    const stamp=settingsSignature();
    await originalSave(asNew);
    if($('w-msg').textContent==='تم الحفظ ✓')savedSettings=stamp;
  };
  const originalUnpack=unpack;
  unpack=async function(d){await originalUnpack(d);savedSettings=settingsSignature();};
  const isDirty=()=>Boolean(base&&(originalUnsaved()||settingsSignature()!==savedSettings));
  let pending=false,last='';
  async function recover(){
    if(!base||pending||H.busy||!isDirty())return;
    const stamp=JSON.stringify([sig(),settingsSignature()]);
    if(stamp===last)return;
    pending=true;
    try{await tx('readwrite',s=>s.put({...pack(),id:'__v37_recovery__'}));last=stamp;}
    catch(e){console.warn('Recovery write failed',e);}
    finally{pending=false;}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)void recover();});
  window.addEventListener('pagehide',()=>{void recover();});
  window.addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue='';}});
  setInterval(recover,5000);
})();
