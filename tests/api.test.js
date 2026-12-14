import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {loadSample} from '../frontend/settlement/sample.js';
import {createApp} from '../backend/server.js';
import {samplePath} from '../backend/settlement/routes.js';
import {sample} from '../backend/settlement/sample.js';

const server=createApp();
let base;
before(async()=>{
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  base='http://127.0.0.1:'+server.address().port+'/';
});
after(()=>server.close());
const preview=(body,type='application/json')=>fetch(base+'api/v1/settlement/preview',{
  method:'POST',headers:{'Content-Type':type},body
});

test('API and static demo ship the same sample',async()=>{
  const res=await fetch(base+samplePath);
  assert.equal(res.status,200);
  assert.equal(await res.text(),readFileSync(samplePath,'utf8'));
});

test('preview calculates partial repayments without modifying the sample',async()=>{
  const ledger=structuredClone(sample);
  ledger.transfers.push({from:'me',to:'guest-2',amount:1200,currency:'JPY',date:'',id:'one'});
  const res=await preview(JSON.stringify(ledger));
  assert.equal(res.status,200);
  const {JPY}=await res.json();
  assert.equal(JPY.transfers.find(t=>t.from==='me').amount,4800);
  assert.deepEqual(await (await fetch(base+samplePath)).json(),sample);
});

test('API returns clear status codes for invalid input',async()=>{
  assert.equal((await preview('hello','text/plain')).status,415);
  assert.equal((await preview('{')).status,400);
  assert.equal((await preview('{}')).status,422);
  assert.equal((await fetch(base+'api/v1/settlement/preview')).status,405);
});

test('only browser assets are served',async()=>{
  for(const path of ['README.md','backend/server.js','tests/api.test.js','package.json']){
    assert.equal((await fetch(base+path)).status,404);
  }
});

test('sample loader accepts the API and handles missing or invalid demo files',async()=>{
  assert.deepEqual(await loadSample(url=>fetch(new URL(url,base))),sample);
  assert.equal(await loadSample(()=>Response.json({})),null);
  assert.equal(await loadSample(()=>Response.error()),null);
});

test('audio supports the byte requests used by mobile players',async()=>{
  const res=await fetch(base+'opening-paper.wav',{headers:{Range:'bytes=0-1'}});
  assert.equal(res.status,206);
  assert.equal((await res.arrayBuffer()).byteLength,2);
  assert.match(res.headers.get('content-range'),/^bytes 0-1\/\d+$/);
});
