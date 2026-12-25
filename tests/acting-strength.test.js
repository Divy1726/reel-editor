import test from 'node:test';
import assert from 'node:assert/strict';
import { actingGain, actingStrength } from '../src/performance/strength.js';
import { performancePose, speechPose } from '../src/acting.js';
import { cartoonBeat } from '../src/rig/cartoon.js';
import { shotWorld } from '../src/worldCatalog.js';
import { bodyExtremes } from '../src/performance/score.js';

const shot = { actor:'Boy', who:'Boy', side:'Boy', action:'Talk', place:'Cafe',
  mood:'Nervous', start:0, end:2, score:{stress:.35}, words:[], mouthCues:[[0,1,'D']] };

test('Acting strength defaults, clamps, retains zero and respects off', () => {
  assert.equal(actingStrength({}),100);
  assert.equal(actingStrength({actingStrength:-1}),0);
  assert.equal(actingStrength({actingStrength:301}),200);
  assert.equal(actingGain({look:'M2D',actingStrength:0}),.1);
  assert.equal(performancePose({...shot,look:'M2D',performanceLayer:false},.35,.175).universal,null);
});

for (const look of ['M2D','Toon','Ink','Clay','Facet']) {
  test(look+' attenuates movement while preserving full strength and speech',()=>{
    const [low,mid,full]=[0,100,200].map(actingStrength=>shotWorld(shot,{look,performanceLayer:true,actingStrength}));
    const time=.35;
    const poses=[low,mid,full].map(s=>performancePose(s,time,time/2));
    const squash=poses.map(p=>p.universal.body.squash);
    assert.ok(squash[0]>0 && squash[0]<squash[1] && squash[1]<squash[2]);
    assert.equal(squash[2],bodyExtremes(full,time).squash);
    assert.equal(poses[0].nod,poses[2].nod*.1);
    assert.equal(poses[1].tilt,poses[2].tilt*.55);
    assert.deepEqual(speechPose(low,time,.8),speechPose(full,time,.8));
    assert.ok(cartoonBeat(low,time).head<cartoonBeat(full,time).head);
  });
}
