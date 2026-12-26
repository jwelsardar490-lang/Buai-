(() => {
  "use strict";

  const KEY = "__RA_WIN_LOADED__";
  if (window[KEY]) return;
  window[KEY] = true;

  const doc = document;
  const host = doc.documentElement || doc.body;
  if (!host) return;

  const state = { busy: false, dragging: false, moved: false, pointer: null, timers: [] };
  const root = doc.createElement("div");
  root.id = "ra-win-root";
  root.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;isolation:isolate";
  host.appendChild(root);

  const style = doc.createElement("style");
  style.textContent = `
    #ra-win-root, #ra-win-root * { box-sizing:border-box; }
    .rawin-frame {
      position:fixed; inset:5px; z-index:1; pointer-events:none;
      border:3px solid #ff1744; border-radius:4px;
      box-shadow:0 0 12px #ff1744,0 0 26px rgba(255,23,68,.9),0 0 48px rgba(255,23,68,.55),inset 0 0 18px rgba(255,23,68,.25);
      animation:rawin-rgb-border 5s linear infinite,rawin-rgb-glow 2.4s ease-in-out infinite alternate;
    }
    @keyframes rawin-rgb-border {
      0%{border-color:#ff1744}16%{border-color:#ff9100}33%{border-color:#ffee00}
      50%{border-color:#00e676}66%{border-color:#00b0ff}83%{border-color:#d500f9}100%{border-color:#ff1744}
    }
    @keyframes rawin-rgb-glow {
      from{filter:brightness(1);box-shadow:0 0 10px currentColor,0 0 22px rgba(255,255,255,.4),inset 0 0 10px rgba(255,255,255,.15)}
      to{filter:brightness(1.4);box-shadow:0 0 20px currentColor,0 0 42px rgba(255,255,255,.65),inset 0 0 22px rgba(255,255,255,.25)}
    }
    .rawin-launcher {
      position:fixed;left:68vw;top:52vh;width:76px;height:82px;z-index:20;
      pointer-events:auto;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
      transform:translateZ(0);filter:drop-shadow(0 0 10px rgba(255,25,65,.45));
    }
    .rawin-launcher:active{cursor:grabbing}
    .rawin-logo-wrap {
      position:relative;width:58px;height:58px;display:grid;place-items:center;
      clip-path:polygon(50% 0,94% 24%,94% 76%,50% 100%,6% 76%,6% 24%);
      background:conic-gradient(#ff1744,#fff,#00d9ff,#d500f9,#ff1744);
      padding:2px;filter:drop-shadow(0 0 9px rgba(255,23,68,.8));
    }
    .rawin-logo {
      width:100%;height:100%;object-fit:cover;object-position:center;
      clip-path:polygon(50% 0,94% 24%,94% 76%,50% 100%,6% 76%,6% 24%);
      pointer-events:none;
    }
    .rawin-name {
      color:#fff;font:900 10px/1 Arial,sans-serif;letter-spacing:2px;
      text-shadow:0 0 8px #ff1744,0 0 14px #ff1744;pointer-events:none;
    }
    .rawin-analysis {
      position:fixed;inset:0;z-index:10;overflow:hidden;pointer-events:none;
      background:radial-gradient(ellipse at center,rgba(0,18,24,.13),rgba(0,0,0,.12));
    }
    .rawin-scanline {
      position:absolute;left:0;top:-12px;width:100%;height:8px;opacity:0;
      background:#00e5ff;box-shadow:0 0 12px #00e5ff,0 0 30px #00e5ff,0 0 55px rgba(0,229,255,.75);
      animation:rawin-scan-y 1.45s ease-in-out infinite;
    }
    .rawin-scanline.second {
      background:#ff1744;box-shadow:0 0 12px #ff1744,0 0 30px #ff1744;
      animation:rawin-scan-y-reverse 1.45s ease-in-out 1.45s infinite;
    }
    @keyframes rawin-scan-y {
      0%{top:-12px;opacity:0}8%{opacity:1}92%{opacity:1}100%{top:100%;opacity:0}
    }
    @keyframes rawin-scan-y-reverse {
      0%{top:100%;opacity:0}8%{opacity:1}92%{opacity:1}100%{top:-12px;opacity:0}
    }
    .rawin-radar {
      position:absolute;width:min(54vw,340px);aspect-ratio:1;left:50%;top:50%;
      transform:translate(-50%,-50%);border-radius:50%;
      border:1px solid rgba(0,229,255,.55);
      background:repeating-radial-gradient(circle,transparent 0 24px,rgba(0,229,255,.2) 25px 26px);
      box-shadow:0 0 25px rgba(0,229,255,.18),inset 0 0 25px rgba(0,229,255,.12);
    }
    .rawin-radar:before {
      content:"";position:absolute;inset:0;border-radius:50%;
      background:conic-gradient(from 0deg,transparent 0 72%,rgba(0,229,255,.02) 80%,rgba(0,229,255,.5) 100%);
      animation:rawin-radar-spin 1.5s linear infinite;
    }
    .rawin-radar:after {
      content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(0,229,255,.35);
      box-shadow:0 0 8px #00e5ff;transform:translateX(-50%);
    }
    @keyframes rawin-radar-spin{to{transform:rotate(360deg)}}
    .rawin-hud {
      position:absolute;left:50%;top:calc(50% + min(28vw,180px));transform:translateX(-50%);
      color:#dffaff;background:rgba(2,12,20,.78);border:1px solid rgba(0,229,255,.55);
      padding:7px 12px;font:700 10px/1.3 Arial,sans-serif;letter-spacing:2px;
      white-space:nowrap;text-shadow:0 0 8px #00e5ff;
    }
    .rawin-progress {
      position:absolute;left:50%;top:calc(50% + min(28vw,180px) + 27px);
      transform:translateX(-50%);width:min(220px,55vw);height:3px;background:rgba(255,255,255,.18);
      overflow:hidden;
    }
    .rawin-progress:after {
      content:"";display:block;height:100%;width:100%;background:#00e5ff;
      transform:scaleX(0);transform-origin:left;animation:rawin-progress 6s linear forwards;
      box-shadow:0 0 10px #00e5ff;
    }
    @keyframes rawin-progress{to{transform:scaleX(1)}}
    .rawin-result {
      position:fixed;left:50%;bottom:12%;transform:translateX(-50%);
      display:flex;align-items:center;gap:10px;z-index:12;pointer-events:none;
      animation:rawin-result-in .35s ease-out both;
    }
    .rawin-candle {position:relative;width:24px;height:76px;display:grid;place-items:center;--c:#d7f5ff}
    .rawin-wick {position:absolute;width:3px;height:100%;background:var(--c);box-shadow:0 0 10px var(--c)}
    .rawin-body {position:relative;width:23px;height:42px;background:var(--c);border:1px solid #fff;box-shadow:0 0 16px rgba(0,229,255,.65)}
    .rawin-result-text {
      color:#fff;background:rgba(4,12,20,.82);border:1px solid rgba(0,229,255,.65);
      padding:8px 11px;font:800 10px/1.35 Arial,sans-serif;letter-spacing:1.4px;
      text-shadow:0 0 8px #00d9ff;white-space:nowrap;
    }
    @keyframes rawin-result-in{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}
    @media(prefers-reduced-motion:reduce){.rawin-frame,.rawin-radar:before,.rawin-scanline,.rawin-scanline.second{animation:none!important}}
  `;
  host.appendChild(style);

  const frame = doc.createElement("div");
  frame.className = "rawin-frame";
  root.appendChild(frame);

  const launcher = doc.createElement("div");
  launcher.className = "rawin-launcher";
  launcher.setAttribute("role","button");
  launcher.setAttribute("aria-label","RA WIN visual demo");
  launcher.innerHTML = `
    <div class="rawin-logo-wrap"><img class="rawin-logo" alt="RA WIN logo"></div>
    <div class="rawin-name">RA WIN</div>
  `;
  const logo = launcher.querySelector("img");
  const scriptSrc = doc.currentScript && doc.currentScript.src ? doc.currentScript.src : "";
  logo.src = scriptSrc ? new URL("./ra-win-logo.jpg",scriptSrc).href : "";
  root.appendChild(launcher);

  function clearTimers(){ state.timers.forEach(clearTimeout); state.timers=[]; }
  function later(fn,ms){ const id=setTimeout(fn,ms);state.timers.push(id);return id; }

  function runAnalysis(){
    if(state.busy) return;
    state.busy=true;
    const overlay=doc.createElement("div");
    overlay.className="rawin-analysis";
    overlay.innerHTML=`
      <div class="rawin-radar"></div>
      <div class="rawin-scanline"></div>
      <div class="rawin-scanline second"></div>
      <div class="rawin-hud">SCANNING DISPLAY • DEMO ONLY</div>
      <div class="rawin-progress"></div>
    `;
    root.appendChild(overlay);

    // Fixed six-second visual sequence. It does not inspect market data.
    later(()=>{
      overlay.remove();
      const result=doc.createElement("div");
      result.className="rawin-result";
      result.innerHTML=`
        <div class="rawin-candle"><div class="rawin-wick"></div><div class="rawin-body"></div></div>
        <div class="rawin-result-text">VISUAL DEMO COMPLETE<br>NO CALL / PUT SIGNAL</div>
      `;
      root.appendChild(result);
      later(()=>{result.remove();state.busy=false;state.timers=[];},4000);
    },6000);
  }

  function nearFrameEdge(x,y){
    const w=window.innerWidth,h=window.innerHeight;
    return x<=17 || y<=17 || x>=w-17 || y>=h-17;
  }
  doc.addEventListener("click",event=>{
    if(state.busy || !nearFrameEdge(event.clientX,event.clientY)) return;
    runAnalysis();
  },true);

  let start=null;
  launcher.addEventListener("pointerdown",event=>{
    if(event.button!==undefined && event.button!==0)return;
    const rect=launcher.getBoundingClientRect();
    start={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top,dragging:false};
    state.moved=false;
    try{launcher.setPointerCapture(event.pointerId)}catch(_){}
  });
  launcher.addEventListener("pointermove",event=>{
    if(!start || start.id!==event.pointerId)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(!start.dragging && Math.hypot(dx,dy)<5)return;
    start.dragging=true;state.moved=true;
    const x=Math.max(8,Math.min(window.innerWidth-launcher.offsetWidth-8,start.left+dx));
    const y=Math.max(8,Math.min(window.innerHeight-launcher.offsetHeight-8,start.top+dy));
    launcher.style.left=x+"px";launcher.style.top=y+"px";
  });
  function finish(){start=null;}
  launcher.addEventListener("pointerup",finish);
  launcher.addEventListener("pointercancel",finish);
  launcher.addEventListener("click",event=>{
    event.preventDefault();event.stopPropagation();
    if(state.moved){state.moved=false;return;}
    runAnalysis();
  });
})();