import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount = document.querySelector("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd4e4);
scene.fog = new THREE.Fog(0x9bd4e4, 45, 145);

const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 220);
camera.position.set(0, 8.5, 13);
camera.lookAt(0, 0, -8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff6ff, 0x637b55, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d2, 2.2);
sun.position.set(-8, 18, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({ color, roughness });
const roadMat = mat(0x343e50), lineMat = mat(0xe9e9df), grassMat = mat(0x72b84b);
const sidewalkMat = mat(0xc9c5b7), white = mat(0xffffff), black = mat(0x17202b);
const yellow = mat(0xffc928), blue = mat(0x2684bd), red = mat(0xe34b3c);
const road = new THREE.Mesh(new THREE.BoxGeometry(13, .18, 180), roadMat);
road.position.set(0, -.12, -65); road.receiveShadow = true; scene.add(road);
const ground = new THREE.Mesh(new THREE.BoxGeometry(180,.2,190), grassMat);
ground.position.set(0,-.32,-65); ground.receiveShadow = true; scene.add(ground);

for (const x of [-7.3,7.3]) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(1.2,.25,180), sidewalkMat);
  curb.position.set(x,-.02,-65); scene.add(curb);
}
for (let z=12; z>-160; z-=9) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(.16,.035,4), lineMat);
  dash.position.set(0,.0,z); scene.add(dash);
}
function box(w,h,d,material,x,y,z,parent=scene) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function makeCar(color, police=false) {
  const g = new THREE.Group();
  box(1.65,.48,3.05,color,0,.62,0,g);
  box(1.25,.62,1.48,mat(0x9ed6e7),0,1.13,-.12,g);
  box(1.7,.16,.75,black,0,.48,1.0,g);
  for (const x of [-.88,.88]) for (const z of [-.95,.98]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,8), black);
    wheel.rotation.z = Math.PI/2; wheel.position.set(x,.36,z); wheel.castShadow=true; g.add(wheel);
  }
  if (police) {
    box(.48,.16,.28,mat(0xf4f5ff),0,1.52,-.2,g);
    box(.18,.16,.3,mat(0xff354b),-.16,1.55,-.2,g);
    box(.18,.16,.3,mat(0x348bff),.16,1.55,-.2,g);
  }
  return g;
}
const player = makeCar(0xffbf22);
player.position.set(0,0,3); scene.add(player);
const police = makeCar(0xf4f4f4,true);
police.position.set(-1.7,0,14); scene.add(police);

const buildings = [];
const buildingColors = [0xf08b4c,0xe9c17b,0x9db7a1,0xd66c5b,0xe5d9bb,0x91a9c5];
for (let z=15; z>-160; z-=18) {
  for (const side of [-1,1]) {
    const w=5+Math.random()*5, h=5+Math.random()*12;
    const b = new THREE.Group();
    box(w,h,12,mat(buildingColors[Math.floor(Math.random()*buildingColors.length)]),0,h/2,0,b);
    for(let y=1.5;y<h-1;y+=2.5) for(let x=-w/2+1;x<w/2-.4;x+=1.8) {
      box(.65,.85,.035,mat(0x314b61),x,y,6.02,b);
    }
    b.position.set(side*(10+w/2),0,z);
    scene.add(b); buildings.push(b);
  }
}
function makeTree(x,z) {
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.6,5),mat(0x80522c)); trunk.position.y=.8; g.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,0),mat([0x4c9a45,0x66ad4c,0x3f8740][Math.floor(Math.random()*3)]));
  crown.position.y=2; crown.castShadow=true; g.add(crown);
  g.position.set(x,0,z); scene.add(g);
}
for(let z=12;z>-160;z-=13){ makeTree(-8.8,z); makeTree(8.8,z-5); }

const traffic=[], coins=[];
function spawnTraffic(z=-95) {
  const lane=[-3.8,0,3.8][Math.floor(Math.random()*3)];
  const car=makeCar([0x2d8dc5,0xe64b3e,0xeeeeee,0x45a66b][Math.floor(Math.random()*4)]);
  car.position.set(lane,0,z); scene.add(car); traffic.push(car);
}
function spawnCoin(z=-90) {
  const c=new THREE.Mesh(new THREE.TorusGeometry(.48,.16,8,16),mat(0xffd43b,.55));
  c.position.set([-3.8,0,3.8][Math.floor(Math.random()*3)],1.2,z);
  c.rotation.x=Math.PI/2; scene.add(c); coins.push(c);
}
for(let i=0;i<8;i++) spawnTraffic(-28-i*18);
for(let i=0;i<12;i++) spawnCoin(-35-i*13);

const scoreEl=document.querySelector("#score"), coinsEl=document.querySelector("#coins");
const speedEl=document.querySelector("#speed"), heatEl=document.querySelector("#heat");
const message=document.querySelector("#message"), titleEl=document.querySelector("#message-title");
const copyEl=document.querySelector("#message-copy"), startBtn=document.querySelector("#start");
const keys={}; let running=false, score=0, coinCount=0, speed=24, heat=12, steer=0, elapsed=0;
let best=Number(localStorage.getItem("cityChaseBest")||0);
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
const touch={left:false,right:false,gas:false,brake:false};
document.querySelectorAll("[data-control]").forEach(btn=>{
  const k=btn.dataset.control;
  const on=e=>{e.preventDefault();touch[k]=true;};
  const off=e=>{e.preventDefault();touch[k]=false;};
  btn.addEventListener("pointerdown",on); btn.addEventListener("pointerup",off);
  btn.addEventListener("pointerleave",off); btn.addEventListener("pointercancel",off);
});
function endGame() {
  running=false;
  best=Math.max(best,Math.floor(score)); localStorage.setItem("cityChaseBest",best);
  titleEl.textContent="BUSTED!";
  copyEl.textContent=`Score: ${Math.floor(score)} · Coins: ${coinCount} · Best: ${best}`;
  startBtn.textContent="TRY AGAIN"; message.classList.remove("hidden");
}
function startGame() {
  score=0; coinCount=0; speed=24; heat=12; elapsed=0;
  player.position.set(0,0,3); police.position.set(-1.7,0,14);
  traffic.forEach((c,i)=>c.position.set([-3.8,0,3.8][i%3],0,-28-i*18));
  coins.forEach((c,i)=>{c.visible=true;c.position.set([-3.8,0,3.8][i%3],1.2,-35-i*13);});
  message.classList.add("hidden"); running=true;
}
startBtn.addEventListener("click",startGame);

const clock=new THREE.Clock();
function update(dt) {
  if(!running) return;
  elapsed+=dt;
  const left=keys.a||keys.arrowleft||touch.left, right=keys.d||keys.arrowright||touch.right;
  const gas=keys.w||keys.arrowup||touch.gas, brake=keys.s||keys.arrowdown||touch.brake;
  speed=THREE.MathUtils.clamp(speed+(gas?18:0)-(brake?32:0)-(!gas&&!brake?4:0),12,48);
  steer=THREE.MathUtils.damp(steer,(right?1:0)-(left?1:0),7,dt);
  player.position.x=THREE.MathUtils.clamp(player.position.x+steer*9*dt,-5.1,5.1);
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-steer*.16,8,dt);
  const worldSpeed=speed*.62;
  traffic.forEach(car=>{
    car.position.z+=worldSpeed*dt;
    if(car.position.z>12){car.position.z=-130-Math.random()*40;car.position.x=[-3.8,0,3.8][Math.floor(Math.random()*3)];}
    if(Math.abs(car.position.z-player.position.z)<2.5 && Math.abs(car.position.x-player.position.x)<1.55) endGame();
  });
  coins.forEach(c=>{
    if(!c.visible)return;
    c.position.z+=worldSpeed*dt; c.rotation.z+=dt*2.5;
    if(Math.abs(c.position.z-player.position.z)<2 && Math.abs(c.position.x-player.position.x)<1.5){
      c.visible=false;coinCount++;score+=100;
    }
    if(c.position.z>12){c.position.z=-145-Math.random()*30;c.position.x=[-3.8,0,3.8][Math.floor(Math.random()*3)];c.visible=true;}
  });
  police.position.x=THREE.MathUtils.damp(police.position.x,player.position.x+(Math.sin(elapsed*1.6)*1.8),1.2,dt);
  police.position.z=THREE.MathUtils.damp(police.position.z,player.position.z+THREE.MathUtils.mapLinear(heat,0,100,17,5),.8,dt);
  heat=THREE.MathUtils.clamp(heat+dt*(speed>35?5:1.5),0,100);
  if(police.position.z-player.position.z<5.4) endGame();
  score+=dt*speed*1.3;
  scoreEl.textContent=Math.floor(score);coinsEl.textContent=coinCount;
  speedEl.textContent=Math.floor(speed*4.2);heatEl.style.width=heat+"%";
  camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.32,3,dt);
  camera.position.z=THREE.MathUtils.damp(camera.position.z,14,2,dt);
  camera.lookAt(player.position.x*.35,0,-8);
  buildings.forEach(b=>{b.position.z+=worldSpeed*dt;if(b.position.z>25)b.position.z-=180;});
}
function render() {
  requestAnimationFrame(render);
  const dt=Math.min(clock.getDelta(),.04);
  update(dt);
  renderer.render(scene,camera);
}
render();
addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
});
