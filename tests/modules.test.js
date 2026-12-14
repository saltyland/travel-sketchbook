import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { publicFiles } from '../backend/assets.js';

test('browser modules depend only on offline assets, and domain stays independent',()=>{
  for (const path of publicFiles.filter(p=>p.endsWith('.js'))) {
    const code = readFileSync(path,'utf8');
    for (const [,name] of code.matchAll(/(?:import\s*(?:[^;'"]*?from\s*)?|export\s*\{[^}]*\}\s*from\s*)['"]([^'"]+)['"]/g)) {
      const target = posix.join(posix.dirname(path),name);
      assert.ok(publicFiles.includes(target),path+' depends on unavailable '+target);
      if (path.startsWith('domain/')) assert.ok(target.startsWith('domain/'),target);
      if (path.startsWith('frontend/') && target.startsWith('frontend/')) {
        const feature = path.split('/')[1];
        const dependency = target.split('/')[1];
        const allowed = [feature,'shared','offline'];
        if(feature==='itinerary') allowed.push('packing');
        assert.ok(allowed.includes(dependency),path+' imports '+target);
      }
    }
  }
});
