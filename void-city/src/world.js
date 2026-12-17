import * as THREE from 'three';
import {clamp} from './gameplay.js';
const C=[0xffa6a6,0xffd68f,0xa89cf5,0x7ee2e0,0x89d4ff,0xc1e59b,0xfa9bc6,0xf3ce8f];
function rnd(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const M={ground:new THREE.MeshLambertMaterial({color:0xeeeaf6}),road:new THREE.MeshLambertMaterial({color:0x9a9ab6}),line:new THREE.MeshBasicMaterial({color:0xfbf9ec}),park:new THREE.MeshLambertMaterial({color:0xa6dbb2}),trunk:new THREE.MeshLambertMaterial({color:0x9e7f72}),leaf:new THREE.MeshLambertMaterial({color:0x76c998,flatShading:true}),glass:new THREE.MeshLambertMaterial({color:0x4d699a}),window:new THREE.MeshBasicMaterial({color:0xfff3bf}),water:new THREE.MeshLambertMaterial({color:0x78dce3}),gold:new THREE.MeshBasicMaterial({color:0xffe68b})};
const materials=C.map(color=>new THREE.MeshLambertMaterial({color,flatShading:true}));
const GEO={cube:new THREE.BoxGeometry(1,1,1),cone:new THREE.ConeGeometry(1,1,6),cylinder:new THREE.CylinderGeometry(1,1,1,7),sphere:new THREE.IcosahedronGeometry(1,0),torus:new THREE.TorusGeometry(1,.12,6,24),plane:new THREE.PlaneGeometry(1,1)};
function mesh(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
function windows(group,w,h,d,rand){
  const floors=Math.min(12,Math.floor(h/1.7));
  if(!floors)return;
  const lit=[],dim=[];
  const dummy=new THREE.Object3D();
  for(let i=0;i<floors;i++){
    const y=-h/2+1.2+i*(h-1.6)/floors;
    for(const side of [-1,1])for(let k=-1;k<=1;k++){
      dummy.position.set(k*w*.23,y,side*(d/2+.015));
      dummy.scale.set(w*.13,.35,.02);
      dummy.updateMatrix();
      (rand()>.35?lit:dim).push(dummy.matrix.clone());
    }
  }
  for(const [mat,instances] of [[M.window,lit],[M.glass,dim]]){
    if(!instances.length)continue;
    const batch=new THREE.InstancedMesh(GEO.cube,mat,instances.length);
    for(let i=0;i<instances.length;i++)batch.setMatrixAt(i,instances[i]);
    batch.instanceMatrix.needsUpdate=true;
    batch.frustumCulled=false;
    group.add(batch);
  }
}
export class City {
 constructor(scene,seed=7343,quality='high') {this.scene=scene;this.root=new THREE.Group();scene.add(this.root);this.rand=rnd(seed);this.items=[];this.decor=[];this.bounds=105;this.quality=quality;this.create();}
 create(){const r=this.rand;const ground=mesh(this.root,GEO.cube,M.ground,0,-.5,0,226,1,226);ground.receiveShadow=true;
 for(let i=-5;i<=5;i++){const p=i*20;mesh(this.root,GEO.cube,M.road,p,.012,0,7.1,.035,216);mesh(this.root,GEO.cube,M.road,0,.014,p,216,.035,7.1);for(let j=-5;j<=5;j++){const q=j*20;if(Math.abs(p)<103){mesh(this.root,GEO.cube,M.line,p,.043,q+6.2,.22,.01,2.8);mesh(this.root,GEO.cube,M.line,q+6.2,.045,p,2.8,.01,.22);}}}
 for(let gx=-5;gx<=4;gx++)for(let gz=-5;gz<=4;gz++){const x=gx*20+10,z=gz*20+10;const park=r()<.15;mesh(this.root,GEO.cube,park?M.park:materials[(r()*materials.length)|0],x,.026,z,12.5,.04,12.5);
 if(park){for(let i=0;i<6;i++){const dx=(r()-.5)*10,dz=(r()-.5)*10;this.tree(x+dx,z+dz,r());}continue;}
 const count=r()<.24?1:2;for(let i=0;i<count;i++){const bx=x+(count===1?0:(i?3.25:-3.25)),bz=z+(r()-.5)*2.5;const w=count===1?6+r()*3:3+r()*2,d=4.7+r()*3;const band=Math.max(Math.abs(x),Math.abs(z));const h=band<32?4+r()*6:band<67?8+r()*13:13+r()*17;this.building(bx,bz,w,h,d);}
 for(let i=0;i<4;i++){const px=x+(r()-.5)*11,pz=z+(r()-.5)*11;if(Math.hypot(px,pz)<14)continue;this.small(px,pz,r());}}
 // Along the roads, lay out a generous supply of tiny early-game targets.
 for(let i=0;i<340;i++){const lane=(r()*10|0)-5;const horizontal=r()<.5;const road=(lane+.5)*20-10;const track=(r()-.5)*202;const off=(r()-.5)*4;this.small(horizontal?track:road+off,horizontal?road+off:track,r());}
 for(let i=0;i<14;i++){const x=(r()-.5)*185,z=(r()-.5)*185;this.powerup(x,z,i%3);}
 }
 addItem(group,x,z,radius,weight,kind,color){group.position.set(x,0,z);this.root.add(group);const item={group,x,z,radius,weight,kind,color,alive:true};this.items.push(item);return item;}
 small(x,z,k){const group=new THREE.Group();const c=materials[(this.rand()*materials.length)|0];let rad=.45,weight=.45,kind='prop';if(k<.33){mesh(group,GEO.cube,c,0,.33,0,.72,.65,.64);mesh(group,GEO.cube,M.glass,0,.76,0,.48,.2,.43);rad=.57;weight=.6;}else if(k<.56){mesh(group,GEO.cylinder,M.trunk,0,.42,0,.13,.84,.13);mesh(group,GEO.sphere,M.leaf,0,1.14,0,.64,.68,.64);rad=.65;weight=.8;kind='tree';}else if(k<.78){mesh(group,GEO.cube,c,0,.3,0,1.4,.37,.8);mesh(group,GEO.cube,M.glass,0,.55,0,.55,.2,.65);for(const a of [-.46,.46])for(const b of [-.35,.35])mesh(group,GEO.cylinder,M.trunk,a,.12,b,.17,.24,.17);rad=.92;weight=1.4;kind='car';}else{mesh(group,GEO.cylinder,c,0,.43,0,.27,.85,.27);mesh(group,GEO.sphere,M.window,0,1.02,0,.21,.21,.21);rad=.42;weight=.5;kind='lamp';}return this.addItem(group,x,z,rad,weight,kind,c.color.getHex());}
 tree(x,z,size){const group=new THREE.Group();mesh(group,GEO.cylinder,M.trunk,0,.65,0,.23,1.3,.23);mesh(group,GEO.cone,M.leaf,0,1.85,0,.9,1.9,.9);mesh(group,GEO.cone,M.leaf,0,2.45,0,.65,1.4,.65);this.addItem(group,x,z,.95,1.9,'tree',0x77ca9a);}
 building(x,z,w,h,d){const group=new THREE.Group();const mat=materials[(this.rand()*materials.length)|0];mesh(group,GEO.cube,mat,0,h/2,0,w,h,d);if(this.quality!=='low')windows(group,w,h,d,this.rand);mesh(group,GEO.cube,M.glass,0,h+.28,0,w*.76,.45,d*.76);if(h>19)mesh(group,GEO.cylinder,M.window,0,h+1.2,0,.1,2,.1);this.addItem(group,x,z,Math.hypot(w,d)*.53,Math.max(8,Math.round(w*d*h*.075)),'building',mat.color.getHex());}
 powerup(x,z,type){const group=new THREE.Group();const colors=[0x6cfff0,0xffd76f,0xee8aff];const mat=new THREE.MeshBasicMaterial({color:colors[type]});const orb=mesh(group,GEO.sphere,mat,0,1.5,0,.67,.67,.67);mesh(group,GEO.torus,mat,0,1.5,0,.93,.93,.93).rotation.x=Math.PI/2;const item=this.addItem(group,x,z,.8,0,'power',colors[type]);item.power=type;item.orb=orb;}
 nearby(x,z,reach){return this.items.filter(o=>o.alive&&Math.abs(o.x-x)<reach+o.radius&&Math.abs(o.z-z)<reach+o.radius);}
 dispose(){this.root.traverse(o=>{if(o.isInstancedMesh&&o.dispose)o.dispose();});this.scene.remove(this.root);this.root.clear();this.items=[];}
}
export function makeParticles(scene){const pool=[];const geo=new THREE.IcosahedronGeometry(.16,0);for(let i=0;i<130;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);pool.push({mesh:m,life:0,vel:new THREE.Vector3()});}return {burst(x,z,color,count=10){let made=0;for(const p of pool){if(p.life>0)continue;p.life=.4+Math.random()*.5;p.mesh.visible=true;p.mesh.material.color.setHex(color);p.mesh.material.opacity=.95;p.mesh.position.set(x,Math.random()*.9+.2,z);p.mesh.scale.setScalar(.7+Math.random());p.vel.set((Math.random()-.5)*9,3+Math.random()*5,(Math.random()-.5)*9);if(++made>=count)break;}},update(dt){for(const p of pool){if(p.life<=0)continue;p.life-=dt;p.mesh.position.addScaledVector(p.vel,dt);p.vel.y-=15*dt;p.mesh.material.opacity=clamp(p.life*1.6,0,1);if(p.life<=0)p.mesh.visible=false;}}};}