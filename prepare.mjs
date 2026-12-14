import {readFileSync, existsSync, copyFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const file = path=>new URL(path,import.meta.url);
const read = path=>readFileSync(file(path),'utf8');
const guide=read('guide.html');
const days=[...guide.matchAll(/<article class="day" id="([^"]+)"/g)].map(m=>m[1]);
assert(days.length && new Set(days).size===days.length,'Check day IDs');
const nav=guide.match(/<nav class="day-jump"[^>]*>([\s\S]+?)<\/nav>/)?.[1]||'';
assert.deepEqual([...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),days,'Check day navigation');
const cards=guide.match(/class="folio-card"/g)||[];
assert(cards.length>0);
assert.equal((guide.match(/https:\/\/www\.google\.com\/maps\/search\//g)||[]).length,cards.length,'Check map links');
for(const path of ['guide.html','bookings.html','settlement.html','phrases.html','taiwan.html','refresh.html']){
  const html=read(path);
  for(const [,ref] of html.matchAll(/(?:href|src|data-audio)="\.\/([^"?#]+)/g)){
    assert(existsSync(file(ref)),path+' missing '+ref);
  }
  for(const [tag] of html.matchAll(/<button [^>]*data-pronounce=[^>]*>/g)){
    assert(tag.includes('data-audio="'),path+' missing audio');
  }
}
await import('./offline-index.mjs');
copyFileSync(file('guide.html'),file('index.html'));
console.log('Checked '+days.length+' days and '+cards.length+' map links. Updated index.html.');
