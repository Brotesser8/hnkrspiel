export const MODES = Object.freeze({classic:{seconds:120,label:'CLASSIC'},endless:{seconds:Infinity,label:'ENDLESS'},speedrun:{seconds:90,label:'SPEEDRUN'}});
export const SKINS = Object.freeze([
{id:'void',name:'Event Horizon',color:0x9475ff,accent:0x63efff,cost:0},
{id:'mint',name:'Mint Rift',color:0x3cf1c4,accent:0xd9ff77,cost:250},
{id:'solar',name:'Solar Flare',color:0xffae56,accent:0xff527e,cost:550},
{id:'rose',name:'Neon Rose',color:0xff75d1,accent:0x7b86ff,cost:900},
{id:'gold',name:'Royal Singularity',color:0xffdf6a,accent:0xff8d4d,cost:1500},
{id:'glacier',name:'Glacier',color:0x8deaff,accent:0x4f8aff,cost:2200}
]);
export const UPGRADES=Object.freeze([
{id:'speed',name:'Velocity',description:'Move 8% faster per level',max:5,base:140},
{id:'gravity',name:'Gravity',description:'Pull objects in from farther away',max:5,base:160},
{id:'starter',name:'Head Start',description:'Begin each run a little bigger',max:5,base:180}
]);
export const STORAGE_KEY='void-city-save-v1';
export function defaultSave(){return {coins:0,selected:'void',owned:['void'],upgrades:{speed:0,gravity:0,starter:0},best:{classic:0,endless:0,speedrun:0},runs:0,settings:{sound:true,music:true,quality:'auto'}};}
export function sanitizeSave(raw){const s=defaultSave();if(!raw||typeof raw!=='object')return s;s.coins=Number.isFinite(raw.coins)?Math.max(0,Math.floor(raw.coins)):0;s.owned=Array.isArray(raw.owned)?['void',...new Set(raw.owned.filter(id=>SKINS.some(k=>k.id===id)))]:['void'];s.selected=s.owned.includes(raw.selected)?raw.selected:'void';for(const u of UPGRADES)s.upgrades[u.id]=Math.min(u.max,Math.max(0,Math.floor(Number(raw.upgrades?.[u.id])||0)));for(const m of Object.keys(MODES))s.best[m]=Math.max(0,Math.floor(Number(raw.best?.[m])||0));s.runs=Math.max(0,Math.floor(Number(raw.runs)||0));s.settings={sound:raw.settings?.sound!==false,music:raw.settings?.music!==false,quality:['auto','high','low'].includes(raw.settings?.quality)?raw.settings.quality:'auto'};return s;}
export function loadSave(storage){try{const target=storage===undefined?globalThis.localStorage:storage;return sanitizeSave(JSON.parse(target?.getItem(STORAGE_KEY)||'null'));}catch{return defaultSave();}}
export function storeSave(save,storage){try{const target=storage===undefined?globalThis.localStorage:storage;target?.setItem(STORAGE_KEY,JSON.stringify(save));return true;}catch{return false;}}
export function upgradeCost(id,level){const u=UPGRADES.find(u=>u.id===id);return u?Math.round(u.base*Math.pow(1.65,level)):Infinity;}
export function purchaseUpgrade(save,id){const u=UPGRADES.find(u=>u.id===id);if(!u||save.upgrades[id]>=u.max)return false;const cost=upgradeCost(id,save.upgrades[id]);if(save.coins<cost)return false;save.coins-=cost;save.upgrades[id]++;return true;}
export function purchaseSkin(save,id){const skin=SKINS.find(s=>s.id===id);if(!skin)return false;if(save.owned.includes(id)){save.selected=id;return true;}if(save.coins<skin.cost)return false;save.coins-=skin.cost;save.owned.push(id);save.selected=id;return true;}
export function radiusForMass(mass){return Math.min(19,1.3+Math.pow(Math.max(0,mass),0.48)*0.19);}
export function scoreForObject(weight,combo,bonus=1){return Math.round(weight*10*(1+Math.min(5,Math.floor(combo/5))*0.4)*bonus);}
export function rankForScore(score){return score>=26000?'S':score>=15000?'A':score>=8500?'B':score>=4000?'C':'D';}
export function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
