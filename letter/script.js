const $ = s => document.querySelector(s);
const preview = new URLSearchParams(location.search).get("preview");
let state;
function show(id){ if(state===id)return; state=id; document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===id)); }

function tick(){
  if(state==="table") return;
  const now = Date.now(), left = ARRIVE - now;
  if(preview==="open" || (left<=0 && preview!=="wait")) return show("arrived");
  show("wait");
  const min = Math.max(0, Math.ceil(left/60000)), h = Math.floor(min/60), m = min%60;
  $("#count").textContent = `Arriving in ${h} ${h===1?"hour":"hours"} and ${m} ${m===1?"minute":"minutes"}`;
  const p = Math.min(1, Math.max(0, (now-DEPART)/(ARRIVE-DEPART)));
  const path = $("#path"), pt = path.getPointAtLength(p*path.getTotalLength());
  $("#mail").setAttribute("transform", `translate(${pt.x} ${pt.y})`);
}
tick(); setInterval(tick,1000);

function hearts(n,x,y,spread){
  for(let i=0;i<n;i++){
    const h=document.createElement("span"); h.className="heart"; h.textContent="\u2665\uFE0E";
    h.style.cssText=`left:${x}px;top:${y}px;font-size:${14+Math.random()*22}px;--dx:${(Math.random()-.5)*spread}px;--dy:${-60-Math.random()*spread}px;--r:${(Math.random()-.5)*60}deg`;
    document.body.append(h); setTimeout(()=>h.remove(),2200);
  }
}
$("#mail").onclick = e => hearts(8,e.clientX,e.clientY,160); // secret: tap the flying letter

let top_ = 1;
function draggable(el, handle, onTap){
  let x, y, moved, active=false;
  handle.onpointerdown = e => { active=true; moved=false; x=e.clientX-el.offsetLeft; y=e.clientY-el.offsetTop;
    handle.setPointerCapture(e.pointerId); el.style.zIndex=++top_; el.classList.add("drag"); };
  handle.onpointermove = e => { if(!active)return;
    const nx=e.clientX-x, ny=e.clientY-y;
    if(Math.hypot(nx-el.offsetLeft, ny-el.offsetTop)>6) moved=true;
    if(moved){ el.style.left=Math.min(innerWidth-60,Math.max(60-el.offsetWidth,nx))+"px";
               el.style.top=Math.min(innerHeight-60,Math.max(0,ny))+"px"; } };
  handle.onpointerup = () => { active=false; el.classList.remove("drag"); if(!moved && onTap) onTap(); };
  handle.onpointercancel = () => { active=false; el.classList.remove("drag"); };
}

function place(el, x, y, r){
  Object.assign(el.style,{left:"30vw",top:"35vh",transform:"scale(.2)"});
  $("#table").append(el);
  el.offsetWidth; // start the pop animation
  Object.assign(el.style,{left:x+"vw",top:y+"vh",transform:`rotate(${r}deg)`,zIndex:++top_});
}

function picture(file, width, x, y, r){
  const el = document.createElement("div"), img = new Image();
  el.className="item pic"; el.style.width=width+"vw";
  img.alt=file; img.src=file;
  img.onerror = () => { const d=document.createElement("div"); d.className="missing"; d.textContent=file; img.replaceWith(d); };
  el.append(img); place(el,x,y,r);
  draggable(el, el, () => { if(img.isConnected){ $("#zoom img").src=file; $("#zoom").style.display="block"; } });
}

function player(){
  const el = document.createElement("div");
  el.className="item"; el.id="player";
  el.innerHTML = `<div id="handle"><span id="disc"></span><div><b>love you</b><br>a playlist for you</div></div><ol id="tracks"></ol><a id="play" target="_blank">▶ Play the songs</a>`;
  el.querySelector("#play").href=PLAYLIST;
  SONGS.forEach(([title,artist,url])=>{
    const li=document.createElement("li"), a=document.createElement("a"), s=document.createElement("small");
    a.href=url||PLAYLIST; a.target="_blank"; a.textContent=title; s.textContent=artist;
    a.append(s); li.append(a); el.querySelector("#tracks").append(li);
  });
  place(el,9,54,-2);
  draggable(el, el.querySelector("#handle"));
}

$("#open").onclick = () => {
  $("#open").disabled=true; $("#env").classList.add("opening");
  setTimeout(()=>{
    show("table");
    hearts(40,innerWidth/2,innerHeight*.55,innerWidth);
    [()=>picture("photo-1.jpg",42,4,8,-8), ()=>picture("photo-2.jpg",40,54,6,7),
     ()=>picture("photo-3.jpg",40,56,34,-5), ()=>picture("letter-1.jpg",56,8,24,3), player]
      .forEach((add,i)=>setTimeout(add,i*250));
  },1000);
};
$("#zoom button").onclick = () => $("#zoom").style.display="none";
