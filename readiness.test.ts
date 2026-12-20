import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, canAccessAllDomains, getPortfolioReadinessTotals } from './readiness.ts';
import { board } from './demo.ts';

test('combine buildings and count provisional units once',()=>{
  assert.deepEqual(getPortfolioReadinessTotals(board),{
    totalBuildings:2,totalUnits:15,readyUnits:11,blockerCount:3,openIssueCount:6,notInspectedUnits:1
  });
});
test('no data',()=>assert.equal(getPortfolioReadinessTotals([]).readyUnits,0));
test('issue count is distinct from blocked units',()=>{
  assert.equal(answer('admin','blocked',board)?.facts.value,3);
});
test('answer cites the units workspace',()=>{
  assert.equal(answer('supervisor','ready',board)?.citations[0].href,'/units');
});
for (const role of ['ra','operations','vendor_coordinator',null] as const) {
  test('deny assistant access for '+role,()=>assert.equal(answer(role,'ready',board),null));
}
test('require access to every requested domain',()=>{
  assert.equal(canAccessAllDomains('operations',['tasks','history']),false);
});
