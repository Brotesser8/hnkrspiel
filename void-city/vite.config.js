import {defineConfig} from 'vite';
export default defineConfig({base:'./',build:{target:'es2020',cssCodeSplit:false,assetsInlineLimit:4096,rollupOptions:{input:'game.html'}}});
