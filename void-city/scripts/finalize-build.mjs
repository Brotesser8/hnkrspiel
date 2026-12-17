import {renameSync} from 'node:fs';
renameSync(new URL('../dist/game.html',import.meta.url),new URL('../dist/index.html',import.meta.url));
