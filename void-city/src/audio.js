export class Soundscape{
 constructor(settings){this.settings=settings;this.ctx=null;this.master=null;this.musicTime=0;this.musicStep=0;this.silent=false;}
 unlock(){if(this.ctx){this.ctx.resume().catch(()=>{});return;}try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.26;this.master.connect(this.ctx.destination);}catch{}}
 tone(freq,duration=.12,type='sine',volume=.13,slide=1){if(!this.ctx||!this.settings.sound||this.silent)return;const t=this.ctx.currentTime;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(35,freq*slide),t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+duration+.015);}
 swallow(size,combo){this.tone(230+Math.min(500,combo*13),.14,'sine',.15,.38);if(size>2)this.tone(130,.22,'triangle',.10,.45);}
 power(){this.tone(420,.3,'sine',.19,2);this.tone(610,.38,'triangle',.08,1.8);}
 level(){this.tone(380,.23,'triangle',.2,1.5);setTimeout(()=>this.tone(570,.33,'sine',.16,1.4),85);}
 click(){this.tone(550,.08,'sine',.08,1.12);}
 music(dt,playing){if(!playing||!this.settings.music||this.silent||!this.ctx)return;this.musicTime+=dt;if(this.musicTime<.28)return;this.musicTime=0;this.musicStep++;const notes=[110,0,164.81,0,130.81,0,196,146.83,110,0,174.61,0,130.81,0,220,164.81];let n=notes[this.musicStep%notes.length];if(n)this.tone(n,.24,'triangle',.025,.99);if(this.musicStep%4===0)this.tone(55,.17,'sine',.075,.55);}
}
