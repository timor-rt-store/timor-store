import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const MODELS = '../models/';
const loader = new GLTFLoader();
const cache = new Map();

export function loadCar(id){
  const key = id;
  if(!cache.has(key)){
    cache.set(key, new Promise((res, rej)=>{
      loader.load(MODELS + id + '.glb', g=>{
        const root = g.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const wheels = [];
        root.traverse(o=>{ if(/^wheel_(fl|fr|rl|rr)$/i.test(o.name)) wheels.push(o); });
        res({scene: g.scene, size, wheels, box});
      }, undefined, e=>rej(e));
    }));
  }
  return cache.get(key).then(proto=>{
    const root = proto.scene.clone(true);
    const wheels = [];
    root.traverse(o=>{ if(/^wheel_(fl|fr|rl|rr)$/i.test(o.name)) wheels.push(o); });
    return {root, wheels, size: proto.size.clone(), proto};
  });
}

export function preload(id){
  return loadCar(id).catch(()=>null);
}
