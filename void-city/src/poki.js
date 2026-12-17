// Never load a platform SDK on normal, independently hosted builds.
// For Poki distribution, set VITE_POKI=true during build. Poki's script is
// injected only in that distribution; every SDK call tolerates blocked SDKs.
export class Platform {
 constructor(){this.sdk=null;this.active=false;this.busy=false;this.ready=false;this.enabled=import.meta.env.VITE_POKI==='true';}
 async init(){if(!this.enabled){this.ready=true;return;}try{await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://game-cdn.poki.com/scripts/v2/poki-sdk.js';script.onload=resolve;script.onerror=reject;document.head.append(script);});this.sdk=window.PokiSDK;await this.sdk?.init();}catch(e){console.info('Platform SDK unavailable; standalone play remains enabled.');this.sdk=null;}finally{this.ready=true;}}
 loaded(){try{this.sdk?.gameLoadingFinished();}catch{}}
 start(){if(this.active||this.busy)return;this.active=true;try{this.sdk?.gameplayStart();}catch{}}
 stop(){if(!this.active)return;this.active=false;try{this.sdk?.gameplayStop();}catch{}}
 async commercial(){if(this.busy||!this.sdk)return;this.busy=true;try{await this.sdk.commercialBreak();}catch{}finally{this.busy=false;}}
 async rewarded(){if(this.busy||!this.sdk)return false;this.busy=true;try{return Boolean(await this.sdk.rewardedBreak());}catch{return false;}finally{this.busy=false;}}
}
