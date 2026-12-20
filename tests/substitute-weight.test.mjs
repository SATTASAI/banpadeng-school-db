import test from 'node:test';
import assert from 'node:assert/strict';
import {substituteWeight,weightedTermLoad} from '../src/routes/timetable.js';

test('ครูที่ไม่อยู่บ่อยมีอัตราถูกจัดสอนแทนมากขึ้น แต่ไม่ต้องชดใช้จนครบ',()=>{
  assert.equal(substituteWeight(0),1);
  assert.equal(substituteWeight(10),2);
  assert.equal(substituteWeight(100),3);
  const often={term_count:4,missed_count:10},never={term_count:3,missed_count:0};
  assert(weightedTermLoad(often)<weightedTermLoad(never));
  assert(weightedTermLoad({term_count:8,missed_count:10})>weightedTermLoad(never));
});
