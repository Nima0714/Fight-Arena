import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
const screens = ['menu','campaign','fight','result','shop','upgrade','fighter','settings','pause'];
const enemies = [
  {name:'ROOK THE BRUTE',title:'The Gatekeeper',matches:2,color:0x8d3436,armor:0x563b36,weapon:0x9a9a9a},
  {name:'NYX THE RANGER',title:'The Swift Blade',matches:4,color:0x315a78,armor:0x263b50,weapon:0xc6cbd2},
  {name:'VARGAN THE WARDEN',title:'The Iron Wall',matches:5,color:0x74613d,armor:0x51462e,weapon:0xc6a75e},
  {name:'MORR THE REAPER',title:'The Shadow Knight',matches:5,color:0x563c70,armor:0x30263f,weapon:0xaaa4bb},
  {name:'DRAKON, THE LAST KING',title:'Final Champion',matches:1,color:0x8e3e27,armor:0x4b2521,weapon:0xf1b64f}
];
const defaults = {coins:0,unlocked:0,completed:[0,0,0,0,0],wins:0,attack:1,health:1,special:1,items:{armor:false,blade:false,aura:false}};
let save = load();
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem('fightArena02')||'{}')};}catch{return {...defaults};}}
function persist(){localStorage.setItem('fightArena02',JSON.stringify(save));updateLabels();}
function show(id){screens.forEach(s=>$('#'+s).classList.toggle('hidden',s!==id));}
function updateLabels(){
  ['menuCoins','campaignCoins','shopCoins','upgradeCoins'].forEach(id=>{const el=$('#'+id);if(el)el.textContent=save.coins;});
  $('#attackLevel').textContent=save.attack;$('#healthLevel').textContent=save.health;$('#specialLevel').textContent=save.special;
  $('#armorStatus').textContent=save.items.armor?'Iron Guard':'Basic';$('#bladeStatus').textContent=save.items.blade?'Warrior Blade':'Training Blade';$('#auraStatus').textContent=save.items.aura?'Ember Aura':'None';
}
function buildCampaign(){
  const list=$('#enemyList');list.innerHTML='';
  enemies.forEach((e,i)=>{
    const done=save.completed[i],open=i===0||save.completed[i-1]>=enemies[i-1].matches;
    const row=document.createElement('div');row.className='enemy-row'+(!open?' locked':'');
    row.innerHTML=`<div class="enemy-icon">${i===4?'♛':'⚔'}</div><div><b>${e.name}</b><small>${e.title} · ${e.matches} ${e.matches===1?'match':'matches'}</small><small class="progress">${done>=e.matches?'DEFEATED':`Progress ${done}/${e.matches}`}</small></div><button ${!open?'disabled':''} data-enemy="${i}">${open?'FIGHT':'LOCKED'}</button>`;
    list.appendChild(row);
  });
  list.querySelectorAll('[data-enemy]').forEach(b=>b.addEventListener('click',()=>startMatch(+b.dataset.enemy)));
}
$('#playBtn').onclick=()=>{buildCampaign();show('campaign');};
$('#campaign').querySelector('[data-back]').onclick=()=>show('menu');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>show('menu'));
$('#shopBtn').onclick=()=>{updateLabels();show('shop')};
$('#upgradeBtn').onclick=()=>{updateLabels();show('upgrade')};
$('#fighterBtn').onclick=()=>{updateLabels();show('fighter')};
$('#settingsBtn').onclick=()=>show('settings');
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.buy,cost={armor:350,blade:450,aura:600}[id];
  if(save.items[id])return flashMessage('ALREADY OWNED');
  if(save.coins<cost)return flashMessage('NOT ENOUGH COINS');
  save.coins-=cost;save.items[id]=true;persist();flashMessage('PURCHASED!');
});
document.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{
  const id=b.dataset.upgrade,cost={attack:300,health:300,special:400}[id];
  if(save.coins<cost)return flashMessage('NOT ENOUGH COINS');
  if(save[id]>=5)return flashMessage('MAX LEVEL');
  save.coins-=cost;save[id]++;persist();flashMessage('UPGRADED!');
});

const canvas=$('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111a28);scene.fog=new THREE.Fog(0x111a28,13,34);
const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,3.3,18);camera.lookAt(0,2.3,0);
scene.add(new THREE.HemisphereLight(0x9bb8d4,0x24202b,2));
const keyLight=new THREE.DirectionalLight(0xffd9a0,3.1);keyLight.position.set(-4,9,7);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);scene.add(keyLight);
const rim=new THREE.DirectionalLight(0x6593db,2);rim.position.set(5,5,-5);scene.add(rim);
const mat=(color,rough=.75,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,40),mat(0x202b35));floor.rotation.x=-Math.PI/2;floor.position.y=-.06;floor.receiveShadow=true;scene.add(floor);
const platform=new THREE.Mesh(new THREE.BoxGeometry(15,.28,5),mat(0x293640));platform.position.set(0,.02,0);platform.receiveShadow=true;scene.add(platform);
const backWall=new THREE.Mesh(new THREE.BoxGeometry(18,7,.5),mat(0x17212e));backWall.position.set(0,3,-3.2);scene.add(backWall);
for(let x=-8;x<=8;x+=2.7){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.35,6,.7),mat(0x5a4735,.55,.35));pillar.position.set(x,3,-2.7);scene.add(pillar);const orb=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),new THREE.MeshBasicMaterial({color:0xf3bc61}));orb.position.set(x,5.9,-2.25);scene.add(orb);}
const ring=new THREE.Mesh(new THREE.TorusGeometry(7.1,.055,8,80),mat(0xc18d4a,.4,.6));ring.rotation.x=Math.PI/2;ring.position.y=.18;scene.add(ring);

function limb(parent,name,geo,material,pos){const m=new THREE.Mesh(geo,material);m.name=name;m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function createWarrior(opts={}){
  const g=new THREE.Group();const armor=mat(opts.armor||0x3d4a5a,.5,.45),cloth=mat(opts.color||0x8a3c35),skin=mat(0x9b7055),gold=mat(0xc39a4f,.35,.7),dark=mat(0x171a21),steel=mat(opts.weapon||0x9da8b5,.3,.8);
  const torso=new THREE.Group();torso.position.y=1.42;g.add(torso);
  limb(torso,'chest',new THREE.BoxGeometry(.82,.82,.42),armor,[0,0,0]);
  limb(torso,'tabard',new THREE.BoxGeometry(.48,.72,.455),cloth,[0,-.05,.025]);
  limb(torso,'belt',new THREE.BoxGeometry(.88,.13,.48),gold,[0,-.35,0]);
  limb(torso,'neck',new THREE.CylinderGeometry(.13,.15,.2,8),skin,[0,.51,0]);
  const head=new THREE.Group();head.position.set(0,.79,0);torso.add(head);
  limb(head,'face',new THREE.SphereGeometry(.27,16,12),skin,[0,0,0]);
  limb(head,'helm',new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI*.58),armor,[0,.08,0]);
  limb(head,'crest',new THREE.ConeGeometry(.11,.5,7),gold,[0,.42,-.02]).rotation.z=-.12;
  for(const side of [-1,1]){
    const arm=new THREE.Group();arm.position.set(side*.5,.28,0);torso.add(arm);arm.name=side<0?'leftArm':'rightArm';
    limb(arm,'shoulder',new THREE.SphereGeometry(.22,12,10),gold,[0,0,0]);
    limb(arm,'upper',new THREE.BoxGeometry(.22,.48,.25),armor,[0,-.28,0]);
    limb(arm,'forearm',new THREE.BoxGeometry(.2,.42,.23),cloth,[0,-.68,.02]);
    limb(arm,'hand',new THREE.SphereGeometry(.12,10,8),skin,[0,-.94,.02]);
    if(side>0){
      const sword=new THREE.Group();sword.position.set(.02,-.92,.05);arm.add(sword);sword.name='sword';
      limb(sword,'grip',new THREE.CylinderGeometry(.045,.045,.35,8),dark,[0,.12,0]);
      const blade=limb(sword,'blade',new THREE.BoxGeometry(.12,1.05,.055),steel,[0,.78,0]);blade.rotation.z=-.08;
      limb(sword,'guard',new THREE.BoxGeometry(.42,.09,.12),gold,[0,.32,0]);
    }
  }
  for(const side of [-1,1]){
    const leg=new THREE.Group();leg.position.set(side*.23,1.03,0);g.add(leg);leg.name=side<0?'leftLeg':'rightLeg';
    limb(leg,'thigh',new THREE.BoxGeometry(.3,.56,.34),cloth,[0,-.25,0]);
    limb(leg,'greave',new THREE.BoxGeometry(.31,.46,.36),armor,[0,-.72,.015]);
    limb(leg,'boot',new THREE.BoxGeometry(.4,.2,.55),dark,[0,-1.02,.1]);
    limb(leg,'knee',new THREE.SphereGeometry(.17,10,8),gold,[0,-.52,.17]);
  }
  const cape=limb(g,'cape',new THREE.BoxGeometry(.65,1.05,.08),cloth,[0,1.58,-.3]);cape.rotation.x=-.1;
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  g.userData={torso,head,opts,hit:0,attack:0,blocking:false,walk:0};
  return g;
}
const player=createWarrior({color:0x235a68,armor:0x334a55,weapon:0xbfc8d1});player.position.x=-2.5;scene.add(player);
let cpu=createWarrior({color:0x853b32,armor:0x49332e,weapon:0xc7a65b});cpu.position.x=2.5;cpu.rotation.y=Math.PI;scene.add(cpu);
let active=false,paused=false,matchEnemy=0,round=1,timeLeft=60,clock=0,playerHP=100,cpuHP=100,held={},lastAttack=0,combo=0,comboTime=0,matchWon=false;
function setFighterEnemy(i){scene.remove(cpu);const e=enemies[i];cpu=createWarrior({color:e.color,armor:e.armor,weapon:e.weapon});cpu.position.set(2.5,0,0);cpu.rotation.y=Math.PI;scene.add(cpu);}
function startMatch(i){
  matchEnemy=i;round=save.completed[i]+1;timeLeft=60;clock=0;playerHP=100+(save.health-1)*12+(save.items.armor?12:0);cpuHP=100+Math.min(i*5,20);
  player.position.set(-2.5,0,0);player.rotation.y=0;player.userData.attack=0;player.userData.hit=0;
  setFighterEnemy(i);active=true;paused=false;held={};$('#roundLabel').textContent=`MATCH ${round}`;$('#enemyName').textContent=enemies[i].name;$('#fightMessage').textContent='';updateHealth();show('fight');
}
function updateHealth(){$('#playerHealth').style.width=Math.max(0,playerHP/(100+(save.health-1)*12+(save.items.armor?12:0))*100)+'%';$('#cpuHealth').style.width=Math.max(0,cpuHP/(100+Math.min(matchEnemy*5,20))*100)+'%';$('#timer').textContent=Math.ceil(timeLeft);}
function flashMessage(t){$('#fightMessage').textContent=t;setTimeout(()=>{if($('#fightMessage').textContent===t)$('#fightMessage').textContent='';},900);}
function attack(type){
  if(!active||paused||player.userData.attack>0)return;
  const now=performance.now();if(now-lastAttack<850)combo++;else combo=1;lastAttack=now;
  const reach=Math.abs(cpu.position.x-player.position.x)<2.25;
  player.userData.attack=type==='kick'?0.55:type==='special'?0.85:0.38;
  player.userData.attackType=type;
  if(reach){
    const base=type==='kick'?13:type==='special'?24:9;
    const damage=Math.round(base+(save.attack-1)*3+(save.items.blade?5:0)+(type==='special'?(save.special-1)*5:0));
    cpuHP=Math.max(0,cpuHP-damage);cpu.userData.hit=.22;flashMessage(combo>1?`${combo} HIT COMBO!`:'HIT!');
  }else flashMessage('TOO FAR!');
  updateHealth();if(cpuHP<=0)finishRound(true);
}
function finishRound(won){
  if(!active)return;active=false;matchWon=won;
  if(won){save.coins+=500;save.completed[matchEnemy]=Math.min(enemies[matchEnemy].matches,save.completed[matchEnemy]+1);if(save.completed[matchEnemy]>=enemies[matchEnemy].matches&&matchEnemy<4)save.unlocked=Math.max(save.unlocked,matchEnemy+1);save.wins++;$('#resultTitle').textContent=matchEnemy===4&&save.completed[4]>=1?'ARENA CHAMPION':'VICTORY';$('#resultText').textContent='You defeated '+enemies[matchEnemy].name+'!';$('#rewardText').textContent='+500 COINS';}
  else{save.coins+=120;$('#resultTitle').textContent='DEFEAT';$('#resultText').textContent='Train and try again.';$('#rewardText').textContent='+120 COINS';}
  persist();show('result');
}
$('#resultContinue').onclick=()=>{if(matchWon&&save.completed[matchEnemy]>=enemies[matchEnemy].matches&&matchEnemy===4){show('menu');return;}buildCampaign();show('campaign');};
$('#pauseBtn').onclick=()=>{if(!active)return;paused=true;show('pause');};
$('#resumeBtn').onclick=()=>{paused=false;show('fight')};
$('#quitBtn').onclick=()=>{active=false;show('menu')};
function bindControl(btn,control){
  const down=e=>{e.preventDefault();held[control]=true;if(control==='punch'||control==='kick'||control==='special')attack(control);};
  const up=e=>{e.preventDefault();held[control]=false;};
  btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
}
document.querySelectorAll('[data-control]').forEach(b=>bindControl(b,b.dataset.control));
window.addEventListener('keydown',e=>{const map={a:'left',d:'right',j:'punch',k:'kick',l:'block',i:'special',' ':'jump'};const c=map[e.key.toLowerCase()];if(c&&!held[c]){held[c]=true;if(['punch','kick','special'].includes(c))attack(c);}});
window.addEventListener('keyup',e=>{const map={a:'left',d:'right',j:'punch',k:'kick',l:'block',' ':'jump'};if(map[e.key.toLowerCase()])held[map[e.key.toLowerCase()]]=false;});

function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock?((performance.now()-clock)/1000):.016,.05);clock=performance.now();
  if(active&&!paused){
    timeLeft-=dt;if(timeLeft<=0){timeLeft=0;finishRound(playerHP>=cpuHP);}
    const speed=3.1;let moving=false;
    if(held.left){player.position.x-=speed*dt;moving=true;}if(held.right){player.position.x+=speed*dt;moving=true;}
    player.position.x=THREE.MathUtils.clamp(player.position.x,-6,6);
    player.rotation.y=player.position.x<cpu.position.x?0:Math.PI;cpu.rotation.y=cpu.position.x>player.position.x?Math.PI:0;
    player.userData.walk+=dt*10*(moving?1:0);player.userData.leftLeg.rotation.x=moving?Math.sin(player.userData.walk)*.45:0;player.userData.rightLeg.rotation.x=moving?-Math.sin(player.userData.walk)*.45:0;
    player.userData.leftArm.rotation.x=moving?-Math.sin(player.userData.walk)*.3:0;
    if(player.userData.attack>0){player.userData.attack-=dt;const t=1-Math.max(0,player.userData.attack)/.85;player.userData.rightArm.rotation.z=-Math.sin(t*Math.PI)*1.5;}
    else player.userData.rightArm.rotation.z=THREE.MathUtils.damp(player.userData.rightArm.rotation.z,0,12,dt);
    if(held.block){player.userData.leftArm.rotation.z=-1.1;player.userData.rightArm.rotation.z=-.7;}else if(player.userData.attack<=0)player.userData.leftArm.rotation.z=THREE.MathUtils.damp(player.userData.leftArm.rotation.z,0,10,dt);
    if(player.userData.hit>0){player.userData.hit-=dt;player.position.x-=.7*dt;}
    // CPU approaches, blocks occasionally and attacks at close range.
    const distance=player.position.x-cpu.position.x;
    if(Math.abs(distance)>1.35)cpu.position.x+=Math.sign(distance)*1.1*dt;
    cpu.position.x=THREE.MathUtils.clamp(cpu.position.x,-6,6);
    cpu.userData.walk+=dt*7;cpu.userData.leftLeg.rotation.x=Math.sin(cpu.userData.walk)*.2;cpu.userData.rightLeg.rotation.x=-Math.sin(cpu.userData.walk)*.2;
    cpu.userData.attack=Math.max(0,cpu.userData.attack-dt);
    cpu.userData.hit=Math.max(0,cpu.userData.hit-dt);
    if(Math.abs(distance)<1.65&&cpu.userData.attack<=0&&Math.random()<.025){
      cpu.userData.attack=.7;const blocked=held.block;const damage=Math.max(3,Math.round((8+matchEnemy*1.7)*(blocked?.25:1)));playerHP=Math.max(0,playerHP-damage);player.userData.hit=.2;updateHealth();if(playerHP<=0)finishRound(false);
    }
    updateHealth();
  }
  // subtle idle breathing
  const t=performance.now()*.001;
  [player,cpu].forEach((f,idx)=>{if(f&&f.userData.torso)f.userData.torso.position.y=1.42+Math.sin(t*2+idx)*.018;});
  renderer.render(scene,camera);
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.set(0,3.2,Math.max(16,18*(w/h<.65?1.08:1)));camera.lookAt(0,2.3,0);}
window.addEventListener('resize',resize);resize();updateLabels();animate();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
