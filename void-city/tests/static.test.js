import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=resolve(dirname(fileURLToPath(import.meta.url)),'..');
test('GitHub Pages entry references a compiled, local bundle',()=>{
 const html=readFileSync(resolve(dir,'index.html'),'utf8');
 assert.ok(!html.includes('src/main.js'),'raw Vite source must not be served by GitHub Pages');
 const js=html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
 const css=html.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)?.[1];
 for(const file of [js,css]){assert.ok(file && file.startsWith('./assets/'));assert.ok(existsSync(resolve(dir,file)),file);}
 assert.ok(html.includes('id="startup"'));
});
