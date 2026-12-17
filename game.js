
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bcfe0);
scene.fog = new THREE.Fog(0x9bcfe0, 48, 155);

const camera = new THREE.PerspectiveCamera(
  58, innerWidth / innerHeight, 0.1, 260
);
camera.position.set(0, 10, 18);
camera.lookAt(0, 0, -12);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
renderer.shadowMap.enabled = true;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x61734b, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-18, 30, 12);
sun.castShadow = true;
scene.add(sun);

const mat = c => new THREE.MeshStandardMaterial({
  color: c,
  roughness: 0.9
});

function block(w,h,d,c,x,y,z,parent=scene) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d), mat(c)
  );
  m.position.set(x,y,z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Road and ground
block(180,.25,260,0x75b94b,0,-.28,-105);
block(13,.22,260,0x343d50,0,-.12,-105);
block(2.4,.22,260,0xc8c4b8,-7.7,-.05,-105);
block(2.4,.22,260,0xc8c4b8,7.7,-.05,-105);

for(let z=22; z>-230; z-=10) {
  block(.16,.035,4.2,0xf5f2df,0,.015,z);
}

// Buildings
const colors = [
  0xf28a43, 0xe8b76f, 0xd66d55,
  0xb6c4bd, 0x8e9bb0, 0xf1d6a5
];

for(const side of [-1,1]) {
  for(let i=0;i<17;i++) {
    let z=12-i*14.5;
    let h=5+Math.random()*9;
    let w=5+Math.random()*5;
    let x=side*(13+Math.random()*5);
    block(w,h,10,colors[i%6],x,h/2-.2,z);
  }
}

// Trees
function tree(x,z) {
  let g=new THREE.Group();
  g.position.set(x,0,z);
  scene.add(g);

  let trunk=new THREE.Mesh(
    new THREE.CylinderGeometry(.18,.28,1.6,6),
    mat(0x80502d)
  );
  trunk.position.y=.8;
  g.add(trunk);

  let crown=new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25,0),
    mat(0x4f9b3c)
  );
  crown.position.y=2.15;
  g.add(crown);
}

for(let z=18;z>-220;z-=18) {
  tree(-9.5,z);
  tree(9.5,z-8);
}

// Cars
function car(color, police=false) {
  let g=new THREE.Group();

  let body=new THREE.Mesh(
    new THREE.BoxGeometry(1.75,.62,3.35),
    mat(color)
  );
  body.position.y=.72;
  g.add(body);

  let cabin=new THREE.Mesh(
    new THREE.BoxGeometry(1.32,.68,1.55),
    mat(0x8bc4d9)
  );
  cabin.position.set(0,1.32,.05);
  g.add(cabin);

  for(let x of [-.92,.92]) {
    for(let z of [-1.05,1.05]) {
      let wheel=new THREE.Mesh(
        new THREE.CylinderGeometry(.36,.36,.22,10),
        mat(0x171b22)
      );
      wheel.rotation.z=Math.PI/2;
      wheel.position.set(x,.39,z);
      g.add(wheel);
    }
  }

  if(police) {
    block(.8,.17,.35,0xf8f8f8,0,1.78,0,g);
    block(.35,.19,.38,0xff3333,-.23,1.8,0,g);
    block(.35,.19,.38,0x287cff,.23,1.8,0,g);
  }

  scene.add(g);
  return g;
}

const player=car(0xffc42f);
player.position.set(0,0,5);

const cop=car(0xf5f5f5,true);
cop.position.set(-2.2,0,17);

const lanes=[-4.1,0,4.1];
const traffic=[];

function reset(c,z) {
  c.position.set(
    lanes[Math.floor(Math.random()*3)],0,z
  );
}

for(let i=0;i<7;i++) {
  let c=car([0x2685c5,0xd94a3f,0x45a46d][i%3]);
  reset(c,-28-i*27);
  traffic.push(c);
}

// Coins
const pickups=[];

for(let i=0;i<8;i++) {
  let c=new THREE.Mesh(
    new THREE.TorusGeometry(.48,.16,8,16),
    mat(0xffd12e)
  );
  c.rotation.x=Math.PI/2;
  c.position.set(lanes[i%3],1.25,-42-i*32);
  scene.add(c);
  pickups.push(c);
}

const $=s=>document.querySelector(s);

const ui={
  score:$('#score'),
  coins:$('#coins'),
  overlay:$('#overlay'),
  message:$('#message'),
  start:$('#startBtn')
};

let running=false;
let paused=false;
let score=0;
let coins=0;
let speed=24;
let pressure=0;
let last=0;

const input={
  left:false,
  right:false,
  brake:false
};

function hold(id,key) {
  let el=$('#'+id);

  el.addEventListener('pointerdown',e=>{
    e.preventDefault();
    input[key]=true;
  });

  ['pointerup','pointercancel','pointerleave'].forEach(event=>{
    el.addEventListener(event,()=>input[key]=false);
  });
}

hold('leftBtn','left');
hold('rightBtn','right');
hold('brakeBtn','brake');

addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='a') input.left=true;
  if(e.key==='ArrowRight'||e.key==='d') input.right=true;
  if(e.key==='ArrowDown'||e.key==='s') input.brake=true;
});

addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft'||e.key==='a') input.left=false;
  if(e.key==='ArrowRight'||e.key==='d') input.right=false;
  if(e.key==='ArrowDown'||e.key==='s') input.brake=false;
});

function finish(message) {
  running=false;
  ui.message.textContent=
    `${message} امتیاز: ${Math.floor(score)} | سکه: ${coins}`;
  ui.start.textContent='دوباره بازی کن';
  ui.overlay.style.display='grid';
}

function start() {
  score=0;
  coins=0;
  speed=24;
  pressure=0;

  player.position.set(0,0,5);
  cop.position.set(-2.2,0,17);

  traffic.forEach((c,i)=>reset(c,-30-i*27));

  pickups.forEach((c,i)=>{
    c.visible=true;
    c.position.set(lanes[i%3],1.25,-42-i*32);
  });

  ui.score.textContent='0';
  ui.coins.textContent='0';
  ui.overlay.style.display='none';
  running=true;
  paused=false;
}

ui.start.onclick=()=>{
  if(paused) {
    paused=false;
    ui.overlay.style.display='none';
  } else {
    start();
  }
};

$('#pauseBtn').onclick=()=>{
  if(!running) return;

  paused=!paused;

  ui.message.textContent='بازی متوقف شد';
  ui.start.textContent='ادامه بازی';
  ui.overlay.style.display=paused?'grid':'none';
};

function loop(t) {
  requestAnimationFrame(loop);

  let dt=Math.min((t-last)/1000||0,.04);
  last=t;

  if(running&&!paused) {
    speed=Math.max(
      15,
      Math.min(39,speed+(input.brake?-18:2.4)*dt)
    );

    let steer=(input.right?1:0)-(input.left?1:0);

    player.position.x=THREE.MathUtils.clamp(
      player.position.x+steer*9*dt,-5.1,5.1
    );

    player.rotation.z=THREE.MathUtils.lerp(
      player.rotation.z,-steer*.13,dt*8
    );

    let move=speed*dt;

    traffic.forEach(c=>{
      c.position.z+=move;

      if(c.position.z>18)
        reset(c,-190-Math.random()*35);

      if(
        Math.abs(c.position.z-player.position.z)<2.55 &&
        Math.abs(c.position.x-player.position.x)<1.55
      ) finish('تصادف کردی!');
    });

    pickups.forEach(c=>{
      if(!c.visible) return;

      c.rotation.z+=dt*3;
      c.position.z+=move;

      if(c.position.z>12) {
        c.position.z=-230-Math.random()*40;
        c.position.x=lanes[Math.floor(Math.random()*3)];
      }

      if(
        Math.abs(c.position.z-player.position.z)<2 &&
        Math.abs(c.position.x-player.position.x)<1.5
      ) {
        c.visible=false;
        coins++;
        ui.coins.textContent=coins;
      }
    });

    cop.position.x=THREE.MathUtils.lerp(
      cop.position.x,player.position.x,dt*.65
    );

    pressure+=dt*(speed>30?1.15:.65);
    cop.position.z=17-pressure*.32;

    if(cop.position.z<8.3) finish('پلیس گرفتت!');

    score+=move;
    ui.score.textContent=Math.floor(score);

    camera.position.x=THREE.MathUtils.lerp(
      camera.position.x,player.position.x*.27,dt*3
    );

    camera.lookAt(player.position.x*.18,.2,-10);
  }

  renderer.render(scene,camera);
}

requestAnimationFrame(loop);

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
