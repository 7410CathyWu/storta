import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcileOrder,storyLayout} from './src/storyGraph.ts';
import {worldPoint,zoomAt} from './src/graphCamera.ts';
import {timelineInk,contrast} from './src/timelineInk.ts';
import {rippleRadii} from './src/timelineWater.ts';

test('two characters meet at a single shared scene',()=>{
  const people = ['a','b'].map(id=>({id,name:id,color:'#456789'}));
  const scene = {id:'bridge',title:'Crossing',people:['a','b'],date:'',sortKey:'1',kind:'event'};
  for (const mode of ['tree','web']) {
    const graph = storyLayout(people,[scene,scene],mode);
    assert.equal(graph.points.filter(p=>p.fragment?.id==='bridge').length,1);
  }
  assert.deepEqual(reconcileOrder(['b','b','gone'],['a','b']),['b','a']);
});
test('zoom keeps the same point under the cursor',()=>{
  const camera = {x:8,y:20,zoom:1}, cursor = {x:80,y:44};
  assert.deepEqual(worldPoint(cursor,zoomAt(camera,2,cursor)),worldPoint(cursor,camera));
});
test('timeline labels stay legible and ripples expire',()=>{
  const bg = '#F7FCF8';
  assert.ok(contrast(timelineInk('#FFFADC',bg),bg)>=4.5);
  assert.ok(rippleRadii(3000).every(r=>r===null));
});
