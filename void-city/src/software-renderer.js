/**
 * A CPU-rendered orthographic view of the very same Three.js scene, for
 * browsers where WebGL 2 is unavailable. No additional game logic or assets.
 * Terrain, 3D mesh faces, the void, particles and animated objects all use
 * their live world matrices, so all modes and controls remain identical.
 */
const BOX_POINTS=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const BOX_FACES=[[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]];
const CACHE=new WeakMap();
const TAU=Math.PI*2;
const ringPoints=Array.from({length:48},(_,i)=>[Math.cos(i*TAU/48),Math.sin(i*TAU/48)]);
const boxData={points:BOX_POINTS,faces:BOX_FACES};
function geometryData(g){
  if(g.type==='BoxGeometry')return boxData;
  let cached=CACHE.get(g);if(cached)return cached;
  const a=g.getAttribute('position'),points=[],faces=[];
  if(!a)return {points,faces};
  for(let i=0;i<a.count;i++)points.push([a.getX(i),a.getY(i),a.getZ(i)]);
  if(g.index){for(let i=0;i<g.index.count;i+=3)faces.push([g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)]);}
  else for(let i=0;i+2<a.count;i+=3)faces.push([i,i+1,i+2]);
  cached={points,faces};CACHE.set(g,cached);return cached;
}
function colorCSS(color,factor=1){
  return 'rgb('+Math.min(255,Math.round((color>>16&255)*factor))+','+Math.min(255,Math.round((color>>8&255)*factor))+','+Math.min(255,Math.round((color&255)*factor))+')';
}
function scaleOf(m,i){return Math.hypot(m[i],m[i+1],m[i+2]);}
function transformed(m,p){const x=p[0],y=p[1],z=p[2];return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];}
function normal(a,b,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
 const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,l=Math.hypot(nx,ny,nz)||1;
 return [nx/l,ny/l,nz/l];
}
export class SoftwareRenderer{
 constructor(){
   this.domElement=document.createElement('canvas');
   this.ctx=this.domElement.getContext('2d',{alpha:false});
   if(!this.ctx)throw new Error('Canvas rendering is not supported');
   this.isSoftwareRenderer=true;this.width=1;this.height=1;this.pixelRatio=1;
   this.domElement.setAttribute('aria-label','VOID CITY 3D game view');
 }
 setPixelRatio(value){this.pixelRatio=Math.min(1.5,Math.max(1,value||1));this.resize();}
 setSize(w,h){this.width=Math.max(1,w);this.height=Math.max(1,h);this.resize();}
 resize(){
   this.domElement.width=Math.round(this.width*this.pixelRatio);
   this.domElement.height=Math.round(this.height*this.pixelRatio);
   this.domElement.style.width=this.width+'px';this.domElement.style.height=this.height+'px';
 }
 render(scene,camera){
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const ctx=this.ctx,w=this.width,h=this.height;
   const view=camera.matrixWorldInverse.elements,world=camera.matrixWorld.elements;
   const distance=Math.max(19,camera.position.y/Math.max(.15,world[9]));
   const zoom=h/(2*distance*Math.tan(camera.fov*Math.PI/360));
   const back=[world[8],world[9],world[10]];
   const project=p=>[
     w/2+(view[0]*p[0]+view[4]*p[1]+view[8]*p[2]+view[12])*zoom,
     h/2-(view[1]*p[0]+view[5]*p[1]+view[9]*p[2]+view[13])*zoom,
     view[2]*p[0]+view[6]*p[1]+view[10]*p[2]+view[14]
   ];
   ctx.setTransform(this.pixelRatio,0,0,this.pixelRatio,0,0);
   ctx.globalAlpha=1;ctx.fillStyle='#c9dcf8';ctx.fillRect(0,0,w,h);
   const terrain=[],solids=[],voidParts=[],shadows=[];
   scene.traverseVisible(node=>{
     if(!node.isMesh||node.isInstancedMesh||!node.material||!node.geometry)return;
     const m=node.matrixWorld.elements,material=node.material;
     if(material.visible===false||material.opacity<=0)return;
     const g=node.geometry;
     if(!g.boundingSphere)g.computeBoundingSphere();
     const radius=(g.boundingSphere?.radius||1)*Math.max(scaleOf(m,0),scaleOf(m,4),scaleOf(m,8));
     const center=project([m[12],m[13],m[14]]);
     const pad=radius*zoom+12;
     if(center[0]+pad<0||center[0]-pad>w||center[1]+pad<0||center[1]-pad>h)return;
     const o={node,m,center,color:material.color?.getHex()??0xffffff,opacity:material.opacity??1,g};
     if(node.parent?.name==='CityTerrain')terrain.push(o);
     else if(node.parent?.name==='PlayerVoid')voidParts.push(o);
     else{
       solids.push(o);
       if(g.type==='BoxGeometry'&&m[13]-scaleOf(m,4)*.5<.12&&m[13]>.12){
         const sx=scaleOf(m,0),sz=scaleOf(m,8);
         if(sx>.3&&sz>.3)shadows.push({m,sx,sz});
       }
     }
   });
   const path=(points,fill,alpha=1)=>{
     if(points.length<3)return;
     ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
     for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
     ctx.closePath();ctx.fillStyle=fill;ctx.fill();
   };
   const drawRing=o=>{
     const params=o.g.parameters,r=params.radius||1;
     const points=ringPoints.map(p=>project(transformed(o.m,[p[0]*r,p[1]*r,0])));
     if(o.g.type==='CircleGeometry'){path(points,colorCSS(o.color),o.opacity);return;}
     ctx.globalAlpha=o.opacity;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
     for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
     ctx.closePath();ctx.strokeStyle=colorCSS(o.color);
     ctx.lineWidth=Math.max(.7,2*(params.tube||.08)*Math.min(scaleOf(o.m,0),scaleOf(o.m,4))*zoom);
     ctx.lineJoin='round';ctx.stroke();
   };
   const drawMesh=o=>{
     if(o.g.type==='TorusGeometry'||o.g.type==='CircleGeometry'){drawRing(o);return;}
     const data=geometryData(o.g);
     const pts=data.points.map(p=>transformed(o.m,p)),screen=pts.map(project);
     const faces=[];
     for(let n=0;n<data.faces.length;n++){
       const f=data.faces[n],norm=normal(pts[f[0]],pts[f[1]],pts[f[2]]);
       if(norm[0]*back[0]+norm[1]*back[1]+norm[2]*back[2]<=.001)continue;
       const p=f.map(i=>screen[i]);
       const depth=p.reduce((s,q)=>s+q[2],0)/p.length;
       const shade=o.node.material.isMeshBasicMaterial?1:Math.max(.66,Math.min(1.11,.86+norm[1]*.18-norm[0]*.09+norm[2]*.05));
       faces.push({p,depth,shade,n});
     }
     faces.sort((a,b)=>a.depth-b.depth);
     const sy=scaleOf(o.m,4),sx=scaleOf(o.m,0),sz=scaleOf(o.m,8);
     for(const f of faces){
       path(f.p,colorCSS(o.color,f.shade),o.opacity);
       // Building facade details, painted in exactly the plane of the face.
       if(o.g.type!=='BoxGeometry'||f.n>=4||sy<3.5||sx<2.3||sz<2.3)continue;
       const cols=Math.min(5,Math.max(2,Math.round((f.n<2?sx:sz)/1.7))),rows=Math.min(12,Math.max(2,Math.floor(sy/1.7)));
       const [a,b,c,d]=f.p;
       const point=(u,v)=>[(a[0]+(b[0]-a[0])*u)*(1-v)+(d[0]+(c[0]-d[0])*u)*v,(a[1]+(b[1]-a[1])*u)*(1-v)+(d[1]+(c[1]-d[1])*u)*v];
       for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
         const u=(i+.24)/cols,v=(j+.24)/rows,du=.48/cols,dv=.45/rows;
         path([point(u,v),point(u+du,v),point(u+du,v+dv),point(u,v+dv)],(i+j)%4===0?'#f8e2a3':'#526b95',.87);
       }
     }
   };
   terrain.sort((a,b)=>a.m[13]-b.m[13]);
   for(const o of terrain){
     if(o.g.type==='BoxGeometry')path(BOX_FACES[4].map(i=>project(transformed(o.m,BOX_POINTS[i]))),colorCSS(o.color,1.04),1);
     else drawMesh(o);
   }
   for(const {m,sx,sz} of shadows){
     const x=m[12]+.25,z=m[14]-.25;
     path([[x-sx*.53,.06,z-sz*.53],[x+sx*.63,.06,z-sz*.53],[x+sx*.63,.06,z+sz*.63],[x-sx*.53,.06,z+sz*.63]].map(project),'#343356',.14);
   }
   for(const o of voidParts)drawMesh(o);
   // Draw distant objects first. A ground-plane anchor keeps tall nearby
   // buildings from disappearing behind shorter objects.
   solids.sort((a,b)=>project([a.m[12],0,a.m[14]])[2]-project([b.m[12],0,b.m[14]])[2]||a.center[2]-b.center[2]);
   for(const o of solids)drawMesh(o);
   ctx.globalAlpha=1;
 }
}
export function createRenderer(THREE){
 const canvas=document.createElement('canvas');
 // Probe once, using this exact context for Three.js if it is available.
 try{
   const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
   if(context)return new THREE.WebGLRenderer({canvas,context,antialias:true,powerPreference:'high-performance',alpha:false});
 }catch(error){console.info('WebGL unavailable, using software 3D.',error);}
 document.body.dataset.renderer='software';
 return new SoftwareRenderer();
}
