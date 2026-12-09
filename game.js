import * as THREE from 'three';

const root = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc5d7);
scene.fog = new THREE.Fog(0x9bc5d7, 18, 42);

const camera = new THREE.PerspectiveCamera(38, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0, 5.2, 15);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f1ff, 0x526071, 2.0));
const sun = new THREE.DirectionalLight(0xffe0b5, 2.3);
sun.position.set(-5, 10, 7); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(28,18), mat(0x354b45));
floor.rotation.x=-Math.PI/2; floor.position.y=-.04; floor.receiveShadow=true; scene.add(floor);
const platform = new THREE.Mesh(new THREE.BoxGeometry(18,.35,7), mat(0x596b70));
platform.position.y=-.22; platform.receiveShadow=true; platform.castShadow=true; scene.add(platform);

// Simple arena scenery
const wallMat=mat(0x334b59), trimMat=mat(0xd6a65e,.55);
for(let x of [-9,9]){
  const pillar=new THREE.Mesh(new THREE.BoxGeometry(.5,4,.6),wallMat);
  pillar.position.set(x,1.8,-2.9); pillar.castShadow=true; scene.add(pillar);
}
const back=new THREE.Mesh(new THREE.BoxGeometry(18,3,.35),wallMat);
back.position.set(0,1.4,-3.4); back.castShadow=true; scene.add(back);
for(let x=-7;x<=7;x+=2){
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),mat(0xffc76b,.3));
 lamp.position.set(x,2.8,-3.15); scene.add(lamp);
}
const ambientRing=new THREE.Mesh(new THREE.TorusGeometry(5.5,.035,6,64),trimMat);
ambientRing.rotation.x=Math.PI/2; ambientRing.position.set(0,.02,-.1); scene.add(ambientRing);

function makeFighter(primary, accent, x, facing){
 const group=new THREE.Group(); group.position.set(x,0,0); group.userData.facing=facing;
 const bodyMat=mat(primary), accentMat=mat(accent), skin=mat(0xc88f70), dark=mat(0x20242b);
 function box(w,h,d,m,px,py,pz){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 // stylized low-poly fighter; replace with rigged downloaded GLB assets later
 box(.78,.95,.42,bodyMat,0,1.45,0);
 box(.83,.18,.45,accentMat,0,1.88,0);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),skin);head.position.set(0,2.25,0);head.castShadow=true;group.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8,0,Math.PI*2,0,Math.PI*.55),dark);hair.position.set(0,2.34,0);hair.castShadow=true;group.add(hair);
 box(.2,.62,.23,skin,-.52,1.48,0); box(.2,.62,.23,skin,.52,1.48,0);
 box(.25,.72,.3,bodyMat,-.23,.58,0); box(.25,.72,.3,bodyMat,.23,.58,0);
 box(.34,.18,.5,dark,-.23,.12,.08); box(.34,.18,.5,dark,.23,.12,.08);
 // belt
 box(.8,.12,.44,accentMat,0,1.0,0);
 group.traverse(o=>{if(o.isMesh){o.userData.baseY=o.position.y;}});
 scene.add(group); return group;
}
const player=makeFighter(0x183b68,0x24c6a5,-3,1);
const enemy=makeFighter(0x721f35,0xe5a044,3,-1);
player.rotation.y=0; enemy.rotation.y=Math.PI;

let pHealth=100,eHealth=100,time=60,ended=false;
const pBar=document.querySelector('#player-health'),eBar=document.querySelector('#enemy-health');
const timer=document.querySelector('#timer'),message=document.querySelector('#message');
const keys={}; const held={left:false,right:false,block:false};
let pAction=0,eAction=0,aiClock=1.2,attackCooldown=0,enemyCooldown=0;
let jumpV=0,playerY=0,enemyY=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function updateHUD(){pBar.style.width=pHealth+'%';eBar.style.width=eHealth+'%';timer.textContent=Math.max(0,Math.ceil(time));}
function showMessage(t){message.textContent=t;message.style.opacity='1';}
function attack(who,kind){
 if(ended)return;
 if(who==='player'){
   if(attackCooldown>0)return; attackCooldown=.55; pAction=.22;
   const dist=Math.abs(player.position.x-enemy.position.x);
   if(dist<2.05){const damage=kind==='kick'?13:9;if(!held.block)eHealth=Math.max(0,eHealth-damage);updateHUD();}
 } else {
   if(enemyCooldown>0)return;enemyCooldown=.85;eAction=.25;
   const dist=Math.abs(player.position.x-enemy.position.x);
   if(dist<2.0){const damage=kind==='kick'?10:7;if(!held.block)pHealth=Math.max(0,pHealth-damage);updateHUD();}
 }
 if(pHealth<=0||eHealth<=0)finish();
}
function finish(){ended=true;showMessage(eHealth<=0?'YOU WIN!':'CPU WINS');}
function restart(){pHealth=eHealth=100;time=60;ended=false;player.position.x=-3;enemy.position.x=3;playerY=enemyY=jumpV=0;showMessage('FIGHT!');updateHUD();setTimeout(()=>{if(!ended)message.style.opacity='0';},900);}
function doAction(a){
 if(a==='left')held.left=true; if(a==='right')held.right=true; if(a==='block')held.block=true;
 if(a==='jump'&&playerY===0&&!ended)jumpV=6.2;
 if(a==='punch')attack('player','punch'); if(a==='kick')attack('player','kick');
}
function release(a){if(a==='left')held.left=false;if(a==='right')held.right=false;if(a==='block')held.block=false;}
document.querySelectorAll('[data-action]').forEach(btn=>{
 const a=btn.dataset.action;
 btn.addEventListener('pointerdown',e=>{e.preventDefault();doAction(a);});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>release(a)));
});
addEventListener('keydown',e=>{
 if(['a','d','w','j','k','l','r'].includes(e.key.toLowerCase()))e.preventDefault();
 const k=e.key.toLowerCase();keys[k]=true;
 if(k==='j')attack('player','punch');if(k==='k')attack('player','kick');if(k==='w'&&!e.repeat&&playerY===0)jumpV=6.2;if(k==='r')restart();
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
document.querySelector('#restart').addEventListener('click',restart);

let last=performance.now(),elapsed=0;
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;
 if(!ended){
  time-=dt;if(time<=0){time=0;ended=true;showMessage(pHealth>=eHealth?'TIME – YOU WIN':'TIME – CPU WINS');}
  attackCooldown=Math.max(0,attackCooldown-dt);enemyCooldown=Math.max(0,enemyCooldown-dt);
  const move=(held.left||keys.a?-1:0)+(held.right||keys.d?1:0);
  player.position.x=clamp(player.position.x+move*4.2*dt,-7.4,7.4);
  if(jumpV!==0||playerY>0){playerY+=jumpV*dt;jumpV-=16*dt;if(playerY<0){playerY=0;jumpV=0;}}
  player.position.y=playerY;
  // Simple opponent AI: approach, then occasionally attack
  aiClock-=dt;
  if(Math.abs(enemy.position.x-player.position.x)>1.55)enemy.position.x+=Math.sign(player.position.x-enemy.position.x)*2.1*dt;
  else if(aiClock<=0){attack('enemy',Math.random()<.35?'kick':'punch');aiClock=.9+Math.random()*1.1;}
  enemy.position.x=clamp(enemy.position.x,-7.4,7.4);
  pAction=Math.max(0,pAction-dt);eAction=Math.max(0,eAction-dt);
  player.rotation.y=player.position.x<enemy.position.x?0:Math.PI;
  enemy.rotation.y=enemy.position.x<player.position.x?0:Math.PI;
  // small squash/lean cue while attacking
  player.rotation.z=pAction>0?-.22:0;enemy.rotation.z=eAction>0?.22:0;
  enemy.position.y=0;
  updateHUD();
 }
 renderer.render(scene,camera);
}
showMessage('FIGHT!');setTimeout(()=>{if(!ended)message.style.opacity='0';},1000);
updateHUD();requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));});
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(()=>{});
