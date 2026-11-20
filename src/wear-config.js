// PLACEHOLDER art direction only. These values never affect gameplay or saves.
export const WEAR_BY_GRADE=Object.freeze({'A+':0,A:0,B:.35,C:.6,D:.85});
export function wearForGrade(grade){return WEAR_BY_GRADE[grade]??0;}

// PLACEHOLDER tie rule: the lower grade wins at equal axial hex distance.
// Unknown/missing legacy grades remain clean. Read-only; no save migrations.
export function nearestBuildingGrade(state,tile){
 let nearest=Infinity,grade='A+';
 for(const building of Object.values(state.tiles)){
  if(building.kind!=='building')continue;
  const dq=building.q-tile.q,dr=building.r-tile.r,distance=Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr));
  const candidate=Object.hasOwn(WEAR_BY_GRADE,building.grade)?building.grade:'A+';
  if(distance<nearest||(distance===nearest&&wearForGrade(candidate)>wearForGrade(grade))){nearest=distance;grade=candidate;}
 }return grade;
}

// PLACEHOLDER tuning: art, timing, repeat rebuild fee and grade badge palette.
export const REVEAL={transform:2.8,hold:1,verdict:1.6};
export const REBUILD_COST=150;
export const GRADE_ORDER=['D','C','B','A','A+'];
export const GRADE_COLORS={'A+':'#efc770',A:'#d5d899',B:'#a8c6af',C:'#b1a084',D:'#8f8176'};
export const WEAR_ART={wallWidth:{B:12,C:18,D:20},roofDeckColor:'#574338',roofGap:{slope:.72,along:.78},sootOpacity:.82,missingTiles:{B:0,C:3,D:7},lean:.095,desaturation:.24,boardCount:6,shake:{B:.025,C:.045,D:.075},tileLift:.35};
export const GRADE_LINES={
 'A+':"No gaps. This one's going to last. Well done.",
 A:'Nice job. Just a few spots left to fill.',
 B:"A few gaps, but it'll hold. Tighten it up for a better grade.",
 C:"It's loose, and it shows. Tighten it up for a better grade.",
 D:"Too many gaps. This one won't hold. Keep your blocks inside the blueprint and tighten it up for a better grade."
};

export const VERDICT_ART={cracksEnd:.55,boardsStart:.35,boardStagger:.055,boardDuration:.18,boardSlide:.35,tilesStart:.15,tileStagger:.035,tileDuration:.5,tileDrop:.6,leanEnd:.8,shakeFrequency:45,dustCount:8,dustRadius:.12,dustOpacity:.3,glowStrength:.18,glowIntensity:.15};
