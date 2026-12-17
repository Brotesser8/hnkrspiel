import {cpSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const dist=new URL('dist/',root);
for(const entry of ['index.html','favicon.svg','assets'])cpSync(new URL(entry,dist),new URL(entry,root),{recursive:true,force:true});
