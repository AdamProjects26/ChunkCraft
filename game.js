import * as THREE from 'three';
import {t as translate} from './i18n.js';

// ChunkCraft: chunk data, meshing, rendering, and player simulation are kept as separate systems.
const CHUNK_X=16, CHUNK_Z=16, CHUNK_Y=128, WATERLINE=29;let RENDER_RADIUS=2;
const ID={grass:1,dirt:2,stone:3,sand:4,wood:5,leaves:6,water:7,glass:8,ore:9,planks:10,table:11,stoneBricks:12,sandstone:13,furnace:14,slab:15,stairs:16,torch:17,fence:18,door:19,chest:20,coal:21,stick:22,doorOpen:23,apple:24,bread:25,pork:26,stew:27,seed:28};
const BLOCKS=[
  {id:ID.grass,key:'item.grass',hardness:.48,tile:0,color:0x679b40,placeable:true},{id:ID.dirt,key:'item.dirt',hardness:.42,tile:2,color:0x835a3d,placeable:true},{id:ID.stone,key:'item.stone',hardness:.9,tile:3,color:0x858585,placeable:true},{id:ID.sand,key:'item.sand',hardness:.38,tile:4,color:0xdeca88,placeable:true},{id:ID.wood,key:'item.wood',hardness:.62,tile:5,color:0x93643a,placeable:true},{id:ID.leaves,key:'item.leaves',hardness:.3,tile:8,color:0x3b7435,placeable:true},{id:ID.water,key:'item.water',hardness:.7,tile:10,color:0x438fc0,placeable:true},{id:ID.glass,key:'item.glass',hardness:.28,tile:9,color:0xb8d6d1,placeable:true},{id:ID.ore,key:'item.ore',hardness:1.05,tile:11,color:0x777a76,placeable:true},{id:ID.planks,key:'item.planks',hardness:.55,tile:7,color:0xa87948,placeable:true},
  {id:ID.table,key:'item.craftingTable',hardness:.6,tile:12,color:0xa87948,placeable:true},{id:ID.stoneBricks,key:'item.stoneBricks',hardness:.9,tile:13,color:0x858585,placeable:true},{id:ID.sandstone,key:'item.sandstone',hardness:.5,tile:14,color:0xdeca88,placeable:true},{id:ID.furnace,key:'item.furnace',hardness:1,tile:15,color:0x777a76,placeable:true},{id:ID.slab,key:'item.slab',hardness:.4,tile:16,color:0xa87948,placeable:true},{id:ID.stairs,key:'item.stairs',hardness:.5,tile:17,color:0xa87948,placeable:true},{id:ID.torch,key:'item.torch',hardness:.1,tile:18,color:0xeebd59,placeable:true},{id:ID.fence,key:'item.fence',hardness:.5,tile:19,color:0xa87948,placeable:true},{id:ID.door,key:'item.door',hardness:.5,tile:20,color:0xa87948,placeable:true},{id:ID.chest,key:'item.chest',hardness:.6,tile:21,color:0x93643a,placeable:true},{id:ID.coal,key:'item.coal',hardness:0,tile:22,color:0x333333,placeable:false},{id:ID.stick,key:'item.stick',hardness:0,tile:23,color:0x93643a,placeable:false},{id:ID.doorOpen,key:'item.door',hardness:.5,tile:7,color:0xa87948,placeable:false},{id:ID.apple,key:'item.apple',hardness:0,tile:0,color:0xc52f2f,placeable:false},{id:ID.bread,key:'item.bread',hardness:0,tile:0,color:0xc9953b,placeable:false},{id:ID.pork,key:'item.pork',hardness:0,tile:0,color:0xc98168,placeable:false},{id:ID.stew,key:'item.stew',hardness:0,tile:0,color:0x8c482f,placeable:false},{id:ID.seed,key:'item.seed',hardness:0,tile:0,color:0xe5be39,placeable:false}
];
const blockById=new Map(BLOCKS.map(b=>[b.id,b]));const FOOD_VALUES={[ID.apple]:4,[ID.bread]:5,[ID.pork]:8,[ID.stew]:6};
const $=s=>document.querySelector(s);
const view=$('#viewport'),bar=$('#hotbar'),debugEl=$('#debug'),menu=$('#menu'),gameEl=$('#game'),mainMenu=$('#main-menu'),meter=$('#break-meter'),toastEl=$('#toast');
const worldBadge=$('#world-badge'),worldQuitButton=$('#world-quit-button'),importInput=$('#import-world-input');
const SETTINGS_KEY='chunkcraft-settings';
const DEFAULT_BINDINGS={forward:'KeyW',backward:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',sprint:'ShiftLeft',fly:'KeyF',inventory:'KeyE',debug:'F3'};
function loadSettings(){const base={renderDistance:2,fov:75,sensitivity:1,volume:100,invertY:false,fog:true,ao:false,clouds:true,crisp:true,language:'en',settingsTab:'general',bindings:{...DEFAULT_BINDINGS}};try{const saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}');const langs=['en','pl','es','de','fr'];return {...base,...saved,bindings:{...DEFAULT_BINDINGS,...(saved.bindings||{})},renderDistance:Math.max(2,Math.min(24,Math.round(Number(saved.renderDistance)||2))),fov:Math.max(60,Math.min(100,Number(saved.fov)||75)),sensitivity:Math.max(.2,Math.min(3,Number(saved.sensitivity)||1)),volume:Math.max(0,Math.min(100,Number.isFinite(Number(saved.volume))?Number(saved.volume):100)),invertY:!!saved.invertY,fog:saved.fog!==false,ao:!!saved.ao,clouds:saved.clouds!==false,crisp:saved.crisp!==false,language:langs.includes(saved.language)?saved.language:'en',settingsTab:['general','graphics','controls'].includes(saved.settingsTab)?saved.settingsTab:'general'};}catch{return base;}}
const settings=loadSettings();RENDER_RADIUS=settings.renderDistance;let language=settings.language;
function t(key){return translate(key,language);}
function applyLanguage(){document.documentElement.lang=language;document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));document.querySelectorAll('.language-select').forEach(el=>el.value=language);bar.setAttribute('aria-label',t('hotbar'));$('#inventory-screen').setAttribute('aria-label',t('inventory'));if(typeof healthBarEl!=='undefined'){healthBarEl.setAttribute('aria-label',t('health'));hungerBarEl.setAttribute('aria-label',t('hunger'));oxygenBarEl.setAttribute('aria-label',t('oxygen'));}renderHotbar();if(typeof renderInventoryUI==='function')renderInventoryUI();}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}}
let audioContext=null;function sfx(kind,blockId=0){if(!settings.volume)return;try{audioContext||=new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const c=audioContext,now=c.currentTime,gain=c.createGain();gain.gain.value=settings.volume/100*.11;gain.connect(c.destination);let freq=kind==='click'?560:kind==='place'?330:kind==='splash'?240:kind==='bubble'?180:kind==='eat'?150:kind==='break'?115:kind==='dig'?210:170;if(kind==='step')freq=blockId===ID.sand?105:blockId===ID.wood?185:blockId===ID.stone?115:145;const osc=c.createOscillator(),env=c.createGain();osc.type=kind==='click'?'square':kind==='bubble'?'sine':kind==='eat'?'triangle':'triangle';osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(Math.max(45,freq*(kind==='bubble'?1.8:.55)),now+(kind==='click'?.055:kind==='step'?.09:.18));env.gain.setValueAtTime(.001,now);env.gain.exponentialRampToValueAtTime(1,now+.008);env.gain.exponentialRampToValueAtTime(.001,now+(kind==='click'?.07:kind==='step'?.12:.24));osc.connect(env);env.connect(gain);osc.start(now);osc.stop(now+.26);if(['dig','break','splash','eat','step'].includes(kind)){const n=Math.floor(c.sampleRate*.12),buffer=c.createBuffer(1,n,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);const noise=c.createBufferSource(),ng=c.createGain(),filter=c.createBiquadFilter();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='splash'?750:kind==='eat'?420:kind==='step'&&blockId===ID.sand?850:1800;ng.gain.setValueAtTime(kind==='dig'?.15:.32,now);ng.gain.exponentialRampToValueAtTime(.001,now+.12);noise.connect(filter);filter.connect(ng);ng.connect(gain);noise.start(now);noise.stop(now+.13);}}catch{}}
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click');});

let chunkQueue=[],queuedChunks=new Set(),plannedCenterX=NaN,plannedCenterZ=NaN,plannedRadius=0,meshQueue=[];const waterLevels=new Map();let waterFlowClock=0;
let worldName='New World',starterKit=false,timeOfDay=.25,worldStarted=false,settingsReturn='main-menu',currentWorldId=null,currentWorldCreatedAt=0,quitTargetPage=null;const CYCLE_SECONDS=720;let health=20,hunger=20,oxygen=10,playerDead=false,underwater=false,wetLast=false,hungerAccumulator=0,regenAccumulator=0,starveAccumulator=0,drownAccumulator=0,oxygenAccumulator=0,rightMouseDown=false,eatHold=0,autosaveElapsed=0;
const worldEdits=new Map(),worldEditsByChunk=new Map();
function hashText(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return h>>>0;}
let activeSeed=String(settings.seedText||'0'),worldSeed=hashText(activeSeed)||1;
function makeSeededSeed(value){return hashText(value)||1;}

function makePixelAtlas(){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d'),atlas=ctx.createImageData(128,128);
  const palettes=[
    ['#568d37','#679b40','#78a94a','#4c7f32'],['#5c9638','#6ca242','#4f8432','#9c6b45'],
    ['#76503a','#835a3d','#936747','#684735'],['#777878','#858585','#92918e','#626565'],
    ['#d1ba76','#deca88','#c5ad69','#ead798'],['#80552f','#93643a','#714823','#a16f42'],
    ['#a77b48','#bc9259','#8c6339','#d0a96d'],['#a87948','#93673d','#bd8b55','#795535'],
    ['#315f2e','#3b7435','#4b853b','#609043'],['#b8d6d1','#d1e5dc','#91bdb7','#edf3e8'],
    ['#347cae','#438fc0','#286e9e','#64a8c9'],['#686b68','#777a76','#898981','#b8793c'],
    ['#80572f','#93693b','#a57a46','#664729'],['#707575','#838784','#92948d','#565b5b'],['#c7ae75','#d8c28b','#b59a62','#e0d0a2'],['#62676a','#777b7c','#8a8d89','#292d2e'],
    ['#9c7045','#b68854','#865c38','#67472e'],['#8d6039','#a77748','#76502f','#bd8a54'],['#884f24','#bd722b','#e5a53f','#f5d16b'],['#76502e','#94653b','#a87848','#583d27'],
    ['#78502c','#9b6a38','#be8a4c','#e1b34d'],['#443d32','#292927','#55524b','#77746b'],['#a57a49','#c0925b','#8b613a','#d2a66d'],['#6b472c','#815832','#a16d3a','#d0a057']
  ];
  const seedRand=seed=>{let n=seed;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;}};
  function put(x,y,color,alpha=255){const n=parseInt(color.slice(1),16),i=(y*128+x)*4;atlas.data[i]=(n>>16)&255;atlas.data[i+1]=(n>>8)&255;atlas.data[i+2]=n&255;atlas.data[i+3]=alpha;}
  for(let tile=0;tile<24;tile++){
    const ox=(tile%8)*16,oy=Math.floor(tile/8)*16,p=palettes[tile],rand=seedRand(773+tile*977);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      let color=p[Math.floor(rand()*p.length)],alpha=255;
      if(tile===1){color=y<4?p[Math.floor(rand()*3)]:palettes[2][Math.floor(rand()*4)];if(y===3&&rand()>.43)color=palettes[2][Math.floor(rand()*4)];}
      if(tile===3){const row=Math.floor(y/4),offset=row%2?2:0;const seam=y%4===0||((x+offset)%8===0);color=seam?p[0]:p[1+Math.floor(rand()*3)];}
      if(tile===5){color=(x%5===0||x%5===1)?p[0]:p[Math.floor(rand()*3)+1];if((x===7||x===8)&&y>5&&y<10)color=p[0];}
      if(tile===6){const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));color=d<2?p[0]:d<4?p[1]:d<6?p[2]:p[3];if((x===7||x===8)&&y>4&&y<11)color=p[0];}
      if(tile===7){const seam=y===0||y===7||y===15||((x===3||x===12)&&y%7===0);color=seam?p[0]:p[1+Math.floor(rand()*3)];if((x===6||x===7)&&y===3)color=p[0];}
      if(tile===8){color=p[Math.floor(rand()*p.length)];if(rand()<.16)alpha=0;}
      if(tile===9){color=(x===0||x===15||y===0||y===15||x===y||x===15-y)?p[1]:p[0];if((x===4&&y===3)||(x===5&&y===3))color=p[3];}
      if(tile===10){color=p[(Math.floor(y/3)+Math.floor(rand()*2))%p.length];}
      if(tile===11){color=rand()<.1?p[3]:p[Math.floor(rand()*3)];}
      if(tile===12){color=(x<2||y<2||x>13||y>13)?p[0]:((x+y)%5===0?p[3]:p[1+Math.floor(rand()*2)]);}
      if(tile===13){const mortar=y%5===0||((x+(Math.floor(y/5)%2)*3)%8===0);color=mortar?p[0]:p[1+Math.floor(rand()*3)];}
      if(tile===14){color=y%5===0?p[0]:p[1+Math.floor(rand()*3)];if((x===5||x===10)&&y>4&&y<12)color=p[0];}
      if(tile===15){color=(x<2||x>13||y<2||y>13)?p[0]:p[2];if(x>=4&&x<=11&&y>=5&&y<=11)color=(x===4||x===11||y===5||y===11)?p[0]:p[1];if(y===9&&x>=6&&x<=9)color=p[3];}
      if(tile===16){color=y===0||y===15?p[0]:p[1+Math.floor(rand()*3)];if(x===4&&y===6)color=p[0];}
      if(tile===17){color=(x%5===0||x%5===1)?p[0]:p[Math.floor(rand()*3)+1];if(y===0||y===15)color=p[0];}
      if(tile===18){color=x===7||x===8?(y<5?p[3]:p[2]):p[Math.floor(rand()*2)];if((x===7||x===8)&&y<5)color=p[3];}
      if(tile===19){color=(x<3||x>12)?p[0]:((y%7===0&&(x===5||x===10))?p[0]:p[1+Math.floor(rand()*2)]);}
      if(tile===20){color=x%4===0?p[0]:p[1+Math.floor(rand()*3)];if((x===4||x===11)&&(y===3||y===12))color=p[0];if(x>=6&&x<=9&&y>=7&&y<=9)color=p[3];}
      if(tile===21){color=(y<3||y>12||x<2||x>13)?p[0]:p[1+Math.floor(rand()*2)];if(x>=7&&x<=9&&y>=6&&y<=10)color=p[3];}
      if(tile===22){color=p[Math.floor(rand()*3)];if(rand()>.55)color=p[0];}
      if(tile===23){color=(x%5<2)?p[0]:p[1+Math.floor(rand()*3)];}
      put(ox+x,oy+y,color,alpha);
    }
  }
  ctx.putImageData(atlas,0,0);
  const texture=new THREE.CanvasTexture(canvas);texture.flipY=true;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;texture.wrapS=THREE.ClampToEdgeWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
  return {texture,canvas};
}
const pixelAtlas=makePixelAtlas();
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,settings.crisp?1.25:1));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;view.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91c9de);scene.fog=settings.fog?new THREE.Fog(0x91c9de,Math.max(36,RENDER_RADIUS*16*.68),Math.max(56,RENDER_RADIUS*16)):null;
const camera=new THREE.PerspectiveCamera(settings.fov,innerWidth/innerHeight,.1,Math.max(180,RENDER_RADIUS*24));camera.rotation.order='YXZ';
const hemisphere=new THREE.HemisphereLight(0xd9efff,0x77705b,.78);scene.add(hemisphere);
const sun=new THREE.DirectionalLight(0xfff4dc,1.15);sun.position.set(-45,90,35);scene.add(sun);scene.add(sun.target);
const moonLight=new THREE.DirectionalLight(0x97a9d4,.12);scene.add(moonLight);scene.add(moonLight.target);
const currentSky=new THREE.Color(0x91c9de),daySky=new THREE.Color(0x91c9de),twilightSky=new THREE.Color(0xe99b78),nightSky=new THREE.Color(0x101a38),dayCloud=new THREE.Color(0xe8f0ed),nightCloud=new THREE.Color(0x69738a);
let sunGroup,moonGroup,starField;
const worldRoot=new THREE.Group();scene.add(worldRoot);const cloudRoot=new THREE.Group();scene.add(cloudRoot);let cloudMesh=null,cloudOriginX=NaN,cloudOriginZ=NaN;
const opaqueMaterial=new THREE.MeshLambertMaterial({map:pixelAtlas.texture,vertexColors:true,alphaTest:.35});
const waterTexture=pixelAtlas.texture.clone();waterTexture.wrapS=THREE.RepeatWrapping;waterTexture.wrapT=THREE.ClampToEdgeWrapping;const waterMaterial=new THREE.MeshLambertMaterial({map:waterTexture,vertexColors:true,transparent:true,opacity:.76,depthWrite:false});
const glassMaterial=new THREE.MeshLambertMaterial({map:pixelAtlas.texture,vertexColors:true,transparent:true,opacity:.62,depthWrite:false});
const chunks=new Map();
function applyFog(){scene.fog=settings.fog?new THREE.Fog(currentSky,Math.max(36,RENDER_RADIUS*16*.68),Math.max(56,RENDER_RADIUS*16)):null;}
function scheduleMeshRebuild(){meshQueue=[...chunks.values()];}
function applyCrisp(){pixelAtlas.texture.magFilter=THREE.NearestFilter;pixelAtlas.texture.minFilter=THREE.NearestFilter;pixelAtlas.texture.generateMipmaps=false;pixelAtlas.texture.needsUpdate=true;renderer.setPixelRatio(Math.min(devicePixelRatio,settings.crisp?1.25:1));}
const mod=(n,m)=>((n%m)+m)%m;
const ckey=(x,z)=>x+','+z;
// Coordinate-seeded LCG output keeps terrain, ore, trees, and clouds repeatable independent of chunk load order.
function hash2(x,z,salt=0){let state=(worldSeed^Math.imul(x,374761393)^Math.imul(z,668265263)^Math.imul(salt,2246822519))>>>0;state=(Math.imul(state,1664525)+1013904223)>>>0;state^=state>>>16;state=Math.imul(state,0x7feb352d);state^=state>>>15;return (state>>>0)/4294967296;}
function heightAt(x,z){const phaseX=(worldSeed&65535)*.0001,phaseZ=(worldSeed>>>16)*.0001;const broad=Math.sin(x*.047+phaseX+Math.cos(z*.033+phaseZ)*1.7)*4.3+Math.cos(z*.061+phaseZ-x*.019)*3.2;const detail=(hash2(Math.floor(x/5),Math.floor(z/5),17)-.5)*2.3;return Math.max(8,Math.floor(29+broad+detail));}
function createSkyBodies(){
  function orb(moon=false){const g=new THREE.Group(),geo=new THREE.BoxGeometry(2.2,2.2,1.4),warm=new THREE.MeshBasicMaterial({color:0xf5bc45}),bright=new THREE.MeshBasicMaterial({color:0xffe57b}),cool=new THREE.MeshBasicMaterial({color:0xd5d9e1}),shade=new THREE.MeshBasicMaterial({color:0x8994aa});const sunPixels=['.###.','#####','#####','#####','.###.'],moonPixels=['.###.','####.','####.','.###.','.##..'];const rows=moon?moonPixels:sunPixels;for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(rows[y][x]==='#'){let mat=moon?cool:((x+y)%3===0?bright:warm);if(moon&&((x===2&&y===1)||(x===3&&y===3)))mat=shade;const m=new THREE.Mesh(geo,mat);m.position.set((x-2)*2.35,(2-y)*2.35,0);g.add(m);}if(!moon){for(const [x,y] of [[0,2],[4,2],[2,0],[2,4]]){const ray=new THREE.Mesh(geo,bright);ray.scale.set(.75,.75,.7);ray.position.set((x-2)*7,(2-y)*7,0);g.add(ray);}}return g;}
  sunGroup=orb(false);moonGroup=orb(true);scene.add(sunGroup,moonGroup);
}
function createStarField(){const positions=new Float32Array(150*3);for(let i=0;i<150;i++){positions[i*3]=(hash2(i,1,613)-.5)*230;positions[i*3+1]=25+hash2(i,2,617)*105;positions[i*3+2]=(hash2(i,3,619)-.5)*230;}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));starField=new THREE.Points(geo,new THREE.PointsMaterial({color:0xe5ebff,size:1.35,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));scene.add(starField);}
function smooth(a,b,x){const n=Math.max(0,Math.min(1,(x-a)/(b-a)));return n*n*(3-2*n);}
function updateDayNight(dt=0){timeOfDay=(timeOfDay+dt/CYCLE_SECONDS)%1;const angle=timeOfDay*Math.PI*2,sunHeight=Math.sin(angle),day=smooth(-.18,.3,sunHeight),twilight=(1-smooth(.02,.62,Math.abs(sunHeight)))*.88;currentSky.copy(nightSky).lerp(daySky,day).lerp(twilightSky,twilight);scene.background.copy(currentSky);if(scene.fog)scene.fog.color.copy(currentSky);hemisphere.intensity=.12+.63*day+.08*twilight;hemisphere.color.copy(currentSky);hemisphere.groundColor.set(day>.4?0x77705b:0x252b3d);sun.intensity=.025+day*1.24+twilight*.12;sun.color.set(day>.35?0xfff1d4:0xffa16b);moonLight.intensity=.025+(1-day)*.18;sun.position.set(player.x+Math.cos(angle)*90,player.y+Math.sin(angle)*90,player.z-30);sun.target.position.set(player.x,player.y,player.z);const moonAngle=angle+Math.PI;moonLight.position.set(player.x+Math.cos(moonAngle)*80,player.y+Math.sin(moonAngle)*80,player.z-25);moonLight.target.position.set(player.x,player.y,player.z);sunGroup.position.set(player.x+Math.cos(angle)*95,player.y+Math.sin(angle)*68,player.z-70);moonGroup.position.set(player.x+Math.cos(moonAngle)*95,player.y+Math.sin(moonAngle)*68,player.z-70);sunGroup.visible=sunHeight>-.12;moonGroup.visible=-sunHeight>-.12;if(starField){starField.position.set(player.x,player.y+1.6,player.z);starField.material.opacity=Math.max(0,1-day*1.25-twilight*.15);}if(cloudMesh)cloudMesh.material.color.copy(nightCloud).lerp(dayCloud,day);}
function rebuildClouds(){while(cloudRoot.children.length){const old=cloudRoot.children[cloudRoot.children.length-1];cloudRoot.remove(old);old.geometry?.dispose();old.material?.dispose();}cloudMesh=null;if(!settings.clouds)return;const ox=Math.floor(player.x/128)*128,oz=Math.floor(player.z/128)*128;cloudOriginX=ox;cloudOriginZ=oz;const geometry=new THREE.BoxGeometry(1,1,1),material=new THREE.MeshLambertMaterial({color:0xe8f0ed}),dummy=new THREE.Object3D(),positions=[];for(let i=0;i<18;i++){const r=hash2(i+ox/128,oz/128,401),q=hash2(i+37+ox/128,oz/128,409),cx=(r*136|0)-68,cz=(q*136|0)-68,y=(55+hash2(i,ox+oz,419)*16)|0,len=3+Math.floor(hash2(i,cz,421)*6),wid=1+Math.floor(hash2(i,cx,431)*3);for(let x=0;x<len;x++)for(let z=0;z<wid;z++)if(x===0||x===len-1||z===0||z===wid-1||hash2(x+i,z,433)>.25)positions.push([cx+x,y+(z===0&&x%3===0?1:0),cz+z]);}cloudMesh=new THREE.InstancedMesh(geometry,material,positions.length);positions.forEach((p,i)=>{dummy.position.set(p[0],p[1],p[2]);dummy.scale.set(1,1,1);dummy.updateMatrix();cloudMesh.setMatrixAt(i,dummy.matrix);});cloudMesh.instanceMatrix.needsUpdate=true;cloudRoot.add(cloudMesh);cloudRoot.position.set(ox,0,oz);}

function isSolid(id){return id!==0&&id!==ID.water&&id!==ID.leaves&&id!==ID.doorOpen&&id!==ID.torch;}
function getChunk(cx,cz){return chunks.get(ckey(cx,cz));}
function getBlock(x,y,z){if(y<0)return ID.stone;if(y>=CHUNK_Y)return 0;const ch=getChunk(Math.floor(x/CHUNK_X),Math.floor(z/CHUNK_Z));if(!ch)return 0;return ch.data[mod(y,CHUNK_Y)*CHUNK_X*CHUNK_Z+mod(z,CHUNK_Z)*CHUNK_X+mod(x,CHUNK_X)];}
function setLocal(ch,x,y,z,id){if(x<0||x>=16||z<0||z>=16||y<0||y>=128)return;ch.data[y*256+z*16+x]=id;}
function generateChunk(cx,cz){
  const ch={cx,cz,data:new Uint8Array(CHUNK_X*CHUNK_Z*CHUNK_Y),group:new THREE.Group(),buffers:Object.create(null),dirty:true};
  // Terrain strata are filled column-by-column; deterministic hashes make every visit identical.
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const wx=cx*16+x,wz=cz*16+z,h=heightAt(wx,wz), sandy=h<=WATERLINE+1;
    for(let y=0;y<=h;y++){
      let id=y===h?(sandy?ID.sand:ID.grass):y>=h-3?(sandy?ID.sand:ID.dirt):ID.stone;
      if(y<h-4&&y>5&&hash2(wx+y*7,wz-y*3,29)>.992)id=ID.ore;
      setLocal(ch,x,y,z,id);
    }
    for(let y=h+1;y<=WATERLINE;y++)setLocal(ch,x,y,z,ID.water);
  }
  // Tree candidates include a small border so canopies join cleanly across chunk edges.
  for(let wz=cz*16-2;wz<cz*16+18;wz++)for(let wx=cx*16-2;wx<cx*16+18;wx++){
    if(hash2(wx+817,wz-391,71)<.984)continue;
    const h=heightAt(wx,wz);if(h< WATERLINE+2||hash2(wx,wz,83)>.57)continue;
    const trunk=4+Math.floor(hash2(wx+20,wz-9,97)*2);
    for(let yy=1;yy<=trunk;yy++)setLocal(ch,wx-cx*16,h+yy,wz-cz*16,ID.wood);
    for(let yy=trunk-1;yy<=trunk+2;yy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
      if(Math.abs(dx)+Math.abs(dz)+(yy===trunk+2?1:0)>3)continue;
      if(getLocal(ch,wx-cx*16+dx,h+yy,wz-cz*16+dz)===0)setLocal(ch,wx-cx*16+dx,h+yy,wz-cz*16+dz,ID.leaves);
    }
  }
  const savedEdits=worldEditsByChunk.get(ckey(cx,cz));if(savedEdits)for(const [index,id] of savedEdits)ch.data[index]=id;
  ch.group.position.set(cx*16,0,cz*16);worldRoot.add(ch.group);chunks.set(ckey(cx,cz),ch);return ch;
}
function getLocal(ch,x,y,z){if(x<0||x>=16||z<0||z>=16||y<0||y>=128)return 0;return ch.data[y*256+z*16+x];}

// Face templates point outward; flat face values give a crisp daylight-style shade.
const faces=[
 {n:[1,0,0],p:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],shade:.78},
 {n:[-1,0,0],p:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],shade:.74},
 {n:[0,1,0],p:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],shade:1},
 {n:[0,-1,0],p:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:.48},
 {n:[0,0,1],p:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]],shade:.86},
 {n:[0,0,-1],p:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],shade:.8}
];
const doorFaces=[
 {n:[1,0,0],p:[[.14,0,0],[.14,1,0],[.14,1,1],[.14,0,1]],shade:.78},{n:[-1,0,0],p:[[.04,0,1],[.04,1,1],[.04,1,0],[.04,0,0]],shade:.74},
 {n:[0,1,0],p:[[.04,1,1],[.14,1,1],[.14,1,0],[.04,1,0]],shade:1},{n:[0,-1,0],p:[[.04,0,0],[.14,0,0],[.14,0,1],[.04,0,1]],shade:.48},
 {n:[0,0,1],p:[[.14,0,1],[.14,1,1],[.04,1,1],[.04,0,1]],shade:.86},{n:[0,0,-1],p:[[.04,0,0],[.04,1,0],[.14,1,0],[.14,0,0]],shade:.8}
];
const slabFaces=[
 {n:[1,0,0],p:[[1,0,0],[1,.5,0],[1,.5,1],[1,0,1]],shade:.78},{n:[-1,0,0],p:[[0,0,1],[0,.5,1],[0,.5,0],[0,0,0]],shade:.74},
 {n:[0,1,0],p:[[0,.5,1],[1,.5,1],[1,.5,0],[0,.5,0]],shade:1},{n:[0,-1,0],p:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:.48},
 {n:[0,0,1],p:[[1,0,1],[1,.5,1],[0,.5,1],[0,0,1]],shade:.86},{n:[0,0,-1],p:[[0,0,0],[0,.5,0],[1,.5,0],[1,0,0]],shade:.8}
];
const stairFaces=[
 {n:[0,-1,0],p:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:.48},
 {n:[0,1,0],p:[[0,.5,1],[1,.5,1],[1,.5,.5],[0,.5,.5]],shade:1},
 {n:[0,1,0],p:[[0,1,.5],[1,1,.5],[1,1,0],[0,1,0]],shade:1},
 {n:[0,0,-1],p:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]],shade:.8},
 {n:[0,0,1],p:[[1,0,1],[1,.5,1],[0,.5,1],[0,0,1]],shade:.86},
 {n:[0,0,-1],p:[[0,.5,.5],[0,1,.5],[1,1,.5],[1,.5,.5]],shade:.8},
 {n:[1,0,0],p:[[1,0,0],[1,.5,0],[1,.5,1],[1,0,1]],shade:.78},
 {n:[1,0,0],p:[[1,.5,0],[1,1,0],[1,1,.5],[1,.5,.5]],shade:.78},
 {n:[-1,0,0],p:[[0,0,1],[0,.5,1],[0,.5,0],[0,0,0]],shade:.74},
 {n:[-1,0,0],p:[[0,.5,.5],[0,1,.5],[0,1,0],[0,.5,0]],shade:.74}
];
const torchFaces=[
 {n:[1,0,0],p:[[.6,0,.4],[.6,.8,.4],[.6,.8,.6],[.6,0,.6]],shade:.78},{n:[-1,0,0],p:[[.4,0,.6],[.4,.8,.6],[.4,.8,.4],[.4,0,.4]],shade:.74},
 {n:[0,1,0],p:[[.4,.8,.6],[.6,.8,.6],[.6,.8,.4],[.4,.8,.4]],shade:1},{n:[0,-1,0],p:[[.4,0,.4],[.6,0,.4],[.6,0,.6],[.4,0,.6]],shade:.48},
 {n:[0,0,1],p:[[.6,0,.6],[.6,.8,.6],[.4,.8,.6],[.4,0,.6]],shade:.86},{n:[0,0,-1],p:[[.4,0,.4],[.4,.8,.4],[.6,.8,.4],[.6,0,.4]],shade:.8}
];
function textureTile(id,faceIndex){
  if(id===ID.grass)return faceIndex===2?0:faceIndex===3?2:1;
  if(id===ID.wood)return faceIndex===2||faceIndex===3?6:5;
  if(id===ID.doorOpen)return 20;
  return blockById.get(id)?.tile??3;
}
function ensureBufferCapacity(buf,vertices,usedVertices,usedIndices){
  if(vertices<=buf.positions.length/3)return;
  let cap=buf.positions.length/3;while(cap<vertices)cap*=2;
  const positions=new Float32Array(cap*3),normals=new Float32Array(cap*3),colors=new Float32Array(cap*3),uvs=new Float32Array(cap*2),indices=new Uint32Array(cap/4*6);
  positions.set(buf.positions.subarray(0,usedVertices*3));normals.set(buf.normals.subarray(0,usedVertices*3));colors.set(buf.colors.subarray(0,usedVertices*3));uvs.set(buf.uvs.subarray(0,usedVertices*2));indices.set(buf.indices.subarray(0,usedIndices));
  buf.positions=positions;buf.normals=normals;buf.colors=colors;buf.uvs=uvs;buf.indices=indices;
}
function buildGeometry(ch,filter,kind){
  let buf=ch.buffers[kind];let vertexCount=0,indexCount=0;
  for(let y=0;y<128;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const id=getLocal(ch,x,y,z);if(!id||!filter(id))continue;
    const wx=ch.cx*16+x,wz=ch.cz*16+z;const waterHeight=id===ID.water?(waterLevels.get(wx+','+y+','+wz)??8)/8:1;
    const templates=id===ID.doorOpen?doorFaces:id===ID.slab?slabFaces:id===ID.stairs?stairFaces:id===ID.torch?torchFaces:faces;for(let fi=0;fi<templates.length;fi++){
      const f=templates[fi],nx=x+f.n[0],ny=y+f.n[1],nz=z+f.n[2];
      const neighbor=nx>=0&&nx<16&&nz>=0&&nz<16?getLocal(ch,nx,ny,nz):getBlock(wx+f.n[0],ny,wz+f.n[2]);
      if(neighbor===id||(isSolid(neighbor)&&neighbor!==ID.glass&&id!==ID.leaves))continue;
      if(id===ID.water&&neighbor===ID.water)continue;
      if(!buf)buf=ch.buffers[kind]={positions:new Float32Array(1024*3),normals:new Float32Array(1024*3),colors:new Float32Array(1024*3),uvs:new Float32Array(1024*2),indices:new Uint32Array(1024/4*6)};
      ensureBufferCapacity(buf,vertexCount+4,vertexCount,indexCount);
      const tile=textureTile(id,fi),col=tile%8,row=Math.floor(tile/8),u0=(col*16+.5)/128,u1=((col+1)*16-.5)/128,vTop=1-(row*16+.5)/128,vBottom=1-((row+1)*16-.5)/128;
      for(let c=0;c<4;c++){
        const p=f.p[c],v=(vertexCount+c)*3,uv=(vertexCount+c)*2;
        buf.positions[v]=x+p[0];buf.positions[v+1]=y+(id===ID.water&&p[1]>.5?waterHeight:p[1]);buf.positions[v+2]=z+p[2];
        buf.normals[v]=f.n[0];buf.normals[v+1]=f.n[1];buf.normals[v+2]=f.n[2];
        let shade=f.shade;if(settings.ao){const sx=p[0]===1?1:-1,sy=p[1]===1?1:-1,sz=p[2]===1?1:-1;const ox=wx+p[0],oy=y+p[1],oz=wz+p[2];let occ=0;if(isSolid(getBlock(ox+(f.n[0]===0?sx:0),oy+(f.n[1]===0?sy:0),oz+(f.n[2]===0?sz:0))))occ++;if(isSolid(getBlock(ox+f.n[0],oy+f.n[1],oz+f.n[2])))occ++;if(isSolid(getBlock(ox+(f.n[0]===0?sx:0)+f.n[0],oy+(f.n[1]===0?sy:0)+f.n[1],oz+(f.n[2]===0?sz:0)+f.n[2])))occ++;shade*=1-occ*.09;}buf.colors[v]=shade;buf.colors[v+1]=shade;buf.colors[v+2]=shade;
        if(f.n[1]!==0){buf.uvs[uv]=c===1||c===2?u1:u0;buf.uvs[uv+1]=c===2||c===3?vBottom:vTop;}
        else{buf.uvs[uv]=c>=2?u1:u0;buf.uvs[uv+1]=c===0||c===3?vBottom:vTop;}
      }
      const q=vertexCount;buf.indices[indexCount++]=q;buf.indices[indexCount++]=q+1;buf.indices[indexCount++]=q+2;buf.indices[indexCount++]=q;buf.indices[indexCount++]=q+2;buf.indices[indexCount++]=q+3;vertexCount+=4;
    }
  }
  if(!indexCount)return null;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(buf.positions.subarray(0,vertexCount*3),3));geo.setAttribute('normal',new THREE.BufferAttribute(buf.normals.subarray(0,vertexCount*3),3));geo.setAttribute('color',new THREE.BufferAttribute(buf.colors.subarray(0,vertexCount*3),3));geo.setAttribute('uv',new THREE.BufferAttribute(buf.uvs.subarray(0,vertexCount*2),2));geo.setIndex(new THREE.BufferAttribute(buf.indices.subarray(0,indexCount),1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(8,64,8),66);return geo;
}
function disposeGroup(ch){while(ch.group.children.length){const m=ch.group.children[ch.group.children.length-1];ch.group.remove(m);m.geometry?.dispose();}}
function rebuildChunk(ch){disposeGroup(ch);for(const [kind,filter,mat] of [['solid',id=>id!==ID.water&&id!==ID.glass,opaqueMaterial],['water',id=>id===ID.water,waterMaterial],['glass',id=>id===ID.glass,glassMaterial]]){const geo=buildGeometry(ch,filter,kind);if(geo){const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=true;ch.group.add(mesh);}}
  let lights=0;for(let i=0;i<ch.data.length&&lights<12;i++)if(ch.data[i]===ID.torch){const y=Math.floor(i/256),z=Math.floor((i%256)/16),x=i%16;const light=new THREE.PointLight(0xffbb65,.8,8,2);light.position.set(x+.5,y+.75,z+.5);ch.group.add(light);lights++;}ch.dirty=false;}
function loadChunk(cx,cz){
  if(getChunk(cx,cz))return;
  const ch=generateChunk(cx,cz);rebuildChunk(ch);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=getChunk(cx+dx,cz+dz);if(n)rebuildChunk(n);}
}
function ensureAround(px,pz){
  const cx=Math.floor(px/16),cz=Math.floor(pz/16),radius=RENDER_RADIUS;
  if(cx===plannedCenterX&&cz===plannedCenterZ&&radius===plannedRadius)return;
  plannedCenterX=cx;plannedCenterZ=cz;plannedRadius=radius;
  const keep=chunkQueue.filter(k=>{const [qx,qz]=k.split(',').map(Number);return Math.abs(qx-cx)<=radius&&Math.abs(qz-cz)<=radius;});
  chunkQueue=keep;queuedChunks=new Set(keep);
  const candidates=[];
  for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
    if(dx*dx+dz*dz>radius*radius+.5)continue;const x=cx+dx,z=cz+dz,key=ckey(x,z);
    if(!getChunk(x,z)&&!queuedChunks.has(key)){candidates.push({x,z,key,d:dx*dx+dz*dz});queuedChunks.add(key);}
  }
  candidates.sort((a,b)=>a.d-b.d);chunkQueue.push(...candidates.map(c=>c.key));
  const retired=[];
  for(const [key,ch] of chunks){if(Math.abs(ch.cx-cx)>radius+1||Math.abs(ch.cz-cz)>radius+1){worldRoot.remove(ch.group);disposeGroup(ch);chunks.delete(key);retired.push(ch);}}
  for(const ch of retired)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=getChunk(ch.cx+dx,ch.cz+dz);if(n)rebuildChunk(n);}
}
function processChunkQueue(limit=1){
  let built=0;while(chunkQueue.length&&built<limit){const key=chunkQueue.shift();queuedChunks.delete(key);const [cx,cz]=key.split(',').map(Number);
    if(Math.abs(cx-plannedCenterX)>RENDER_RADIUS||Math.abs(cz-plannedCenterZ)>RENDER_RADIUS)continue;
    if(!getChunk(cx,cz)){loadChunk(cx,cz);built++;}
  }
  if(meshQueue.length){const ch=meshQueue.shift();if(getChunk(ch.cx,ch.cz)===ch)rebuildChunk(ch);}
}


const player={x:.5,y:45,z:.5,vx:0,vy:0,vz:0,yaw:0,pitch:0,onGround:false,flying:false};
const spawnY=heightAt(0,0)+1.02;player.y=spawnY;
const keys=new Set();
const inventory=Array(36).fill(null),craftSlots=Array(9).fill(null),chestInventories=new Map(),droppedItems=[];let fullInvNoticeAt=0;
const starterItems=[ID.grass,ID.dirt,ID.stone,ID.sand,ID.planks,ID.wood,ID.leaves,ID.glass,ID.water];function resetInventory(){inventory.fill(null);if(starterKit){starterItems.forEach((id,i)=>inventory[27+i]={id,count:64});inventory[0]={id:ID.apple,count:5};inventory[1]={id:ID.bread,count:4};inventory[2]={id:ID.pork,count:2};inventory[3]={id:ID.stew,count:2};inventory[4]={id:ID.seed,count:6};}}
resetInventory();
const healthBarEl=$('#health-bar'),hungerBarEl=$('#hunger-bar'),oxygenBarEl=$('#oxygen-bar'),damageFlashEl=$('#damage-flash');
let metersBuilt=false;
function buildMeter(el,src,name){el.replaceChildren();el.setAttribute('aria-label',t(name));for(let i=0;i<10;i++){const shell=document.createElement('span'),base=document.createElement('img'),fill=document.createElement('img');shell.className='meter-icon';base.src=src;base.alt='';base.draggable=false;fill.src=src;fill.alt='';fill.draggable=false;fill.className='meter-fill';shell.append(base,fill);el.appendChild(shell);}}
function buildSurvivalHud(){buildMeter(healthBarEl,'heart.png','health');buildMeter(hungerBarEl,'hunger.png','hunger');buildMeter(oxygenBarEl,'bubble.png','oxygen');metersBuilt=true;updateSurvivalHud();}
function paintMeter(el,value){const icons=el.children;for(let i=0;i<icons.length;i++){const fill=Math.max(0,Math.min(1,value-i));icons[i].classList.toggle('empty',fill<=0);icons[i].classList.toggle('half',fill>0&&fill<1);icons[i].lastElementChild.style.clipPath=fill>=1?'none':fill<=0?'inset(0 100% 0 0)':'inset(0 '+((1-fill)*100)+'% 0 0)';}}
function updateSurvivalHud(){if(!metersBuilt)return;paintMeter(healthBarEl,health/2);paintMeter(hungerBarEl,hunger/2);paintMeter(oxygenBarEl,oxygen);oxygenBarEl.classList.toggle('hidden',!underwater);}
function flashDamage(){damageFlashEl.classList.remove('flash');void damageFlashEl.offsetWidth;damageFlashEl.classList.add('flash');setTimeout(()=>damageFlashEl.classList.remove('flash'),220);}
function die(){if(playerDead)return;playerDead=true;health=0;keys.clear();mouseDown=false;rightMouseDown=false;updateSurvivalHud();if(document.pointerLockElement)document.exitPointerLock();showMenuPage('death-page');saveWorldLocal(true);}
function damagePlayer(amount){if(playerDead)return;health=Math.max(0,health-amount);flashDamage();updateSurvivalHud();if(health<=0)die();}
function respawnPlayer(){const spawn=findSafeLandSpawn();player.x=spawn.x;player.y=spawn.y;player.z=spawn.z;player.vx=player.vy=player.vz=0;player.onGround=false;player.yaw=0;player.pitch=0;health=20;hunger=20;oxygen=10;underwater=false;playerDead=false;drownAccumulator=starveAccumulator=regenAccumulator=0;updateSurvivalHud();hideMenu();enterGame();saveWorldLocal(false);}
function updateSurvival(dt){if(!worldStarted||!locked||inventoryOpen||playerDead)return;const headId=getBlock(Math.floor(player.x),Math.floor(player.y+1.62),Math.floor(player.z));const wasUnderwater=underwater;underwater=headId===ID.water;const bodyWet=underwater||getBlock(Math.floor(player.x),Math.floor(player.y+.4),Math.floor(player.z))===ID.water;$('#water-tint').classList.toggle('active',bodyWet);if(bodyWet&&!wetLast)sfx('splash');wetLast=bodyWet;if(underwater){oxygen=Math.max(0,oxygen-dt);if(oxygen<=0){drownAccumulator+=dt;if(drownAccumulator>=1.5){drownAccumulator-=1.5;damagePlayer(2);sfx('bubble');}}}else{oxygen=Math.min(10,oxygen+dt*5);drownAccumulator=0;}if(hunger<=0){starveAccumulator+=dt;if(starveAccumulator>=4){starveAccumulator-=4;damagePlayer(2);}}else if(hunger>=18&&health<20){regenAccumulator+=dt;if(regenAccumulator>=7){regenAccumulator-=7;health=Math.min(20,health+1);hunger=Math.max(0,hunger-.4);}}else regenAccumulator=0;if(rightMouseDown){eatHold+=dt;if(eatHold>=.38){eatHold=0;eatSelected();}}updateSurvivalHud();}
function eatSelected(){const slot=inventory[27+selected];if(!slot||!FOOD_VALUES[slot.id]||hunger>=20)return false;sfx('eat',slot.id);hunger=Math.min(20,hunger+FOOD_VALUES[slot.id]);slot.count--;if(slot.count<=0)inventory[27+selected]=null;renderHotbar();renderInventoryUI();updateSurvivalHud();return true;}
let selected=0,locked=false,debugOn=false,mouseDown=false,breakTarget=null,breakAmount=0,lastStep=0,lastDigTick=0,lastTime=performance.now(),fps=0,frameCount=0,fpsTime=0;
let inventoryOpen=false,inventoryMode='player',inventoryChestKey='',craftSize=2,cursorStack=null,resumeAfterInventory=false;
const distanceInput=$('#distance-input'),fovInput=$('#fov-input'),sensitivityInput=$('#sensitivity-input'),volumeInput=$('#volume-input'),invertInput=$('#invert-input');
const invScreen=$('#inventory-screen'),mainGrid=$('#main-grid'),hotbarGrid=$('#inventory-hotbar-grid'),craftGrid=$('#craft-grid'),craftOutput=$('#craft-result'),chestGrid=$('#chest-grid'),chestWrap=$('#chest-grid-wrap'),inventoryLayout=document.querySelector('.inventory-layout'),recipeBook=$('#recipe-book'),heldItem=$('#held-item');
const atlasURL=pixelAtlas.canvas.toDataURL();
const recipes=[
 {out:ID.planks,count:4,w:1,h:1,pattern:[ID.wood]},
 {out:ID.bread,count:1,w:3,h:1,pattern:[ID.seed,ID.seed,ID.seed]},
 {out:ID.table,count:1,w:2,h:2,pattern:[ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.stick,count:4,w:1,h:2,pattern:[ID.planks,ID.planks]},
 {out:ID.stoneBricks,count:4,w:2,h:2,pattern:[ID.stone,ID.stone,ID.stone,ID.stone]},
 {out:ID.sandstone,count:1,w:2,h:2,pattern:[ID.sand,ID.sand,ID.sand,ID.sand]},
 {out:ID.furnace,count:1,w:3,h:3,pattern:[ID.stone,ID.stone,ID.stone,ID.stone,null,ID.stone,ID.stone,ID.stone,ID.stone]},
 {out:ID.slab,count:4,w:3,h:3,pattern:[null,null,null,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.stairs,count:4,w:3,h:3,pattern:[ID.planks,null,null,ID.planks,ID.planks,null,ID.planks,ID.planks,ID.planks]},
 {out:ID.torch,count:4,w:1,h:2,pattern:[ID.coal,ID.stick]},
 {out:ID.fence,count:1,w:3,h:2,pattern:[ID.planks,ID.stick,ID.planks,ID.planks,ID.stick,ID.planks]},
 {out:ID.door,count:3,w:2,h:3,pattern:[ID.planks,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.chest,count:1,w:3,h:3,pattern:[ID.planks,ID.planks,ID.planks,ID.planks,null,ID.planks,ID.planks,ID.planks,ID.planks]}
];
function itemName(id){const item=blockById.get(id);return item?t(item.key):t('empty');}
function iconTile(id){const item=blockById.get(id);if(!item)return 3;if(id===ID.wood)return 6;return item.tile;}
const ITEM_ICON_URLS={[ID.apple]:'apple.png',[ID.bread]:'bread.png',[ID.stew]:'stew.png',[ID.seed]:'seed.png'};
function iconHTML(id){const custom=ITEM_ICON_URLS[id];if(custom)return '<span class="block-icon item-icon" style="background-image:url('+custom+')"></span>';const tile=iconTile(id),col=tile%8,row=Math.floor(tile/8);return '<span class="block-icon" style="background-image:url('+atlasURL+');background-position:-'+(col*32)+'px -'+(row*32)+'px"></span>';}
let selectedToastTimer=0;function showSelectedName(id){const el=$('#selected-item-name');if(!el)return;el.textContent=id?itemName(id):t('empty');el.classList.add('visible');clearTimeout(selectedToastTimer);selectedToastTimer=setTimeout(()=>el.classList.remove('visible'),3000);}function selectHotbar(index){if(index===selected)return;selected=index;renderHotbar();showSelectedName(inventory[27+selected]?.id);}function renderHotbar(){bar.innerHTML='';for(let i=0;i<9;i++){const stack=inventory[27+i],el=document.createElement('button');el.className='slot'+(i===selected?' selected':'');el.type='button';el.title=stack?itemName(stack.id):t('empty');el.innerHTML='<span class="number">'+(i+1)+'</span>'+(stack?iconHTML(stack.id)+'<span class="stack-count">'+(stack.count>1?stack.count:'')+'</span>':'');el.addEventListener('click',e=>{e.stopPropagation();selectHotbar(i);});bar.appendChild(el);}}
function slotHTML(kind,index,stack){return '<button class="inventory-slot" type="button" data-slot-kind="'+kind+'" data-slot-index="'+index+'" title="'+(stack?itemName(stack.id):t('empty'))+'">'+(stack?iconHTML(stack.id)+'<span class="stack-count">'+(stack.count>1?stack.count:'')+'</span>':'')+'</button>';}
function renderInventoryUI(){
  renderHotbar();mainGrid.innerHTML=inventory.slice(0,27).map((s,i)=>slotHTML('inv',i,s)).join('');hotbarGrid.innerHTML=inventory.slice(27,36).map((s,i)=>slotHTML('inv',i+27,s)).join('');
  const size=craftSize;craftGrid.className='slot-grid craft-grid craft-'+size;craftGrid.innerHTML=Array.from({length:size*size},(_,i)=>slotHTML('craft',i,craftSlots[i])).join('');
  chestWrap.classList.toggle('hidden',inventoryMode!=='chest');inventoryLayout.classList.toggle('chest-mode',inventoryMode==='chest');
  if(inventoryMode==='chest'){const box=chestInventories.get(inventoryChestKey)||Array(27).fill(null);chestGrid.innerHTML=box.map((s,i)=>slotHTML('chest',i,s)).join('');}
  $('#inventory-title').textContent=inventoryMode==='chest'?t('chest'):t('inventory');$('#craft-title').textContent=inventoryMode==='table'?t('craftingTable'):t('crafting');
  updateCraftOutput();renderRecipeBook();updateHeldItem();
}
function addItem(id,count=1,items=inventory){
  const selectedBefore=items===inventory?inventory[27+selected]?.id:null;let left=count;
  // Player inventory is 36 slots: 27-35 are the hotbar. Fill the hotbar first
  // (existing stacks, then empty slots), then use the main inventory.
  const ranges=items.length===36?[[27,36],[0,27]]:[[0,items.length]];
  for(const [start,end] of ranges){
    for(let i=start;i<end&&left;i++){const s=items[i];if(s?.id===id&&s.count<64){const n=Math.min(64-s.count,left);s.count+=n;left-=n;}}
    for(let i=start;i<end&&left;i++)if(!items[i]){const n=Math.min(64,left);items[i]={id,count:n};left-=n;}
    if(!left)break;
  }
  if(items===inventory&&left<count)showSelectedName(id);else if(items===inventory&&selectedBefore!==inventory[27+selected]?.id&&inventory[27+selected])showSelectedName(inventory[27+selected].id);
  return left;
}
function removeItem(id,count=1,items=inventory){let left=count;for(let i=0;i<items.length&&left;i++){const s=items[i];if(s?.id!==id)continue;const n=Math.min(s.count,left);s.count-=n;left-=n;if(!s.count)items[i]=null;}return left===0;}
function countItem(id,items=inventory){return items.reduce((n,s)=>n+(s?.id===id?s.count:0),0);}
function clickStack(items,index,button){let target=items[index];if(button===2){if(!cursorStack){if(!target)return;const take=Math.ceil(target.count/2);cursorStack={id:target.id,count:take};target.count-=take;if(!target.count)items[index]=null;}else if(!target){items[index]={id:cursorStack.id,count:1};cursorStack.count--;if(!cursorStack.count)cursorStack=null;}else if(target.id===cursorStack.id&&target.count<64){target.count++;cursorStack.count--;if(!cursorStack.count)cursorStack=null;}return;}
  if(!cursorStack){if(target){cursorStack={...target};items[index]=null;}return;}if(!target){items[index]={...cursorStack};cursorStack=null;return;}if(target.id===cursorStack.id){const add=Math.min(64-target.count,cursorStack.count);target.count+=add;cursorStack.count-=add;if(!cursorStack.count)cursorStack=null;return;}items[index]=cursorStack;cursorStack=target;}
function recipeMatches(){
  for(const r of recipes){if(r.w>craftSize||r.h>craftSize)continue;
    for(let oy=0;oy<=craftSize-r.h;oy++)for(let ox=0;ox<=craftSize-r.w;ox++){
      let ok=true;for(let y=0;y<craftSize&&ok;y++)for(let x=0;x<craftSize;x++){
        const expected=x>=ox&&x<ox+r.w&&y>=oy&&y<oy+r.h?r.pattern[(y-oy)*r.w+x-ox]:null;
        const stack=craftSlots[y*craftSize+x];if((stack?.id??null)!==(expected??null)){ok=false;break;}
      }if(ok)return r;
    }
  }return null;
}
function updateCraftOutput(){const recipe=recipeMatches();craftOutput.innerHTML=recipe?iconHTML(recipe.out)+'<span class="stack-count">'+recipe.count+'</span>':'';craftOutput.title=recipe?itemName(recipe.out):t('empty');craftOutput.disabled=!recipe;}
function canAddOutput(id,count){const room=inventory.reduce((n,s)=>n+(s?(s.id===id?64-s.count:0):64),0);return room>=count;}
function takeCraftResult(){const r=recipeMatches();if(!r||!canAddOutput(r.out,r.count))return;for(let i=0;i<craftSize*craftSize;i++)if(craftSlots[i]){craftSlots[i].count--;if(!craftSlots[i].count)craftSlots[i]=null;}addItem(r.out,r.count);renderInventoryUI();}
function requirements(r){const m=new Map();for(const id of r.pattern)if(id)m.set(id,(m.get(id)||0)+1);return m;}
function recipeCanFill(r){if(r.w>craftSize||r.h>craftSize)return false;for(const [id,n] of requirements(r))if(countItem(id)<n)return false;return true;}
function fillRecipe(r){if(!recipeCanFill(r))return;for(const s of craftSlots)if(s){say(t('clearCraftFirst'));return;}for(const [id,n] of requirements(r))removeItem(id,n);for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){const id=r.pattern[y*r.w+x];if(id)craftSlots[y*craftSize+x]={id,count:1};}renderInventoryUI();}
function renderRecipeBook(){if(!recipeBook||recipeBook.classList.contains('hidden'))return;recipeBook.innerHTML=recipes.map((r,i)=>{const parts=[...requirements(r)].map(([id,n])=>n+'× '+itemName(id)).join(' + ');return '<button type="button" class="recipe-entry" data-recipe="'+i+'" '+(recipeCanFill(r)?'':'disabled')+'>'+iconHTML(r.out)+'<span><b>'+r.count+' × '+itemName(r.out)+'</b><small>'+parts+'</small></span></button>';}).join('');}
function updateHeldItem(){if(!cursorStack){heldItem.classList.add('hidden');heldItem.innerHTML='';return;}heldItem.classList.remove('hidden');heldItem.innerHTML=iconHTML(cursorStack.id)+' '+cursorStack.count+' × '+itemName(cursorStack.id);}
let mouseX=0,mouseY=0;document.addEventListener('mousemove',e=>{mouseX=e.clientX;mouseY=e.clientY;if(cursorStack){heldItem.style.left=(mouseX+12)+'px';heldItem.style.top=(mouseY+12)+'px';}});
function returnCraftItems(){for(let i=0;i<craftSlots.length;i++)if(craftSlots[i]){const left=addItem(craftSlots[i].id,craftSlots[i].count);if(left)spawnDroppedItem(craftSlots[i].id,left,player.x,player.y,player.z);craftSlots[i]=null;}}
function openInventory(mode='player',pos=null){inventoryOpen=true;inventoryMode=mode;craftSize=mode==='table'?3:2;craftSlots.fill(null);recipeBook.classList.add('hidden');if(mode==='chest'){inventoryChestKey=pos.join(',');if(!chestInventories.has(inventoryChestKey))chestInventories.set(inventoryChestKey,Array(27).fill(null));}invScreen.classList.remove('hidden');menu.classList.add('hidden');gameEl.classList.add('menu-open','inventory-open');renderInventoryUI();if(document.pointerLockElement)document.exitPointerLock();}
function closeInventory(relock=true){if(!inventoryOpen)return;returnCraftItems();if(cursorStack){const left=addItem(cursorStack.id,cursorStack.count);if(left)spawnDroppedItem(cursorStack.id,left,player.x,player.y,player.z);cursorStack=null;}inventoryOpen=false;invScreen.classList.add('hidden');gameEl.classList.remove('inventory-open');renderInventoryUI();if(relock){resumeAfterInventory=true;enterGame();}else{resumeAfterInventory=false;showMenuPage(worldStarted?'pause-menu':'main-menu');if(worldStarted)saveWorldLocal(true);}}
invScreen.addEventListener('pointerdown',e=>{const target=e.target.closest('[data-slot-kind]');if(!target||![0,2].includes(e.button))return;e.preventDefault();const kind=target.dataset.slotKind,index=Number(target.dataset.slotIndex);if(kind==='output'){takeCraftResult();return;}if(kind==='craft'){clickStack(craftSlots,index,e.button);}else if(kind==='chest'){clickStack(chestInventories.get(inventoryChestKey),index,e.button);}else clickStack(inventory,index,e.button);renderInventoryUI();});
craftOutput.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;e.preventDefault();takeCraftResult();});
$('#recipe-book-toggle').addEventListener('click',()=>{recipeBook.classList.toggle('hidden');renderRecipeBook();});
recipeBook.addEventListener('click',e=>{const entry=e.target.closest('[data-recipe]');if(entry)fillRecipe(recipes[Number(entry.dataset.recipe)]);});
$('#inventory-close').addEventListener('click',()=>closeInventory(true));
invScreen.addEventListener('mousemove',e=>{if(cursorStack){heldItem.style.left=(e.clientX+12)+'px';heldItem.style.top=(e.clientY+12)+'px';}});
const CONTROL_ACTIONS=['forward','backward','left','right','jump','sprint','fly','inventory','debug'];
function keyLabel(code){if(code==='Space')return 'Space';if(code.startsWith('Key'))return code.slice(3);if(code.startsWith('Digit'))return code.slice(5);if(code==='ShiftLeft'||code==='ShiftRight')return 'Shift';if(code==='ControlLeft'||code==='ControlRight')return 'Ctrl';if(code==='ArrowUp')return '↑';if(code==='ArrowDown')return '↓';if(code==='ArrowLeft')return '←';if(code==='ArrowRight')return '→';return code;}
function renderRebindList(){const list=$('#rebind-list');if(!list)return;list.replaceChildren();for(const action of CONTROL_ACTIONS){const row=document.createElement('div');row.className='rebind-row';const label=document.createElement('span');label.textContent=t(action==='fly'?'flight':action==='debug'?'debug':action==='inventory'?'inventory':action==='jump'?'jump':action==='sprint'?'sprint':'move'+action[0].toUpperCase()+action.slice(1));const button=document.createElement('button');button.type='button';button.textContent=keyLabel(settings.bindings[action]);button.dataset.bind=action;button.addEventListener('click',()=>{document.querySelectorAll('.rebind-row button').forEach(b=>b.classList.remove('listening'));button.classList.add('listening');button.textContent='…';waitingForBinding=action;});row.append(label,button);list.appendChild(row);}}
let waitingForBinding=null;
function showSettingsTab(tab,save=true){settings.settingsTab=tab;document.querySelectorAll('[data-settings-tab]').forEach(b=>b.classList.toggle('active',b.dataset.settingsTab===tab));document.querySelectorAll('[data-settings-panel]').forEach(p=>p.classList.toggle('hidden',p.dataset.settingsPanel!==tab));if(save)saveSettings();}
document.querySelectorAll('[data-settings-tab]').forEach(button=>button.addEventListener('click',()=>showSettingsTab(button.dataset.settingsTab)));
$('#reset-controls').addEventListener('click',()=>{settings.bindings={...DEFAULT_BINDINGS};saveSettings();renderRebindList();});
renderRebindList();showSettingsTab(settings.settingsTab,false);
function syncSettingsUI(){distanceInput.value=settings.renderDistance;$('#distance-value').textContent=settings.renderDistance+' '+t('chunks');fovInput.value=settings.fov;$('#fov-value').textContent=settings.fov+'°';sensitivityInput.value=settings.sensitivity;$('#sensitivity-value').textContent=settings.sensitivity.toFixed(1)+'×';volumeInput.value=settings.volume;$('#volume-value').textContent=settings.volume+'%';invertInput.checked=settings.invertY;$('#fog-input').checked=settings.fog;$('#ao-input').checked=settings.ao;$('#clouds-input').checked=settings.clouds;$('#crisp-input').checked=settings.crisp;$('#fog-state').textContent=t(settings.fog?'on':'off');$('#ao-state').textContent=t(settings.ao?'on':'off');$('#clouds-state').textContent=t(settings.clouds?'on':'off');$('#crisp-state').textContent=t(settings.crisp?'on':'off');$('#invert-state').textContent=t(settings.invertY?'on':'off');}
function setLanguage(next){language=['en','pl','es','de','fr'].includes(next)?next:'en';settings.language=language;saveSettings();applyLanguage();syncSettingsUI();renderRebindList();if($('#seed-label'))$('#seed-label').textContent=t('worldSeed');}
for(const select of document.querySelectorAll('.language-select'))select.addEventListener('change',()=>setLanguage(select.value));
syncSettingsUI();applyLanguage();
distanceInput.addEventListener('input',()=>{settings.renderDistance=Number(distanceInput.value);RENDER_RADIUS=settings.renderDistance;camera.far=Math.max(180,RENDER_RADIUS*24);camera.updateProjectionMatrix();$('#distance-value').textContent=settings.renderDistance+' '+t('chunks');applyFog();saveSettings();});
fovInput.addEventListener('input',()=>{settings.fov=Number(fovInput.value);camera.fov=settings.fov;camera.updateProjectionMatrix();$('#fov-value').textContent=settings.fov+'°';saveSettings();});
sensitivityInput.addEventListener('input',()=>{settings.sensitivity=Number(sensitivityInput.value);$('#sensitivity-value').textContent=settings.sensitivity.toFixed(1)+'×';saveSettings();});
volumeInput.addEventListener('input',()=>{settings.volume=Number(volumeInput.value);$('#volume-value').textContent=settings.volume+'%';saveSettings();});
invertInput.addEventListener('change',()=>{settings.invertY=invertInput.checked;$('#invert-state').textContent=t(settings.invertY?'on':'off');saveSettings();});
function toggleInput(selector,key,apply){const input=$(selector);input.checked=!!settings[key];input.addEventListener('change',()=>{settings[key]=input.checked;const state=$('#'+key+'-state');if(state)state.textContent=t(input.checked?'on':'off');saveSettings();apply?.();});}
toggleInput('#fog-input','fog',applyFog);toggleInput('#ao-input','ao',scheduleMeshRebuild);toggleInput('#clouds-input','clouds',rebuildClouds);toggleInput('#crisp-input','crisp',applyCrisp);
function say(text){toastEl.textContent=text;toastEl.classList.add('show');clearTimeout(say.timer);say.timer=setTimeout(()=>toastEl.classList.remove('show'),1100);}
function clearLoadedWorld(){waterLevels.clear();waterFlowQueue.length=0;wetLast=false;for(const ch of chunks.values()){worldRoot.remove(ch.group);disposeGroup(ch);}chunks.clear();chunkQueue=[];queuedChunks.clear();meshQueue=[];craftSlots.fill(null);cursorStack=null;for(const d of droppedItems){scene.remove(d.mesh);d.mesh.geometry.dispose();d.mesh.material.dispose();}droppedItems.length=0;plannedCenterX=NaN;plannedCenterZ=NaN;}
function findSafeLandSpawn(){for(let r=0;r<=64;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const x=dx,z=dz,h=heightAt(x,z);if(h<=WATERLINE)continue;const cx=Math.floor(x/16),cz=Math.floor(z/16);if(!getChunk(cx,cz))loadChunk(cx,cz);const ground=getBlock(x,h,z);if(!ground||ground===ID.water||!isSolid(ground))continue;const feet=h+1.01;let clear=true;for(let y=Math.floor(feet);y<=Math.floor(feet+1.78);y++){if(getBlock(x,y,z)!==0){clear=false;break;}}if(!clear||collides(x+.5,feet,z+.5))continue;return{x:x+.5,y:feet,z:z+.5};}const h=Math.max(WATERLINE+1,heightAt(0,0));return{x:.5,y:h+1.02,z:.5};}
function resetWorld(clearEdits=true){clearLoadedWorld();if(clearEdits){worldEdits.clear();worldEditsByChunk.clear();chestInventories.clear();}resetInventory();renderHotbar();const spawn=findSafeLandSpawn();player.x=spawn.x;player.y=spawn.y;player.z=spawn.z;player.yaw=0;player.pitch=0;player.vx=player.vy=player.vz=0;player.onGround=false;player.flying=false;health=20;hunger=20;oxygen=10;playerDead=false;underwater=false;hungerAccumulator=regenAccumulator=starveAccumulator=drownAccumulator=oxygenAccumulator=0;ensureAround(player.x,player.z);rebuildClouds();updateDayNight(0);updateSurvivalHud();}
const menuPageIds=['main-menu','saved-worlds-page','create-page','contributors-page','settings-page','pause-menu','death-page'];
const CONTRIBUTORS=[{name:'AdamDev',avatar:'adamdev.webp',url:'https://github.com/AdamProjects26'},{name:'Loving',avatar:'loving.webp',url:'https://github.com/galaxeral'}];
const DB_NAME='chunkcraft-local-worlds',DB_STORE='worlds',FALLBACK_KEY='chunkcraft-world-fallback',LAST_SESSION_KEY='chunkcraft-last-session';let dbPromise=null,saveChain=Promise.resolve(),indicatorTimer=0;
function showMenuPage(page){gameEl.classList.toggle('show-version',page==='main-menu');menu.classList.remove('hidden');menu.classList.toggle('death-overlay',page==='death-page');gameEl.classList.add('menu-open');for(const id of menuPageIds)$('#'+id).classList.toggle('hidden',id!==page);}
function hideMenu(){gameEl.classList.remove('show-version');menu.classList.add('hidden');menu.classList.remove('death-overlay');gameEl.classList.remove('menu-open');}
function enterGame(){try{const result=renderer.domElement.requestPointerLock?.();if(result?.catch)result.catch(()=>{locked=false;resumeAfterInventory=false;if(worldStarted&&!playerDead)showMenuPage('pause-menu');});}catch{if(worldStarted)showMenuPage('pause-menu');}}
function updateWorldBadge(){worldBadge.textContent=worldName+'  //  '+activeSeed;worldBadge.classList.toggle('hidden',!worldStarted);worldQuitButton.classList.toggle('hidden',!worldStarted);}
function launchWorld(){worldStarted=true;updateWorldBadge();hideMenu();enterGame();}
function quitWorld(){
  if(!worldStarted)return;
  saveWorldLocal(false);
  if(inventoryOpen)closeInventory(false);
  if(document.pointerLockElement)document.exitPointerLock();
  keys.clear();mouseDown=false;rightMouseDown=false;breakAmount=0;breakTarget=null;meter.classList.remove('active');
  worldStarted=false;playerDead=false;
  quitTargetPage='saved-worlds-page';
  updateWorldBadge();
  openSavedWorlds();
}
function openSettings(from){settingsReturn=from;showSettingsTab(settings.settingsTab,false);renderRebindList();showMenuPage('settings-page');}
function randomWorldSeed(){const a=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;return String(a[0]);}
function makeWorldId(){return globalThis.crypto?.randomUUID?.()||('world-'+Date.now()+'-'+Math.floor(Math.random()*1e8));}
function openCreateWorld(){$('#world-name-input').value=t('defaultWorldName');$('#world-seed-input').value='';$('#starter-kit-input').checked=false;$('#starter-state').textContent=t('off');showMenuPage('create-page');$('#world-name-input').focus();}
function showSaveIndicator(text){const el=$('#save-indicator');el.textContent=text;el.classList.add('visible');clearTimeout(indicatorTimer);indicatorTimer=setTimeout(()=>el.classList.remove('visible'),1500);}
function getWorldSnapshot(){return{id:currentWorldId||makeWorldId(),format:'chunkcraft',version:2,worldName,seed:activeSeed,timeOfDay,starterKit,health,hunger,oxygen,createdAt:currentWorldCreatedAt||Date.now(),updatedAt:Date.now(),player:{x:player.x,y:player.y,z:player.z,yaw:player.yaw,pitch:player.pitch,flying:player.flying},inventory:inventory.map(s=>s?{id:s.id,count:s.count}:null),edits:[...worldEdits].map(([pos,id])=>{const [x,y,z]=pos.split(',').map(Number);return{x,y,z,id};}),drops:droppedItems.map(d=>({id:d.id,count:d.count,x:d.mesh.position.x,y:d.mesh.position.y,z:d.mesh.position.z})),waterLevels:[...waterLevels],chests:[...chestInventories.entries()].map(([key,slots])=>[key,slots.map(s=>s?{id:s.id,count:s.count}:null)])};}
function openWorldDB(){if(dbPromise)return dbPromise;if(!('indexedDB'in window))return Promise.reject(new Error('IndexedDB unavailable'));dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(DB_STORE))db.createObjectStore(DB_STORE,{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('Database open failed'));});return dbPromise;}
function readFallbackWorlds(){try{return JSON.parse(localStorage.getItem(FALLBACK_KEY)||'[]');}catch{return[];}}
function writeFallbackWorld(world){const worlds=readFallbackWorlds().filter(w=>w.id!==world.id);worlds.push(world);localStorage.setItem(FALLBACK_KEY,JSON.stringify(worlds));}
async function listLocalWorlds(){let worlds=[];try{const db=await openWorldDB();worlds=await new Promise((resolve,reject)=>{const req=db.transaction(DB_STORE,'readonly').objectStore(DB_STORE).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}catch{worlds=readFallbackWorlds();}try{const backup=JSON.parse(localStorage.getItem(LAST_SESSION_KEY)||'null');if(backup?.id){const i=worlds.findIndex(w=>w.id===backup.id);if(i<0)worlds.push(backup);else if((backup.updatedAt||0)>(worlds[i].updatedAt||0))worlds[i]=backup;}}catch{}for(const backup of readFallbackWorlds()){const i=worlds.findIndex(w=>w.id===backup.id);if(i<0)worlds.push(backup);else if((backup.updatedAt||0)>(worlds[i].updatedAt||0))worlds[i]=backup;}return worlds.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));}
async function getLocalWorld(id){let world=null;try{const db=await openWorldDB();world=await new Promise((resolve,reject)=>{const req=db.transaction(DB_STORE,'readonly').objectStore(DB_STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);});}catch{world=readFallbackWorlds().find(w=>w.id===id)||null;}if(!world){world=(await listLocalWorlds()).find(w=>w.id===id)||null;}return world;}
async function putLocalWorld(world){try{const db=await openWorldDB();await new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).put(world);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Save aborted'));});}catch(error){writeFallbackWorld(world);}}
async function deleteLocalWorld(id){try{const db=await openWorldDB();await new Promise((resolve,reject)=>{const tx=db.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}catch{}const worlds=readFallbackWorlds().filter(w=>w.id!==id);try{localStorage.setItem(FALLBACK_KEY,JSON.stringify(worlds));if(JSON.parse(localStorage.getItem(LAST_SESSION_KEY)||'null')?.id===id)localStorage.removeItem(LAST_SESSION_KEY);}catch{}}
function saveWorldLocal(auto=false){if(!worldStarted||!currentWorldId)return Promise.resolve();const snapshot=getWorldSnapshot();showSaveIndicator(auto?t('autoSaving'):t('saving'));saveChain=saveChain.catch(()=>{}).then(async()=>{try{await putLocalWorld(snapshot);if(!auto)showSaveIndicator(t('saved'));}catch(error){console.warn('Local world save failed',error);showSaveIndicator(t('saveFailed'));}});return saveChain;}
function downloadWorldFile(world=getWorldSnapshot()){const data=JSON.stringify(world),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a'),safe=String(world.worldName||'World').replace(/[^a-z0-9 _-]/gi,'_').trim()||'World';a.href=url;a.download=safe+'.chunkcraft';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
function importWorldFile(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const data=JSON.parse(String(reader.result||''));
      if(!data||!Array.isArray(data.edits)||!Array.isArray(data.inventory))throw new Error('Invalid .chunkcraft file');
      restoreWorldData(data);
      say(t('worldImported'));
      saveWorldLocal(false);
    }catch(error){console.warn('World import failed',error);say(t('importError'));}
  };
  reader.onerror=()=>say(t('importError'));
  reader.readAsText(file);
}
function normalizeSlots(slots,count){const result=Array(count).fill(null);if(!Array.isArray(slots))return result;for(let i=0;i<Math.min(count,slots.length);i++){const s=slots[i];if(s&&blockById.has(Number(s.id))&&Number.isFinite(Number(s.count))&&Number(s.count)>0)result[i]={id:Number(s.id),count:Math.min(64,Math.floor(Number(s.count)))};}return result;}
function restoreWorldData(data){if(!data||!Array.isArray(data.edits)||!Array.isArray(data.inventory))throw new Error('Invalid saved world');worldName=String(data.worldName||t('defaultWorldName')).slice(0,40);activeSeed=String(data.seed??'0');worldSeed=makeSeededSeed(activeSeed);currentWorldId=data.id||makeWorldId();currentWorldCreatedAt=Number(data.createdAt)||Date.now();starterKit=!!data.starterKit;timeOfDay=Number.isFinite(Number(data.timeOfDay))?((Number(data.timeOfDay)%1)+1)%1:.25;const edits=[];for(const e of data.edits){const x=Number(e.x),y=Number(e.y),z=Number(e.z),id=Number(e.id);if([x,y,z,id].every(Number.isInteger)&&y>=0&&y<CHUNK_Y&&id>=0&&id<=23)edits.push({x,y,z,id});}worldEdits.clear();worldEditsByChunk.clear();for(const e of edits){worldEdits.set(e.x+','+e.y+','+e.z,e.id);const key=ckey(Math.floor(e.x/16),Math.floor(e.z/16)),index=e.y*256+mod(e.z,16)*16+mod(e.x,16);if(!worldEditsByChunk.has(key))worldEditsByChunk.set(key,new Map());worldEditsByChunk.get(key).set(index,e.id);}chestInventories.clear();if(Array.isArray(data.chests))for(const [key,slots] of data.chests)if(typeof key==='string')chestInventories.set(key,normalizeSlots(slots,27));clearLoadedWorld();if(Array.isArray(data.waterLevels))for(const [key,value] of data.waterLevels)if(typeof key==='string'&&Number.isFinite(Number(value)))waterLevels.set(key,Math.max(1,Math.min(8,Number(value))));const p=data.player||{};player.x=Number.isFinite(Number(p.x))?Math.max(-1e6,Math.min(1e6,Number(p.x))):.5;player.y=Number.isFinite(Number(p.y))?Math.max(1,Math.min(CHUNK_Y-2,Number(p.y))):40;player.z=Number.isFinite(Number(p.z))?Math.max(-1e6,Math.min(1e6,Number(p.z))):.5;player.yaw=Number(p.yaw)||0;player.pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,Number(p.pitch)||0));player.flying=!!p.flying;player.vx=player.vy=player.vz=0;player.onGround=false;loadChunk(Math.floor(player.x/16),Math.floor(player.z/16));if(collides(player.x,player.y,player.z)||getBlock(Math.floor(player.x),Math.floor(player.y+1.62),Math.floor(player.z))===ID.water){const spawn=findSafeLandSpawn();player.x=spawn.x;player.y=spawn.y;player.z=spawn.z;}ensureAround(player.x,player.z);if(Array.isArray(data.drops))for(const d of data.drops){if(!blockById.has(Number(d.id))||!Number.isFinite(Number(d.count))||Number(d.count)<=0)continue;const drop=spawnDroppedItem(Number(d.id),Math.min(64,Math.floor(Number(d.count))),Math.floor(Number(d.x)),Math.floor(Number(d.y)),Math.floor(Number(d.z)));if(drop){drop.mesh.position.set(Number(d.x),Number(d.y),Number(d.z));drop.vy=0;}}resetInventory();const slots=normalizeSlots(data.inventory,36);for(let i=0;i<36;i++)inventory[i]=slots[i];health=Math.max(0,Math.min(20,Number.isFinite(Number(data.health))?Number(data.health):20));hunger=Math.max(0,Math.min(20,Number.isFinite(Number(data.hunger))?Number(data.hunger):20));oxygen=Math.max(0,Math.min(10,Number.isFinite(Number(data.oxygen))?Number(data.oxygen):10));underwater=false;playerDead=health<=0;drownAccumulator=starveAccumulator=regenAccumulator=0;renderHotbar();renderInventoryUI();rebuildClouds();updateDayNight(0);updateSurvivalHud();worldStarted=true;updateWorldBadge();if(playerDead){showMenuPage('death-page');}else launchWorld();}
async function createSavedWorld(data){restoreWorldData(data);}
async function loadLocalWorld(id){try{const world=await getLocalWorld(id);if(!world)throw new Error('World not found');restoreWorldData(world);}catch(error){console.error(error);say(t('loadFailed'));}}
function renderContributors(){const list=$('#contributors-list');list.replaceChildren();for(const person of CONTRIBUTORS){const card=document.createElement('article');card.className='contributor-card';const avatar=document.createElement('div');avatar.className='contributor-avatar';const img=document.createElement('img');img.src=person.avatar;img.alt=person.name;img.draggable=false;img.onerror=()=>{img.remove();avatar.classList.add('avatar-fallback');avatar.textContent=person.name.slice(0,1).toUpperCase();};avatar.appendChild(img);const link=document.createElement('a');link.className='contributor-link';link.href=person.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=person.name;card.append(avatar,link);list.appendChild(card);}}
async function renderSavedWorlds(){const list=$('#saved-world-list');list.replaceChildren();const worlds=await listLocalWorlds();if(!worlds.length){const empty=document.createElement('p');empty.className='empty-worlds';empty.textContent=t('noSavedWorlds');list.appendChild(empty);return;}for(const world of worlds){const row=document.createElement('article');row.className='saved-world-row';const label=document.createElement('div');label.className='saved-world-name';label.textContent=world.worldName||t('defaultWorldName');const when=world.updatedAt?new Date(world.updatedAt).toLocaleString():'—';const meta=document.createElement('div');meta.className='saved-world-meta';meta.textContent='SEED '+(world.seed||'0')+'  ·  '+when;const actions=document.createElement('div');actions.className='saved-world-actions';for(const [action,key] of [['load','loadWorld'],['download','downloadWorld'],['import','importWorld'],['delete','deleteWorld']]){const button=document.createElement('button');button.type='button';button.dataset.action=action;button.dataset.worldId=world.id;button.textContent=t(key);actions.appendChild(button);}row.append(label,meta,actions);list.appendChild(row);}}
async function openSavedWorlds(){showMenuPage('saved-worlds-page');await renderSavedWorlds();}
function startNewWorld(){const name=$('#world-name-input').value.trim()||t('defaultWorldName'),seed=$('#world-seed-input').value.trim()||randomWorldSeed();worldName=name;starterKit=$('#starter-kit-input').checked;activeSeed=seed;worldSeed=makeSeededSeed(seed);currentWorldId=makeWorldId();currentWorldCreatedAt=Date.now();timeOfDay=.25;resetWorld(true);launchWorld();saveWorldLocal(false);}
function respawnFromDeath(){respawnPlayer();}
$('#play-button').addEventListener('click',openSavedWorlds);

$('#import-world-button').addEventListener('click',()=>importInput.click());
importInput.addEventListener('change',()=>{importWorldFile(importInput.files[0]);importInput.value='';});
menu.addEventListener('dragover',e=>{e.preventDefault();menu.classList.add('drag-target');});
menu.addEventListener('dragleave',e=>{if(e.target===menu)menu.classList.remove('drag-target');});
menu.addEventListener('drop',e=>{e.preventDefault();menu.classList.remove('drag-target');const file=e.dataTransfer?.files?.[0];if(file)importWorldFile(file);});
$('#new-world-button').addEventListener('click',openCreateWorld);
$('#saved-worlds-back').addEventListener('click',()=>showMenuPage('main-menu'));
$('#create-back-button').addEventListener('click',()=>showMenuPage('saved-worlds-page'));
$('#saved-world-list').addEventListener('click',async e=>{const button=e.target.closest('[data-action]');if(!button)return;const id=button.dataset.worldId,action=button.dataset.action;if(action==='load')await loadLocalWorld(id);else if(action==='download'){const world=await getLocalWorld(id);if(world)downloadWorldFile(world);}else if(action==='import'){importInput.click();}else if(action==='delete'){await deleteLocalWorld(id);await renderSavedWorlds();}});
$('#contributors-button').addEventListener('click',()=>{renderContributors();showMenuPage('contributors-page');});
$('#contributors-back').addEventListener('click',()=>showMenuPage('main-menu'));
$('#start-world-button').addEventListener('click',startNewWorld);
$('#starter-kit-input').addEventListener('change',e=>$('#starter-state').textContent=t(e.target.checked?'on':'off'));
$('#settings-button').addEventListener('click',()=>openSettings('main-menu'));
$('#pause-settings-button').addEventListener('click',()=>openSettings('pause-menu'));
$('#settings-done').addEventListener('click',()=>{waitingForBinding=null;showMenuPage(settingsReturn);});


$('#resume-button').addEventListener('click',()=>{hideMenu();enterGame();});
$('#pause-save-button').addEventListener('click',()=>saveWorldLocal(false));
$('#download-button').addEventListener('click',()=>downloadWorldFile());
$('#quit-button').addEventListener('click',quitWorld);
worldQuitButton.addEventListener('click',quitWorld);
$('#respawn-button').addEventListener('click',respawnFromDeath);
$('#starter-kit-input').dispatchEvent(new Event('change'));
renderer.domElement.addEventListener('click',()=>{if(worldStarted&&!locked&&!inventoryOpen&&!playerDead&&menu.classList.contains('hidden'))enterGame();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(locked){keys.clear();resumeAfterInventory=false;hideMenu();}else{keys.clear();mouseDown=false;rightMouseDown=false;breakAmount=0;breakTarget=null;if(inventoryOpen){menu.classList.add('hidden');gameEl.classList.add('menu-open');}else if(playerDead)showMenuPage('death-page');else if(worldStarted){showMenuPage('pause-menu');saveWorldLocal(true);}else{const target=quitTargetPage||'main-menu';quitTargetPage=null;showMenuPage(target);}}});
document.addEventListener('pointerlockerror',()=>{locked=false;resumeAfterInventory=false;if(worldStarted&&!playerDead)showMenuPage('pause-menu');});
window.addEventListener('beforeunload',()=>{if(!worldStarted||!currentWorldId)return;const snapshot=getWorldSnapshot();try{localStorage.setItem(LAST_SESSION_KEY,JSON.stringify(snapshot));}catch{}try{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(DB_STORE))req.result.createObjectStore(DB_STORE,{keyPath:'id'});};req.onsuccess=()=>{try{const tx=req.result.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).put(snapshot);}catch{}};}catch{}});
window.addEventListener('pagehide',()=>{if(worldStarted)saveWorldLocal(true);});
setInterval(()=>{if(worldStarted&&!playerDead)saveWorldLocal(true);},45000);
document.addEventListener('contextmenu',e=>e.preventDefault());renderer.domElement.addEventListener('wheel',e=>{if(!locked||inventoryOpen)return;e.preventDefault();selectHotbar((selected+(e.deltaY>0?1:8))%9);},{passive:false});
document.addEventListener('keydown',e=>{ if(waitingForBinding){e.preventDefault();e.stopImmediatePropagation();settings.bindings[waitingForBinding]=e.code;waitingForBinding=null;saveSettings();renderRebindList();return;}
 if(locked&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(inventoryOpen){if(e.code===settings.bindings.inventory&&!e.repeat)closeInventory(true);else if(e.code==='Escape'&&!e.repeat)closeInventory(false);return;}
 if(!locked&&e.code==='Escape'){if(e.target.matches?.('input,select,textarea'))return;const current=menuPageIds.find(id=>!$('#'+id).classList.contains('hidden'));if(worldStarted){if(current==='settings-page'||current==='controls-page')showMenuPage(settingsReturn);else if(current==='pause-menu'){hideMenu();enterGame();}else showMenuPage('pause-menu');}else{if(current==='settings-page'||current==='controls-page')showMenuPage(settingsReturn);else showMenuPage('main-menu');}return;}
 if(!locked)return;
 keys.add(e.code);
 if(e.code===settings.bindings.inventory&&locked&&!e.repeat){openInventory('player');return;}
 if(/^Digit[1-9]$/.test(e.code))selectHotbar(Number(e.code.slice(5))-1);
 if(e.code===settings.bindings.fly&&!e.repeat){player.flying=!player.flying;player.vy=0;say(player.flying?t('flightOn'):t('flightOff'));}
 if(e.code===settings.bindings.debug&&!e.repeat){debugOn=!debugOn;debugEl.classList.toggle('hidden',!debugOn);}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*.0022*settings.sensitivity;player.pitch-=e.movementY*.0022*settings.sensitivity*(settings.invertY?-1:1);player.pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,player.pitch));});
document.addEventListener('mousedown',e=>{if(!locked||inventoryOpen||playerDead)return;if(e.button===0){mouseDown=true;}else if(e.button===2){const stack=inventory[27+selected];if(stack&&FOOD_VALUES[stack.id]){if(hunger>=20){say(t('hungerFull'));return;}rightMouseDown=true;eatHold=0;}else rightClickWorld();}});document.addEventListener('mouseup',e=>{if(e.button===0){mouseDown=false;breakAmount=0;breakTarget=null;meter.classList.remove('active');}if(e.button===2){rightMouseDown=false;eatHold=0;}});

function collides(px,py,pz){const r=.30,h=1.78;for(let x=Math.floor(px-r);x<=Math.floor(px+r);x++)for(let y=Math.floor(py);y<=Math.floor(py+h-.001);y++)for(let z=Math.floor(pz-r);z<=Math.floor(pz+r);z++){const id=getBlock(x,y,z);if(id===ID.slab&&py<y+.5&&py+h>y)return true;if(id===ID.stairs){const lower=py<y+.5&&py+h>y,upper=py<y+1&&py+h>y+.5&&pz+r>z&&pz-r<z+.5;if(lower||upper)return true;}else if(id!==ID.slab&&isSolid(id))return true;}return false;}
function moveAxis(axis,delta){if(!delta)return;const next={x:player.x,y:player.y,z:player.z};next[axis]+=delta;if(!collides(next.x,next.y,next.z)){player[axis]=next[axis];}else{if(axis==='y'){if(delta<0)player.onGround=true;player.vy=0;}else player[axis==='x'?'vx':'vz']=0;}}
function direction(){return new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));}
function raycast(max=6){const dir=direction(),origin=new THREE.Vector3(player.x,player.y+1.62,player.z);let x=Math.floor(origin.x),y=Math.floor(origin.y),z=Math.floor(origin.z),stepX=Math.sign(dir.x),stepY=Math.sign(dir.y),stepZ=Math.sign(dir.z);const tDeltaX=dir.x===0?Infinity:Math.abs(1/dir.x),tDeltaY=dir.y===0?Infinity:Math.abs(1/dir.y),tDeltaZ=dir.z===0?Infinity:Math.abs(1/dir.z);let tMaxX=dir.x===0?Infinity:((stepX>0?x+1-origin.x:origin.x-x)/Math.abs(dir.x)),tMaxY=dir.y===0?Infinity:((stepY>0?y+1-origin.y:origin.y-y)/Math.abs(dir.y)),tMaxZ=dir.z===0?Infinity:((stepZ>0?z+1-origin.z:origin.z-z)/Math.abs(dir.z));let prev=null,dist=0;
  for(let i=0;i<48&&dist<=max;i++){const id=getBlock(x,y,z);if(id&&id!==ID.water)return {x,y,z,id,prev,dist};prev={x,y,z};if(tMaxX<tMaxY&&tMaxX<tMaxZ){x+=stepX;dist=tMaxX;tMaxX+=tDeltaX;}else if(tMaxY<tMaxZ){y+=stepY;dist=tMaxY;tMaxY+=tDeltaY;}else{z+=stepZ;dist=tMaxZ;tMaxZ+=tDeltaZ;}}
  return null;
}
function editBlock(x,y,z,id){const ch=getChunk(Math.floor(x/16),Math.floor(z/16));if(!ch)return;const lx=mod(x,16),lz=mod(z,16),index=y*256+lz*16+lx;setLocal(ch,lx,y,lz,id);worldEdits.set(x+','+y+','+z,id);const ck=ckey(ch.cx,ch.cz);if(!worldEditsByChunk.has(ck))worldEditsByChunk.set(ck,new Map());worldEditsByChunk.get(ck).set(index,id);rebuildChunk(ch);if(mod(x,16)===0){const n=getChunk(ch.cx-1,ch.cz);if(n)rebuildChunk(n);}if(mod(x,16)===15){const n=getChunk(ch.cx+1,ch.cz);if(n)rebuildChunk(n);}if(mod(z,16)===0){const n=getChunk(ch.cx,ch.cz-1);if(n)rebuildChunk(n);}if(mod(z,16)===15){const n=getChunk(ch.cx,ch.cz+1);if(n)rebuildChunk(n);}}
function particles(x,y,z,color){const geo=new THREE.BoxGeometry(.09,.09,.09),mat=new THREE.MeshLambertMaterial({color});for(let i=0;i<7;i++){const m=new THREE.Mesh(geo,mat);m.position.set(x+.2+Math.random()*.6,y+.2+Math.random()*.6,z+.2+Math.random()*.6);m.userData.v=new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2);m.userData.life=.45+Math.random()*.35;scene.add(m);particleMeshes.push(m);}}
const particleMeshes=[];
function spawnDroppedItem(id,count,x,y,z){const info=blockById.get(id);if(!info)return null;const mat=new THREE.MeshLambertMaterial({color:info.color});const mesh=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),mat);mesh.position.set(x+.5,y+.7,z+.5);scene.add(mesh);const drop={id,count,mesh,vy:1.8};droppedItems.push(drop);return drop;}
function breakBlock(target,dt){if(!target)return;hunger=Math.max(0,hunger-dt*.012);const key=target.x+','+target.y+','+target.z;if(breakTarget!==key){breakTarget=key;breakAmount=0;lastDigTick=0;}if(performance.now()-lastDigTick>155){lastDigTick=performance.now();sfx('dig',target.id);}breakAmount+=dt/(blockById.get(target.id)?.hardness||.5);meter.classList.add('active');meter.firstElementChild.style.width=Math.min(100,breakAmount*100)+'%';if(breakAmount>=1){const info=blockById.get(target.id);sfx('break',target.id);let drop=target.id===ID.ore?ID.coal:target.id===ID.doorOpen?ID.door:target.id;if(target.id===ID.leaves){const roll=Math.random();drop=roll<.12?ID.apple:roll<.30?ID.seed:roll<.55?ID.leaves:0;}editBlock(target.x,target.y,target.z,0);particles(target.x,target.y,target.z,info?.color||0x888888);if(drop){const left=addItem(drop,1);if(left)spawnDroppedItem(drop,left,target.x,target.y,target.z);say(itemName(drop));}breakTarget=null;breakAmount=0;meter.classList.remove('active');renderInventoryUI();}}
function consumeSelected(){const s=inventory[27+selected];if(!s)return false;s.count--;if(!s.count)inventory[27+selected]=null;return true;}
const waterFlowQueue=[];
function processWaterFlow(limit=3){for(let n=0;n<limit&&waterFlowQueue.length;n++){const cell=waterFlowQueue.shift(),level=cell.l??waterLevels.get(cell.x+','+cell.y+','+cell.z)??8;if(level<=0||getBlock(cell.x,cell.y,cell.z)!==ID.water)continue;const below=cell.y-1;if(below>=0&&getBlock(cell.x,below,cell.z)===0){editBlock(cell.x,below,cell.z,ID.water);waterLevels.set(cell.x+','+below+','+cell.z,8);waterFlowQueue.push({x:cell.x,y:below,z:cell.z,l:8});continue;}if(level<=1)continue;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=cell.x+dx,z=cell.z+dz;if(getChunk(Math.floor(x/16),Math.floor(z/16))&&getBlock(x,cell.y,z)===0){editBlock(x,cell.y,z,ID.water);waterLevels.set(x+','+cell.y+','+z,level-1);waterFlowQueue.push({x,y:cell.y,z,l:level-1});}}}}
function placeBlock(){const hit=raycast();if(!hit?.prev)return;const {x,y,z}=hit.prev;if(y<0||y>=128)return;const stack=inventory[27+selected];if(!stack)return;const id=stack.id,info=blockById.get(id);if(!info?.placeable)return;const r=.3,h=1.78;if(x+.5>player.x-r&&x<player.x+r&&y+1>player.y&&y<player.y+h&&z+.5>player.z-r&&z<player.z+r){say(t('tooClose'));return;}if(getBlock(x,y,z)!==0)return;editBlock(x,y,z,id);if(id===ID.water){waterLevels.set(x+','+y+','+z,8);waterFlowQueue.push({x,y,z,l:8});}sfx('place',id);consumeSelected();particles(x,y,z,info.color);say(itemName(id));renderInventoryUI();}
function rightClickWorld(){const hit=raycast();if(hit){if(hit.id===ID.table){openInventory('table');return;}if(hit.id===ID.chest){openInventory('chest',[hit.x,hit.y,hit.z]);return;}if(hit.id===ID.door||hit.id===ID.doorOpen){editBlock(hit.x,hit.y,hit.z,hit.id===ID.door?ID.doorOpen:ID.door);return;}}placeBlock();}
function updatePlayer(dt){
  if(!worldStarted||!locked||inventoryOpen||playerDead){camera.position.set(player.x,player.y+1.62,player.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');return;}
  const wasGrounded=player.onGround;const inWater=getBlock(Math.floor(player.x),Math.floor(player.y+.35),Math.floor(player.z))===ID.water||getBlock(Math.floor(player.x),Math.floor(player.y+1.15),Math.floor(player.z))===ID.water;
  const forward=(keys.has(settings.bindings.forward)?1:0)-(keys.has(settings.bindings.backward)?1:0),strafe=(keys.has(settings.bindings.right)?1:0)-(keys.has(settings.bindings.left)?1:0);let fx=-Math.sin(player.yaw),fz=-Math.cos(player.yaw),sx=Math.cos(player.yaw),sz=-Math.sin(player.yaw);let mx=fx*forward+sx*strafe,mz=fz*forward+sz*strafe;const len=Math.hypot(mx,mz)||1;mx/=len;mz/=len;
  const wantsSprint=keys.has(settings.bindings.sprint)||keys.has(settings.bindings.sprint==='ShiftLeft'?'ShiftRight':settings.bindings.sprint),sprinting=wantsSprint&&hunger>6,speed=inWater?3.1:(sprinting?8.2:5.1);if(forward||strafe)hunger=Math.max(0,hunger-dt*(sprinting ? .035 : .012));
  if(player.flying){player.x+=mx*speed*dt;player.z+=mz*speed*dt;let vertical=(keys.has(settings.bindings.jump)?1:0)-(keys.has('ControlLeft')||keys.has('ControlRight')?1:0);player.y+=vertical*speed*dt;player.vy=0;player.onGround=false;}
  else{player.vx=mx*speed;player.vz=mz*speed;moveAxis('x',player.vx*dt);moveAxis('z',player.vz*dt);player.onGround=false;if(inWater){player.vx*=.94;player.vz*=.94;player.vy-=3.2*dt;if(keys.has(settings.bindings.jump))player.vy=Math.min(3.5,player.vy+10*dt);else player.vy=Math.min(player.vy,1.2);player.vy*=Math.pow(.88,dt*60);}else{if(keys.has(settings.bindings.jump)&&wasGrounded){player.vy=8.2;hunger=Math.max(0,hunger-.12);}player.vy-=22*dt;}moveAxis('y',player.vy*dt);}
  // Grounded footstep cadence is intentionally quiet; game works without any audio assets.
  if(player.onGround&&(forward||strafe)&&performance.now()-lastStep>(sprinting?330:440)){lastStep=performance.now();sfx('step',getBlock(Math.floor(player.x),Math.floor(player.y-.08),Math.floor(player.z)));}
  camera.position.set(player.x,player.y+1.62,player.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
}
function updateDebug(now){if(!debugOn)return;frameCount++;if(now-fpsTime>=500){fps=Math.round(frameCount*1000/(now-fpsTime));frameCount=0;fpsTime=now;}const cx=Math.floor(player.x/16),cz=Math.floor(player.z/16);debugEl.textContent='CHUNKCRAFT  //  DEBUG\n'+t('seed')+'       '+activeSeed+'\n'+t('fps')+'          '+fps+'\nXYZ          '+player.x.toFixed(1)+'  '+player.y.toFixed(1)+'  '+player.z.toFixed(1)+'\n'+t('chunk')+'        '+cx+' , '+cz+'\n'+t('time')+'          '+String(Math.floor(timeOfDay*24)).padStart(2,'0')+':'+String(Math.floor(timeOfDay*1440)%60).padStart(2,'0')+'\n'+t('active')+'       '+chunks.size+' '+t('chunks')+'\n'+t('mode')+'         '+(player.flying?t('flightValue'):t('survival'));}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastTime)/1000);lastTime=now;if(!locked&&!worldStarted)player.yaw+=dt*.10;updatePlayer(dt);updateSurvival(dt);updateDayNight(dt);ensureAround(player.x,player.z);if(settings.clouds&&(Math.floor(player.x/128)*128!==cloudOriginX||Math.floor(player.z/128)*128!==cloudOriginZ))rebuildClouds();processChunkQueue(1);waterFlowClock+=dt;if(waterFlowClock>.18){waterFlowClock=0;processWaterFlow(3);}waterMaterial.map.offset.x=(waterMaterial.map.offset.x+.0015)%0.125;
  for(let i=droppedItems.length-1;i>=0;i--){const d=droppedItems[i],m=d.mesh;m.rotation.y+=dt*1.8;d.vy-=8*dt;m.position.y+=d.vy*dt;if(m.position.y<Math.floor(m.position.y)+.12){m.position.y=Math.floor(m.position.y)+.12;d.vy=Math.abs(d.vy)*.3;}if(m.position.distanceTo(camera.position)<2){const left=addItem(d.id,d.count);if(left<d.count)renderInventoryUI();d.count=left;if(!d.count){scene.remove(m);m.geometry.dispose();m.material.dispose();droppedItems.splice(i,1);}else if(performance.now()-fullInvNoticeAt>2500){fullInvNoticeAt=performance.now();say(t('inventoryFull'));}}}if(locked&&mouseDown)breakBlock(raycast(),dt);else if(!mouseDown){const hit=raycast();renderer.domElement.style.cursor=hit?'crosshair':'default';}
  for(let i=particleMeshes.length-1;i>=0;i--){const p=particleMeshes[i];p.userData.life-=dt;if(p.userData.life<=0){scene.remove(p);p.geometry.dispose();p.material.dispose();particleMeshes.splice(i,1);}else{p.position.addScaledVector(p.userData.v,dt);p.userData.v.y-=5*dt;p.scale.setScalar(Math.max(.1,p.userData.life));}}
  updateDebug(now);renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);});
// Mesh the spawn chunk immediately, then queue nearby and outer chunks in distance order.
buildSurvivalHud();createSkyBodies();createStarField();loadChunk(Math.floor(player.x/16),Math.floor(player.z/16));ensureAround(player.x,player.z);rebuildClouds();updateDayNight(0);requestAnimationFrame(animate);
