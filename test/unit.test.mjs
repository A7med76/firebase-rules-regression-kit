import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runMatrix, summarize, requireLocalDemo } from '../src/matrix.mjs';
const deny = async () => { throw Object.assign(new Error('Denied'), {code:'permission-denied'}); };
const allow = async () => 42;
test('allowed and denied operations match expectation',async()=>{
 const rows=await runMatrix([{id:'read-owner',expected:'allow',operation:allow},{id:'read-stranger',expected:'deny',operation:deny}]);
 assert.deepEqual(rows.map(r=>r.status),['PASS','PASS']);
 assert.deepEqual(summarize(rows),{total:2,pass:2,fail:0,error:0});
});
test('unexpected permission results fail',async()=>{
 const rows=await runMatrix([{id:'read',expected:'deny',operation:allow},{id:'write',expected:'allow',operation:deny}]);
 assert.deepEqual(rows.map(r=>r.status),['FAIL','FAIL']);
});
test('connection error must never count as denied',async()=>{
 const rows=await runMatrix([{id:'network',expected:'deny',operation:async()=>{throw Object.assign(new Error('Unavailable'),{code:'unavailable'})}}]);
 assert.equal(rows[0].status,'ERROR');assert.equal(summarize(rows).error,1);
});
test('storage unauthorized is recognized',async()=>{
 const rows=await runMatrix([{id:'storage',expected:'deny',operation:async()=>{throw {code:'storage/unauthorized'}}}]); assert.equal(rows[0].status,'PASS');
});
test('invalid and duplicate cases rejected before execution',async()=>{let ran=false;const c={id:'x',expected:'allow',operation:async()=>{ran=true;}};await assert.rejects(runMatrix([c,c]),/duplicate/i);await assert.rejects(runMatrix([{...c,expected:'maybe'}]),/expected/i);assert.equal(ran,false);});
test('only explicit loopback emulator endpoints and demo project accepted',()=>{assert.doesNotThrow(()=>requireLocalDemo('demo-rules-regression','127.0.0.1:8080','localhost:9199'));for(const [p,f,s] of [['prod','127.0.0.1:8080','localhost:9199'],['demo-x','production.example:8080','localhost:9199'],['demo-x',undefined,'localhost:9199'],['demo-x','localhost:0','localhost:9199']]) assert.throws(()=>requireLocalDemo(p,f,s));});
