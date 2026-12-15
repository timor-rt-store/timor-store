import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const MODELS = '../models/';
const loader = new GLTFLoader();
const cache = new Map();

// المواد اللي لازم تبقى غامقة (الداخلية والكريمي الطافح)
const DARK_CABIN = [0.105, 0.062, 0.034];
const DARK_CABIN_LOW = [0.13, 0.08, 0.045];
const DARK_TRIM = [0.06, 0.05, 0.045];
const isCream = (c) => c && Math.abs(c.r-0.58)<0.08 && Math.abs(c.g-0.55)<0.08 && Math.abs(c.b-0.47)<0.08;

function fixMaterials(root, paintHex){
  const seen = new Set();
  root.traverse(o=>{
    if(!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(m=>{
      if(!m) return;
      if(seen.has(m.uuid)) return;
      seen.add(m.uuid);
      const n = (m.name||'').toLowerCase();
      // الدهان
      if(n === 'paint' || n === 'body_paint' || n.includes('body') || n === 'derco'){
        m.color = new THREE.Color(paintHex);
        m.metalness = 0.35; m.roughness = 0.42;
      }
      // الداخلية والكريمي اللي كان طافح
      if(n.startsWith('rt_cab')){
        if(n.includes('lower')) m.color = new THREE.Color().setRGB(...DARK_CABIN_LOW);
        else if(n.includes('trim') || n.includes('binnacle')) m.color = new THREE.Color().setRGB(...DARK_TRIM);
        else if(n.includes('accent')) { m.color = new THREE.Color().setRGB(0.03,0.045,0.08); }
        else if(n.includes('wheel')) { m.color = new THREE.Color().setRGB(0.03,0.03,0.032); }
        else m.color = new THREE.Color().setRGB(...DARK_CABIN);
        m.metalness = 0.05; m.roughness = 0.85;
      } else if((n.includes('interior') || n.includes('salon') || n.includes('int')) && isCream(m.color)){
        m.color = new THREE.Color().setRGB(...DARK_CABIN);
        m.metalness = 0.05; m.roughness = 0.85;
      }
      // اللي المفروض أسود
      if(n.startsWith('dark_') || n === 'black' || n === 'preto' || n.includes('grille') || n.includes('bezel')){
        if(m.color && m.color.getHex() > 0x404040) m.color = new THREE.Color().setRGB(0.05,0.05,0.055);
        m.metalness = 0.1; m.roughness = 0.8;
      }
      if(n.includes('tyre') || n.includes('tire')){ m.color = new THREE.Color().setRGB(0.035,0.035,0.038); m.roughness = 0.95; m.metalness = 0; }
      if(n.includes('glass')){ m.color = new THREE.Color().setRGB(0.03,0.04,0.055); m.transparent = false; m.opacity = 1; m.roughness = 0.15; m.metalness = 0.6; }
      if(n.includes('lens')){ m.emissive = new THREE.Color(m.color.r*0.5, m.color.g*0.5, m.color.b*0.5); }
      m.side = THREE.FrontSide;
      m.needsUpdate = true;
    });
  });
}

export function loadCar(id, paintHex){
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
    // كل نسخة ليها موادها الخاصة (clone بيشارك المواد)
    root.traverse(o=>{
      if(!o.isMesh) return;
      if(Array.isArray(o.material)) o.material = o.material.map(m=>m.clone());
      else if(o.material) o.material = o.material.clone();
    });
    fixMaterials(root, paintHex || '#f2f4f7');
    const wheels = [];
    root.traverse(o=>{ if(/^wheel_(fl|fr|rl|rr)$/i.test(o.name)) wheels.push(o); });
    return {root, wheels, size: proto.size.clone(), proto};
  });
}

export function preload(id){
  return loadCar(id, '#ffffff').catch(()=>null);
}
