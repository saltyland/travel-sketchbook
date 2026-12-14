// Run before publishing. Only browser assets in this list belong in the offline guide.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root=new URL('./',import.meta.url);
const read=file=>readFileSync(new URL(file,root));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,24);
const worker=read('winter-sw.js').toString().split('// end of generated index').pop().trimStart();
import {publicFiles as names} from './backend/assets.js';
import {sampleJSON,samplePath} from './backend/settlement/routes.js';
import {mkdirSync} from 'node:fs';
mkdirSync(new URL('./',new URL(samplePath,root)),{recursive:true});
writeFileSync(new URL(samplePath,root),sampleJSON);
const index=Object.fromEntries(names.map(file=>[file,hash(read(file))]));
const manifest=JSON.stringify(index,null,2);
const edition=hash(manifest+worker).slice(0,10);
writeFileSync(new URL('winter-sw.js',root),
  'const edition='+JSON.stringify(edition)+';\nconst index='+manifest+';\n// end of generated index\n'+worker);
console.log('Offline edition',edition,names.length);
