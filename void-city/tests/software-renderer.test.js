import test from 'node:test';
import assert from 'node:assert/strict';
import {createRenderer,SoftwareRenderer} from '../src/software-renderer.js';

test('software renderer starts and projects real mesh faces without WebGL',()=>{
 let fills=0,strokes=0;
 const ctx={setTransform(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++},stroke(){strokes++}};
 const original=globalThis.document;
 globalThis.document={body:{dataset:{}},createElement:()=>({style:{},setAttribute(){},getContext:type=>type==='2d'?ctx:null})};
 try{
  const renderer=createRenderer({});
  assert.ok(renderer instanceof SoftwareRenderer);
  assert.equal(document.body.dataset.renderer,'software');
  renderer.setPixelRatio(1.5);renderer.setSize(800,600);
  assert.equal(renderer.domElement.width,1200);
  const id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  const green={color:{getHex:()=>0x76c998},opacity:1};
  const cube={isMesh:true,geometry:{type:'BoxGeometry',boundingSphere:{radius:1}},material:green,matrixWorld:{elements:id},parent:{name:'CityTerrain'}};
  const solid={...cube,parent:{name:'object'}};
  const ring={...cube,geometry:{type:'TorusGeometry',parameters:{radius:1,tube:.08},boundingSphere:{radius:1}},parent:{name:'PlayerVoid'}};
  const scene={updateMatrixWorld(){},traverseVisible(f){for(const x of [cube,solid,ring])f(x)}};
  const camera={position:{y:20},fov:52,matrixWorldInverse:{elements:id},matrixWorld:{elements:[1,0,0,0,0,1,0,0,.5,.7,.5,0,0,0,0,1]},updateMatrixWorld(){}};
  renderer.render(scene,camera);
  assert.ok(fills>0,'terrain and visible mesh faces drawn');
  assert.equal(strokes,1,'hole ring drawn');
 }finally{globalThis.document=original;}
});
