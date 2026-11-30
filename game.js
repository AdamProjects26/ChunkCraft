import * as THREE from 'three';
import {t as translate} from './i18n.js';

// ChunkCraft: chunk data, meshing, rendering, and player simulation are kept as separate systems.
const CHUNK_X=16, CHUNK_Z=16, CHUNK_Y=128, WATERLINE=29;let RENDER_RADIUS=2;
const ID={grass:1,dirt:2,stone:3,sand:4,wood:5,leaves:6,water:7,glass:8,ore:9,planks:10,table:11,stoneBricks:12,sandstone:13,furnace:14,slab:15,stairs:16,torch:17,fence:18,door:19,chest:20,coal:21,stick:22,doorOpen:23,apple:24,bread:25,pork:26,stew:27,seed:28,ironOre:29,copperOre:30,goldOre:31,diamondOre:32,redstoneOre:33,ironIngot:34,copperIngot:35,goldIngot:36,diamond:37,redstone:38,woodenPickaxe:39,stonePickaxe:40,ironPickaxe:41,diamondPickaxe:42,copperPickaxe:43,redstonePickaxe:44,goldPickaxe:45,rawPork:46,cookedBeef:47,rawBeef:48,cookedMutton:49,rawMutton:50,leather:51,wool:52,smoothStone:53};
const BLOCKS=[
  {id:ID.grass,key:'item.grass',hardness:.48,tile:0,color:0x679b40,placeable:true},{id:ID.dirt,key:'item.dirt',hardness:.42,tile:2,color:0x835a3d,placeable:true},{id:ID.stone,key:'item.stone',hardness:.9,tile:3,color:0x777b7d,placeable:true},{id:ID.smoothStone,key:'item.smoothStone',hardness:.85,tile:49,color:0x909597,placeable:true},{id:ID.sand,key:'item.sand',hardness:.38,tile:4,color:0xdeca88,placeable:true},{id:ID.wood,key:'item.wood',hardness:.62,tile:5,color:0x93643a,placeable:true},{id:ID.leaves,key:'item.leaves',hardness:.3,tile:8,color:0x3b7435,placeable:true},{id:ID.water,key:'item.water',hardness:.7,tile:10,color:0x438fc0,placeable:true},{id:ID.glass,key:'item.glass',hardness:.28,tile:9,color:0xb8d6d1,placeable:true},{id:ID.ore,key:'item.ore',hardness:1.05,tile:11,color:0x777a76,placeable:true},{id:ID.planks,key:'item.planks',hardness:.55,tile:7,color:0xa87948,placeable:true},
  {id:ID.table,key:'item.craftingTable',hardness:.6,tile:12,color:0xa87948,placeable:true},{id:ID.stoneBricks,key:'item.stoneBricks',hardness:.9,tile:13,color:0x858585,placeable:true},{id:ID.sandstone,key:'item.sandstone',hardness:.5,tile:14,color:0xdeca88,placeable:true},{id:ID.furnace,key:'item.furnace',hardness:1,tile:15,color:0x777a76,placeable:true},{id:ID.slab,key:'item.slab',hardness:.4,tile:16,color:0xa87948,placeable:true},{id:ID.stairs,key:'item.stairs',hardness:.5,tile:17,color:0xa87948,placeable:true},{id:ID.torch,key:'item.torch',hardness:.1,tile:18,color:0xeebd59,placeable:true},{id:ID.fence,key:'item.fence',hardness:.5,tile:19,color:0xa87948,placeable:true},{id:ID.door,key:'item.door',hardness:.5,tile:20,color:0xa87948,placeable:true},{id:ID.chest,key:'item.chest',hardness:.6,tile:21,color:0x93643a,placeable:true},
  {id:ID.coal,key:'item.coal',hardness:0,tile:22,color:0x2c2c30,placeable:false},{id:ID.stick,key:'item.stick',hardness:0,tile:23,color:0x8e6237,placeable:false},{id:ID.doorOpen,key:'item.door',hardness:.5,tile:20,color:0xa87948,placeable:false},{id:ID.apple,key:'item.apple',hardness:0,tile:50,color:0xd63232,placeable:false},{id:ID.bread,key:'item.bread',hardness:0,tile:51,color:0xc98a3a,placeable:false},{id:ID.pork,key:'item.pork',hardness:0,tile:42,color:0xbd7440,placeable:false},{id:ID.stew,key:'item.stew',hardness:0,tile:52,color:0x8f5230,placeable:false},{id:ID.seed,key:'item.seed',hardness:0,tile:53,color:0xc9a733,placeable:false},
  {id:ID.ironOre,key:'item.ironOre',hardness:1.25,tile:24,color:0xb9c2c6,placeable:true},{id:ID.copperOre,key:'item.copperOre',hardness:1.1,tile:25,color:0xc87943,placeable:true},{id:ID.goldOre,key:'item.goldOre',hardness:1.3,tile:26,color:0xe0b537,placeable:true},{id:ID.diamondOre,key:'item.diamondOre',hardness:1.6,tile:27,color:0x55dfe8,placeable:true},{id:ID.redstoneOre,key:'item.redstoneOre',hardness:1.2,tile:28,color:0xe23a3a,placeable:true},
  {id:ID.ironIngot,key:'item.ironIngot',hardness:0,tile:29,color:0xb9c2c6,placeable:false},{id:ID.copperIngot,key:'item.copperIngot',hardness:0,tile:30,color:0xc87943,placeable:false},{id:ID.goldIngot,key:'item.goldIngot',hardness:0,tile:31,color:0xe0b537,placeable:false},{id:ID.diamond,key:'item.diamond',hardness:0,tile:32,color:0x55dfe8,placeable:false},{id:ID.redstone,key:'item.redstone',hardness:0,tile:33,color:0xe23a3a,placeable:false},
  {id:ID.woodenPickaxe,key:'item.woodenPickaxe',hardness:0,tile:34,color:0xb27c45,placeable:false},{id:ID.stonePickaxe,key:'item.stonePickaxe',hardness:0,tile:35,color:0x7c8183,placeable:false},{id:ID.ironPickaxe,key:'item.ironPickaxe',hardness:0,tile:36,color:0xb9c2c6,placeable:false},{id:ID.diamondPickaxe,key:'item.diamondPickaxe',hardness:0,tile:37,color:0x55dfe8,placeable:false},{id:ID.copperPickaxe,key:'item.copperPickaxe',hardness:0,tile:38,color:0xc87943,placeable:false},{id:ID.redstonePickaxe,key:'item.redstonePickaxe',hardness:0,tile:39,color:0xe23a3a,placeable:false},{id:ID.goldPickaxe,key:'item.goldPickaxe',hardness:0,tile:40,color:0xe0b537,placeable:false},
  {id:ID.rawPork,key:'item.rawPork',hardness:0,tile:41,color:0xe39aa0,placeable:false},{id:ID.rawBeef,key:'item.rawBeef',hardness:0,tile:43,color:0xc36161,placeable:false},{id:ID.rawMutton,key:'item.rawMutton',hardness:0,tile:45,color:0xd38d92,placeable:false},{id:ID.cookedBeef,key:'item.cookedBeef',hardness:0,tile:44,color:0xa45d32,placeable:false},{id:ID.cookedMutton,key:'item.cookedMutton',hardness:0,tile:46,color:0xb06d3b,placeable:false},{id:ID.leather,key:'item.leather',hardness:0,tile:47,color:0xa46f3c,placeable:false},{id:ID.wool,key:'item.wool',hardness:0,tile:48,color:0xeeeeee,placeable:false}
];
const MAX_ITEM_ID=Math.max(...Object.values(ID));
const blockById=new Map(BLOCKS.map(b=>[b.id,b]));
const TOOL_TIERS={[ID.woodenPickaxe]:1,[ID.stonePickaxe]:2,[ID.copperPickaxe]:2,[ID.ironPickaxe]:3,[ID.redstonePickaxe]:3,[ID.diamondPickaxe]:4,[ID.goldPickaxe]:4};
const REQUIRED_TIER={[ID.stone]:1,[ID.stoneBricks]:1,[ID.furnace]:1,[ID.ore]:1,[ID.copperOre]:2,[ID.ironOre]:2,[ID.goldOre]:3,[ID.redstoneOre]:3,[ID.diamondOre]:3};
const SMELTING={[ID.rawPork]:ID.pork,[ID.rawBeef]:ID.cookedBeef,[ID.rawMutton]:ID.cookedMutton,[ID.ironOre]:ID.ironIngot,[ID.copperOre]:ID.copperIngot,[ID.goldOre]:ID.goldIngot,[ID.sand]:ID.glass,[ID.stone]:ID.smoothStone};
const FUEL_TIME={[ID.coal]:40,[ID.stick]:5,[ID.planks]:10,[ID.wood]:10,[ID.slab]:6,[ID.wool]:5};
const FOOD_VALUES={[ID.apple]:4,[ID.bread]:5,[ID.pork]:8,[ID.stew]:6,[ID.rawPork]:2,[ID.rawBeef]:2,[ID.cookedBeef]:8,[ID.rawMutton]:2,[ID.cookedMutton]:7};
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

const ATLAS_TILE=16,ATLAS_COLS=8,ATLAS_SIZE=ATLAS_TILE*ATLAS_COLS,ART_TILE=32,ART_SIZE=ART_TILE*ATLAS_COLS;
function makePixelAtlas(){
  const canvas=document.createElement('canvas');canvas.width=ATLAS_SIZE;canvas.height=ATLAS_SIZE;
  const ctx=canvas.getContext('2d'),artCanvas=document.createElement('canvas');artCanvas.width=ART_SIZE;artCanvas.height=ART_SIZE;
  const artCtx=artCanvas.getContext('2d'),atlas=artCtx.createImageData(ART_SIZE,ART_SIZE);
  const P=[
    ['#3c6f2a','#5f9b39','#79b74c','#2f5a21'],['#3c6f2a','#5f9b39','#79b74c','#2f5a21'],
    ['#5b3b27','#7a5233','#986b45','#41291b'],['#5d6163','#7c8183','#9aa0a2','#3e4244'],
    ['#b99f63','#d8c083','#efe0ad','#a78b52'],['#5a3a20','#7c5230','#a06e42','#3e2716'],
    ['#6d4728','#8e6237','#b1824f','#4a2f1a'],['#8a5c32','#b27c45','#d29a5e','#6b4324'],
    ['#245d2b','#3d8736','#59a84a','#173f1b'],['#8fb9b5','#c4e2dd','#e8f5f1','#6c9b98'],
    ['#0751a6','#167fe5','#64c5ff','#0a397c'],['#5d6163','#7c8183','#9aa0a2','#141416'],
    ['#7a512c','#a3713d','#c49158','#4d3019'],['#666b6d','#868c8e','#a5abac','#474b4d'],
    ['#b99f63','#d8c083','#efe0ad','#a78b52'],['#565b5d','#757b7d','#959b9d','#2a2d2e'],
    ['#8a5c32','#b27c45','#d29a5e','#6b4324'],['#8a5c32','#b27c45','#d29a5e','#6b4324'],
    ['#8a5c32','#b27c45','#d29a5e','#6b4324'],['#8a5c32','#b27c45','#d29a5e','#6b4324'],
    ['#6b4728','#8e6237','#b1824f','#3e2716'],['#8a5c32','#b27c45','#d29a5e','#6b4324'],
    ['#1a1a1c','#2c2c30','#45454a','#0d0d0f'],['#6b4728','#8e6237','#b1824f','#3e2716'],
    ['#7d8589','#b9c2c6','#e2e8ea','#586064'],['#8c4a28','#c87943','#e9a06a','#63331c'],
    ['#a67a16','#e0b537','#ffe27a','#775510'],['#2aa7b3','#55dfe8','#a6f6fa','#13727c'],
    ['#a82525','#e23a3a','#ff6b6b','#7d1818'],['#7d8589','#b9c2c6','#e2e8ea','#586064'],
    ['#8c4a28','#c87943','#e9a06a','#63331c'],['#a67a16','#e0b537','#ffe27a','#775510'],
    ['#2aa7b3','#55dfe8','#a6f6fa','#13727c'],['#a82525','#e23a3a','#ff6b6b','#7d1818'],
    ['#8a5c32','#b27c45','#d29a5e','#6b4324'],['#5d6163','#7c8183','#9aa0a2','#3e4244'],
    ['#7d8589','#b9c2c6','#e2e8ea','#586064'],['#2aa7b3','#55dfe8','#a6f6fa','#13727c'],
    ['#8c4a28','#c87943','#e9a06a','#63331c'],['#a82525','#e23a3a','#ff6b6b','#7d1818'],
    ['#a67a16','#e0b537','#ffe27a','#775510'],['#b85f68','#e39aa0','#f4c0c3','#8a414a'],
    ['#8a4a24','#bd7440','#dd9b63','#663316'],['#8f3b3b','#c36161','#e38b8b','#6b2828'],
    ['#6f3a1e','#a45d32','#c98250','#4d2814'],['#a85a60','#d38d92','#efb5b8','#7d3d43'],
    ['#7d4524','#b06d3b','#d18f58','#5a3018'],['#7a4f2b','#a46f3c','#c6925c','#56361c'],
    ['#c9c9c9','#eeeeee','#ffffff','#9d9d9d'],['#6f7476','#909597','#b0b5b6','#585d5f'],
    ['#a31d1d','#d63232','#f25b52','#6d1212'],['#9c6324','#c98a3a','#e5ad5b','#744516'],
    ['#6b3a22','#8f5230','#b46e42','#4d2817'],['#9a7b1f','#c9a733','#e7cc61','#6d5514'],
    ['#565b5d','#757b7d','#959b9d','#3a3d3e'],['#7a4f2b','#a46f3c','#c6925c','#56361c']
  ];
  const seedRand=seed=>{let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
  const rgb=hex=>{const n=parseInt(hex.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];};
  const blend=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
  function put(tile,x,y,color,alpha=255){
    if(x<0||x>=ART_TILE||y<0||y>=ART_TILE)return;
    const ox=(tile%ATLAS_COLS)*ART_TILE,oy=Math.floor(tile/ATLAS_COLS)*ART_TILE,[r,g,b]=rgb(color),i=((oy+y)*ART_SIZE+ox+x)*4;
    atlas.data[i]=r;atlas.data[i+1]=g;atlas.data[i+2]=b;atlas.data[i+3]=alpha;
  }
  function rect(tile,x,y,w,h,color,alpha=255){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)put(tile,xx,yy,color,alpha);}
  function disc(tile,cx,cy,r,color,alpha=255){for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)put(tile,x,y,color,alpha);}
  function line(tile,x0,y0,x1,y1,width,color,alpha=255){const steps=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))*2+1;for(let i=0;i<=steps;i++){const t=i/steps;disc(tile,x0+(x1-x0)*t,y0+(y1-y0)*t,width/2,color,alpha);}}
  function oreClusters(tile,accent){const rand=seedRand(3100+tile*911);for(let i=0;i<8;i++){const x=3+Math.floor(rand()*26),y=3+Math.floor(rand()*26),r=1.2+rand()*1.5;disc(tile,x,y,r,accent);disc(tile,x-.5,y-.5,.9,blend(accent,'#ffffff',.55));}}
  function drawPickaxe(tile,p){line(tile,9,26,22,7,2.4,p[3]);for(let x=6;x<=26;x++){const y=8+Math.round(Math.abs(x-16)*.16);disc(tile,x,y,1.35,p[1]);if(y>7)disc(tile,x,y-1,.85,p[2]);}disc(tile,16,7,2.1,p[2]);disc(tile,16,8,1,p[1]);}
  function drawMeat(tile,p,cooked){const rand=seedRand(5000+tile*127);disc(tile,17,17,9,p[1]);disc(tile,14,14,5.5,p[2]);for(let i=0;i<9;i++){const x=10+Math.floor(rand()*14),y=11+Math.floor(rand()*12);if(rand()<.7)disc(tile,x,y,1,p[0]);}rect(tile,3,14,6,5,'#f3e6cd');rect(tile,5,12,2,9,'#f3e6cd');if(cooked){disc(tile,20,13,2,p[2]);disc(tile,12,20,2,p[0]);}}
  for(let tile=0;tile<P.length;tile++){
    const p=P[tile],rand=seedRand(9176+tile*65537);
    for(let y=0;y<ART_TILE;y++)for(let x=0;x<ART_TILE;x++){
      let color=p[1],alpha=255;
      switch(tile){
        case 0:color=rand()<.09?p[0]:rand()<.20?p[2]:p[1];if((x+y)%13===0)color=p[3];break;
        case 1:{const edge=6+Math.floor(rand()*3)+(x%7===0?1:0);color=y<edge?(rand()<.2?p[2]:p[1]):(rand()<.13?P[2][0]:P[2][Math.floor(rand()*3)]);if(y===edge-1&&rand()<.5)color=P[2][2];break;}
        case 2:color=rand()<.17?p[0]:rand()<.24?p[2]:p[1];if(rand()<.06)color=p[3];break;
        case 3:{const row=Math.floor(y/8),shift=row%2?4:0,cellX=Math.floor((x+shift)/8),lx=((x+shift)%8+8)%8,ly=((y%8)+8)%8,d=Math.min(lx,7-lx,ly,7-ly),cv=seedRand(4000+tile*97+row*8+cellX)();const stone=p[1+Math.floor(cv*3)];color=d<=0?p[0]:d===1?blend(p[0],stone,.45):stone;if(rand()<.08)color=p[2];break;}
        case 4:color=y%6===0?p[0]:rand()<.18?p[2]:rand()<.08?p[3]:p[1];break;
        case 5:{const g=x%6;color=g===0||g===1?p[0]:rand()<.17?p[2]:p[1];if(x>12&&x<19&&y>10&&y<19)color=Math.abs(x-16)+Math.abs(y-15)<5?p[3]:p[0];break;}
        case 6:{const d=Math.max(Math.abs(x-15.5),Math.abs(y-15.5));color=Math.floor(d)%4===0?p[0]:rand()<.19?p[2]:p[1];if(d<3)color=p[3];break;}
        case 7:case 16:case 17:case 19:case 20:case 21:case 55:{const seam=y%8===0||y%8===7,joint=(Math.floor(y/8)%2?x%13===0:x%17===0);color=seam||joint?p[0]:rand()<.19?p[2]:p[1];if(y%8===3&&rand()<.45)color=p[3];if(tile===19&&(x+y)%11<2)color=p[0];break;}
        case 8:color=rand()<.16?p[0]:rand()<.27?p[2]:p[1];if(rand()<.13)color=p[3];if(rand()<.05)alpha=0;break;
        case 9:color=rand()<.16?p[0]:rand()<.27?p[2]:p[1];if(rand()<.13)color=p[3];if(rand()<.05)alpha=0;break;
        case 10:color=p[Math.floor((y+Math.floor(rand()*2))/3)%4];if(y%7===0&&rand()<.5)color=p[2];break;
        case 11:case 24:case 25:case 26:case 27:case 28:{const stone=P[3];color=rand()<.15?stone[0]:stone[1+Math.floor(rand()*3)];if(rand()<.07)color=stone[2];break;}
        case 12:color=(x%16<2||y%16<2)?p[0]:rand()<.18?p[2]:p[1];if((x+y)%17===0)color=p[3];break;
        case 13:{const row=Math.floor(y/8),offset=row%2?4:0;color=(y%8===0||((x+offset)%16===0))?p[0]:rand()<.18?p[2]:p[1];break;}
        case 14:color=y%7===0?p[0]:rand()<.17?p[2]:p[1];break;
        case 15:case 54:color=(x<2||x>29||y<2||y>29)?p[0]:rand()<.16?p[2]:p[1];if(y%8===0)color=p[0];break;
        case 18:color=rand()<.11?p[0]:rand()<.15?p[2]:p[1];if((x+y)%15===0)color=p[3];break;
        case 22:color=rand()<.2?p[0]:rand()<.3?p[2]:p[1];break;
        case 23:color=(x%5<2)?p[0]:p[1+Math.floor(rand()*3)];break;
        case 47:color=rand()<.11?p[0]:rand()<.15?p[2]:p[1];if((x+y)%15===0)color=p[3];break;
        default:alpha=0;
      }
      put(tile,x,y,color,alpha);
    }
  }
  rect(15,7,10,18,14,'#242628');rect(15,9,12,14,10,'#3b3026');rect(15,10,13,12,8,'#ef8b32');rect(15,12,14,8,4,'#f8d35a');for(let x=9;x<23;x+=4)rect(15,x,17,1,6,'#242628');rect(15,4,4,24,2,'#3e4244');
  for(let y=8;y<24;y+=8)rect(54,2,y,28,1,'#3e4244');for(let x=8;x<32;x+=12)rect(54,x,8,1,16,'#3e4244');
  rect(18,15,6,2,18,'#6b4728');rect(18,14,3,4,7,'#f8b32c');rect(18,15,2,2,5,'#f8d35a');
  disc(22,16,16,10,p22(0));disc(22,13,12,3,p22(2));disc(22,20,19,2,p22(2));function p22(i){return P[22][i];}
  line(23,7,25,25,7,3,P[23][1]);line(23,7,25,25,7,1,P[23][2]);
  rect(21,4,4,24,24,'#6b4728');rect(21,7,7,18,18,'#8e6237');rect(21,13,14,6,6,'#e0b537');rect(21,15,16,2,2,'#3e2716');
  rect(12,3,3,26,26,'#6b4728');rect(12,6,6,20,20,'#8e6237');for(let y=10;y<23;y+=6)rect(12,5,y,22,1,'#3e2716');
  for(const [tile,accent] of [[11,'#141416'],[24,'#d8dde0'],[25,'#d98045'],[26,'#f5c542'],[27,'#5ee0e8'],[28,'#f04343']])oreClusters(tile,accent);
  rect(29,6,10,20,12,P[29][1]);rect(29,9,8,14,3,P[29][2]);rect(29,6,20,20,2,P[29][0]);
  rect(30,6,10,20,12,P[30][1]);rect(30,9,8,14,3,P[30][2]);rect(31,6,10,20,12,P[31][1]);rect(31,9,8,14,3,P[31][2]);
  disc(32,16,16,9,P[32][1]);disc(32,13,13,4,P[32][2]);
  rect(33,12,6,8,20,P[33][1]);for(let y=8;y<26;y+=4)rect(33,14,y,4,2,P[33][2]);
  for(let t=34;t<=40;t++)drawPickaxe(t,P[t]);
  drawMeat(41,P[41],false);drawMeat(42,P[42],true);drawMeat(43,P[43],false);drawMeat(44,P[44],true);drawMeat(45,P[45],false);drawMeat(46,P[46],true);
  const woolRand=seedRand(8800);for(let y=0;y<32;y++)for(let x=0;x<32;x++)put(48,x,y,woolRand()<.2?P[48][0]:woolRand()<.3?P[48][2]:P[48][1]);
  disc(49,16,16,7,P[49][1]);line(49,10,13,22,19,1,P[49][0]);disc(49,13,13,2,P[49][2]);
  disc(50,16,18,11,P[50][1]);disc(50,13,13,3,P[50][2]);disc(50,20,19,2,P[50][2]);rect(50,16,5,3,7,'#4d3019');disc(50,23,9,3,'#3d8736');
  rect(51,6,14,20,3,'#3e2716');disc(51,16,20,9,P[51][1]);disc(51,16,18,6,P[51][2]);rect(51,7,12,18,3,'#b46e42');
  disc(52,17,18,10,P[52][1]);disc(52,14,15,4,P[52][2]);rect(52,17,6,2,6,'#4d3019');
  rect(53,6,10,20,12,P[53][1]);rect(53,9,8,14,3,P[53][2]);
  artCtx.putImageData(atlas,0,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(artCanvas,0,0,ART_SIZE,ART_SIZE,0,0,ATLAS_SIZE,ATLAS_SIZE);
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
const waterMaterial=new THREE.MeshLambertMaterial({color:0x58aaff,vertexColors:true,transparent:true,opacity:.72,depthWrite:false});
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
      if(y<h-4&&y>4){const roll=hash2(wx+y*7,wz-y*3,29);
        if(y<20&&roll>.9986)id=ID.diamondOre;
        else if(y<30&&roll>.997)id=ID.goldOre;
        else if(roll>.993)id=ID.redstoneOre;
        else if(roll>.986)id=ID.ironOre;
        else if(roll>.979)id=ID.copperOre;
        else if(roll>.970)id=ID.ore;
      }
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
  if(id===ID.table)return faceIndex===2?12:7;
  if(id===ID.furnace)return faceIndex===4||faceIndex===5?15:16;
  if(id===ID.chest)return faceIndex===4||faceIndex===5?22:23;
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
      const tile=textureTile(id,fi),col=tile%ATLAS_COLS,row=Math.floor(tile/ATLAS_COLS),u0=(col*ATLAS_TILE+.5)/ATLAS_SIZE,u1=((col+1)*ATLAS_TILE-.5)/ATLAS_SIZE,vTop=1-(row*ATLAS_TILE+.5)/ATLAS_SIZE,vBottom=1-((row+1)*ATLAS_TILE-.5)/ATLAS_SIZE;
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
  const ch=generateChunk(cx,cz);rebuildChunk(ch);spawnMobsForChunk(cx,cz);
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
const inventory=Array(36).fill(null),craftSlots=Array(9).fill(null),chestInventories=new Map(),furnaceInventories=new Map(),droppedItems=[];let fullInvNoticeAt=0;
const starterItems=[ID.grass,ID.dirt,ID.stone,ID.sand,ID.planks,ID.wood,ID.leaves,ID.glass,ID.water];function resetInventory(){inventory.fill(null);if(starterKit){starterItems.forEach((id,i)=>inventory[27+i]={id,count:64});inventory[0]={id:ID.apple,count:5};inventory[1]={id:ID.bread,count:4};inventory[2]={id:ID.pork,count:2};inventory[3]={id:ID.stew,count:2};inventory[4]={id:ID.seed,count:6};}}
resetInventory();
const mobs=[],spawnedMobChunks=new Set();
const MOB_TYPES={
  pig:{health:4,body:0xe39aa0,head:0xf0b1b5,leg:0xd4868d,drops:[[ID.rawPork,1],[ID.leather,1]]},
  cow:{health:5,body:0x6b4728,head:0x4d3019,leg:0x4d3019,patch:0xf0ece3,drops:[[ID.rawBeef,1],[ID.leather,2]]},
  sheep:{health:4,body:0xf0f0f0,head:0x4a4a4a,leg:0xd6d6d6,drops:[[ID.rawMutton,1],[ID.wool,2]]}
};
const MOB_GEO={body:new THREE.BoxGeometry(.9,.55,.65),head:new THREE.BoxGeometry(.42,.42,.42),leg:new THREE.BoxGeometry(.16,.5,.16),patch:new THREE.BoxGeometry(.22,.2,.03),snout:new THREE.BoxGeometry(.22,.14,.08)};
let attackCooldown=0;
function createMobMesh(type){
  const cfg=MOB_TYPES[type],group=new THREE.Group(),legs=[];
  const mat=color=>new THREE.MeshLambertMaterial({color}),bodyMat=mat(cfg.body),headMat=mat(cfg.head),legMat=mat(cfg.leg);
  const add=(geo,material,x,y,z)=>{const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);group.add(mesh);return mesh;};
  add(MOB_GEO.body,bodyMat,0,.7,0);add(MOB_GEO.head,headMat,0,.93,-.55);
  legs.push(add(MOB_GEO.leg,legMat,-.3,.3,.21),add(MOB_GEO.leg,legMat,.3,.3,.21),add(MOB_GEO.leg,legMat,-.3,.3,-.21),add(MOB_GEO.leg,legMat,.3,.3,-.21));
  if(type==='cow'){add(MOB_GEO.patch,mat(cfg.patch),-.24,.76,-.33);add(MOB_GEO.patch,mat(cfg.patch),.24,.76,.33);}
  if(type==='sheep'){add(MOB_GEO.patch,mat(0xffffff),-.24,.82,-.33);add(MOB_GEO.patch,mat(0xffffff),.24,.82,.33);}
  if(type==='pig')add(MOB_GEO.snout,mat(0xf7ced0),0,.89,-.78);
  group.userData.legs=legs;return group;
}
function spawnMob(type,x,z){
  const h=heightAt(Math.floor(x),Math.floor(z));if(h<=WATERLINE+1)return;
  const group=createMobMesh(type),mob={type,x,y:h+1,z,yaw:Math.random()*Math.PI*2,speed:.35+Math.random()*.4,wanderTimer:Math.random()*2,fleeTimer:0,health:MOB_TYPES[type].health,phase:Math.random()*Math.PI*2,group};
  group.position.set(mob.x,mob.y,mob.z);group.rotation.y=mob.yaw;scene.add(group);mobs.push(mob);
}
function spawnMobsForChunk(cx,cz){
  const key=ckey(cx,cz);if(spawnedMobChunks.has(key))return;spawnedMobChunks.add(key);
  const count=hash2(cx,cz,811)<.55?1:2;
  for(let i=0;i<count;i++){
    const x=cx*16+2+Math.floor(hash2(cx+i,cz,823)*12),z=cz*16+2+Math.floor(hash2(cx,cz+i,827)*12),h=heightAt(Math.floor(x),Math.floor(z));
    if(h<=WATERLINE+1)continue;
    const ground=getBlock(Math.floor(x),h,Math.floor(z));
    if(ground!==ID.grass&&ground!==ID.sand)continue;
    if(getBlock(Math.floor(x),h+1,Math.floor(z))!==0||getBlock(Math.floor(x),h+2,Math.floor(z))!==0)continue;
    if(Math.hypot(x-player.x,z-player.z)<7)continue;
    const roll=hash2(cx+i,cz+i,829),type=roll<.34?'pig':roll<.67?'cow':'sheep';
    spawnMob(type,x+.5,z+.5);
  }
}
function removeMobAt(index){const mob=mobs[index];scene.remove(mob.group);mob.group.traverse(obj=>{obj.material?.dispose();});mobs.splice(index,1);}
function clearMobs(){for(let i=mobs.length-1;i>=0;i--)removeMobAt(i);}
function updateMobs(dt){
  if(!worldStarted||playerDead)return;
  const now=performance.now()/1000;
  for(let i=mobs.length-1;i>=0;i--){
    const mob=mobs[i];
    if(Math.hypot(mob.x-player.x,mob.z-player.z)>(RENDER_RADIUS+2)*16+8){spawnedMobChunks.delete(ckey(Math.floor(mob.x/16),Math.floor(mob.z/16)));removeMobAt(i);continue;}
    mob.wanderTimer-=dt;mob.fleeTimer=Math.max(0,mob.fleeTimer-dt);
    if(mob.fleeTimer>0){const dx=mob.x-player.x,dz=mob.z-player.z,len=Math.hypot(dx,dz)||1;mob.yaw=Math.atan2(dx/len,-dz/len);mob.speed=1.7;}
    else if(mob.wanderTimer<=0){mob.wanderTimer=1.5+Math.random()*3;mob.yaw=Math.random()*Math.PI*2;mob.speed=Math.random()<.3?0:.35+Math.random()*.45;}
    const nx=mob.x+Math.sin(mob.yaw)*mob.speed*dt,nz=mob.z-Math.cos(mob.yaw)*mob.speed*dt,h=heightAt(Math.floor(nx),Math.floor(nz));
    if(h>WATERLINE&&getBlock(Math.floor(nx),h+1,Math.floor(nz))===0&&getBlock(Math.floor(nx),h+2,Math.floor(nz))===0){mob.x=nx;mob.z=nz;mob.y=h+1;}else mob.wanderTimer=0;
    mob.group.position.set(mob.x,mob.y,mob.z);mob.group.rotation.y=mob.yaw;
    const stride=mob.speed>0?Math.sin(now*7+mob.phase)*.3:0;for(const leg of mob.group.userData.legs)leg.rotation.x=stride;
  }
}
function attackMob(){
  if(attackCooldown>0)return false;
  const ray=new THREE.Ray(camera.position.clone(),direction());let best=null,bestDist=Infinity;
  for(const mob of mobs){
    const point=ray.intersectBox(new THREE.Box3().setFromObject(mob.group),new THREE.Vector3());
    if(point){const dist=camera.position.distanceTo(point);if(dist<bestDist){bestDist=dist;best=mob;}}
  }
  if(!best)return false;
  const block=raycast(6);if(block&&block.dist<bestDist)return false;
  attackCooldown=.38;
  const tier=TOOL_TIERS[inventory[27+selected]?.id]||0;
  best.health-=1+Math.min(2,tier);best.fleeTimer=1.6;
  particles(Math.floor(best.x),Math.floor(best.y),Math.floor(best.z),MOB_TYPES[best.type].body);
  if(best.health<=0){
    for(const [id,count] of MOB_TYPES[best.type].drops){const left=addItem(id,count);if(left)spawnDroppedItem(id,left,best.x-.5,best.y,best.z-.5);say(itemName(id));}
    const index=mobs.indexOf(best);if(index>=0)removeMobAt(index);
  }
  sfx('break');return true;
}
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
let inventoryOpen=false,inventoryMode='player',inventoryChestKey='',inventoryFurnaceKey='',craftSize=2,cursorStack=null,resumeAfterInventory=false;
const distanceInput=$('#distance-input'),fovInput=$('#fov-input'),sensitivityInput=$('#sensitivity-input'),volumeInput=$('#volume-input'),invertInput=$('#invert-input');
const invScreen=$('#inventory-screen'),mainGrid=$('#main-grid'),hotbarGrid=$('#inventory-hotbar-grid'),craftGrid=$('#craft-grid'),craftOutput=$('#craft-result'),chestGrid=$('#chest-grid'),chestWrap=$('#chest-grid-wrap'),furnaceWrap=$('#furnace-wrap'),furnaceInputEl=$('#furnace-input'),furnaceFuelEl=$('#furnace-fuel'),furnaceOutputEl=$('#furnace-output'),furnaceFlameEl=$('#furnace-flame'),furnaceCookFillEl=$('#furnace-cook-fill'),furnaceBurnLabelEl=$('#furnace-burn-label'),inventoryLayout=document.querySelector('.inventory-layout'),recipeBook=$('#recipe-book'),heldItem=$('#held-item');
const atlasURL=pixelAtlas.canvas.toDataURL();
const pickaxeRecipe=(out,material)=>({out,count:1,w:3,h:3,pattern:[material,material,material,null,ID.stick,null,null,ID.stick,null]});
const recipes=[
 {out:ID.planks,count:4,w:1,h:1,pattern:[ID.wood]},
 {out:ID.bread,count:1,w:3,h:1,pattern:[ID.seed,ID.seed,ID.seed]},
 {out:ID.table,count:1,w:2,h:2,pattern:[ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.stick,count:4,w:1,h:2,pattern:[ID.planks,ID.planks]},
 {out:ID.stoneBricks,count:4,w:2,h:2,pattern:[ID.stone,ID.stone,ID.stone,ID.stone]},
 {out:ID.stoneBricks,count:4,w:2,h:2,pattern:[ID.smoothStone,ID.smoothStone,ID.smoothStone,ID.smoothStone]},
 {out:ID.sandstone,count:1,w:2,h:2,pattern:[ID.sand,ID.sand,ID.sand,ID.sand]},
 {out:ID.furnace,count:1,w:3,h:3,pattern:[ID.stone,ID.stone,ID.stone,ID.stone,null,ID.stone,ID.stone,ID.stone,ID.stone]},
 {out:ID.slab,count:4,w:3,h:3,pattern:[null,null,null,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.stairs,count:4,w:3,h:3,pattern:[ID.planks,null,null,ID.planks,ID.planks,null,ID.planks,ID.planks,ID.planks]},
 {out:ID.torch,count:4,w:1,h:2,pattern:[ID.coal,ID.stick]},
 {out:ID.fence,count:1,w:3,h:2,pattern:[ID.planks,ID.stick,ID.planks,ID.planks,ID.stick,ID.planks]},
 {out:ID.door,count:3,w:2,h:3,pattern:[ID.planks,ID.planks,ID.planks,ID.planks,ID.planks,ID.planks]},
 {out:ID.chest,count:1,w:3,h:3,pattern:[ID.planks,ID.planks,ID.planks,ID.planks,null,ID.planks,ID.planks,ID.planks,ID.planks]},
 pickaxeRecipe(ID.woodenPickaxe,ID.planks),
 pickaxeRecipe(ID.stonePickaxe,ID.stone),
 pickaxeRecipe(ID.copperPickaxe,ID.copperIngot),
 pickaxeRecipe(ID.ironPickaxe,ID.ironIngot),
 pickaxeRecipe(ID.redstonePickaxe,ID.redstone),
 pickaxeRecipe(ID.goldPickaxe,ID.goldIngot),
 pickaxeRecipe(ID.diamondPickaxe,ID.diamond)
];
function itemName(id){const item=blockById.get(id);return item?t(item.key):t('empty');}
function iconTile(id){const item=blockById.get(id);if(!item)return 3;if(id===ID.wood)return 6;return item.tile;}
const ITEM_ICON_URLS={[ID.apple]:'apple.png',[ID.bread]:'bread.png',[ID.stew]:'stew.png',[ID.seed]:'seed.png'};
function iconHTML(id){const custom=ITEM_ICON_URLS[id];if(custom)return '<span class="block-icon item-icon" style="background-image:url('+custom+')"></span>';const tile=iconTile(id),col=tile%ATLAS_COLS,row=Math.floor(tile/ATLAS_COLS);return '<span class="block-icon" style="background-image:url('+atlasURL+');background-position:-'+(col*ATLAS_TILE*2)+'px -'+(row*ATLAS_TILE*2)+'px"></span>';}
let selectedToastTimer=0;function showSelectedName(id){const el=$('#selected-item-name');if(!el)return;el.textContent=id?itemName(id):t('empty');el.classList.add('visible');clearTimeout(selectedToastTimer);selectedToastTimer=setTimeout(()=>el.classList.remove('visible'),3000);}function selectHotbar(index){if(index===selected)return;selected=index;renderHotbar();showSelectedName(inventory[27+selected]?.id);}function renderHotbar(){bar.innerHTML='';for(let i=0;i<9;i++){const stack=inventory[27+i],el=document.createElement('button');el.className='slot'+(i===selected?' selected':'');el.type='button';el.title=stack?itemName(stack.id):t('empty');el.innerHTML='<span class="number">'+(i+1)+'</span>'+(stack?iconHTML(stack.id)+'<span class="stack-count">'+(stack.count>1?stack.count:'')+'</span>':'');el.addEventListener('click',e=>{e.stopPropagation();selectHotbar(i);});bar.appendChild(el);}}
function slotHTML(kind,index,stack){return '<button class="inventory-slot" type="button" data-slot-kind="'+kind+'" data-slot-index="'+index+'" title="'+(stack?itemName(stack.id):t('empty'))+'">'+(stack?iconHTML(stack.id)+'<span class="stack-count">'+(stack.count>1?stack.count:'')+'</span>':'')+'</button>';}
const FURNACE_COOK_TIME=5;
function getFurnace(key){let f=furnaceInventories.get(key);if(!f){f={input:null,fuel:null,output:null,burnTime:0,cookTime:0};furnaceInventories.set(key,f);}return f;}
function setSlotButton(el,stack){el.title=stack?itemName(stack.id):t('empty');el.innerHTML=stack?iconHTML(stack.id)+(stack.count>1?'<span class="stack-count">'+stack.count+'</span>':''):'';}
function renderFurnaceProgress(){if(!inventoryOpen||inventoryMode!=='furnace')return;const f=furnaceInventories.get(inventoryFurnaceKey);if(!f)return;furnaceFlameEl.classList.toggle('active',f.burnTime>0);furnaceCookFillEl.style.width=Math.min(100,f.cookTime/FURNACE_COOK_TIME*100)+'%';furnaceBurnLabelEl.textContent=f.burnTime>0?Math.ceil(f.burnTime)+'s':'';}
function updateFurnaces(dt){
  if(!worldStarted||playerDead)return;
  let changed=false;
  for(const f of furnaceInventories.values()){
    const outId=SMELTING[f.input?.id],outputRoom=!f.output||(f.output.id===outId&&f.output.count<64);
    if(f.burnTime<=0&&outId&&f.fuel&&FUEL_TIME[f.fuel.id]&&outputRoom){f.burnTime=FUEL_TIME[f.fuel.id];f.fuel.count--;if(f.fuel.count<=0)f.fuel=null;changed=true;}
    if(f.burnTime>0&&outId&&outputRoom){
      f.burnTime=Math.max(0,f.burnTime-dt);f.cookTime+=dt;
      if(f.cookTime>=FURNACE_COOK_TIME){
        f.cookTime-=FURNACE_COOK_TIME;f.input.count--;if(f.input.count<=0)f.input=null;
        if(!f.output)f.output={id:outId,count:1};else f.output.count++;
        changed=true;
      }
    }else if(f.cookTime>0){f.cookTime=0;changed=true;}
    if(f.burnTime<=0)f.cookTime=0;
  }
  if(changed&&inventoryOpen&&inventoryMode==='furnace')renderInventoryUI();
  renderFurnaceProgress();
}
function takeFurnaceOutput(button){const f=furnaceInventories.get(inventoryFurnaceKey);if(!f?.output)return;const want=button===2?Math.ceil(f.output.count/2):f.output.count,left=addItem(f.output.id,want),taken=want-left;f.output.count-=taken;if(f.output.count<=0)f.output=null;renderInventoryUI();}
function clickFurnaceSlot(field,button){const f=getFurnace(inventoryFurnaceKey),holder={0:f[field]};clickStack(holder,0,button);f[field]=holder[0];}
function renderInventoryUI(){
  renderHotbar();mainGrid.innerHTML=inventory.slice(0,27).map((s,i)=>slotHTML('inv',i,s)).join('');hotbarGrid.innerHTML=inventory.slice(27,36).map((s,i)=>slotHTML('inv',i+27,s)).join('');
  const size=craftSize;craftGrid.className='slot-grid craft-grid craft-'+size;craftGrid.innerHTML=Array.from({length:size*size},(_,i)=>slotHTML('craft',i,craftSlots[i])).join('');
  chestWrap.classList.toggle('hidden',inventoryMode!=='chest');inventoryLayout.classList.toggle('chest-mode',inventoryMode==='chest');furnaceWrap.classList.toggle('hidden',!inventoryOpen||inventoryMode!=='furnace');inventoryLayout.classList.toggle('furnace-mode',inventoryMode==='furnace');
  if(inventoryMode==='chest'){const box=chestInventories.get(inventoryChestKey)||Array(27).fill(null);chestGrid.innerHTML=box.map((s,i)=>slotHTML('chest',i,s)).join('');}
  if(inventoryMode==='furnace'){const f=getFurnace(inventoryFurnaceKey);setSlotButton(furnaceInputEl,f.input);setSlotButton(furnaceFuelEl,f.fuel);setSlotButton(furnaceOutputEl,f.output);}
  $('#inventory-title').textContent=inventoryMode==='chest'?t('chest'):inventoryMode==='furnace'?t('furnace'):t('inventory');$('#craft-title').textContent=inventoryMode==='table'?t('craftingTable'):t('crafting');
  updateCraftOutput();renderRecipeBook();updateHeldItem();renderFurnaceProgress();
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
function openInventory(mode='player',pos=null){inventoryOpen=true;inventoryMode=mode;craftSize=mode==='table'?3:2;craftSlots.fill(null);recipeBook.classList.add('hidden');if(mode==='chest'){inventoryChestKey=pos.join(',');if(!chestInventories.has(inventoryChestKey))chestInventories.set(inventoryChestKey,Array(27).fill(null));}if(mode==='furnace'){inventoryFurnaceKey=pos.join(',');getFurnace(inventoryFurnaceKey);}invScreen.classList.remove('hidden');menu.classList.add('hidden');gameEl.classList.add('menu-open','inventory-open');renderInventoryUI();if(document.pointerLockElement)document.exitPointerLock();}
function closeInventory(relock=true){if(!inventoryOpen)return;returnCraftItems();if(cursorStack){const left=addItem(cursorStack.id,cursorStack.count);if(left)spawnDroppedItem(cursorStack.id,left,player.x,player.y,player.z);cursorStack=null;}inventoryOpen=false;invScreen.classList.add('hidden');gameEl.classList.remove('inventory-open');renderInventoryUI();if(relock){resumeAfterInventory=true;enterGame();}else{resumeAfterInventory=false;showMenuPage(worldStarted?'pause-menu':'main-menu');if(worldStarted)saveWorldLocal(true);}}
invScreen.addEventListener('pointerdown',e=>{const target=e.target.closest('[data-slot-kind]');if(!target||![0,2].includes(e.button))return;e.preventDefault();const kind=target.dataset.slotKind,index=Number(target.dataset.slotIndex);if(kind==='output'){takeCraftResult();return;}if(kind==='furnaceOutput'){takeFurnaceOutput(e.button);return;}if(kind==='craft'){clickStack(craftSlots,index,e.button);}else if(kind==='chest'){clickStack(chestInventories.get(inventoryChestKey),index,e.button);}else if(kind==='furnaceInput'){clickFurnaceSlot('input',e.button);}else if(kind==='furnaceFuel'){clickFurnaceSlot('fuel',e.button);}else clickStack(inventory,index,e.button);renderInventoryUI();});
furnaceWrap.addEventListener('pointerdown',e=>{const target=e.target.closest('[data-slot-kind]');if(!target||![0,2].includes(e.button))return;e.preventDefault();const kind=target.dataset.slotKind;if(kind==='furnaceOutput')takeFurnaceOutput(e.button);else if(kind==='furnaceInput')clickFurnaceSlot('input',e.button);else if(kind==='furnaceFuel')clickFurnaceSlot('fuel',e.button);renderInventoryUI();});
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
function clearLoadedWorld(){waterLevels.clear();waterFlowQueue.length=0;wetLast=false;clearMobs();spawnedMobChunks.clear();for(const ch of chunks.values()){worldRoot.remove(ch.group);disposeGroup(ch);}chunks.clear();chunkQueue=[];queuedChunks.clear();meshQueue=[];craftSlots.fill(null);cursorStack=null;for(const d of droppedItems){scene.remove(d.mesh);d.mesh.geometry.dispose();d.mesh.material.dispose();}droppedItems.length=0;plannedCenterX=NaN;plannedCenterZ=NaN;}
function findSafeLandSpawn(){for(let r=0;r<=64;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const x=dx,z=dz,h=heightAt(x,z);if(h<=WATERLINE)continue;const cx=Math.floor(x/16),cz=Math.floor(z/16);if(!getChunk(cx,cz))loadChunk(cx,cz);const ground=getBlock(x,h,z);if(!ground||ground===ID.water||!isSolid(ground))continue;const feet=h+1.01;let clear=true;for(let y=Math.floor(feet);y<=Math.floor(feet+1.78);y++){if(getBlock(x,y,z)!==0){clear=false;break;}}if(!clear||collides(x+.5,feet,z+.5))continue;return{x:x+.5,y:feet,z:z+.5};}const h=Math.max(WATERLINE+1,heightAt(0,0));return{x:.5,y:h+1.02,z:.5};}
function resetWorld(clearEdits=true){clearLoadedWorld();if(clearEdits){worldEdits.clear();worldEditsByChunk.clear();chestInventories.clear();furnaceInventories.clear();}resetInventory();renderHotbar();const spawn=findSafeLandSpawn();player.x=spawn.x;player.y=spawn.y;player.z=spawn.z;player.yaw=0;player.pitch=0;player.vx=player.vy=player.vz=0;player.onGround=false;player.flying=false;health=20;hunger=20;oxygen=10;playerDead=false;underwater=false;hungerAccumulator=regenAccumulator=starveAccumulator=drownAccumulator=oxygenAccumulator=0;ensureAround(player.x,player.z);rebuildClouds();updateDayNight(0);updateSurvivalHud();}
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
function getWorldSnapshot(){return{id:currentWorldId||makeWorldId(),format:'chunkcraft',version:3,worldName,seed:activeSeed,timeOfDay,starterKit,health,hunger,oxygen,createdAt:currentWorldCreatedAt||Date.now(),updatedAt:Date.now(),player:{x:player.x,y:player.y,z:player.z,yaw:player.yaw,pitch:player.pitch,flying:player.flying},inventory:inventory.map(s=>s?{id:s.id,count:s.count}:null),edits:[...worldEdits].map(([pos,id])=>{const [x,y,z]=pos.split(',').map(Number);return{x,y,z,id};}),drops:droppedItems.map(d=>({id:d.id,count:d.count,x:d.mesh.position.x,y:d.mesh.position.y,z:d.mesh.position.z})),waterLevels:[...waterLevels],chests:[...chestInventories.entries()].map(([key,slots])=>[key,slots.map(s=>s?{id:s.id,count:s.count}:null)]),furnaces:[...furnaceInventories.entries()].map(([key,f])=>[key,{input:f.input?{id:f.input.id,count:f.input.count}:null,fuel:f.fuel?{id:f.fuel.id,count:f.fuel.count}:null,output:f.output?{id:f.output.id,count:f.output.count}:null,burnTime:f.burnTime,cookTime:f.cookTime}])};}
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
function restoreWorldData(data){if(!data||!Array.isArray(data.edits)||!Array.isArray(data.inventory))throw new Error('Invalid saved world');worldName=String(data.worldName||t('defaultWorldName')).slice(0,40);activeSeed=String(data.seed??'0');worldSeed=makeSeededSeed(activeSeed);currentWorldId=data.id||makeWorldId();currentWorldCreatedAt=Number(data.createdAt)||Date.now();starterKit=!!data.starterKit;timeOfDay=Number.isFinite(Number(data.timeOfDay))?((Number(data.timeOfDay)%1)+1)%1:.25;const edits=[];for(const e of data.edits){const x=Number(e.x),y=Number(e.y),z=Number(e.z),id=Number(e.id);if([x,y,z,id].every(Number.isInteger)&&y>=0&&y<CHUNK_Y&&id>=0&&id<=MAX_ITEM_ID)edits.push({x,y,z,id});}worldEdits.clear();worldEditsByChunk.clear();for(const e of edits){worldEdits.set(e.x+','+e.y+','+e.z,e.id);const key=ckey(Math.floor(e.x/16),Math.floor(e.z/16)),index=e.y*256+mod(e.z,16)*16+mod(e.x,16);if(!worldEditsByChunk.has(key))worldEditsByChunk.set(key,new Map());worldEditsByChunk.get(key).set(index,e.id);}chestInventories.clear();if(Array.isArray(data.chests))for(const [key,slots] of data.chests)if(typeof key==='string')chestInventories.set(key,normalizeSlots(slots,27));furnaceInventories.clear();if(Array.isArray(data.furnaces))for(const [key,f] of data.furnaces)if(typeof key==='string'&&f&&typeof f==='object'){const burn=Number(f.burnTime),cook=Number(f.cookTime);furnaceInventories.set(key,{input:normalizeSlots([f.input],1)[0],fuel:normalizeSlots([f.fuel],1)[0],output:normalizeSlots([f.output],1)[0],burnTime:Number.isFinite(burn)?Math.max(0,Math.min(300,burn)):0,cookTime:Number.isFinite(cook)?Math.max(0,Math.min(FURNACE_COOK_TIME,cook)):0});}clearLoadedWorld();if(Array.isArray(data.waterLevels))for(const [key,value] of data.waterLevels)if(typeof key==='string'&&Number.isFinite(Number(value)))waterLevels.set(key,Math.max(1,Math.min(8,Number(value))));const p=data.player||{};player.x=Number.isFinite(Number(p.x))?Math.max(-1e6,Math.min(1e6,Number(p.x))):.5;player.y=Number.isFinite(Number(p.y))?Math.max(1,Math.min(CHUNK_Y-2,Number(p.y))):40;player.z=Number.isFinite(Number(p.z))?Math.max(-1e6,Math.min(1e6,Number(p.z))):.5;player.yaw=Number(p.yaw)||0;player.pitch=Math.max(-Math.PI/2+.02,Math.min(Math.PI/2-.02,Number(p.pitch)||0));player.flying=!!p.flying;player.vx=player.vy=player.vz=0;player.onGround=false;loadChunk(Math.floor(player.x/16),Math.floor(player.z/16));if(collides(player.x,player.y,player.z)||getBlock(Math.floor(player.x),Math.floor(player.y+1.62),Math.floor(player.z))===ID.water){const spawn=findSafeLandSpawn();player.x=spawn.x;player.y=spawn.y;player.z=spawn.z;}ensureAround(player.x,player.z);if(Array.isArray(data.drops))for(const d of data.drops){if(!blockById.has(Number(d.id))||!Number.isFinite(Number(d.count))||Number(d.count)<=0)continue;const drop=spawnDroppedItem(Number(d.id),Math.min(64,Math.floor(Number(d.count))),Math.floor(Number(d.x)),Math.floor(Number(d.y)),Math.floor(Number(d.z)));if(drop){drop.mesh.position.set(Number(d.x),Number(d.y),Number(d.z));drop.vy=0;}}resetInventory();const slots=normalizeSlots(data.inventory,36);for(let i=0;i<36;i++)inventory[i]=slots[i];health=Math.max(0,Math.min(20,Number.isFinite(Number(data.health))?Number(data.health):20));hunger=Math.max(0,Math.min(20,Number.isFinite(Number(data.hunger))?Number(data.hunger):20));oxygen=Math.max(0,Math.min(10,Number.isFinite(Number(data.oxygen))?Number(data.oxygen):10));underwater=false;playerDead=health<=0;drownAccumulator=starveAccumulator=regenAccumulator=0;renderHotbar();renderInventoryUI();rebuildClouds();updateDayNight(0);updateSurvivalHud();worldStarted=true;updateWorldBadge();if(playerDead){showMenuPage('death-page');}else launchWorld();}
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
document.addEventListener('mousedown',e=>{if(!locked||inventoryOpen||playerDead)return;if(e.button===0){mouseDown=true;}else if(e.button===2){const hit=raycast();if(hit&&[ID.table,ID.chest,ID.furnace,ID.door,ID.doorOpen].includes(hit.id)){rightClickWorld();return;}const stack=inventory[27+selected];if(stack&&FOOD_VALUES[stack.id]){if(hunger>=20){say(t('hungerFull'));return;}rightMouseDown=true;eatHold=0;}else rightClickWorld();}});document.addEventListener('mouseup',e=>{if(e.button===0){mouseDown=false;breakAmount=0;breakTarget=null;meter.classList.remove('active');}if(e.button===2){rightMouseDown=false;eatHold=0;}});

function collides(px,py,pz){const r=.30,h=1.78;for(let x=Math.floor(px-r);x<=Math.floor(px+r);x++)for(let y=Math.floor(py);y<=Math.floor(py+h-.001);y++)for(let z=Math.floor(pz-r);z<=Math.floor(pz+r);z++){const id=getBlock(x,y,z);if(id===ID.slab&&py<y+.5&&py+h>y)return true;if(id===ID.stairs){const lower=py<y+.5&&py+h>y,upper=py<y+1&&py+h>y+.5&&pz+r>z&&pz-r<z+.5;if(lower||upper)return true;}else if(id!==ID.slab&&isSolid(id))return true;}return false;}
function moveAxis(axis,delta){if(!delta)return;const next={x:player.x,y:player.y,z:player.z};next[axis]+=delta;if(!collides(next.x,next.y,next.z)){player[axis]=next[axis];}else{if(axis==='y'){if(delta<0)player.onGround=true;player.vy=0;}else player[axis==='x'?'vx':'vz']=0;}}
function direction(){return new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));}
function raycast(max=6){const dir=direction(),origin=new THREE.Vector3(player.x,player.y+1.62,player.z);let x=Math.floor(origin.x),y=Math.floor(origin.y),z=Math.floor(origin.z),stepX=Math.sign(dir.x),stepY=Math.sign(dir.y),stepZ=Math.sign(dir.z);const tDeltaX=dir.x===0?Infinity:Math.abs(1/dir.x),tDeltaY=dir.y===0?Infinity:Math.abs(1/dir.y),tDeltaZ=dir.z===0?Infinity:Math.abs(1/dir.z);let tMaxX=dir.x===0?Infinity:((stepX>0?x+1-origin.x:origin.x-x)/Math.abs(dir.x)),tMaxY=dir.y===0?Infinity:((stepY>0?y+1-origin.y:origin.y-y)/Math.abs(dir.y)),tMaxZ=dir.z===0?Infinity:((stepZ>0?z+1-origin.z:origin.z-z)/Math.abs(dir.z));let prev=null,dist=0;
  for(let i=0;i<48&&dist<=max;i++){const id=getBlock(x,y,z);if(id&&id!==ID.water)return {x,y,z,id,prev,dist};prev={x,y,z};if(tMaxX<tMaxY&&tMaxX<tMaxZ){x+=stepX;dist=tMaxX;tMaxX+=tDeltaX;}else if(tMaxY<tMaxZ){y+=stepY;dist=tMaxY;tMaxY+=tDeltaY;}else{z+=stepZ;dist=tMaxZ;tMaxZ+=tDeltaZ;}}
  return null;
}
function editBlock(x,y,z,id){const ch=getChunk(Math.floor(x/16),Math.floor(z/16));if(!ch)return;const lx=mod(x,16),lz=mod(z,16),index=y*256+lz*16+lx;setLocal(ch,lx,y,lz,id);worldEdits.set(x+','+y+','+z,id);const ck=ckey(ch.cx,ch.cz);if(!worldEditsByChunk.has(ck))worldEditsByChunk.set(ck,new Map());worldEditsByChunk.get(ck).set(index,id);rebuildChunk(ch);if(mod(x,16)===0){const n=getChunk(ch.cx-1,ch.cz);if(n)rebuildChunk(n);}if(mod(x,16)===15){const n=getChunk(ch.cx+1,ch.cz);if(n)rebuildChunk(n);}if(mod(z,16)===0){const n=getChunk(ch.cx,ch.cz-1);if(n)rebuildChunk(n);}if(mod(z,16)===15){const n=getChunk(ch.cx,ch.cz+1);if(n)rebuildChunk(n);}if(id===0){for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const nx=x+dx,ny=y+dy,nz=z+dz;if(ny>=0&&ny<CHUNK_Y&&getBlock(nx,ny,nz)===ID.water)waterFlowQueue.push({x:nx,y:ny,z:nz,l:waterLevels.get(nx+','+ny+','+nz)??8});}}}
function particles(x,y,z,color){const geo=new THREE.BoxGeometry(.09,.09,.09),mat=new THREE.MeshLambertMaterial({color});for(let i=0;i<7;i++){const m=new THREE.Mesh(geo,mat);m.position.set(x+.2+Math.random()*.6,y+.2+Math.random()*.6,z+.2+Math.random()*.6);m.userData.v=new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2);m.userData.life=.45+Math.random()*.35;scene.add(m);particleMeshes.push(m);}}
const particleMeshes=[];
function spawnDroppedItem(id,count,x,y,z){const info=blockById.get(id);if(!info)return null;const mat=new THREE.MeshLambertMaterial({color:info.color});const mesh=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.22),mat);mesh.position.set(x+.5,y+.7,z+.5);scene.add(mesh);const drop={id,count,mesh,vy:1.8};droppedItems.push(drop);return drop;}
function miningMultiplier(blockId,toolId){
  const required=REQUIRED_TIER[blockId]||0,tier=TOOL_TIERS[toolId]||0;
  if(!tier)return required?.10:1;
  if(required&&tier<required)return .12;
  return 1+tier*.5;
}
function blockDrop(blockId,tier){
  if(blockId===ID.ore)return {id:ID.coal,count:1};
  if(blockId===ID.copperOre)return tier>=2?{id:ID.copperOre,count:1}:null;
  if(blockId===ID.ironOre)return tier>=2?{id:ID.ironOre,count:1}:null;
  if(blockId===ID.goldOre)return tier>=3?{id:ID.goldOre,count:1}:null;
  if(blockId===ID.redstoneOre)return tier>=3?{id:ID.redstone,count:2+Math.floor(Math.random()*2)}:null;
  if(blockId===ID.diamondOre)return tier>=3?{id:ID.diamond,count:1}:null;
  if(blockId===ID.doorOpen)return {id:ID.door,count:1};
  if(blockId===ID.leaves){const roll=Math.random();return roll<.12?{id:ID.apple,count:1}:roll<.30?{id:ID.seed,count:1}:roll<.55?{id:ID.leaves,count:1}:null;}
  return {id:blockId,count:1};
}
function breakBlock(target,dt){
  if(!target)return;
  hunger=Math.max(0,hunger-dt*.012);
  const key=target.x+','+target.y+','+target.z;
  if(breakTarget!==key){breakTarget=key;breakAmount=0;lastDigTick=0;}
  if(performance.now()-lastDigTick>155){lastDigTick=performance.now();sfx('dig',target.id);}
  const toolId=inventory[27+selected]?.id,tier=TOOL_TIERS[toolId]||0;
  breakAmount+=dt/(blockById.get(target.id)?.hardness||.5)*miningMultiplier(target.id,toolId);
  meter.classList.add('active');meter.firstElementChild.style.width=Math.min(100,breakAmount*100)+'%';
  if(breakAmount>=1){
    const info=blockById.get(target.id),drop=blockDrop(target.id,tier);
    sfx('break',target.id);editBlock(target.x,target.y,target.z,0);particles(target.x,target.y,target.z,info?.color||0x888888);
    if(drop){const left=addItem(drop.id,drop.count);if(left)spawnDroppedItem(drop.id,left,target.x,target.y,target.z);say(itemName(drop.id));}
    else if(REQUIRED_TIER[target.id])say(t('needPickaxe'));
    breakTarget=null;breakAmount=0;meter.classList.remove('active');renderInventoryUI();
  }
}
function consumeSelected(){const s=inventory[27+selected];if(!s)return false;s.count--;if(!s.count)inventory[27+selected]=null;return true;}
const waterFlowQueue=[];
function processWaterFlow(limit=3){for(let n=0;n<limit&&waterFlowQueue.length;n++){const cell=waterFlowQueue.shift(),level=cell.l??waterLevels.get(cell.x+','+cell.y+','+cell.z)??8;if(level<=0||getBlock(cell.x,cell.y,cell.z)!==ID.water)continue;const below=cell.y-1;if(below>=0&&getBlock(cell.x,below,cell.z)===0){editBlock(cell.x,below,cell.z,ID.water);waterLevels.set(cell.x+','+below+','+cell.z,8);waterFlowQueue.push({x:cell.x,y:below,z:cell.z,l:8});continue;}if(level<=1)continue;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=cell.x+dx,z=cell.z+dz;if(getChunk(Math.floor(x/16),Math.floor(z/16))&&getBlock(x,cell.y,z)===0){editBlock(x,cell.y,z,ID.water);waterLevels.set(x+','+cell.y+','+z,level-1);waterFlowQueue.push({x,y:cell.y,z,l:level-1});}}}}
function placeBlock(){const hit=raycast();if(!hit?.prev)return;const {x,y,z}=hit.prev;if(y<0||y>=128)return;const stack=inventory[27+selected];if(!stack)return;const id=stack.id,info=blockById.get(id);if(!info?.placeable)return;const r=.3,h=1.78;if(x+.5>player.x-r&&x<player.x+r&&y+1>player.y&&y<player.y+h&&z+.5>player.z-r&&z<player.z+r){say(t('tooClose'));return;}if(getBlock(x,y,z)!==0)return;editBlock(x,y,z,id);if(id===ID.water){waterLevels.set(x+','+y+','+z,8);waterFlowQueue.push({x,y,z,l:8});}sfx('place',id);consumeSelected();particles(x,y,z,info.color);say(itemName(id));renderInventoryUI();}
function rightClickWorld(){const hit=raycast();if(hit){if(hit.id===ID.table){openInventory('table');return;}if(hit.id===ID.chest){openInventory('chest',[hit.x,hit.y,hit.z]);return;}if(hit.id===ID.furnace){openInventory('furnace',[hit.x,hit.y,hit.z]);return;}if(hit.id===ID.door||hit.id===ID.doorOpen){editBlock(hit.x,hit.y,hit.z,hit.id===ID.door?ID.doorOpen:ID.door);return;}}placeBlock();}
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
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-lastTime)/1000);lastTime=now;if(!locked&&!worldStarted)player.yaw+=dt*.10;updatePlayer(dt);updateSurvival(dt);updateFurnaces(dt);updateMobs(dt);attackCooldown=Math.max(0,attackCooldown-dt);updateDayNight(dt);ensureAround(player.x,player.z);if(settings.clouds&&(Math.floor(player.x/128)*128!==cloudOriginX||Math.floor(player.z/128)*128!==cloudOriginZ))rebuildClouds();processChunkQueue(1);waterFlowClock+=dt;if(waterFlowClock>.18){waterFlowClock=0;processWaterFlow(3);}
  for(let i=droppedItems.length-1;i>=0;i--){const d=droppedItems[i],m=d.mesh;m.rotation.y+=dt*1.8;d.vy-=8*dt;m.position.y+=d.vy*dt;if(m.position.y<Math.floor(m.position.y)+.12){m.position.y=Math.floor(m.position.y)+.12;d.vy=Math.abs(d.vy)*.3;}if(m.position.distanceTo(camera.position)<2){const left=addItem(d.id,d.count);if(left<d.count)renderInventoryUI();d.count=left;if(!d.count){scene.remove(m);m.geometry.dispose();m.material.dispose();droppedItems.splice(i,1);}else if(performance.now()-fullInvNoticeAt>2500){fullInvNoticeAt=performance.now();say(t('inventoryFull'));}}}if(locked&&mouseDown){if(!attackMob())breakBlock(raycast(),dt);}else if(!mouseDown){const hit=raycast();renderer.domElement.style.cursor=hit?'crosshair':'default';}
  for(let i=particleMeshes.length-1;i>=0;i--){const p=particleMeshes[i];p.userData.life-=dt;if(p.userData.life<=0){scene.remove(p);p.geometry.dispose();p.material.dispose();particleMeshes.splice(i,1);}else{p.position.addScaledVector(p.userData.v,dt);p.userData.v.y-=5*dt;p.scale.setScalar(Math.max(.1,p.userData.life));}}
  updateDebug(now);renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);});
// Mesh the spawn chunk immediately, then queue nearby and outer chunks in distance order.
buildSurvivalHud();createSkyBodies();createStarField();loadChunk(Math.floor(player.x/16),Math.floor(player.z/16));ensureAround(player.x,player.z);rebuildClouds();updateDayNight(0);requestAnimationFrame(animate);
