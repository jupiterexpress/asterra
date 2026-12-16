import {GRADE_COLORS} from './wear-config.js';
import {S} from './state.js';
import {Contract} from './contract.js';
import {CONTRACTS,voxelSVG,dailyBlueprint,pacificDate,nextPacificMidnight} from './blueprints.js';
import {CFG} from './config.js';
import {Tutorial} from './tutorial.js';
import {Store} from '../shared/store.js';
import {catalog,validate,siteError,isLanding,key} from '../city/state.js';
import {createWorld} from '../city/world.js';
import {openSettings} from './ui.js';
import {Analytics} from './analytics.js';
const $=id=>document.getElementById(id);
// UI mode owns only transient selection and preview. Store transactions commit
// purchases, building edits and rebuild reservations before the city redraws.
export const Home={
 api:null,world:null,worldPromise:null,mode:'overview',selected:null,hover:null,tool:'land',rotation:0,index:0,clock:0,
 get active(){return !$('cityHub').hidden;},
 init(api){
  this.api=api;
  $('dailyStart').onclick=()=>{
   this.updateDaily();
   if(!Store.reserveDaily(this.dailyDate))return;
   Contract.index='daily';Contract.start();
  };
  const bubble=document.createElement('div');bubble.id='buildingBubble';bubble.hidden=true;bubble.innerHTML='<button id="buildingGrade" aria-label="Building actions"></button><div id="buildingActions" hidden><button data-building-action="move">Move</button><button data-building-action="rotate">Rotate</button><button data-building-action="rebuild">Rebuild</button><button data-building-action="close">Close</button><small>Retry for a better grade. Your building stays unless you improve its grade.</small></div>';$('cityHub').append(bubble);
  $('buildingGrade').onclick=()=>{$('buildingActions').hidden=!$('buildingActions').hidden;};
  bubble.querySelectorAll('[data-building-action]').forEach(b=>b.onclick=()=>this.buildingAction(b.dataset.buildingAction));
  for(const mode of ['overview','contracts','manage'])$('hub-'+mode).onclick=()=>this.setMode(mode);
  $('hubNext').onclick=()=>this.setMode('contracts');
  $('hubChooseSite').onclick=()=>{this.selected=null;this.hover=null;this.setMode('site');this.message('Choose an empty land hex.');};
  $('hubConfirm').onclick=()=>this.confirm();$('hubCancel').onclick=()=>this.cancel();$('hubRotate').onclick=()=>{this.rotation=(this.rotation+1)%6;this.render();};
  $('hubViewReset').onclick=()=>this.world?.reset();
  $('hubTutorial').onclick=()=>{Store.abort();this.hide();Tutorial.start();};
  $('hubReset').onclick=()=>$('hubResetDialog').showModal();
  $('hubSettings').onclick=()=>openSettings();
  $('hubResetCancel').onclick=()=>$('hubResetDialog').close();
  $('hubResetConfirm').onclick=()=>{Analytics.track('new_game',{},{send_instantly:true});Store.reset();location.reload();};
  $('hubInspectBuilt').onclick=()=>{const site=Store.data.completed[this.index]?.site;if(site)this.world?.focus(...site);this.setMode('overview');};
  $('contractBack').onclick=()=>this.show();$('districtHome').onclick=()=>this.show();
  for(const [tool,item] of Object.entries(catalog)){const b=document.createElement('button');b.dataset.tool=tool;b.innerHTML=`<span>${item.name}</span><small>${item.price.toLocaleString()} coins</small>`;b.onclick=()=>{this.tool=tool;this.selected=null;this.hover=null;this.render();};$('hubCatalog').append(b);}
  const canvas=$('city-canvas');let down;
  canvas.addEventListener('pointerdown',e=>{if(e.button===0)down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{if(e.button!==0||!down||!this.world)return;const distance=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(distance>5)return;const hit=this.world.pick(e.clientX,e.clientY,['overview','contracts'].includes(this.mode));if(!hit)return this.cancel();
   if(this.mode==='move'){this.selected={q:hit.q,r:hit.r};this.render();return;}
   if(!['manage','site','move'].includes(this.mode)&&Store.data.city.tiles[key(hit.q,hit.r)]?.kind==='building'){this.openBuilding(hit,true);return;}
   if(this.mode==='manage'||this.mode==='site'){this.selected={q:hit.q,r:hit.r};this.hover=null;this.render();}
   else {const t=Store.data.city.tiles[key(hit.q,hit.r)];if(t?.kind==='building'){this.index=t.contract;this.setMode('contracts');}else this.message('Open Contracts to start a build.');}
  });
  canvas.addEventListener('pointermove',e=>{if(this.world&&!e.buttons&&this.mode==='overview'&&$('buildingActions').hidden){const hit=this.world.pick(e.clientX,e.clientY,['overview','contracts'].includes(this.mode));if(hit&&Store.data.city.tiles[key(hit.q,hit.r)]?.kind==='building')this.openBuilding(hit,false);else $('buildingBubble').hidden=true;} if(!this.world||this.selected||e.buttons||!['manage','site','move'].includes(this.mode))return;const hit=this.world.pick(e.clientX,e.clientY,['overview','contracts'].includes(this.mode));if(hit?.q===this.hover?.q&&hit?.r===this.hover?.r)return;this.hover=hit?{q:hit.q,r:hit.r}:null;this.preview();});
  canvas.addEventListener('pointerleave',()=>{this.hover=null;this.preview();});canvas.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{if(!this.active||S.screen!=='home'||e.ctrlKey||e.metaKey||e.altKey||e.repeat||$('hubResetDialog').open||!$('sheet').hidden)return;
   if(e.key==='Escape'){e.preventDefault();this.selected?this.cancel():this.setMode('overview');}
   if(e.key.toLowerCase()==='r'&&this.mode==='manage'){e.preventDefault();this.rotation=(this.rotation+1)%6;this.render();}
   if(e.key==='Enter'&&this.selected&&!$('hubConfirm').disabled){e.preventDefault();this.confirm();}
  });
  addEventListener('pagehide',()=>Store.save());
  window.ASTERRA={get save(){return structuredClone(Store.data);},screen:(q,r)=>this.world?.screen(q,r),get renderedBuildings(){return Home.world?.buildingKeys();},get mode(){return Home.mode;}};
 },
 async show(options={}){
  const completed=Contract.result?.complete,pending=Store.data.activeRun;if(pending?.rebuild&&pending.result?.complete){Store.recover();Analytics.track('building_rebuilt',{contract:pending.index+1,old_grade:pending.oldGrade,new_grade:Store.data.completed[pending.index].grade});}else Store.recover();$('buildingBubble').hidden=true;this.api.reset();S.screen='home';
  for(const id of ['home','controls','end','contractBrief','districtDone','tileValue'])$(id).hidden=true;
  $('hint').classList.add('gone');document.body.classList.add('integrated-hub');$('cityHub').hidden=false;
  this.index=options.index??Math.min(Store.data.nextIndex,2);this.mode=options.mode||'overview';this.selected=null;this.hover=null;
  this.render();$('hubLoading').hidden=!!this.world;
  try{
   this.worldPromise ||= createWorld($('city-canvas'));this.world=await this.worldPromise;
   this.world.rebuild(Store.data.city);$('hubLoading').hidden=true;this.render();
   this.message(Store.warning||(completed?'Building complete. Progress saved.':''));
  }catch(error){
   console.error(error);
   const reload=document.createElement('button');
   reload.textContent='Reload';
   reload.onclick=()=>location.reload();
   $('hubLoading').replaceChildren('The city could not load.',reload);
  }
 },
 hide(){this.selected=null;this.hover=null;this.world?.preview('land');$('cityHub').hidden=true;document.body.classList.remove('integrated-hub');S.screen='';},
 setMode(mode){$('buildingBubble').hidden=true;this.mode=mode;this.selected=null;this.hover=null;if(mode==='contracts'&&this.index>Store.data.nextIndex)this.index=Math.min(Store.data.nextIndex,2);this.render();},
 message(text){$('hubMessage').textContent=text;},
 openBuilding(hit,menu){this.buildingTarget=Store.data.city.tiles[key(hit.q,hit.r)].contract;const tile=Store.data.city.tiles[key(hit.q,hit.r)];$('buildingBubble').hidden=false;$('buildingActions').hidden=!menu;$('buildingGrade').textContent=tile.grade;$('buildingGrade').style.color=GRADE_COLORS[tile.grade];$('buildingActions').querySelector('[data-building-action="rebuild"]').textContent=Store.rebuildCost(tile.contract) ? `Retry for ${Store.rebuildCost(tile.contract)} coins` : 'Retry free';$('buildingGrade').setAttribute('aria-label',`Grade ${tile.grade}. Building actions`);$('buildingActions').querySelector('[data-building-action="rebuild"]').hidden=typeof tile.contract==='string';$('buildingActions').querySelector('small').hidden=typeof tile.contract==='string';this.positionBubble();},
 positionBubble(){if($('buildingBubble').hidden)return;const done=Store.building(this.buildingTarget);if(!done)return;const p=this.world.screen(...done.site,4);const el=$('buildingBubble');el.classList.toggle('menu-left',p.x>innerWidth-190);el.style.left=`${Math.max(90,Math.min(innerWidth-90,p.x))}px`;el.style.top=`${Math.max(80,Math.min(innerHeight-240,p.y))}px`;},
 buildingAction(action){const index=this.buildingTarget,done=Store.building(index);if(!done)return;
  if(action==='close'){$('buildingBubble').hidden=true;return;}
  if(action==='rotate'){if(Store.rotateBuilding(index)){Analytics.track('building_rotated',{contract:typeof index==='number'?index+1:index,old_grade:done.grade,new_grade:done.grade});this.world.rebuild(Store.data.city);}return;}
  if(action==='move'){this.setMode('move');this.message('Choose an empty land hex for this building.');return;}
  if(action==='rebuild'){const error=Store.reserveRebuild(index);if(error)return this.message(error);Analytics.track('building_rebuild_started',{contract:index+1,old_grade:done.grade,new_grade:done.grade});Contract.index=index;this.hide();Contract.start();}
 },
 error(target){if(!target)return null;const {q,r}=target;return ['site','move'].includes(this.mode)?(siteError(Store.data.city,q,r)||(isLanding(Store.data.city,q,r)?'This is a bridge landing. Choose another vacant hex.':null)):validate(Store.data.city,this.tool,q,r,this.rotation);},
 movingTile(){const done=Store.building(this.buildingTarget);return done.site?Store.data.city.tiles[key(...done.site)]:done;},
 preview(){const target=this.selected||this.hover;this.world?.preview(this.mode==='move'?'move':this.mode==='site'?'site':this.tool,target?.q,target?.r,this.rotation,!!target&&!this.error(target),this.mode==='move'?this.movingTile():undefined);},
 updateDaily(){
  const visible=['overview','contracts'].includes(this.mode) && !!Store.data.completed[0];
  $('hubDaily').hidden=!visible;
  if(!visible)return;
  const slot=this.mode==='overview' ? $('overviewDaily') : $('contractsDaily');
  if($('hubDaily').parentElement!==slot)slot.append($('hubDaily'));
  const now=Date.now(),date=pacificDate(now);
  if(date!==this.dailyDate){
   this.dailyDate=date;this.dailyPlan=dailyBlueprint(date);this.midnight=nextPacificMidnight(now);
  }
  const plan=this.dailyPlan,daily=Store.dailyFor(date);
  const reward=grade=>Math.round(plan.cells.length*CFG.reward.perCell[grade]*CFG.reward.dailyBonus);
  $('dailyName').textContent=plan.short.replace(/^Daily · /,'');
  $('dailyDetails').textContent=daily.bestGrade ? 'Completed with grade '+daily.bestGrade+'.' : reward('D').toLocaleString()+'–'+reward('A+').toLocaleString()+' coins. You haven’t played today.';
  $('dailyStart').textContent=daily.bestGrade ? 'Daily contract complete' : 'Play daily contract';
  $('dailyStart').disabled=!!daily.bestGrade;
  const pending=Object.values(Store.data.dailyHouses).filter(h=>!h.site);
  const list=$('pendingHouses'),signature=pending.map(h=>h.contract).join(',');
  if(list.dataset.dates!==signature){
   list.dataset.dates=signature;
   list.replaceChildren(...pending.map(h=>{
    const button=document.createElement('button');
    button.textContent='Place house · '+h.contract;
    button.onclick=()=>{this.buildingTarget=h.contract;this.setMode('move');this.message('Choose an empty hex for your daily house.');};
    return button;
   }));
  }
  const minutes=Math.ceil((this.midnight-now)/60000);
  $('dailyClock').textContent='Next daily contract in '+Math.floor(minutes/60)+'h '+minutes%60+'m. Resets at midnight Pacific.';
 },
 render(){
  this.updateDaily();
  this.world?.framing(this.mode);
  const d=Store.data;d.city.money=d.coins;$('hubMoney').textContent=d.coins.toLocaleString();$('hubProgress').textContent=`${d.nextIndex} of ${CONTRACTS.length} built`;
  $('hubGreeting').textContent=d.profile.name?`Welcome home, ${d.profile.name}.`:'Your city';
  $('hubContracts').hidden=this.mode!=='contracts';$('hubTools').hidden=this.mode!=='manage';$('hubOverview').hidden=this.mode!=='overview';$('hubSiteGuide').hidden=this.mode!=='site';
  for(const mode of ['overview','contracts','manage'])$('hub-'+mode).setAttribute('aria-pressed',String(this.mode===mode));
  $('hubNextName').textContent=d.nextIndex<3?CONTRACTS[d.nextIndex].short:'All three story contracts complete';$('hubNext').textContent=d.nextIndex<3?'View contract':'View buildings';
  $('hubContractList').replaceChildren();
  CONTRACTS.forEach((p,i)=>{const b=document.createElement('button'),done=!!d.completed[i],locked=i>d.nextIndex;b.className='contract-tab'+(i===this.index?' chosen':'');b.disabled=locked;b.textContent=`${p.short}. ${done?'Built, grade '+d.completed[i].grade:locked?'Locked':'Available'}`;b.onclick=()=>{this.index=i;this.render();};$('hubContractList').append(b);});
  const p=CONTRACTS[this.index],done=d.completed[this.index];$('hubContractTitle').textContent=p.short;$('hubBlueprint').innerHTML=voxelSVG(done?.cells||p.cells);$('hubContractDescription').textContent=p.description;
  $('hubRequirements').textContent=`${p.tiles} blocks available. Fill at least ${Math.round(p.goal*100)}% of the blueprint. Base size ${p.w} × ${p.d}`;
  const bonus=CFG.reward.contractBonus[this.index];$('hubReward').textContent=`Completion reward: ${Math.round(p.cells.length*CFG.reward.perCell.D*bonus).toLocaleString()}–${Math.round(p.cells.length*CFG.reward.perCell['A+']*bonus).toLocaleString()} coins. Fast placements earn extra coins.`;
  $('hubChooseSite').hidden=!!done;$('hubChooseSite').disabled=this.index!==d.nextIndex;$('hubInspectBuilt').hidden=!done;$('hubCompletedInfo').hidden=!done;
  $('hubCompletedInfo').textContent=done?`Grade ${done.grade}. Completion reward collected.`:'';
  document.querySelectorAll('#hubCatalog [data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===this.tool)));
  $('hubToolDescription').textContent=catalog[this.tool].description;
  $('hubPlacement').hidden=!this.selected;
  if(this.selected){const {q,r}=this.selected,error=this.error(this.selected);$('hubPlot').dataset.hex=key(q,r);$('hubPlot').textContent=error?'Unavailable':'Valid location';$('hubPlacementTitle').textContent=this.mode==='move'?(Store.building(this.buildingTarget).site?'Move building':'Place daily house'):this.mode==='site'?p.short:catalog[this.tool].name;
   $('hubPlacementInfo').textContent=error||(this.mode==='move'?'Move here at no cost.':this.mode==='site'?'Your building will stand here.':`Choose Place to confirm.`);
   $('hubConfirm').disabled=!!error;$('hubConfirm').textContent=this.mode==='move'?(Store.building(this.buildingTarget).site?'Move here':'Place house'):this.mode==='site'?'Start contract':`Place for ${catalog[this.tool].price.toLocaleString()} coins`;$('hubRotate').hidden=['site','move'].includes(this.mode);
  }
  this.preview();
 },
 confirm(){if(!this.selected)return;const error=this.error(this.selected);if(error){this.message(error);return;}const{q,r}=this.selected;
  if(this.mode==='move'){const done=Store.building(this.buildingTarget),error=Store.moveBuilding(this.buildingTarget,q,r);if(error)return this.message(error);Analytics.track('building_moved',{contract:typeof this.buildingTarget==='number'?this.buildingTarget+1:this.buildingTarget,old_grade:done.grade,new_grade:done.grade});this.world.rebuild(Store.data.city);this.setMode('overview');return;}
  if(this.mode==='site'){const error=Store.reserve(this.index,q,r);if(error){this.message(error);return;}Contract.index=this.index;this.hide();Contract.start();}
  else {const result=Store.buy(this.tool,q,r,this.rotation);if(!result.ok){this.message(result.error);return;}Analytics.track('shop_purchase',{item:this.tool});this.world.rebuild(Store.data.city);this.selected=null;this.hover=null;this.render();this.message(`${catalog[this.tool].name} placed.`);}
 },
 cancel(){this.selected=null;this.hover=null;this.render();this.message('Placement cancelled.');},
 tick(dt){if(!this.world)return;const now=performance.now();const elapsed=this.lastFrame?Math.min((now-this.lastFrame)/1000,1):0;this.lastFrame=now;if(!document.hidden)Store.data.city.elapsed+=elapsed;this.positionBubble();this.world.tick(matchMedia('(prefers-reduced-motion: reduce)').matches?0:Store.data.city.elapsed);this.clock+=dt;if(this.clock>1){this.clock=0;this.updateDaily();const c=this.world.counts();$('hubLife').textContent=`${c.residents} resident${c.residents===1?'':'s'}, ${c.fish} fish`;if($('hubMoney').textContent!==Store.data.coins.toLocaleString())this.render();}},
};
