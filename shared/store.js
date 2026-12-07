import {initialState,purchase,siteError,isLanding,key} from '../city/state.js';
import {REBUILD_COST,GRADE_ORDER} from '../src/wear-config.js';
import {defaultSettings,normalizeSettings} from './settings.js';
// Version 1 is the storage contract. Optional grade-era fields are read with defaults
// so a city saved before building actions still loads without migration.
export const SAVE_KEY='asterra-integrated-v1';
const emptyDaily = (date = null) => ({date, bestGrade:null, rewardPaid:0});
export function freshSave(){const city=initialState();return {version:1,coins:city.money,nextIndex:0,completed:[],city,profile:{name:'',opening:false,tutorial:false},settings:defaultSettings(),daily:emptyDaily(),activeRun:null};}
export function createStore(storage){
 let data=freshSave(),warning='';
 try{const raw=storage?.getItem(SAVE_KEY);if(raw){const saved=JSON.parse(raw);if(saved.version!==1||!saved.city?.tiles||!Array.isArray(saved.completed)||!Number.isFinite(saved.coins))throw Error('Invalid save');data=saved;data.daily ??= emptyDaily();data.settings=normalizeSettings(saved.settings);}}catch{warning='The saved game could not be read. This session starts fresh; export or reset before replacing the old save.';}
 const store={
  get data(){return data;},get warning(){return warning;},
  save(){data.city.money=data.coins;try{if(!warning)storage?.setItem(SAVE_KEY,JSON.stringify(data));}catch{warning='Saving is unavailable. Keep this tab open to retain this session.';}},
  profile(field,value){data.profile[field]=value;this.save();},
  buy(tool,q,r,rotation=0){data.city.money=data.coins;const result=purchase(data.city,tool,q,r,rotation);if(result.ok){data.coins=data.city.money;this.save();}return result;},
  reserve(index,q,r){
   if(index!==data.nextIndex||data.completed[index])return 'This contract is locked or already complete.';
   const error=siteError(data.city,q,r);if(error)return error;if(isLanding(data.city,q,r))return 'Keep this bridge landing clear; choose another building site.';
   this.abort();data.city.tiles[key(q,r)].reserved=index;data.activeRun={index,q,r,baseline:data.coins};this.save();return null;
  },
  moveBuilding(index,q,r){
   const done=data.completed[index];if(!done||data.activeRun)return 'Finish or leave the current contract first.';
   const error=siteError(data.city,q,r);if(error)return error;if(isLanding(data.city,q,r))return 'Keep this bridge landing clear.';
   const from=key(...done.site),old=data.city.tiles[from];if(old?.kind!=='building')return 'Building unavailable.';
   data.city.tiles[key(q,r)]={...old,q,r};data.city.tiles[from]={q:old.q,r:old.r,kind:null,born:old.born};done.site=[q,r];this.save();return null;
  },
  rotateBuilding(index){const done=data.completed[index];if(!done||data.activeRun)return false;const tile=data.city.tiles[key(...done.site)];tile.rotation=((tile.rotation||0)+1)%6;done.rotation=tile.rotation;this.save();return true;},
  rebuildCost(index){return (data.completed[index]?.rebuilds||0)>0?REBUILD_COST:0;},
  reserveRebuild(index){
   const done=data.completed[index];if(!done||data.activeRun)return 'Finish or leave the current contract first.';
   const fee=this.rebuildCost(index);if(data.coins<fee)return `You need ${fee-data.coins} more coins.`;
   data.coins-=fee;done.rebuilds=(done.rebuilds||0)+1;
   data.activeRun={index,q:done.site[0],r:done.site[1],baseline:data.coins,rebuild:true,oldGrade:done.grade};this.save();return null;
  },
  dailyFor(date){
   if(data.daily.date !== date){data.daily=emptyDaily(date);this.save();}
   return data.daily;
  },
  reserveDaily(date){
   if(!data.completed[0] || data.activeRun)return false;
   this.dailyFor(date);
   data.activeRun={index:'daily',date};this.save();return true;
  },
  dailyPayout(grade,reward){
   const daily=data.daily;
   return GRADE_ORDER.indexOf(grade)>GRADE_ORDER.indexOf(daily.bestGrade)
    ? Math.max(0,reward-daily.rewardPaid) : 0;
  },
  begin(index){return !!data.activeRun&&data.activeRun.index===index&&(!data.completed[index]||data.activeRun.rebuild);},
  addCoins(amount){data.coins=Math.max(0,data.coins+Math.round(amount));this.save();},
  queueResult(index,result){if(data.activeRun?.index===index&&result.complete){data.activeRun.result=structuredClone(result);this.save();}},
  complete(index,result){
   const run=data.activeRun;if(!run||run.index!==index||!result.complete)return false;
   if(index==='daily'){
    if(run.date!==data.daily.date)return false;
    const paid=this.dailyPayout(result.grade,result.reward);
    if(paid>0){data.daily.bestGrade=result.grade;data.daily.rewardPaid+=paid;}
    data.coins+=paid;data.activeRun=null;this.save();return true;
   }
   if(run.rebuild){
    const done=data.completed[index],tile=data.city.tiles[key(run.q,run.r)];if(!done||tile?.kind!=='building')return false;
    const improves=GRADE_ORDER.indexOf(result.grade)>GRADE_ORDER.indexOf(done.grade);
    const paid=improves?Math.max(0,result.reward-(done.reward||0)):0;
    if(improves){Object.assign(done,{grade:result.grade,cells:structuredClone(result.cells),reward:Math.max(done.reward||0,result.reward)});Object.assign(tile,{grade:result.grade,cells:structuredClone(result.cells)});}
    data.coins+=paid;data.activeRun=null;this.save();return true;
   }
   if(data.completed[index])return false;
   const tile=data.city.tiles[key(run.q,run.r)];if(!tile||tile.reserved!==index)return false;
   Object.assign(tile,{kind:'building',contract:index,cells:structuredClone(result.cells),grade:result.grade,born:data.city.elapsed});delete tile.reserved;
   data.completed[index]={cells:structuredClone(result.cells),grade:result.grade,site:[run.q,run.r],reward:result.reward};
   data.nextIndex=Math.max(data.nextIndex,index+1);data.coins+=result.reward;data.activeRun=null;this.save();return true;
  },
  restart(){const run=data.activeRun;if(!run)return;delete run.result;this.save();},
  abort(){const run=data.activeRun;if(!run)return;if(run.result?.complete){this.complete(run.index,run.result);return;}const tile=data.city.tiles[key(run.q,run.r)];if(tile&&!run.rebuild)delete tile.reserved;data.activeRun=null;this.save();},
  recover(){this.abort();},
  reset(){data=freshSave();warning='';this.save();},
 };
 return store;
}
let storage;try{storage=globalThis.localStorage;}catch{}
export const Store=createStore(storage);
