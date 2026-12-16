import test from 'node:test';
import assert from 'node:assert/strict';
import {CONTRACTS} from '../src/blueprints.js';
import {initialState, key, position, neighbors, candidates, validate, connectedHomes} from '../city/state.js';
import {createStore, SAVE_KEY} from '../shared/store.js';
import {defaultSettings, normalizeSettings, assignKey, displayKey} from '../shared/settings.js';
import {nearestBuildingGrade} from '../src/wear-config.js';

function memory(initial) {
  const values = new Map(initial ? [[SAVE_KEY, initial]] : []);
  return {getItem: name => values.get(name), setItem: (name, value) => values.set(name, value)};
}

// Black-box + unit: public grid helpers preserve the hex-coordinate contract.
test('hex coordinates have six distinct neighbors and symmetric world positions', () => {
  const around = neighbors(0, 0).map(([q, r]) => key(q, r));
  assert.equal(new Set(around).size, 6);
  assert.deepEqual(position(0, 0), [0, 0]);
  for (const [q, r] of neighbors(0, 0)) {
    const [x, z] = position(q, r);
    const [oppositeX, oppositeZ] = position(-q, -r);
    assert.ok(Math.abs(x + oppositeX) < 1e-10);
    assert.ok(Math.abs(z + oppositeZ) < 1e-10);
  }
  const sites = candidates(initialState()).map(([q, r]) => key(q, r));
  assert.equal(new Set(sites).size, sites.length);
});

// White-box: exercises the exact boundary and footprint branches in validation.
test('validation handles grid bounds, reservation, terrain and bridge orientation', () => {
  const city = initialState();
  city.money = 5000;
  assert.match(validate(city, 'land', 7, 0), /edge of the map/);
  assert.match(validate(city, 'land', 5, 0), /touch/);
  assert.equal(validate(city, 'land', -3, 0), null);
  assert.match(validate(city, 'road', 0, 0), /occupied/);
  city.tiles['0,1'].reserved = 0;
  assert.match(validate(city, 'road', 0, 1), /reserved/);
  delete city.tiles['0,1'].reserved;
  assert.equal(validate(city, 'bridge', 0, 0, 0), null);
  city.tiles['0,1'].kind = 'grove';
  assert.match(validate(city, 'bridge', 0, 0, 1), /opposite banks/);
});

// Adversarial + subsystem: malformed input cannot spend funds or corrupt a save.
test('invalid and unaffordable purchases are atomic across reload', () => {
  const storage = memory();
  const store = createStore(storage);
  const before = structuredClone(store.data);
  for (const [tool, q, r] of [['unknown', 0, 1], ['road', 0.5, 1], ['garden', 1, 0], ['land', 6, 0]]) {
    assert.equal(store.buy(tool, q, r).ok, false);
  }
  assert.deepEqual(store.data, before);
  assert.equal(store.buy('road', 1, 0).ok, true);
  assert.deepEqual(connectedHomes(store.data.city), []);
  assert.equal(createStore(storage).data.city.tiles['1,0'].kind, 'road');
});

// Integration: a completed contract and a later road connect in either order.
test('completed house connects to an existing road and retains its cells on reload', () => {
  const storage = memory();
  const store = createStore(storage);
  assert.equal(store.buy('road', 1, 0).ok, true);
  assert.equal(store.reserve(0, 0, 1), null);
  const cells = CONTRACTS[0].cells.slice(0, 16);
  assert.equal(store.complete(0, {complete: true, cells, grade: 'C', reward: 1000}), true);
  assert.deepEqual(connectedHomes(store.data.city).map(tile => key(tile.q, tile.r)), ['0,1']);
  const loaded = createStore(storage);
  assert.deepEqual(loaded.data.completed[0].cells, cells);
  assert.deepEqual(connectedHomes(loaded.data.city).map(tile => key(tile.q, tile.r)), ['0,1']);
});

test('malformed legacy saves fail safely and valid saves migrate settings', () => {
  for (const raw of ['{', JSON.stringify({version: 99, city: {tiles: {}}, completed: [], coins: 10})]) {
    const store = createStore(memory(raw));
    assert.match(store.warning, /couldn’t be loaded/);
    assert.equal(store.data.coins, 1200);
  }
  const storage = memory();
  const store = createStore(storage);
  delete store.data.settings;
  store.save();
  assert.deepEqual(createStore(storage).data.settings, defaultSettings());
});

test('settings reject duplicate keys and clamp corrupt camera sensitivity', () => {
  assert.equal(displayKey(' '), 'SPACE');
  const settings = defaultSettings();
  assert.match(assignKey(settings, 'rotate', 'f'), /already uses/);
  assert.match(assignKey(settings, 'missing', 'z'), /Unknown/);
  assert.equal(assignKey(settings, 'rotate', 'z'), null);
  assert.equal(normalizeSettings({...settings, cameraSensitivity: 99}).cameraSensitivity, 2);
  assert.deepEqual(normalizeSettings({keys: {...settings.keys, drop: 'z'}}).keys, defaultSettings().keys);
});

test('nearest building uses axial distance and lower-grade tie rule', () => {
  const city = initialState();
  assert.equal(nearestBuildingGrade(city, {q: 0, r: 0}), 'A+');
  city.tiles['1,0'] = {q: 1, r: 0, kind: 'building', grade: 'B'};
  city.tiles['-1,0'] = {q: -1, r: 0, kind: 'building', grade: 'D'};
  assert.equal(nearestBuildingGrade(city, {q: 0, r: 0}), 'D');
});

import {dailyBlueprint,pacificDate,nextPacificMidnight} from '../src/blueprints.js';

test('Pacific midnight follows both daylight saving transitions',()=>{
 for(const [start,end] of [['2026-03-08T08:00Z','2026-03-09T07:00Z'],['2026-11-01T07:00Z','2026-11-02T08:00Z']]){
  const midnight=nextPacificMidnight(Date.parse(start));
  assert.equal(midnight,Date.parse(end));
  assert.notEqual(pacificDate(midnight-1),pacificDate(midnight));
 }
});

test('daily blueprints repeat by date and have distinct connected shapes throughout the year',()=>{
 const shapes=new Set();
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  const plan=dailyBlueprint(date);
  assert.deepEqual(plan,dailyBlueprint(date));
  assert.ok(plan.cells.length>=24 && plan.cells.length<=28);
  assert.ok(plan.goal>=.65 && plan.goal<=.70);
  assert.ok([3,4].includes(plan.w) && [3,4].includes(plan.d));
  assert.ok(plan.heights.flat().every(h=>Number.isInteger(h)&&h>=0&&h<=3));
  const columns=new Set(plan.columns.map(([x,z])=>key(x,z)));
  const queue=[plan.columns[0]];
  for(const [x,z] of queue){
   if(!columns.delete(key(x,z)))continue;
   queue.push([x+1,z],[x-1,z],[x,z+1],[x,z-1]);
  }
  assert.equal(columns.size,0);
  shapes.add(JSON.stringify(plan.heights));
 }
 assert.equal(shapes.size,365);
});

test('daily rewards recover once, prevent replays and reset for a new date in legacy saves',()=>{
 const storage=memory();
 let store=createStore(storage);
 const legacy=structuredClone(store.data);
 delete legacy.daily;
 storage.setItem(SAVE_KEY,JSON.stringify(legacy));
 store=createStore(storage);
 assert.deepEqual(store.data.daily,{date:null,bestGrade:null,rewardPaid:0});
 const date='2026-12-08',initial=store.data.coins;
 assert.equal(store.reserveDaily(date),false);
 store.data.completed[0]={grade:'B'};
 const cells=[[0,0,0]];
 assert.ok(store.reserveDaily(date));
 store.queueResult('daily',{complete:true,grade:'B',reward:2100,cells});
 store=createStore(storage);
 store.recover();store.recover();
 assert.equal(store.data.coins,initial+2100);
 assert.equal(store.reserveDaily(date),false);
 assert.ok(store.reserveDaily('2026-12-09'));
 store.abort();
 assert.equal(store.moveBuilding(date,0,1),null);
 store=createStore(storage);
 assert.deepEqual(store.data.city.tiles['0,1'].cells,cells);
 assert.equal(store.building(date).grade,'B');
 assert.ok(store.reserveRebuild(date));
 assert.equal(store.reserveDaily(date),false);
});

test('daily blueprint diagram renders one isometric group of three faces per cell',async()=>{
 const {voxelSVG}=await import('../src/blueprints.js');
 const plan=dailyBlueprint('2026-12-08'), diagram=voxelSVG(plan.cells);
 assert.equal(diagram.match(/<path /g).length,3*plan.cells.length);
 assert.doesNotMatch(diagram,/NaN|Infinity/);
});
