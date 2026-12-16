(() => {
  if (window.__rgbMouseV13) return;
  window.__rgbMouseV13 = true;
  const root = document.documentElement;
  if (!root) return;
  root.style.setProperty('--rgb-cursor-default', `url("${chrome.runtime.getURL("cursors/arrow-default.png")}") 2 2, auto`);
  root.style.setProperty('--rgb-cursor-red', `url("${chrome.runtime.getURL("cursors/arrow-red.png")}") 2 2, auto`);
  root.style.setProperty('--rgb-cursor-blue', `url("${chrome.runtime.getURL("cursors/arrow-blue.png")}") 2 2, auto`);
  let mouseX=0, mouseY=0, hasMousePosition=false, activeButton=null, releaseTimer=null;
  const loader=document.createElement('div'); loader.id='rgb-loading-spinner';
  loader.setAttribute('aria-hidden','true');
  const mount=()=>{ if(document.documentElement && !loader.isConnected){document.documentElement.appendChild(loader);return true;} return false; };
  if(!mount()){const observer=new MutationObserver(()=>{if(mount())observer.disconnect();});observer.observe(document,{childList:true,subtree:true});}
  const startedLoading=document.readyState!=='complete';
  if(!startedLoading) loader.classList.add('rgb-loading-hidden');
  document.addEventListener('mousemove',e=>{
    mouseX=e.clientX; mouseY=e.clientY; hasMousePosition=true;
    loader.style.left=mouseX+'px'; loader.style.top=mouseY+'px';
    if(startedLoading && !loader.classList.contains('rgb-loading-hidden')) loader.classList.add('rgb-has-position');
  },true);
  window.addEventListener('load',()=>loader.classList.add('rgb-loading-hidden'),{once:true});
  function showClickFeedback(color){
    if(!hasMousePosition || !document.documentElement)return;
    const mark=document.createElement('div'); mark.className='rgb-click-feedback';
    mark.style.left=mouseX+'px'; mark.style.top=mouseY+'px';
    mark.style.setProperty('--rgb-click-color',color); document.documentElement.appendChild(mark);
    window.setTimeout(()=>mark.remove(),450);
  }
  function clearPressedCursor(){root.classList.remove('rgb-left-pressed','rgb-right-pressed');activeButton=null;}
  document.addEventListener('mousedown',e=>{
    if(e.button!==0 && e.button!==2)return;
    if(releaseTimer){clearTimeout(releaseTimer);releaseTimer=null;}
    clearPressedCursor(); activeButton=e.button;
    const left=e.button===0;
    root.classList.add(left?'rgb-left-pressed':'rgb-right-pressed');
    showClickFeedback(left?'#ff2332':'#1e6eff');
  },true);
  document.addEventListener('mouseup',e=>{
    if(activeButton!==e.button)return;
    releaseTimer=window.setTimeout(()=>{clearPressedCursor();releaseTimer=null;},800);
  },true);
  window.addEventListener('blur',()=>{if(releaseTimer)clearTimeout(releaseTimer);releaseTimer=null;clearPressedCursor();});
})();