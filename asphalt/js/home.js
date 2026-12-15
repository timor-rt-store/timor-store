// شاشة البيت — نسخة من drawHome بتاعه، بنفس الكسور والألوان
import {CARS} from './data.js';

const GOLD_L = '#F5D98B', GOLD_M = '#D4A84A', GOLD_D = '#8C6A2A';
const CREAM = '#F2E6C4';
const CLS = ['كحيان','متوسط','غني','أغنى'];
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/[0-9]/g, d=>AR[+d]);
const CCL = [0,0,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,3,1,0,0,0,0];
const SPW = [140, 161, 176, 189, 168, 180, 180, 146, 178, 183, 174, 188, 167, 198, 188, 195, 177, 176, 178, 188, 199, 180, 173, 178, 194, 102, 212, 215, 137, 168, 160, 169];
const CSP = [140,148,155,160,166,172,178,182,190,196,202,208,214,220,226,232,238,243,248,254,258,266,270,273,275,232,205,196,190,175];

export class Home {
  constructor(canvas, state, acts){
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.state = state; this.acts = acts;
    this.btns = []; this.img = null; this.atlas = null; this.ready = false;
    this.cig = false; this.finger = false; this.toast = ''; this.toastT = 0;
    Promise.all([this._load('art/garage.webp'), this._load('art/cars_atlas.webp')]).then(([g,a])=>{
      this.img = g; this.atlas = a; this.ready = true; this.resize();
    });
  }
  // ظل ناعم تحت العربية — carShadow بتاعه، سطر 4935: شفاف عند خط الأرضية لغامق 0x660B0B0D تحت بـ w*0.26
  _carShadow(cx, by, w){
    if(by >= this.H*0.995) return;
    const c = this.ctx, rb = Math.min(this.H, by + w*0.26);
    const g = c.createLinearGradient(0, by, 0, rb);
    g.addColorStop(0,'rgba(11,11,13,0)'); g.addColorStop(1,'rgba(11,11,13,0.4)');
    c.fillStyle = g; c.fillRect(cx - w*0.62, by, cx + w*0.62 - (cx - w*0.62), rb - by);
  }
  _load(src){ return new Promise(res=>{ const i = new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src=src; }); }
  resize(){
    const dpr = Math.min(devicePixelRatio||1, 2);
    this.W = innerWidth; this.H = innerHeight;
    this.cv.width = Math.round(this.W*dpr); this.cv.height = Math.round(this.H*dpr);
    this.cv.style.width = this.W+'px'; this.cv.style.height = this.H+'px';
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.draw();
  }
  _txt(s,x,y,size,col,align){
    const c = this.ctx;
    c.font = `700 ${size}px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Kufi Arabic",Tahoma,sans-serif`;
    c.textAlign = align||'center'; c.textBaseline='alphabetic'; c.fillStyle = col; c.fillText(s,x,y);
  }
  _rr(l,t,r,b,rad){ const c=this.ctx; c.beginPath(); c.moveTo(l+rad,t); c.arcTo(r,t,r,t+rad,rad); c.arcTo(r,b,r-rad,b,rad); c.arcTo(l,b,l,b-rad,rad); c.arcTo(l,t,l+rad,t,rad); c.closePath(); }
  _gbtn(id,l,t,r,b,gold,text,size){
    const c=this.ctx, h=b-t;
    c.save();
    if(gold){ const g2=c.createLinearGradient(0,t,0,b); g2.addColorStop(0,'#F4D888'); g2.addColorStop(1,'#C8963A'); c.fillStyle=g2; }
    else c.fillStyle='rgba(16,14,12,0.94)';
    this._rr(l,t,r,b,h*0.32); c.fill();
    c.strokeStyle = gold ? '#FFEBB0' : GOLD_M; c.lineWidth = Math.max(1,this.H*0.006); this._rr(l,t,r,b,h*0.32); c.stroke();
    c.restore();
    let sz = size; const maxw = (r-l)*0.86;
    c.font = `700 ${sz}px system-ui,sans-serif`;
    while(c.measureText(text).width > maxw && sz > this.H*0.014){ sz*=0.92; c.font=`700 ${sz}px system-ui,sans-serif`; }
    this._txt(text,(l+r)/2,(t+b)/2+sz*0.35,sz, gold?'#2A1E08':GOLD_M);
    this.btns.push({id,l,t,r,b});
  }
  _rbtn(id,l,t,r,b,fill,stroke,text,tc,size){
    const c=this.ctx, h=b-t;
    c.fillStyle=fill; this._rr(l,t,r,b,Math.min(h*0.42,h*0.42)); c.fill();
    c.strokeStyle=stroke; c.lineWidth=Math.max(1,this.H*0.0035); this._rr(l,t,r,b,Math.min(h*0.42,h*0.42)); c.stroke();
    let sz=size; c.font=`700 ${sz}px system-ui,sans-serif`;
    while(c.measureText(text).width > (r-l)*0.88 && sz>this.H*0.012){ sz*=0.92; c.font=`700 ${sz}px system-ui,sans-serif`; }
    this._txt(text,(l+r)/2,(t+b)/2+sz*0.35,sz,tc);
    this.btns.push({id,l,t,r,b});
  }
  _coinIcon(cx,cy,r){
    const c=this.ctx;
    c.beginPath(); c.arc(cx,cy,r,0,7); c.fillStyle='#E8B93C'; c.fill();
    c.beginPath(); c.arc(cx,cy,r*0.72,0,7); c.fillStyle='#F7D873'; c.fill();
    c.strokeStyle='#A67C1A'; c.lineWidth=Math.max(1,r*0.12); c.beginPath(); c.arc(cx,cy,r*0.72,0,7); c.stroke();
  }
  _coinPill(l,t,r,b){
    const c=this.ctx, h=b-t;
    c.fillStyle='rgba(16,14,12,0.88)'; this._rr(l,t,r,b,h/2); c.fill();
    c.strokeStyle='#8A8A8A'; c.lineWidth=2.5; this._rr(l,t,r,b,h/2); c.stroke();
    this._coinIcon(l+h*0.40,(t+b)/2,h*0.28);
    const s = String(Math.floor(this.state.money));
    let sz = h*0.42; c.font=`700 ${sz}px system-ui,sans-serif`;
    while(c.measureText(s).width > (r-h*0.12)-(l+h*0.78) && sz>h*0.24){ sz*=0.94; c.font=`700 ${sz}px system-ui,sans-serif`; }
    this._txt(s, r-h*0.35, (t+b)/2+sz*0.36, sz, '#FFFFFF', 'right');
  }
  _musicBtn(id,l,t,r,b){
    const c=this.ctx, h=b-t;
    c.fillStyle='rgba(16,14,12,0.88)'; this._rr(l,t,r,b,h/2); c.fill();
    c.strokeStyle='#D4A84A'; c.lineWidth=2.5; this._rr(l,t,r,b,h/2); c.stroke();
    const nx=l+h*0.55, ny=t+h*0.62;
    c.fillStyle=GOLD_L; c.beginPath(); c.ellipse(nx-h*0.02,ny+h*0.02,h*0.13,h*0.10,0,0,7); c.fill();
    c.fillRect(nx+h*0.06,t+h*0.18,h*0.04,ny-t-h*0.18);
    this._txt('اغاني', r-h*0.12, (t+b)/2+h*0.12, h*0.34, GOLD_M, 'right');
    this.btns.push({id,l,t,r,b});
  }
  draw(){
    if(!this.ready) return;
    const c=this.ctx, W=this.W, H=this.H, st=this.state;
    this.btns = [];
    // الخلفية: صورته، مقصوصة على مقاس الشاشة
    if(this.img){
      const ir=this.img.width/this.img.height, sr=W/H;
      let dw=W, dh=H;
      if(ir>sr) dw=H*ir; else dh=W/ir;
      c.drawImage(this.img,(W-dw)/2,(H-dh)/2,dw,dh);
    } else { c.fillStyle='#0b0b0d'; c.fillRect(0,0,W,H); }

    this._coinPill(W*0.02,H*0.03,W*0.27,H*0.14);
    this._musicBtn(4,W*0.76,H*0.03,W*0.98,H*0.14);
    this._rbtn(66,W*0.775,H*0.155,W*0.965,H*0.212, this.cig?'#3CDC6A':'#F2EBD4','#D4A84A',
               this.cig?'سيجارة: شغالة':'سيجارة: مقفولة', GOLD_M, H*0.026);
    this._rbtn(67,W*0.775,H*0.222,W*0.965,H*0.279, this.finger?'#3CDC6A':'#F2EBD4','#D4A84A',
               this.finger?'إشارة: شغالة':'إشارة: مقفولة', GOLD_M, H*0.026);

    this._txt('عَ أسفلت', W*0.5, H*0.158, H*0.082, GOLD_L);
    const car = CARS.find(x=>x.id===st.selected) || CARS[0];
    const idx = CARS.indexOf(car);
    this._txt('عربية ' + ar(idx+1), W*0.5, H*0.228, H*0.052, '#FFFFFF');
    const spd = Math.round(CSP[idx] || 160);
    this._txt(`${CLS[CCL[idx]]}  •  ${ar(spd)} كم/س  •  LV ${ar(0)}`, W*0.5, H*0.272, H*0.034, GOLD_M);

    // الظل الأول (بتاعه)، وبعده العربية — كاوتشها على خط الأرضية H*0.775 زي المجسم
    const by = H*0.775, cwid = H*0.55;
    this._carShadow(W*0.5, by, cwid);
    // drawAtlasCell بتاعه (سطر 3981): الخلية بتتكبر بحيث جسم العربية يطلع بعرض w،
    // والمستطيل من by - dhc*0.88 لـ by + dhc*0.12. عرض جسم العربية لكل صف من جدول SPW
    if(this.atlas && idx < 25){
      const CW = this.atlas.width/14, CH = this.atlas.height/32;
      const ar = Math.min(24, idx);
      const dwc = cwid*CW/Math.max(1, SPW[ar]), dhc = dwc*CH/CW;
      c.drawImage(this.atlas, 2*CW, ar*CH, CW, CH, W*0.5-dwc/2, by-dhc*0.88, dwc, dhc);
    }

    // شريط «كل الجراج الجديد»
    c.fillStyle='rgba(11,11,13,0.80)'; this._rr(W*0.345,H*0.790,W*0.655,H*0.844,H*0.027); c.fill();
    c.strokeStyle=GOLD_L; c.lineWidth=Math.max(1,H*0.004); this._rr(W*0.345,H*0.790,W*0.655,H*0.844,H*0.027); c.stroke();
    this._txt('كل الجراج الجديد', W*0.5, H*0.828, H*0.032, GOLD_L);

    this._gbtn(1, W*0.045,H*0.850,W*0.315,H*0.944, true, 'المتجر', H*0.052);
    this._gbtn(2, W*0.355,H*0.840,W*0.645,H*0.954, true, 'بدء جيم', H*0.060);
    this._gbtn(3, W*0.685,H*0.850,W*0.955,H*0.944, true, 'ورشة التعديل', H*0.048);

    if(this.toastT>0){ this._txt(this.toast, W*0.5, H*0.62, H*0.036, '#FFD166'); }
  }
  tap(x,y){
    for(let i=this.btns.length-1;i>=0;i--){
      const b=this.btns[i];
      if(x>=b.l && x<=b.r && y>=b.t && y<=b.b){ this._act(b.id); return true; }
    }
    return false;
  }
  _act(id){
    if(id===66){ this.cig=!this.cig; this.toast=this.cig?'السواق بيشرب':'شيلنا السيجارة'; this.toastT=1.6; this.draw(); return; }
    if(id===67){ this.finger=!this.finger; this.toast=this.finger?'إشارة الإيد شغالة':'إشارة الإيد مقفولة'; this.toastT=1.6; this.draw(); return; }
    this.acts(id);
  }
}
