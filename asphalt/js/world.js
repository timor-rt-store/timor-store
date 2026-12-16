import * as THREE from 'three';
import {SKY_T, LUM_T, FOGC_T, DHIKR, GNAME} from './data.js?v=7';

export const SKIES = {
  morning:  {top:'#3d7ad0', hor:'#d6e8f8', sun:'#fff6de', sunI:2.8, hemi:1.05, fog:'#cfe0f2', amb:0.5, lamp:false, stars:0, cloud:0.9},
  afternoon:{top:'#3f74bb', hor:'#f4dcb8', sun:'#ffdda6', sunI:2.5, hemi:0.95, fog:'#eed9b8', amb:0.45, lamp:false, stars:0, cloud:0.7},
  sunset:   {top:'#1d2a55', hor:'#ff9250', sun:'#ff9a45', sunI:1.9, hemi:0.7,  fog:'#c4744a', amb:0.32, lamp:true,  stars:0.15, cloud:0.5},
  night:    {top:'#04060d', hor:'#101d33', sun:'#dfe9ff', sunI:0.4, hemi:0.28, fog:'#0b1420', amb:0.16, lamp:true,  stars:1, cloud:0.15},
};


function cvs(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

function asphaltTexture(withLines, base, line){
  const c = cvs(256, 512), g = c.getContext('2d');
  g.fillStyle = base || '#0a0a0c'; g.fillRect(0,0,256,512);
  for(let i=0;i<16000;i++){
    const v = 8 + Math.random()*22;
    g.fillStyle = `rgba(${v},${v},${v+3},0.32)`;
    g.fillRect(Math.random()*256, Math.random()*512, 1, 1);
  }
  for(let i=0;i<120;i++){
    const v = 16 + Math.random()*14;
    g.fillStyle = `rgba(${v},${v},${v+3},0.22)`;
    g.beginPath(); g.arc(Math.random()*256, Math.random()*512, 3+Math.random()*9, 0, 7); g.fill();
  }
  if(withLines){
    g.fillStyle = line || '#e9eef5';
    g.fillRect(6,0,5,512);            // خط الحد الشمال
    g.fillRect(245,0,5,512);          // خط الحد اليمين
    const lanes = [85, 170];
    lanes.forEach(x=>{ for(let y=0;y<512;y+=256){ g.fillRect(x,y,6,96); } });
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function curbTexture(white, dark){
  const c = cvs(32, 64), g = c.getContext('2d');
  g.fillStyle = white || '#f0f0f0'; g.fillRect(0,0,32,64);
  g.fillStyle = dark || '#111'; g.fillRect(0,0,32,32);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function windowTexture(tint){
  const c = cvs(128, 256), g = c.getContext('2d');
  g.fillStyle = tint; g.fillRect(0,0,128,256);
  for(let y=8;y<248;y+=26){
    for(let x=8;x<120;x+=22){
      const lit = Math.random() > 0.72;
      g.fillStyle = lit ? 'rgba(255,232,180,0.55)' : 'rgba(30,34,40,0.55)';
      g.fillRect(x,y,14,16);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function signTexture(l1, l2, bg){
  const c = cvs(512, 220), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0,0,512,220);
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(10,10,492,200);
  g.fillStyle = '#ffffff'; g.textAlign='center'; g.textBaseline='middle';
  g.font = 'bold 62px "Noto Kufi Arabic", system-ui, Tahoma, sans-serif';
  g.fillText(l1, 256, 74);
  g.font = 'bold 46px "Noto Kufi Arabic", system-ui, Tahoma, sans-serif';
  g.fillText(l2, 256, 148);
  const t = new THREE.CanvasTexture(c);
  return t;
}

function softCircle(){
  const c = cvs(128,128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64,64,2,64,64,62);
  grd.addColorStop(0,'rgba(255,255,255,1)');
  grd.addColorStop(0.35,'rgba(255,255,255,0.55)');
  grd.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}

function cloudTexture(){
  const c = cvs(256,128), g = c.getContext('2d');
  for(let i=0;i<26;i++){
    const x = 30+Math.random()*196, y = 40+Math.random()*50, r = 18+Math.random()*34;
    const grd = g.createRadialGradient(x,y,2,x,y,r);
    grd.addColorStop(0,'rgba(255,255,255,0.75)');
    grd.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(x,y,r,0,7); g.fill();
  }
  return new THREE.CanvasTexture(c);
}

export class World {
  constructor(renderer, scene, opts){
    this.renderer = renderer; this.scene = scene;
    this.map = opts.map; this.time = opts.time; this.weather = opts.weather;
    this.sky = SKIES[this.time] || SKIES.morning;
    this.disposables = [];
    this.chunkLen = 150; this.nChunks = 9;
    this.curbs = []; this.radarPositions = []; this.workshopPositions = [];
    this._build();
  }

  _track(o){ this.disposables.push(o); return o; }

  _build(){
    const S = this.sky, sc = this.scene, map = this.map;
    const rain = this.weather === 'rain';
    const ti = ['morning','afternoon','sunset','night'].indexOf(this.time);
    const tk = ti < 0 ? 0 : ti;
    const skyStops = SKY_T[tk], lumT = LUM_T[tk];
    this.lumT = lumT;
    // لونه الضباب عند تيمور بييجي من الوقت لما اللاعب يختار وقت (applyTime)
    sc.fog = new THREE.Fog(new THREE.Color(rain ? '#5a6472' : FOGC_T[tk]), 130, (rain ? 560 : 1250) * (map.fogd / 1.7));
    sc.background = new THREE.Color(skyStops[3]);

    // ---- إضاءة
    this.hemi = new THREE.HemisphereLight(new THREE.Color(skyStops[0]), new THREE.Color(map.gr[0]), S.hemi * lumT);
    sc.add(this.hemi);
    this.sun = new THREE.DirectionalLight(new THREE.Color(S.sun), S.sunI * lumT);
    const sunDir = this.time==='night' ? new THREE.Vector3(-0.4,0.8,-0.6)
                 : this.time==='sunset' ? new THREE.Vector3(0.9,0.16,0.35)
                 : this.time==='afternoon'? new THREE.Vector3(0.75,0.5,0.3)
                 : new THREE.Vector3(0.5,0.72,0.35);
    this.sunDir = sunDir.clone().normalize();
    this.sun.position.copy(this.sunDir).multiplyScalar(100);
    sc.add(this.sun);
    sc.add(new THREE.AmbientLight(0xffffff, S.amb));

    // ---- سما
    const skyGeo = new THREE.SphereGeometry(3000, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms:{
        topColor:{value:new THREE.Color(skyStops[0])},
        horColor:{value:new THREE.Color(rain ? '#6a7482' : skyStops[3])},
        sunDir:{value:this.sunDir.clone()},
        sunColor:{value:new THREE.Color(S.sun)},
        sunPower:{value: this.time==='night' ? 400 : 900},
      },
      vertexShader:`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`
        uniform vec3 topColor, horColor, sunColor, sunDir; uniform float sunPower;
        varying vec3 vP;
        void main(){
          vec3 d = normalize(vP);
          float h = clamp(d.y*1.15, 0.0, 1.0);
          vec3 col = mix(horColor, topColor, pow(h, 0.62));
          float sd = max(dot(d, normalize(sunDir)), 0.0);
          col += sunColor * pow(sd, sunPower) * 2.2;
          col += sunColor * pow(sd, 14.0) * 0.55;
          col += sunColor * pow(sd, 4.0) * 0.10;
          gl_FragColor = vec4(col, 1.0);
        }`
    });
    this.skyMesh = this._track(new THREE.Mesh(skyGeo, this.skyMat));
    sc.add(this.skyMesh);

    // ---- نجوم + قمر
    if(S.stars > 0){
      const g = new THREE.BufferGeometry();
      const n = 900, pos = new Float32Array(n*3);
      for(let i=0;i<n;i++){
        const th = Math.random()*Math.PI*2, ph = Math.acos(Math.random()*0.95);
        const r = 2600;
        pos[i*3] = r*Math.sin(ph)*Math.cos(th);
        pos[i*3+1] = r*Math.cos(ph)*0.9 + 60;
        pos[i*3+2] = r*Math.sin(ph)*Math.sin(th);
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos,3));
      const m = new THREE.PointsMaterial({color:0xffffff, size:16, sizeAttenuation:true, transparent:true, opacity:S.stars, depthWrite:false});
      this.stars = this._track(new THREE.Points(g,m)); sc.add(this.stars);
      const moonTex = softCircle();
      const moon = new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex, color:0xf2f6ff, transparent:true, depthWrite:false}));
      moon.scale.set(220,220,1);
      moon.position.set(-900, 700, -1500);
      this.moon = moon; sc.add(moon);
    }

    // ---- سحاب
    if(S.cloud > 0.2){
      this.clouds = [];
      const tex = cloudTexture();
      for(let i=0;i<7;i++){
        const s = new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, opacity:0.55*S.cloud, depthWrite:false, color: rain?0x9aa6b5:0xffffff}));
        s.position.set((Math.random()-0.5)*2600, 320+Math.random()*260, -1400-Math.random()*900);
        const w = 500+Math.random()*700;
        s.scale.set(w, w*0.45, 1);
        this.clouds.push(s); sc.add(s);
      }
    }

    // ---- أرض
    const groundGeo = new THREE.PlaneGeometry(9000, 9000, 1, 1);
    const groundMat = new THREE.MeshLambertMaterial({color:new THREE.Color(map.gr[0])});
    this.ground = this._track(new THREE.Mesh(groundGeo, groundMat));
    this.ground.rotation.x = -Math.PI/2;
    this.ground.position.y = -0.5;
    sc.add(this.ground);

    // ---- الأسفلت
    const w = map.road;
    const aTex = asphaltTexture(map.id !== 'plaza', map.gr[2], map.gr[6]);
    aTex.repeat.set(1, 200);
    this.aTex = aTex;
    const roadGeo = new THREE.PlaneGeometry(w, 3200, 1, 1);
    const roadMat = new THREE.MeshLambertMaterial({map:aTex, color:0xffffff});
    roadMat.polygonOffset = true; roadMat.polygonOffsetFactor = -4; roadMat.polygonOffsetUnits = -4;
    this.road = this._track(new THREE.Mesh(roadGeo, roadMat));
    this.road.rotation.x = -Math.PI/2;
    this.road.position.y = 0;
    sc.add(this.road);
    this.roadLen = 3200; this.tileLen = 16;

    // ---- الأرصفة
    const cTex = curbTexture(map.gr[6], map.gr[3]);
    this.cTex = cTex;
    const curbMat = new THREE.MeshLambertMaterial({map:cTex});
    this.curbMat = curbMat;
    cTex.repeat.set(1, 1600);
    [-1,1].forEach(s=>{
      const geo = this._track(new THREE.PlaneGeometry(0.9, 3200));
      const m = new THREE.Mesh(geo, curbMat);
      m.rotation.x = -Math.PI/2;
      m.position.set(s*(w/2+0.45), 0.12, 0);
      sc.add(m); this.curbs.push(m);
    });

    // ---- مكتبة أشكال مشتركة
    this._lib();

    // ---- التلات أهرامات: مرة واحدة قدام اللاعب على الأفق (خريطة الصحرة)
    if(map.scenery === 'desert'){
      [[-430, 62, 95, 700], [30, 84, 125, 1000], [470, 50, 75, 820]].forEach(([px, hh, rr, pz])=>{
        const p = this._track(new THREE.Mesh(this.pyrGeo, this.pyrMat));
        p.scale.set(rr, hh, rr); p.rotation.y = Math.PI/4;
        p.position.set(px, hh/2, pz);
        sc.add(p); this.trio = this.trio || []; this.trio.push(p);
      });
    }

    // ---- قطع الطريق
    this.chunks = [];
    for(let i=0;i<this.nChunks;i++){
      const grp = new THREE.Group();
      grp.position.z = i*this.chunkLen;
      sc.add(grp);
      this.chunks.push({group:grp, index:i});
      this._fillChunk(grp, i);
    }

    // ---- مطر
    if(rain){
      const n = 1400, pos = new Float32Array(n*3);
      for(let i=0;i<n;i++){
        pos[i*3] = (Math.random()-0.5)*70;
        pos[i*3+1] = Math.random()*40;
        pos[i*3+2] = (Math.random()-0.5)*70;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos,3));
      this.rain = this._track(new THREE.Points(g, new THREE.PointsMaterial({color:0xaecbe8, size:0.35, transparent:true, opacity:0.65})));
      sc.add(this.rain);
    }
  }

  _lib(){
    const mk = (geo, mat) => { const m = this._track(geo); const mm = new THREE.MeshLambertMaterial(mat); this.disposables.push(mm); return {geo:m, mat:mm}; };
    // عمود نور
    const poleGeo = this._track(new THREE.CylinderGeometry(0.11,0.13,9,6));
    const armGeo = this._track(new THREE.BoxGeometry(2.2,0.14,0.16));
    const headGeo = this._track(new THREE.BoxGeometry(1.0,0.22,0.42));
    this.lampMat = new THREE.MeshLambertMaterial({color:0x2b3138});
    this.lampHeadMat = new THREE.MeshLambertMaterial({color: this.sky.lamp ? 0xfff0c0 : 0x9aa4b0, emissive: this.sky.lamp ? 0xffdd88 : 0x000000, emissiveIntensity: this.sky.lamp ? 1.4 : 0});
    this.disposables.push(this.lampMat, this.lampHeadMat);
    this.lampGeo = {pole:poleGeo, arm:armGeo, head:headGeo};

    // نخلة
    const trunk = this._track(new THREE.CylinderGeometry(0.16,0.26,7,6));
    const leaf = this._track(new THREE.ConeGeometry(0.55,3.4,4));
    this.palmGeo = {trunk, leaf};
    this.palmMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.tp[0])});
    this.leafMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.tp[1])});
    this.disposables.push(this.palmMat, this.leafMat);

    // شجرة
    const tgeo = this._track(new THREE.SphereGeometry(1.6, 7, 6));
    const ttr = this._track(new THREE.CylinderGeometry(0.16,0.2,2.4,5));
    this.treeGeo = {ball:tgeo, trunk:ttr};
    this.treeMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.tp[1])});
    this.disposables.push(this.treeMat);

    // مباني
    this.bldTex = [windowTexture(this.map.bld[0]), windowTexture(this.map.bld[1])];
    this.bldTex.forEach(t=>this.disposables.push(t));
    this.bldMats = this.bldTex.map(t=>{ const m = new THREE.MeshLambertMaterial({map:t}); this.disposables.push(m); return m; });
    const bgeo = this._track(new THREE.BoxGeometry(1,1,1));
    this.bldGeo = bgeo;

    // بيوت طوب
    this.houseMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.bld[0])});
    this.roofMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.bld[1])});
    this.disposables.push(this.houseMat, this.roofMat);

    // هرم
    const pyr = this._track(new THREE.ConeGeometry(1,1,4));
    this.pyrGeo = pyr;
    this.pyrMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.gr[1])});
    this.disposables.push(this.pyrMat);

    // جبل
    const mtn = this._track(new THREE.ConeGeometry(1,1,7));
    this.mtnGeo = mtn;
    this.mtnMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.gr[5])});
    this.bandMat = new THREE.MeshLambertMaterial({color:new THREE.Color(this.map.gr[4])});
    this.disposables.push(this.mtnMat, this.bandMat);

    // علامة/بوابة
    const post = this._track(new THREE.BoxGeometry(0.26,7.2,0.26));
    const beam = this._track(new THREE.BoxGeometry(0.22,0.5,14));
    this.postGeo = post; this.beamGeo = beam;
    this.postMat = new THREE.MeshLambertMaterial({color:0x5a6472});
    this.disposables.push(this.postMat);
    const SRC = (this.map.scenery === 'mountains') ? GNAME : DHIKR;
    this.signTex = [0,1,2].map(i=>{
      const tex = signTexture(SRC[i % 3], SRC[(i+1) % 3], '#0b4a2f');
      this.disposables.push(tex); return tex;
    });
    this.signMat = this.signTex.map(t=>{ const m = new THREE.MeshLambertMaterial({map:t}); this.disposables.push(m); return m; });
    const signGeo = this._track(new THREE.PlaneGeometry(7.2, 2.25));
    this.signGeo = signGeo;

    // كاميرا رادار
    const camBox = this._track(new THREE.BoxGeometry(0.7,0.5,0.9));
    this.radarGeo = camBox;
    this.radarMat = new THREE.MeshLambertMaterial({color:0x2b2f36});
    this.disposables.push(this.radarMat);

    // ورشة
    const wsWall = this._track(new THREE.BoxGeometry(9,4.4,7));
    this.wsGeo = wsWall;
    this.wsMat = new THREE.MeshLambertMaterial({color:0x6b6f76});
    this.wsRoofMat = new THREE.MeshLambertMaterial({color:0x8a3b2f});
    this.greenMat = new THREE.MeshLambertMaterial({color:0x1f9d55, emissive:0x0d5c30, emissiveIntensity:0.6});
    this.disposables.push(this.wsMat, this.wsRoofMat, this.greenMat);
    this.greenGeo = this._track(new THREE.BoxGeometry(3.2, 2.2, 5));
  }

  _fillChunk(grp, index){
    while(grp.children.length) grp.remove(grp.children[0]);
    const map = this.map, w = map.road;
    const z0 = index*this.chunkLen;
    let seed = (index*9301+49297) % 233280;
    const rnd = () => { seed = (seed*9301+49297) % 233280; return seed/233280; };

    // أعمدة النور كل 48 متر (خريطة ١ بس عند تيمور: LAMPS)
    if(map.lamps) for(let z=0; z<this.chunkLen; z+=48){
      const side = ((z0+z)/48|0) % 2 === 0 ? 1 : -1;
      const g = new THREE.Group();
      const pole = new THREE.Mesh(this.lampGeo.pole, this.lampMat);
      pole.position.y = 4.5; g.add(pole);
      const arm = new THREE.Mesh(this.lampGeo.arm, this.lampMat);
      arm.position.set(side*1.0, 8.9, 0); g.add(arm);
      const head = new THREE.Mesh(this.lampGeo.head, this.lampHeadMat);
      head.position.set(side*2.0, 8.8, 0); g.add(head);
      g.position.set(side*(w/2+1.4), 0, z);
      grp.add(g);
    }

    // كاميرا رادار كل 1600 متر
    for(let k=0;k<40;k++){
      const rz = 900 + k*1600;
      if(rz >= z0 && rz < z0+this.chunkLen){
        const g = new THREE.Group();
        [-1,1].forEach(s=>{
          const p = new THREE.Mesh(this.postGeo, this.postMat);
          p.scale.set(1,0.72,1); p.position.set(s*(w/2+1.1), 2.6, 0); g.add(p);
        });
        const b = new THREE.Mesh(this.beamGeo, this.postMat);
        b.position.set(0, 5.4, 0); g.add(b);
        const c = new THREE.Mesh(this.radarGeo, this.radarMat);
        c.position.set(-w/4, 5.0, 0); g.add(c);
        g.position.z = rz; g.position.z -= z0;
        g.userData.radar = rz;
        grp.add(g);
        if(!this.radarPositions.includes(rz)) this.radarPositions.push(rz);
      }
    }

    // ورشة الحج تيمور كل 2400 متر
    for(let k=0;k<30;k++){
      const wz = 1500 + k*2400;
      if(wz >= z0 && wz < z0+this.chunkLen){
        const g = new THREE.Group();
        const wall = new THREE.Mesh(this.wsGeo, this.wsMat);
        wall.position.set(w/2+11, 2.2, 0); g.add(wall);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6,0.5,7.6), this.wsRoofMat);
        roof.position.set(w/2+11, 4.6, 0); g.add(roof);
        const box = new THREE.Mesh(this.greenGeo, this.greenMat);
        box.position.set(w/2+2.2, 1.1, 0); g.add(box);
        g.position.z = wz - z0;
        g.userData.workshop = wz;
        grp.add(g);
        if(!this.workshopPositions.includes(wz)) this.workshopPositions.push(wz);
      }
    }

    // علامة كل 900 متر
    for(let k=0;k<60;k++){
      const sz = 400 + k*900;
      if(sz >= z0 && sz < z0+this.chunkLen){
        const g = new THREE.Group();
        [-1,1].forEach(s=>{
          const p = new THREE.Mesh(this.postGeo, this.postMat);
          p.position.set(s*(w/2+0.6), 3.6, 0); g.add(p);
        });
        const b = new THREE.Mesh(this.beamGeo, this.postMat);
        b.position.set(0, 6.9, 0); g.add(b);
        const si = new THREE.Mesh(this.signGeo, this.signMat[k % this.signMat.length]);
        si.position.set(0, 5.4, -0.1); g.add(si);
        g.position.z = sz - z0;
        grp.add(g);
      }
    }

    // مناظر حسب الخريطة
    const add = (mesh, x, y, z) => { mesh.position.set(x,y,z); grp.add(mesh); };
    const scenery = map.scenery;
    if(scenery === 'city'){
      for(let i=0;i<7;i++){
        const s = rnd()>0.5?1:-1;
        const h = 8 + rnd()*26, wd = 8 + rnd()*12, dp = 8 + rnd()*12;
        const b = new THREE.Mesh(this.bldGeo, this.bldMats[(rnd()*2)|0]);
        b.scale.set(wd,h,dp);
        add(b, s*(w/2 + 16 + rnd()*40), h/2, rnd()*this.chunkLen);
      }
      for(let i=0;i<4;i++){
        const s = rnd()>0.5?1:-1;
        const p = new THREE.Mesh(this.palmGeo.trunk, this.palmMat);
        p.position.set(s*(w/2+5+rnd()*4), 3.5, rnd()*this.chunkLen);
        grp.add(p);
        for(let j=0;j<5;j++){
          const l = new THREE.Mesh(this.palmGeo.leaf, this.leafMat);
          l.position.set(p.position.x + Math.cos(j*1.25)*1.0, 7.0, p.position.z + Math.sin(j*1.25)*1.0);
          l.rotation.z = Math.cos(j*1.25)*0.9; l.rotation.x = Math.sin(j*1.25)*0.9;
          grp.add(l);
        }
      }
    } else if(scenery === 'desert'){
      // التلات أهرامات قدامك — نفس التلاتة في كل قطعة
      // كثبان رمل مسطحة على الجانبين
      for(let i=0;i<3;i++){
        const s = rnd()>0.5?1:-1;
        const m = new THREE.Mesh(this.mtnGeo, this.pyrMat);
        m.scale.set(20+rnd()*14, 2.5+rnd()*2, 20+rnd()*14);
        add(m, s*(34+rnd()*36), m.scale.y/2, rnd()*this.chunkLen);
      }
    } else if(scenery === 'farm'){
      for(let i=0;i<8;i++){
        const s = rnd()>0.5?1:-1;
        const p = new THREE.Mesh(this.palmGeo.trunk, this.palmMat);
        p.position.set(s*(w/2+4+rnd()*26), 3.5, rnd()*this.chunkLen);
        grp.add(p);
        for(let j=0;j<5;j++){
          const l = new THREE.Mesh(this.palmGeo.leaf, this.leafMat);
          l.position.set(p.position.x + Math.cos(j*1.25)*1.0, 7.0, p.position.z + Math.sin(j*1.25)*1.0);
          l.rotation.z = Math.cos(j*1.25)*0.9; l.rotation.x = Math.sin(j*1.25)*0.9;
          grp.add(l);
        }
      }
      for(let i=0;i<5;i++){
        const s = rnd()>0.5?1:-1;
        const t = new THREE.Mesh(this.treeGeo.ball, this.treeMat);
        t.position.set(s*(w/2+9+rnd()*30), 3.4, rnd()*this.chunkLen);
        grp.add(t);
        const tr = new THREE.Mesh(this.treeGeo.trunk, this.palmMat);
        tr.position.set(t.position.x, 1.2, t.position.z);
        grp.add(tr);
      }
      for(let i=0;i<2;i++){
        const s = rnd()>0.5?1:-1;
        const hh = 4+rnd()*3, ww = 6+rnd()*4, dd = 5+rnd()*3;
        const h = new THREE.Mesh(this.bldGeo, this.houseMat);
        h.scale.set(ww,hh,dd);
        add(h, s*(w/2+18+rnd()*20), hh/2, rnd()*this.chunkLen);
        const r = new THREE.Mesh(this.bldGeo, this.roofMat);
        r.scale.set(ww*1.08, 0.4, dd*1.08);
        add(r, h.position.x, hh+0.2, h.position.z);
      }
    } else if(scenery === 'mountains'){
      for(let i=0;i<6;i++){
        const s = rnd()>0.5?1:-1;
        const h = 18+rnd()*36;
        // جبل بطبقات صخر: قمم متراكبة بلون g[5] و g[4]
        const bx = s*(45+rnd()*120), bz = rnd()*this.chunkLen, rx = 16+rnd()*20, rz = 16+rnd()*20;
        let y0 = 0;
        [[1.0,0.55,this.mtnMat],[0.74,0.42,this.bandMat],[0.46,0.30,this.mtnMat]].forEach(([f,hh,mat])=>{
          const m = new THREE.Mesh(this.mtnGeo, mat);
          const ly = h*hh;
          m.scale.set(rx*f, ly, rz*f);
          add(m, bx, y0 + ly/2, bz);
          y0 += ly*0.72;
        });
      }
      for(let i=0;i<2;i++){
        const s = rnd()>0.5?1:-1;
        const m = new THREE.Mesh(this.mtnGeo, this.pyrMat);
        const h = 5+rnd()*5;
        m.scale.set(6+rnd()*6,h,6+rnd()*6);
        add(m, s*(w/2+14+rnd()*20), h/2, rnd()*this.chunkLen);
      }
    } else if(scenery === 'plaza'){
      for(let i=0;i<10;i++){
        const c = new THREE.Mesh(this.pyrGeo, this.greenMat);
        c.scale.set(0.35,0.9,0.35);
        add(c, (rnd()-0.5)*(w-6), 0.45, rnd()*this.chunkLen);
      }
    }
  }

  update(dt, z, camPos){
    // الأسفلت والأرصفة تتحرك مع العربية
    this.road.position.z = z + this.roadLen/2 - 400;
    this.aTex.offset.y = -z / this.tileLen;
    this.curbs.forEach(c=>{ c.position.z = this.road.position.z; });
    this.cTex.offset.y = -z / 2;
    this.ground.position.z = z;
    this.skyMesh.position.set(camPos.x, 0, camPos.z);
    if(this.stars) this.stars.position.set(camPos.x, 0, camPos.z);
    if(this.moon){ this.moon.position.set(camPos.x + 520, 620, camPos.z + 1500); }
    if(this.clouds) this.clouds.forEach((c,i)=>{
      c.position.x += dt*(1.2+i*0.15);
      if(c.position.x > camPos.x + 1500) c.position.x = camPos.x - 1500;
      c.position.z = camPos.z + 900 + i*230;
    });

    // القطع
    for(const ch of this.chunks){
      const grp = ch.group;
      const base = ch.index * this.chunkLen;
      if(base + this.chunkLen < z - this.chunkLen*1.5){
        ch.index += this.nChunks;
        grp.position.z = ch.index * this.chunkLen;
        this._fillChunk(grp, ch.index);
      }
    }

    // مطر
    if(this.rain){
      const p = this.rain.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        let y = p.getY(i) - dt*38;
        if(y < 0) y += 40;
        p.setY(i, y);
      }
      p.needsUpdate = true;
      this.rain.position.set(camPos.x, 0, camPos.z);
    }
  }

  dispose(){
    const sc = this.scene;
    [this.skyMesh, this.ground, this.road, this.stars, this.moon, this.rain, ...this.curbs, ...(this.clouds||[]), ...(this.trio||[])].forEach(o=>{ if(o) sc.remove(o); });
    this.chunks.forEach(c=>{ sc.remove(c.group); });
    this.disposables.forEach(d=>{ if(d && d.dispose) d.dispose(); });
    sc.fog = null;
  }
}
