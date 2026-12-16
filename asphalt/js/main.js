import {CARS, MAPS, TIMES, WEATHERS} from './data.js?v=7';
import {load, save} from './save.js?v=7';
import {Drive} from './drive.js?v=7';
import {Home} from './home.js?v=7';
import {MapSel} from './map.js?v=7';
import {Shop} from './shop.js?v=7';
import {Work} from './work.js?v=7';

const PASS_HASH = '76a4bcfe58bc8262df183590c1d2b0fcb9b9e7e9da4b07e68f53aa4071bac2ea';
const $ = id => document.getElementById(id);
const state = load();
let drive = null;

/* ---------- كلمة السر ---------- */
async function sha256(txt){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
$('gate-form').addEventListener('submit', async e=>{
  e.preventDefault();
  const v = $('gate-pass').value.trim();
  const h = await sha256(v);
  if(h === PASS_HASH){
    sessionStorage.setItem('asfalt_ok','1');
    $('gate').classList.add('hidden');
    if(new URLSearchParams(location.search).get('auto')==='1') startDrive();
    else show('home');
  } else {
    $('gate-err').textContent = 'كلمة السر غلط';
    $('gate-pass').value = '';
  }
});

/* ---------- شاشات ---------- */
let homeUI = null, mapUI = null, shopUI = null, workUI = null;
function show(name){
  ['gate','home','garage','setup','drive','homeui','mapui','shopui','workui'].forEach(s=>$(s).classList.add('hidden'));
  if(name === 'home'){
    if(!homeUI){
      homeUI = new Home($('homeui'), state, (id)=>{
        if(id===1) show('shop');
        else if(id===2) show('map');
        else if(id===3) show('work');
        else if(id===4) toast('اختار أغنية من ملفات الجهاز');
      });
      $('homeui').addEventListener('pointerdown', e=>{
        const r = $('homeui').getBoundingClientRect();
        homeUI.tap(e.clientX-r.left, e.clientY-r.top);
      });
      addEventListener('resize', ()=>homeUI && homeUI.resize());
    }
    $('homeui').classList.remove('hidden');
    homeUI.state = state;
    homeUI.resize();
    return;
  }
  if(name === 'work'){
    if(!workUI){
      workUI = new Work($('workui'), state, (what)=>{
        if(what === 'back'){ show('home'); return; }
        if(what === 'music'){ toast('اختار أغنية من ملفات الجهاز'); return; }
        if(what === 'plate'){
          $('plate-l').value = state.plateL || 'أ ب ج';
          $('plate-d').value = state.plateD || '1234';
          const d = $('plate-dlg');
          d.classList.remove('hidden'); d.style.display = 'flex';
          return;
        }
        if(what === 'freecolour'){ toast('اللون الحر لسه مش جاهز'); return; }
        save(state);
      });
      $('workui').addEventListener('pointerdown', e=>{
        const r = $('workui').getBoundingClientRect();
        workUI.tap(e.clientX-r.left, e.clientY-r.top);
      });
      addEventListener('resize', ()=>workUI && workUI.resize());
    }
    $('workui').classList.remove('hidden');
    workUI.state = state; workUI.resize();
    return;
  }
  if(name === 'shop'){
    if(!shopUI){
      shopUI = new Shop($('shopui'), state, (what, carId)=>{
        if(what === 'back'){ show('home'); return; }
        if(what === 'music'){ toast('اختار أغنية من ملفات الجهاز'); return; }
        save(state);
      });
      $('shopui').addEventListener('pointerdown', e=>{
        const r = $('shopui').getBoundingClientRect();
        shopUI.tap(e.clientX-r.left, e.clientY-r.top);
      });
      addEventListener('resize', ()=>shopUI && shopUI.resize());
    }
    $('shopui').classList.remove('hidden');
    shopUI.state = state; shopUI.resize();
    return;
  }
  if(name === 'map'){
    if(!mapUI){
      mapUI = new MapSel($('mapui'), state, (mapId, time, rain)=>{
        state.map = mapId; state.time = time; state.weather = rain ? 'rain' : 'clear';
        save(state);
        enterLandscape();
        startDrive();
      }, ()=>show('home'));
      $('mapui').addEventListener('pointerdown', e=>{
        const r = $('mapui').getBoundingClientRect();
        mapUI.tap(e.clientX-r.left, e.clientY-r.top);
      });
      addEventListener('resize', ()=>mapUI && mapUI.resize());
    }
    $('mapui').classList.remove('hidden');
    mapUI.state = state; mapUI.resize();
    return;
  }
  if(name) $(name).classList.remove('hidden');
  if(name === 'home') refreshHome();
  if(name === 'garage') buildGarage();
  if(name === 'setup') buildSetup();
}

function money(n){ return Math.floor(n).toLocaleString('en-US'); }
function refreshHome(){
  $('home-money').textContent = money(state.money);
  const car = CARS.find(c=>c.id===state.selected);
  const best = state.best[state.map] || 0;
  $('home-foot').innerHTML = `العربية: <b>${car?car.name:'-'}</b><br>أطول مسافة على ${MAPS.find(m=>m.id===state.map).name}: <b>${best.toFixed(2)}</b> كم`;
}
$('plate-ok').addEventListener('click', ()=>{
  state.plateL = $('plate-l').value.trim() || 'أ ب ج';
  state.plateD = ($('plate-d').value || '').replace(/[^0-9]/g,'') || '1234';
  save(state);
  const d = $('plate-dlg'); d.classList.add('hidden'); d.style.display = 'none';
  if(workUI) workUI.draw();
});
$('plate-cancel').addEventListener('click', ()=>{
  const d = $('plate-dlg'); d.classList.add('hidden'); d.style.display = 'none';
});
$('btn-play').addEventListener('click', ()=>show('setup'));
$('btn-garage').addEventListener('click', ()=>show('garage'));
$('btn-settings').addEventListener('click', ()=>{
  modal('إعدادات', 'اللعبة شغالة على المتصفح. لو الصوت مش شغال عندك، دوس على الشاشة الأول.<br>كلمة السر: rt123', [
    {t:'مسح التقدم', cls:'danger', fn:()=>{ localStorage.removeItem('asfalt_save_v1'); location.reload(); }},
    {t:'تمام', cls:'primary', fn:closeModal},
  ]);
});

/* ---------- الجراج ---------- */
let selCar = state.selected;
function buildGarage(){
  $('garage-money').textContent = money(state.money);
  const grid = $('garage-grid');
  grid.innerHTML = '';
  CARS.forEach(c=>{
    const owned = state.owned.includes(c.id);
    const d = document.createElement('div');
    d.className = 'car-card' + (c.id===selCar?' sel':'') + (owned?'':' locked');
    d.innerHTML = `<img class="thumb" loading="lazy" src="thumbs/${c.id}.jpg" alt="">
      <div class="cname">${c.name}</div>
      <div class="cprice ${owned?'owned':''}">${owned?'في الجراج':'غير مملوكة'}</div>`;
    d.addEventListener('click', ()=>{ selCar = c.id; buildGarage(); });
    grid.appendChild(d);
  });
  const c = CARS.find(x=>x.id===selCar);
  const owned = state.owned.includes(selCar);
  $('garage-sel-name').textContent = c.name + (owned? ' — في الجراج' : ` — ${money(c.price)} ج.م`);
  $('btn-buy').style.display = owned ? 'none' : '';
  $('btn-drive-sel').style.display = owned ? '' : 'none';
  const row = $('paint-row'); if(row){ row.innerHTML=''; row.style.display='none'; }
}
$('garage-back').addEventListener('click', ()=>show('home'));
$('btn-buy').addEventListener('click', ()=>{
  const c = CARS.find(x=>x.id===selCar);
  if(state.money < c.price){ modal('مش كفاية', 'معاكش فلوس كفاية للعربية دي. سوق شوية واجمع.', [{t:'تمام', cls:'primary', fn:closeModal}]); return; }
  modal('تأكيد الشراء', `هتشتري ${c.name} بـ ${money(c.price)} ج.م؟`, [
    {t:'أيوه اشتري', cls:'primary', fn:()=>{
      state.money -= c.price; state.owned.push(c.id); state.selected = c.id; save(state); closeModal(); buildGarage();
    }},
    {t:'لا', fn:closeModal},
  ]);
});
$('btn-drive-sel').addEventListener('click', ()=>{ state.selected = selCar; save(state); show('setup'); });

/* ---------- الطريق ---------- */
function buildSetup(){
  $('setup-money').textContent = money(state.money);
  const mg = $('map-grid'); mg.innerHTML='';
  MAPS.forEach(m=>{
    const d = document.createElement('div');
    d.className = 'map-card' + (m.id===state.map?' sel':'');
    d.innerHTML = `<div class="mname">${m.name}</div><div class="mdesc">${m.desc}</div>`;
    d.addEventListener('click', ()=>{ state.map = m.id; save(state); buildSetup(); });
    mg.appendChild(d);
  });
  const tr = $('time-row'); tr.innerHTML='';
  TIMES.forEach(t=>{
    const b = document.createElement('div');
    b.className = 'chip' + (t.id===state.time?' sel':'');
    b.textContent = t.name;
    b.addEventListener('click', ()=>{ state.time = t.id; save(state); buildSetup(); });
    tr.appendChild(b);
  });
  const wr = $('weather-row'); wr.innerHTML='';
  WEATHERS.forEach(w=>{
    const b = document.createElement('div');
    b.className = 'chip' + (w.id===state.weather?' sel':'');
    b.textContent = w.name;
    b.addEventListener('click', ()=>{ state.weather = w.id; save(state); buildSetup(); });
    wr.appendChild(b);
  });
  const car = CARS.find(c=>c.id===state.selected);
  $('setup-info').innerHTML = `العربية: <b>${car.name}</b> — أقصى سرعة ${car.top} كم/س<br>
  الرادار على 120 — الورشة كل 2.4 كم — الغيارات ${state.auto?'أوتوماتيك':'مانيوال'}`;
}
$('setup-back').addEventListener('click', ()=>show('home'));
$('btn-start-drive').addEventListener('click', ()=>{
  enterLandscape();      // لازم جوه الضغطة نفسها
  startDrive();
});

/* ---------- شاشة العرض بالعرض ---------- */
let lockState = 'unknown';
async function enterLandscape(){
  try{
    const el = document.documentElement;
    if(!document.fullscreenElement && el.requestFullscreen){
      await el.requestFullscreen({navigationUI:'hide'});
    }
  }catch(e){ lockState = 'nofs'; }
  try{
    if(screen.orientation && screen.orientation.lock){
      await screen.orientation.lock('landscape');
      lockState = 'locked';
    } else lockState = 'nolock';
  }catch(e){ lockState = 'refused'; }
  updateRotate();
}
function updateRotate(){
  const el = $('rotate-hint');
  if(!el) return;
  const portrait = innerHeight > innerWidth;
  el.classList.toggle('hidden', !portrait);
}
// أول لمسة في أي حتة بتطلب العرض الكامل وقفل الاتجاه (المتصفح لازم اللمسة دي)
let askedLandscape = false;
document.addEventListener('pointerdown', ()=>{
  if(askedLandscape) return;
  askedLandscape = true;
  if(innerHeight > innerWidth || !document.fullscreenElement) enterLandscape();
}, true);
$('rotate-hint').addEventListener('pointerdown', e=>{
  e.stopPropagation();
  if(innerHeight > innerWidth || !document.fullscreenElement) enterLandscape();
});
addEventListener('resize', updateRotate);
addEventListener('orientationchange', ()=>setTimeout(updateRotate, 250));

/* ---------- السواقة ---------- */
async function startDrive(){
  const q = new URLSearchParams(location.search);
  ['car','map','time','weather'].forEach(k=>{ if(q.get(k)) state[k==='car'?'selected':k] = q.get(k); });
  show('drive');
  $('loading').classList.remove('hidden');
  $('loading-txt').textContent = 'بتحميل العربية والطريق…';
  const canvas = $('view');
  drive = new Drive(canvas, {
    carId: state.selected,
    map: state.map, time: state.time, weather: state.weather, auto: state.auto
  }, {
    onHud: updateHud,
    onCrash: (dmg)=>toast(`خبطة! −${dmg}% من العربية`),
    onFine: (amt, spd)=>toast(`رادار! سرعتك ${spd} — غرامة ${amt} ج.م`),
    onRadarNear: ()=>{},
    onWorkshop: openWorkshop,
  });
  try{
    await drive.init();
  }catch(e){
    $('loading-txt').textContent = 'حصلت مشكلة في التحميل: ' + e.message;
    return;
  }
  $('loading').classList.add('hidden');
  bindDriveControls();
}

function updateHud(d){
  $('hud-speed').textContent = d.speed;
  $('hud-gear').textContent = d.gear;
  $('hud-money').textContent = money(d.money);
  $('hud-km').textContent = d.km.toFixed(2);
  $('hud-dmg').textContent = d.health;
  const arc = $('rpm-arc');
  const p = Math.min(1, (d.rpm-800)/6000);
  arc.style.strokeDashoffset = String(327 - 327*p);
  arc.style.stroke = p > 0.9 ? '#ff5b5b' : '#f0b429';
  $('btn-auto').style.color = d.auto ? '#f0b429' : '#cfd9e6';
}

let toastT = 0;
function toast(msg){
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastT);
  toastT = setTimeout(()=>el.classList.add('hidden'), 1900);
}

function bindDriveControls(){
  const hold = (id, fn, off) => {
    const el = $(id);
    const on = e=>{ e.preventDefault(); el.dataset.on='1'; fn(); };
    const up = e=>{ if(el.dataset.on){ el.dataset.on=''; off && off(); } };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  };
  hold('p-gas', ()=>drive.setInput('gas',1), ()=>drive.setInput('gas',0));
  hold('p-brake', ()=>drive.setInput('brake',1), ()=>drive.setInput('brake',0));
  hold('s-left', ()=>drive.setInput('steerTarget',-1), ()=>drive.setInput('steerTarget',0));
  hold('s-right', ()=>drive.setInput('steerTarget',1), ()=>drive.setInput('steerTarget',0));
  hold('g-up', ()=>drive.shift(1));
  hold('g-dn', ()=>drive.shift(-1));
  $('btn-cam').addEventListener('click', ()=>{ drive.camMode = drive.camMode==='hood' ? 'chase' : 'hood'; });
  $('btn-auto').addEventListener('click', ()=>{ state.auto = drive.toggleAuto(); save(state); toast(state.auto?'أوتوماتيك':'مانيوال'); });
  $('btn-pause').addEventListener('click', openPause);

  // كيبورد للتجربة
  const kd = e=>{
    if(e.key==='ArrowUp'||e.key==='w') drive.setInput('gas',1);
    if(e.key==='ArrowDown'||e.key==='s') drive.setInput('brake',1);
    if(e.key==='ArrowLeft'||e.key==='a') drive.setInput('steerTarget',-1);
    if(e.key==='ArrowRight'||e.key==='d') drive.setInput('steerTarget',1);
    if(e.key==='Shift') drive.shift(1);
    if(e.key==='Control') drive.shift(-1);
    if(e.key==='c') drive.camMode = drive.camMode==='hood'?'chase':'hood';
  };
  const ku = e=>{
    if(e.key==='ArrowUp'||e.key==='w') drive.setInput('gas',0);
    if(e.key==='ArrowDown'||e.key==='s') drive.setInput('brake',0);
    if(e.key==='ArrowLeft'||e.key==='a') drive.setInput('steerTarget',0);
    if(e.key==='ArrowRight'||e.key==='d') drive.setInput('steerTarget',0);
  };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
}

function openWorkshop(){
  drive.pause();
  const cost = Math.min(3000, Math.round((100-drive.health)*32));
  modal('ورشة الحج تيمور',
    `حالة العربية: <b>${Math.round(drive.health)}%</b><br>التصليح هياخد <b>${money(cost)}</b> ج.م`,
    [
      {t:'صلّح', cls:'primary', fn:()=>{
        const r = drive.repair();
        closeModal(); drive.resume();
        toast(r.ok ? `اتصلحت — خسرت ${money(r.cost)} ج.م` : r.msg);
      }},
      {t:'امشي', fn:()=>{ closeModal(); drive.resume(); }},
    ]);
}

function openPause(){
  drive.pause();
  modal('وقفة', `المسافة: <b>${(drive.z/1000).toFixed(2)}</b> كم<br>الفلوس اللي كسبتها: <b>${money(drive.money)}</b> ج.م<br>حالة العربية: <b>${Math.round(drive.health)}%</b>`, [
    {t:'كمّل', cls:'primary', fn:()=>{ closeModal(); drive.resume(); }},
    {t:'إطلع من الطريق', fn:()=>endDrive()},
  ]);
}

function endDrive(){
  const earned = Math.floor(drive.money);
  state.money += earned;
  const km = drive.z/1000;
  if(!state.best[state.map] || km > state.best[state.map]) state.best[state.map] = km;
  save(state);
  drive.dispose(); drive = null;
  closeModal();
  show('home');
  modal('خلصت المشوار', `كسبت <b>${money(earned)}</b> ج.م<br>مشيت <b>${km.toFixed(2)}</b> كم`, [{t:'تمام', cls:'primary', fn:closeModal}]);
}

/* ---------- مودال ---------- */
function modal(title, body, actions){
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = body;
  const box = $('modal-actions'); box.innerHTML='';
  (actions||[]).forEach(a=>{
    const b = document.createElement('button');
    b.textContent = a.t; if(a.cls) b.className = a.cls;
    b.addEventListener('click', a.fn);
    box.appendChild(b);
  });
  $('modal').classList.remove('hidden');
}
function closeModal(){ $('modal').classList.add('hidden'); }

/* ---------- بداية ---------- */
const qp = new URLSearchParams(location.search);
if(sessionStorage.getItem('asfalt_ok') === '1'){
  $('gate').classList.add('hidden');
  if(qp.get('auto')==='1'){ startDrive(); } else { show('home'); }
} else {
  show('gate');
  setTimeout(()=>$('gate-pass').focus(), 300);
}
updateRotate();
setTimeout(updateRotate, 60);
window.__asfalt = {state, show, startDrive, enterLandscape, updateRotate, get lockState(){return lockState;}, get drive(){return drive;}, get work(){return workUI;}};
