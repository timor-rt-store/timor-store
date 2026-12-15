import * as THREE from 'three';
import {World} from './world.js?v=3';
import {loadCar} from './models.js?v=3';
import {CARS, MAPS} from './data.js?v=3';

const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
const GEAR_TOP = [0.20,0.36,0.54,0.71,0.87,1.0];

export class Drive {
  constructor(canvas, opts, hooks){
    this.canvas = canvas; this.opts = opts; this.hooks = hooks || {};
    this.car = CARS.find(c=>c.id===opts.carId) || CARS[0];
    this.map = MAPS.find(m=>m.id===opts.map) || MAPS[0];
    this.running = false; this.paused = false;
    this.in = {gas:0, brake:0, steer:0, steerTarget:0};
    this.speed = 0; this.x = 0; this.z = 0; this.gear = 1; this.rpm = 900;
    this.health = 100; this.money = 0; this.auto = !!opts.auto;
    this.hits = 0; this.lastRadar = -1; this.crashed = false;
    this.hudT = 0;
  }

  async init(){
    const canvas = this.canvas;
    this.renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance', logarithmicDepthBuffer:true});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 4000);
    this.camera.position.set(0, 2.4, -7);

    this.world = new World(this.renderer, this.scene, {map:this.map, time:this.opts.time, weather:this.opts.weather});

    // بيئة بسيطة للانعكاسات
    try{
      const pm = new THREE.PMREMGenerator(this.renderer);
      const env = this._envTexture();
      this.scene.environment = pm.fromEquirectangular(env).texture;
      env.dispose(); pm.dispose();
    }catch(e){}

    const loaded = await loadCar(this.car.id, this.opts.paint || '#f2f4f7');
    this.carObj = loaded.root;
    this.carSize = loaded.size;
    this.wheels = loaded.wheels;
    this.scene.add(this.carObj);

    // كشافات العربية (مهمة بالليل)
    this.head = new THREE.SpotLight(0xfff2d0, 0, 110, 0.62, 0.45, 1.2);
    this.head.position.set(0, 0.85, 2.0);
    this.head.target.position.set(0, -0.2, 40);
    this.carObj.add(this.head); this.carObj.add(this.head.target);

    // نور تكملة عشان العربية متبقاش سودة
    this.fill = new THREE.DirectionalLight(0xffffff, 0.45);
    this.fill.position.set(-1, 3, -4);
    this.scene.add(this.fill);
    if(this.opts.time === 'night' || this.opts.time === 'sunset'){
      this.head.intensity = this.opts.time === 'night' ? 26 : 10;
    }

    // ظل بسيط تحت العربية
    const shadowTex = this._shadowTex();
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1,1),
      new THREE.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false, opacity:0.72}));
    this.shadow.material.polygonOffset = true; this.shadow.material.polygonOffsetFactor = -8;
    this.shadow.renderOrder = 2;
    this.shadow.rotation.x = -Math.PI/2;
    this.scene.add(this.shadow);

    // عربيات البوتات (نسخ من نفس الموديل بلون مختلف)
    this.traffic = [];
    const colors = ['#b81d24','#1c4fa1','#e2b33c','#2aa7a0','#8b8f96','#5b2a86'];
    for(let i=0;i<6;i++){
      let obj;
      try{
        const c = await loadCar(this.car.id, colors[i%colors.length]);
        obj = c.root;
      }catch(e){ obj = this.carObj.clone(true); }
      this.scene.add(obj);
      this.traffic.push({obj, z: 45 + i*48, x: [-3.6,0,3.6][i%3], speed: (32+Math.random()*28)/3.6, hit:0});
    }

    this._resize();
    addEventListener('resize', this._resize.bind(this));
    this.last = performance.now();
    this.running = true;
    this._loop();
    return true;
  }

  _envTexture(){
    const c = document.createElement('canvas'); c.width=256; c.height=128;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0,0,0,128);
    grd.addColorStop(0,'#9fc4ee'); grd.addColorStop(0.5,'#dfeaf7'); grd.addColorStop(0.52,'#5c6470'); grd.addColorStop(1,'#20242a');
    g.fillStyle = grd; g.fillRect(0,0,256,128);
    const t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    return t;
  }

  _shadowTex(){
    const c = document.createElement('canvas'); c.width=128; c.height=128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64,64,4,64,64,62);
    grd.addColorStop(0,'rgba(0,0,0,0.85)'); grd.addColorStop(0.6,'rgba(0,0,0,0.45)'); grd.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(c);
  }

  _resize(){
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w/h; this.camera.updateProjectionMatrix();
  }

  setInput(k, v){ if(k in this.in) this.in[k] = v; }
  shift(dir){
    if(this.auto) return;
    const g = clamp(this.gear + dir, 1, 6);
    if(g !== this.gear){ this.gear = g; this.rpm = clamp(this.rpm - 400, 800, 6800); }
  }
  toggleAuto(){ this.auto = !this.auto; return this.auto; }

  repair(){
    const cost = Math.min(3000, Math.round((100-this.health) * 32));
    if(this.health >= 100) return {ok:false, msg:'العربية سليمة'};
    if(this.money < cost) return {ok:false, msg:'معاكش فلوس كفاية'};
    this.money -= cost; this.health = 100; this.crashed = false;
    return {ok:true, cost};
  }

  pause(){ this.paused = true; }
  resume(){ this.paused = false; this.last = performance.now(); }

  dispose(){
    this.running = false;
    removeEventListener('resize', this._resize.bind(this));
    if(this.world) this.world.dispose();
    this.scene.clear();
    this.renderer.dispose();
  }

  _loop(){
    if(!this.running) return;
    requestAnimationFrame(()=>this._loop());
    const now = performance.now();
    let dt = (now - this.last)/1000; this.last = now;
    dt = Math.min(dt, 0.05);
    if(!this.paused) this._update(dt);
    this._render();
  }

  _update(dt){
    const top = this.car.top/3.6;
    const dead = this.health <= 0;

    // ----- الغيارات والآر بي إم
    const gearTop = top * GEAR_TOP[this.gear-1];
    this.rpm = clamp(800 + (this.speed/gearTop)*5700, 800, 6900);
    if(this.auto){
      if(this.rpm > 6250 && this.gear < 6){ this.gear++; }
      else if(this.rpm < 1500 && this.gear > 1){ this.gear--; }
    }

    // ----- القوة
    let torque = 1 - Math.abs(this.rpm - 4300)/6200;
    torque = clamp(torque, 0.18, 1);
    if(this.rpm > 6650) torque = 0.05;
    const gas = dead ? 0 : this.in.gas;
    let a = this.car.acc * torque * gas;

    // ----- المقاومات
    const offroad = Math.abs(this.x) > this.map.road/2 - 0.9;
    const drag = 0.00085 * this.speed * this.speed;
    const roll = offroad ? 4.2 : 0.22;
    a -= drag + roll;
    if(this.in.brake > 0 && this.speed > 0) a -= 9.5 * this.in.brake;
    if(this.speed >= top) a = Math.min(a, 0);

    this.speed = clamp(this.speed + a*dt, 0, top + 1);

    // ----- الدركسيون
    this.in.steer += (this.in.steerTarget - this.in.steer) * Math.min(1, dt*9);
    const steerRate = 9.5 * clamp(this.speed/18, 0, 1);
    this.x += this.in.steer * steerRate * dt;
    const lim = this.map.road/2 + (this.map.id==='plaza' ? 22 : 5.5);
    this.x = clamp(this.x, -lim, lim);

    // ----- المسافة
    this.z += this.speed * dt;
    this.money += dt * (this.speed*3.6/100) * 1.8;

    // ----- العربية
    const yaw = this.in.steer * 0.16 * clamp(this.speed/30,0,1);
    this.carObj.position.set(this.x, 0, this.z);
    this.carObj.rotation.y = -yaw;
    const spin = this.speed * dt / 0.33;
    this.wheels.forEach(w=>{
      w.rotation.x -= spin;
      if(/fl|fr/i.test(w.name)) w.rotation.y = -this.in.steer*0.5;
    });
    this.fill.position.set(this.x - 1.5, 3.2, this.z - 4.5);
    this.shadow.position.set(this.x, 0.06, this.z);
    this.shadow.scale.set(this.carSize.x*1.5, this.carSize.z*1.15, 1);

    // ----- البوتات
    for(const t of this.traffic){
      t.z += t.speed * dt;
      if(t.z < this.z - 160 || t.z > this.z + 560){
        t.z = this.z + 170 + Math.random()*260;
        t.x = [-3.6,0,3.6][(Math.random()*3)|0];
        t.speed = (32+Math.random()*30)/3.6;
        t.hit = 0;
      }
      t.obj.position.set(t.x, 0, t.z);
      const dz = Math.abs(t.z - this.z), dx = Math.abs(t.x - this.x);
      if(dz < 4.4 && dx < 1.85 && t.hit <= 0){
        const rel = Math.abs(this.speed - t.speed);
        const dmg = clamp(rel*2.2, 4, 34);
        this.health = clamp(this.health - dmg, 0, 100);
        this.speed *= 0.42;
        t.speed *= 0.5;
        t.hit = 1.4;
        this.hooks.onCrash && this.hooks.onCrash(Math.round(dmg));
      }
      if(t.hit > 0) t.hit -= dt;
    }

    // ----- الرادار
    const RAD = 120/3.6;
    for(const rz of this.world.radarPositions){
      const d = rz - this.z;
      if(d > 0 && d < 140 && this.hooks.onRadarNear) this.hooks.onRadarNear(true);
      if(d <= 0 && d > -30 && this.lastRadar !== rz){
        this.lastRadar = rz;
        if(this.speed > RAD){
          this.money = Math.max(0, this.money - 300);
          this.hooks.onFine && this.hooks.onFine(300, Math.round(this.speed*3.6));
        }
      }
    }

    // ----- الورشة
    for(const wz of this.world.workshopPositions){
      if(Math.abs(wz - this.z) < 9 && this.x > this.map.road/2 - 2.2){
        if(!this._wsOpen){ this._wsOpen = true; this.hooks.onWorkshop && this.hooks.onWorkshop(); }
      }
      if(Math.abs(wz - this.z) > 20) this._wsOpen = false;
    }

    // ----- الكاميرا
    const camMode = this.camMode || 'chase';
    if(camMode === 'hood'){
      this.camera.position.set(this.x - yaw*1.2, 1.32, this.z + 1.05);
      this.camera.lookAt(this.x, 1.1, this.z + 40);
    } else {
      this.camera.position.set(this.x - yaw*2.2, 2.45, this.z - 7.2);
      this.camera.lookAt(this.x + yaw*4, 1.05, this.z + 12);
    }
    this.carObj.visible = true;

    this.world.update(dt, this.z, this.camera.position);

    // ----- الهود
    this.hudT += dt;
    if(this.hudT > 0.1){
      this.hudT = 0;
      this.hooks.onHud && this.hooks.onHud({
        speed: Math.round(this.speed*3.6), gear: this.gear, rpm: this.rpm,
        money: Math.floor(this.money), km: this.z/1000, health: Math.round(this.health),
        auto: this.auto, offroad: Math.abs(this.x) > this.map.road/2 - 0.9
      });
    }
  }

  _render(){
    this.renderer.render(this.scene, this.camera);
  }
}
