import * as THREE from "three";

const $ = (id) => document.getElementById(id);
const teams = ["Real Madrid","Barcelona","Manchester United","Arsenal","Chelsea","Liverpool","Bayern Munich","Paris Saint-Germain","AC Milan","Juventus","Brazil","Argentina"];
const teamColors = {"Real Madrid":0xf4f4f4,"Barcelona":0x1747a6,"Manchester United":0xd92732,"Arsenal":0xd92c35,"Chelsea":0x1555b8,"Liverpool":0xc92530,"Bayern Munich":0xd62c32,"Paris Saint-Germain":0x17417e,"AC Milan":0x171717,"Juventus":0xe6e6e6,"Brazil":0xf5d82d,"Argentina":0x78c8ed};
const playerCatalog = [
 {name:"Cristiano Ronaldo",pos:"FW",rating:97,price:9500,club:"Real Madrid",legend:true},
 {name:"Lionel Messi",pos:"FW",rating:97,price:9800,club:"Barcelona",legend:true},
 {name:"Thierry Henry",pos:"FW",rating:94,price:7200,club:"Arsenal",legend:true},
 {name:"Ronaldinho",pos:"MF",rating:95,price:8000,club:"Barcelona",legend:true},
 {name:"Zinedine Zidane",pos:"MF",rating:96,price:9000,club:"Real Madrid",legend:true},
 {name:"Ronaldo Nazário",pos:"FW",rating:96,price:8900,club:"Brazil",legend:true},
 {name:"David Beckham",pos:"MF",rating:92,price:6500,club:"Manchester United",legend:true},
 {name:"Kaká",pos:"MF",rating:93,price:6900,club:"AC Milan",legend:true},
 {name:"Andrés Iniesta",pos:"MF",rating:94,price:7300,club:"Barcelona",legend:true},
 {name:"Xavi",pos:"MF",rating:93,price:6800,club:"Barcelona",legend:true},
 {name:"Wayne Rooney",pos:"FW",rating:93,price:7000,club:"Manchester United",legend:true},
 {name:"Didier Drogba",pos:"FW",rating:92,price:6400,club:"Chelsea",legend:true},
 {name:"Roberto Carlos",pos:"DF",rating:93,price:6600,club:"Real Madrid",legend:true},
 {name:"Paolo Maldini",pos:"DF",rating:95,price:8200,club:"AC Milan",legend:true},
 {name:"Iker Casillas",pos:"GK",rating:94,price:7500,club:"Real Madrid",legend:true},
 {name:"Sergio Ramos",pos:"DF",rating:93,price:7000,club:"Real Madrid",legend:true},
 {name:"Luka Modrić",pos:"MF",rating:92,price:6200,club:"Real Madrid"},
 {name:"Kylian Mbappé",pos:"FW",rating:96,price:9200,club:"Real Madrid"},
 {name:"Erling Haaland",pos:"FW",rating:95,price:8800,club:"Manchester City"},
 {name:"Jude Bellingham",pos:"MF",rating:92,price:6500,club:"Real Madrid"},
 {name:"Virgil van Dijk",pos:"DF",rating:92,price:6400,club:"Liverpool"},
 {name:"Kevin De Bruyne",pos:"MF",rating:93,price:7000,club:"Manchester City"},
 {name:"Mohamed Salah",pos:"FW",rating:93,price:7100,club:"Liverpool"},
 {name:"Thibaut Courtois",pos:"GK",rating:91,price:5700,club:"Real Madrid"}
];
const defaultSquadNames = ["Cristiano Ronaldo","Kylian Mbappé","Vinícius Jr.","Jude Bellingham","Luka Modrić","Federico Valverde","Roberto Carlos","Sergio Ramos","Antonio Rüdiger","Dani Carvajal","Thibaut Courtois"];
const extras = [
 {name:"Vinícius Jr.",pos:"FW",rating:91,price:6000,club:"Real Madrid"},
 {name:"Federico Valverde",pos:"MF",rating:90,price:5200,club:"Real Madrid"},
 {name:"Antonio Rüdiger",pos:"DF",rating:89,price:4700,club:"Real Madrid"},
 {name:"Dani Carvajal",pos:"DF",rating:88,price:4200,club:"Real Madrid"}
];
const allPlayers = [...playerCatalog,...extras];
let state = loadState();
let currentScreen = "homeScreen";
let match = null;
let keys = {};
let joystick = {x:0,y:0};
let sprinting = false;
let toastTimer;

function loadState(){
 try{
  const saved=JSON.parse(localStorage.getItem("ultraLegendsSave"));
  if(saved && Array.isArray(saved.squad)) return saved;
 }catch(e){}
 return {coins:25000,squad:defaultSquadNames.map(n=>allPlayers.find(p=>p.name===n)||{name:n,pos:"MF",rating:88,price:4000,club:"Real Madrid"}),club:"Real Madrid",mode:"Career"};
}
function save(){localStorage.setItem("ultraLegendsSave",JSON.stringify(state));$("coinBalance").textContent=state.coins.toLocaleString();}
function notify(msg){const t=$("toast");t.textContent=msg;t.style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.style.display="none",2300);}
function showScreen(id){
 if(currentScreen==="matchScreen" && id!=="matchScreen") stopMatch();
 document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
 $(id).classList.add("active");currentScreen=id;
 if(id==="marketScreen")renderMarket();
 if(id==="squadScreen")renderSquad();
}
document.querySelectorAll("[data-screen]").forEach(b=>b.addEventListener("click",()=>showScreen(b.dataset.screen)));
teams.forEach(t=>{["homeTeam","awayTeam"].forEach(id=>{const o=document.createElement("option");o.value=t;o.textContent=t;$(id).appendChild(o);});});
$("homeTeam").value="Real Madrid";$("awayTeam").value="Barcelona";
allPlayers.forEach(p=>{const o=document.createElement("option");o.value=p.name;o.textContent=p.name;$("controlledPlayer").appendChild(o);});
$("controlledPlayer").value="Cristiano Ronaldo";
save();

function renderMarket(){
 const q=$("marketSearch").value.toLowerCase(),f=$("marketFilter").value;
 const owned=new Set(state.squad.map(p=>p.name));
 const list=allPlayers.filter(p=>!owned.has(p.name)&&p.name.toLowerCase().includes(q)&&(f==="all"||p.pos===f));
 $("marketList").innerHTML=list.map(p=>`<article class="player-card"><div class="player-top"><span class="rating">${p.rating}</span><span class="position">${p.pos}${p.legend?" • LEGEND":""}</span></div><h3>${p.name}</h3><div class="player-meta">${p.club}</div><div class="price">🪙 ${p.price.toLocaleString()} FC</div><button class="primary buy-player" data-name="${p.name}">SIGN PLAYER</button></article>`).join("")||'<p class="muted">No players found. Try another search.</p>';
 document.querySelectorAll(".buy-player").forEach(b=>b.addEventListener("click",()=>buyPlayer(b.dataset.name)));
}
function buyPlayer(name){
 const p=allPlayers.find(x=>x.name===name);if(!p)return;
 if(state.squad.some(x=>x.name===name)){notify("You already own this player.");return;}
 if(state.coins<p.price){notify("Not enough FC coins!");return;}
 if(state.squad.length>=23){notify("Your squad is full (23 players).");return;}
 state.coins-=p.price;state.squad.push({...p});save();renderMarket();notify(name+" signed!");
}
function renderSquad(){
 $("clubName").textContent=state.club.toUpperCase();$("squadCount").textContent=state.squad.length;
 const positions=["GK","DF","DF","DF","DF","MF","MF","MF","FW","FW","FW"];
 $("formation").innerHTML=state.squad.slice(0,11).map((p,i)=>`<div class="formation-player"><b>${p.rating}</b>${p.name.split(" ").slice(-1)[0]}<br>${positions[i]}</div>`).join("");
 $("squadList").innerHTML=state.squad.map((p,i)=>`<div class="squad-row"><span><b>${p.rating}</b> · ${p.name} <small>(${p.pos})</small></span>${i>10?`<button data-sell="${i}">SELL +${Math.round(p.price*.65).toLocaleString()} FC</button>`:'<small>STARTING XI</small>'}</div>`).join("");
 document.querySelectorAll("[data-sell]").forEach(b=>b.addEventListener("click",()=>sellPlayer(Number(b.dataset.sell))));
}
function sellPlayer(i){
 const p=state.squad[i];if(!p)return;
 if(state.squad.length<=11){notify("Keep at least 11 players in your squad.");return;}
 const amount=Math.round((p.price||4000)*.65);state.coins+=amount;state.squad.splice(i,1);save();renderSquad();notify(p.name+" sold for "+amount+" FC.");
}
$("marketSearch").addEventListener("input",renderMarket);$("marketFilter").addEventListener("change",renderMarket);
document.querySelectorAll(".competition-play").forEach(b=>b.addEventListener("click",()=>{$("competitionMessage").textContent=b.dataset.comp+" selected! Start a match from the home screen to compete. Win matches to earn FC.";notify(b.dataset.comp+" selected.");}));

// --- 3D match using Three.js ---
function makePlayer(color,x,z,scale=1){
 const group=new THREE.Group();
 const shirt=new THREE.MeshStandardMaterial({color,roughness:.8});
 const shorts=new THREE.MeshStandardMaterial({color:0x17202b});
 const skin=new THREE.MeshStandardMaterial({color:0xc88d66});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.55,4,8),shirt);torso.position.y=1.05;group.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),skin);head.position.y=1.62;group.add(head);
 for(const side of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.48,3,6),shorts);leg.position.set(side*.12,.43,0);group.add(leg);
 }
 group.position.set(x,0,z);group.scale.setScalar(scale);
 group.userData={vx:0,vz:0};
 return group;
}
function startMatch(){
 const home=$("homeTeam").value,away=$("awayTeam").value;
 if(home===away){notify("Choose two different teams.");return;}
 state.club=home;save();
 showScreen("matchScreen");
 const viewport=$("gameViewport");viewport.innerHTML="";
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x91b9d2);scene.fog=new THREE.Fog(0x91b9d2,35,85);
 const camera=new THREE.PerspectiveCamera(48,viewport.clientWidth/viewport.clientHeight,.1,150);
 const renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(viewport.clientWidth,viewport.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;viewport.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x436044,2));
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-12,22,10);sun.castShadow=true;scene.add(sun);
 const grass=new THREE.Mesh(new THREE.PlaneGeometry(64,42),new THREE.MeshStandardMaterial({color:0x25864a,roughness:1}));grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;scene.add(grass);
 for(let i=0;i<8;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(8,42),new THREE.MeshBasicMaterial({color:i%2?0x278c4c:0x238146}));stripe.rotation.x=-Math.PI/2;stripe.position.set(-28+i*8,.012,0);scene.add(stripe);}
 const lineMat=new THREE.LineBasicMaterial({color:0xffffff});
 function line(points){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],.035,p[1])));scene.add(new THREE.Line(g,lineMat));}
 line([[-30,-19],[30,-19],[30,19],[-30,19],[-30,-19]]);line([[0,-19],[0,19]]);
 const circlePts=[];for(let i=0;i<=64;i++){let a=i/64*Math.PI*2;circlePts.push([Math.cos(a)*5.5,Math.sin(a)*5.5]);}line(circlePts);
 line([[-30,-8],[-23,-8],[-23,8],[-30,8]]);line([[30,-8],[23,-8],[23,8],[30,8]]);
 // Simple goals
 const goalMat=new THREE.MeshStandardMaterial({color:0xffffff,wireframe:true});
 for(const x of [-30,30]){const goal=new THREE.Mesh(new THREE.BoxGeometry(.25,3.2,8),goalMat);goal.position.set(x,1.6,0);scene.add(goal);}
 // Stadium seating blocks and lights
 for(const side of [-1,1]){
  const stand=new THREE.Mesh(new THREE.BoxGeometry(68,4,5),new THREE.MeshStandardMaterial({color:side<0?0x263c58:0x344b66}));stand.position.set(0,1,side*23);scene.add(stand);
  for(let i=0;i<5;i++){const row=new THREE.Mesh(new THREE.BoxGeometry(68,.5,1),new THREE.MeshStandardMaterial({color:[0x314d70,0x53627b,0x8c4052,0x344b66,0x6b7180][i]}));row.position.set(0,3+i*.55,side*(21+i*.85));scene.add(row);}
 }
 const homeColor=teamColors[home]||0x2566bb,awayColor=teamColors[away]||0xc72e36;
 const controlled=makePlayer(homeColor,-9,0,1.12);scene.add(controlled);
 const teammates=[];for(let i=0;i<5;i++){const p=makePlayer(homeColor,-16+(i%3)*5,-12+Math.floor(i/3)*24,.9);scene.add(p);teammates.push(p);}
 const opponents=[];for(let i=0;i<6;i++){const p=makePlayer(awayColor,8+(i%3)*5,-13+Math.floor(i/3)*25,.95);scene.add(p);opponents.push(p);}
 const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.36,20,16),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45}));ballMesh.position.set(-7,.38,0);scene.add(ballMesh);
 const ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.45,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.25}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.03;scene.add(ballShadow);
 let ballVel=new THREE.Vector3(),scoreA=0,scoreB=0,seconds=180,ballOwner="user",cameraMode=$("cameraMode").value,lastFrame=performance.now(),gameOver=false;
 function resetPositions(){controlled.position.set(-9,0,0);ballMesh.position.set(-7,.38,0);ballVel.set(0,0,0);ballOwner="user";opponents.forEach((p,i)=>p.position.set(9+(i%3)*5,0,-12+Math.floor(i/3)*24));}
 function updateScore(){ $("matchScore").textContent=`${home.toUpperCase()} ${scoreA} - ${scoreB} ${away.toUpperCase()} · ${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;}
 function movePlayer(dt){
  const forward=joystick.y+(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
  const side=joystick.x+(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
  const v=new THREE.Vector3(side,0,forward);if(v.length()>1)v.normalize();
  const speed=(sprinting?13:8)*dt;
  controlled.position.x+=v.x*speed;controlled.position.z+=v.z*speed;
  controlled.position.x=THREE.MathUtils.clamp(controlled.position.x,-28,28);controlled.position.z=THREE.MathUtils.clamp(controlled.position.z,-17,17);
  if(v.lengthSq()>.001)controlled.rotation.y=Math.atan2(v.x,v.z);
 }
 function updateBall(dt){
  const d=controlled.position.distanceTo(new THREE.Vector3(ballMesh.position.x,0,ballMesh.position.z));
  if(d<1.65&&ballOwner!=="air"){ballOwner="user";ballMesh.position.x=controlled.position.x+.6;ballMesh.position.z=controlled.position.z+.6;}
  if(ballOwner==="user"){ballMesh.position.x=THREE.MathUtils.damp(ballMesh.position.x,controlled.position.x+.65,8,dt);ballMesh.position.z=THREE.MathUtils.damp(ballMesh.position.z,controlled.position.z+.65,8,dt);}
  else {ballMesh.position.addScaledVector(ballVel,dt);ballVel.multiplyScalar(Math.pow(.985,dt*60));if(ballMesh.position.z>18||ballMesh.position.z< -18)ballVel.z*=-.8;}
  if(ballMesh.position.x>30&&Math.abs(ballMesh.position.z)<4){scoreA++;resetPositions();notify("GOAL! "+home);}
  if(ballMesh.position.x< -30&&Math.abs(ballMesh.position.z)<4){scoreB++;resetPositions();notify("GOAL! "+away);}
  ballMesh.position.x=THREE.MathUtils.clamp(ballMesh.position.x,-31,31);ballMesh.position.z=THREE.MathUtils.clamp(ballMesh.position.z,-19,19);
  ballMesh.position.y=.38+Math.abs(Math.sin(performance.now()*.008))*Math.min(.6,ballVel.length()*.035);
  ballShadow.position.x=ballMesh.position.x;ballShadow.position.z=ballMesh.position.z;
 }
 function ai(dt){
  opponents.forEach((p,i)=>{const targetX=ballMesh.position.x+1.5+(i%3)*1.5,targetZ=ballMesh.position.z+(i-2.5)*2.8;const dx=targetX-p.position.x,dz=targetZ-p.position.z,len=Math.hypot(dx,dz)||1;p.position.x+=dx/len*3.2*dt;p.position.z+=dz/len*3.2*dt;});
  if(ballOwner==="user"&&opponents.some(p=>p.position.distanceTo(controlled.position)<1.2)){ballOwner="opponent";ballVel.set(-7,(Math.random()-.5)*2,0);ballOwner="free";}
 }
 function cameraUpdate(){
  if(cameraMode==="broadcast"){camera.position.set(0,35,43);camera.lookAt(0,0,0);}
  else {const behind=new THREE.Vector3(controlled.position.x-7,7,controlled.position.z+10);camera.position.lerp(behind,.08);camera.lookAt(controlled.position.x,1,controlled.position.z);}
 }
 function animate(now){
  if(match!==api)return;
  const dt=Math.min((now-lastFrame)/1000,.04);lastFrame=now;
  if(!gameOver){movePlayer(dt);ai(dt);updateBall(dt);seconds=Math.max(0,seconds-dt);if(seconds<=0){gameOver=true;notify(scoreA===scoreB?"FULL TIME — DRAW":scoreA>scoreB?home+" WIN!":away+" WIN!");if(scoreA>scoreB){state.coins+=1200;save();notify("Victory! +1,200 FC");}else if(scoreA===scoreB){state.coins+=400;save();} }}
  cameraUpdate();updateScore();renderer.render(scene,camera);match.raf=requestAnimationFrame(animate);
 }
 const api={renderer,scene,camera,raf:0,shoot(power){if(ballOwner==="user"||controlled.position.distanceTo(new THREE.Vector3(ballMesh.position.x,0,ballMesh.position.z))<2.5){ballOwner="free";const dir=new THREE.Vector3(1,0,0);dir.applyAxisAngle(new THREE.Vector3(0,1,0),controlled.rotation.y);ballVel.copy(dir.multiplyScalar(power));ballVel.y=power*.07;}},
 pass(){if(ballOwner==="user"){ballOwner="free";ballVel.set(7,0,(Math.random()-.5)*3);}},
 switchCamera(){cameraMode=cameraMode==="broadcast"?"player":"broadcast";$("switchCamera").textContent="CAMERA: "+(cameraMode==="broadcast"?"TV":"PLAYER");}};
 match=api;$("loading3d").style.display="none";$("switchCamera").textContent="CAMERA: "+(cameraMode==="broadcast"?"TV":"PLAYER");
 const resize=()=>{if(!match)return;camera.aspect=viewport.clientWidth/viewport.clientHeight;camera.updateProjectionMatrix();renderer.setSize(viewport.clientWidth,viewport.clientHeight);};
 window.addEventListener("resize",resize);match.resize=resize;animate(performance.now());
}
function stopMatch(){if(match){cancelAnimationFrame(match.raf);match.renderer.dispose();match=null;}runningReset();}
function runningReset(){joystick={x:0,y:0};sprinting=false;}
$("startMatch").addEventListener("click",startMatch);
$("exitMatch").addEventListener("click",()=>showScreen("homeScreen"));
$("switchCamera").addEventListener("click",()=>{if(match){match.switchCamera();notify("Camera changed.");}});
$("passBtn").addEventListener("pointerdown",()=>match?.pass());
$("shootBtn").addEventListener("pointerdown",()=>match?.shoot(17));
$("sprintBtn").addEventListener("pointerdown",()=>sprinting=true);
["pointerup","pointercancel","pointerleave"].forEach(ev=>$("sprintBtn").addEventListener(ev,()=>sprinting=false));
window.addEventListener("keydown",e=>{keys[e.key]=true;if(e.key===" "){e.preventDefault();match?.shoot(17);}});
window.addEventListener("keyup",e=>keys[e.key]=false);
const joy=$("joystick"),knob=$("stickKnob");
function setJoy(e){const r=joy.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const len=Math.hypot(x,y)||1;if(len>34){x=x/len*34;y=y/len*34;}knob.style.left=(r.width/2-21+x)+"px";knob.style.top=(r.height/2-21+y)+"px";joystick={x:x/34,y:y/34};}
function resetJoy(){joystick={x:0,y:0};knob.style.left="31px";knob.style.top="31px";}
joy.addEventListener("pointerdown",e=>{joy.setPointerCapture(e.pointerId);setJoy(e);});joy.addEventListener("pointermove",e=>{if(e.buttons)setJoy(e);});joy.addEventListener("pointerup",resetJoy);joy.addEventListener("pointercancel",resetJoy);
