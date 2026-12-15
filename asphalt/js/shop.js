// شاشة المتجر — نسخة من drawShop بتاعه (سطر 5030) بنفس الكسور والجداول
import {CARS} from './data.js';

const GOLD_L = '#F5D98B', GOLD_M = '#D4A84A';
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/[0-9]/g, d=>AR[+d]);
const CLS = ['كحيان', 'متوسط', 'غني', 'أغنى'];
const FL = ['الكل', 'كحيان', 'متوسط', 'غني', 'أغنى'];
const CCL = [0,0,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,3,1,0,0,0,0];
const CPR = [3000,4000,5000,7000,9000,12000,15000,20000,26000,34000,44000,58000,76000,100000,130000,170000,220000,290000,380000,500000,650000,1100000,1450000,1900000,2500000,240000,90000,60000,75000,45000];
const CSP = [140,148,155,160,166,172,178,184,190,196,202,208,214,220,226,232,238,243,248,254,258,266,270,273,275,232,205,196,190,175];
const CST = [3,3,4,4,4,5,5,5,5,6,6,6,6,6,7,7,7,7,8,8,8,9,9,9,10,7,6,5,5,4];
const CDU = [95,100,105,110,115,120,125,130,135,140,145,150,155,160,165,170,175,180,185,190,195,205,210,215,220,185,165,150,140,130];
const SPW = [140,161,176,189,168,180,180,146,178,183,174,188,167,198,188,195,177,176,178,188,199,180,173,178,194,102,212,215,137,168,160,169];
const NC = 30;

function pk(n){
  if(n < 1000) return '' + n;
  if(n < 1000000){
    const k = Math.floor(n/1000), r = Math.floor((n%1000)/100);
    if(r === 0) return k + 'k';
    if(r % 10 === 0) return k + '.' + (r/10) + 'k';
    return k + '.' + r + 'k';
  }
  const m = Math.floor(n/1000000), r = Math.floor((n%1000000)/10000);
  return r === 0 ? m + 'm' : m + '.' + r + 'm';
}

export class Shop {
  constructor(canvas, state, acts){
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.state = state; this.acts = acts;
    this.btns = []; this.img = null; this.atlas = null; this.ready = false;
    this.filter = -1; this.idx = 0; this.scroll = 0; this.toastS = ''; this.toastT = 0;
    Promise.all([this._load('art/garage.webp'), this._load('art/cars_atlas.webp')]).then(([g,a])=>{
      this.img = g; this.atlas = a; this.ready = true;
      const sel = CARS.findIndex(c=>c.id === state.selected);
      this.idx = sel >= 0 ? sel : 0;
      this.resize();
    });
  }
  _load(src){ return new Promise(res=>{ const i = new Image(); i.onload = ()=>res(i); i.onerror = ()=>res(null); i.src = src; }); }
  resize(){
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.W = innerWidth; this.H = innerHeight;
    this.cv.width = Math.round(this.W*dpr); this.cv.height = Math.round(this.H*dpr);
    this.cv.style.width = this.W+'px'; this.cv.style.height = this.H+'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }
  own(i){ return (this.state.owned || []).indexOf(CARS[i].id) >= 0; }
  cheapestUnowned(){ for(let k=0;k<NC;k++) if(!this.own(k)) return k; return -1; }
  firstDisc(i){ return !this.own(i) && i === this.cheapestUnowned(); }
  priceOf(i){ return this.firstDisc(i) ? Math.floor(CPR[i]*0.7) : CPR[i]; }
  get coins(){ return this.state.money || 0; }

  _font(size){ this.ctx.font = `700 ${size}px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Kufi Arabic",Tahoma,sans-serif`; }
  _txt(s, x, y, size, col, align){
    const c = this.ctx;
    this._font(size); c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(0,0,0,0.667)'; c.fillText(s, x + size*0.05, y + size*0.05);
    c.fillStyle = col; c.fillText(s, x, y);
  }
  _txtN(s, x, y, size, col, align){
    const c = this.ctx;
    if(col === '#FFFFFF') col = '#F6E7C2';
    this._font(size); c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = col; c.fillText(s, x, y);
  }
  _fit(s, x, y, size, col, align, maxW){
    const c = this.ctx;
    let sz = size; this._font(sz);
    while(c.measureText(s).width > maxW && sz > size*0.5){ sz *= 0.94; this._font(sz); }
    if(col === '#FFFFFF') col = '#F6E7C2';
    c.textAlign = align || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y);
  }
  _rr(l, t, r, b, rad){
    const c = this.ctx;
    c.beginPath(); c.moveTo(l+rad, t); c.arcTo(r, t, r, t+rad, rad); c.arcTo(r, b, r-rad, b, rad);
    c.arcTo(l, b, l, b-rad, rad); c.arcTo(l, t, l+rad, t, rad); c.closePath();
  }
  _gbtn(id, l, t, r, b, gold, text, size){
    const c = this.ctx, h = b-t;
    c.save();
    if(gold){ const g = c.createLinearGradient(0, t, 0, b); g.addColorStop(0, '#F4D888'); g.addColorStop(1, '#C8963A'); c.fillStyle = g; }
    else c.fillStyle = 'rgba(16,14,12,0.94)';
    this._rr(l, t, r, b, h*0.32); c.fill();
    c.strokeStyle = gold ? '#FFEBB0' : GOLD_M; c.lineWidth = Math.max(1, this.H*0.006);
    this._rr(l, t, r, b, h*0.32); c.stroke();
    c.restore();
    let sz = size; this._font(sz);
    while(c.measureText(text).width > (r-l)*0.86 && sz > this.H*0.014){ sz *= 0.92; this._font(sz); }
    this._txt(text, (l+r)/2, (t+b)/2 + sz*0.35, sz, gold ? '#2A1E08' : GOLD_M);
    this.btns.push({id, l, t, r, b});
  }
  _rbtn(id, l, t, r, b, fill, stroke, text, tc, size){
    const c = this.ctx, h = b-t;
    c.fillStyle = fill; this._rr(l, t, r, b, h*0.42); c.fill();
    c.strokeStyle = stroke; c.lineWidth = Math.max(1, this.H*0.0035);
    this._rr(l, t, r, b, h*0.42); c.stroke();
    this._fit(text, (l+r)/2, (t+b)/2 + size*0.35, size, tc, 'center', (r-l)*0.88);
    this.btns.push({id, l, t, r, b});
  }
  _coin(cx, cy, r){
    const c = this.ctx;
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = '#E8B93C'; c.fill();
    c.beginPath(); c.arc(cx, cy, r*0.72, 0, 7); c.fillStyle = '#F7D873'; c.fill();
    c.strokeStyle = '#A67C1A'; c.lineWidth = Math.max(1, r*0.12);
    c.beginPath(); c.arc(cx, cy, r*0.72, 0, 7); c.stroke();
  }
  _coinPill(l, t, r, b){
    const c = this.ctx, h = b-t;
    c.fillStyle = 'rgba(16,14,12,0.88)'; this._rr(l, t, r, b, h/2); c.fill();
    c.strokeStyle = '#8A8A8A'; c.lineWidth = 2.5; this._rr(l, t, r, b, h/2); c.stroke();
    this._coin(l + h*0.40, (t+b)/2, h*0.28);
    const s = String(Math.floor(this.coins));
    let sz = h*0.42; this._font(sz);
    while(c.measureText(s).width > (r-h*0.12)-(l+h*0.78) && sz > h*0.24){ sz *= 0.94; this._font(sz); }
    this._txt(s, r - h*0.35, (t+b)/2 + sz*0.36, sz, '#FFFFFF', 'right');
  }
  _music(id, l, t, r, b){
    const c = this.ctx, h = b-t;
    c.fillStyle = 'rgba(16,14,12,0.88)'; this._rr(l, t, r, b, h/2); c.fill();
    c.strokeStyle = GOLD_M; c.lineWidth = 2.5; this._rr(l, t, r, b, h/2); c.stroke();
    const nx = l + h*0.55, ny = t + h*0.62;
    c.fillStyle = GOLD_L; c.beginPath(); c.ellipse(nx-h*0.02, ny+h*0.02, h*0.13, h*0.10, 0, 0, 7); c.fill();
    c.fillRect(nx+h*0.06, t+h*0.18, h*0.04, ny-t-h*0.18);
    this._txt('اغاني', r-h*0.12, (t+b)/2+h*0.12, h*0.34, GOLD_M, 'right');
    this.btns.push({id, l, t, r, b});
  }
  _shadow(cx, by, w){
    const c = this.ctx, H = this.H;
    if(by >= H*0.995) return;
    const rb = Math.min(H, by + w*0.26);
    const g = c.createLinearGradient(0, by, 0, rb);
    g.addColorStop(0, 'rgba(11,11,13,0)'); g.addColorStop(1, 'rgba(11,11,13,0.4)');
    c.fillStyle = g; c.fillRect(cx - w*0.62, by, w*1.24, rb - by);
  }
  // drawAtlasCell: الخلية بتتكبر بحيث جسم العربية = w، والمستطيل by-dhc*0.88 .. by+dhc*0.12
  _carSprite(i, cx, by, w){
    const c = this.ctx;
    if(!this.atlas || i >= 25) return;
    const CW = this.atlas.width/14, CH = this.atlas.height/32;
    const dwc = w*CW/Math.max(1, SPW[i]), dhc = dwc*CH/CW;
    c.drawImage(this.atlas, 2*CW, i*CH, CW, CH, cx-dwc/2, by-dhc*0.88, dwc, dhc);
  }
  _carFit(i, l, t, r, b){
    const c = this.ctx;
    if(!this.atlas || i >= 25) return;
    const CW = this.atlas.width/14, CH = this.atlas.height/32;
    const s = Math.min((r-l)/CW, (b-t)/CH);
    const dw = CW*s, dh = CH*s;
    c.drawImage(this.atlas, 2*CW, i*CH, CW, CH, l + ((r-l)-dw)/2, t + ((b-t)-dh)/2, dw, dh);
  }
  _stats(i, cl, cr, y0, gap){
    const c = this.ctx, H = this.H;
    const lb = ['السرعة', 'الثبات', 'التحمل'];
    const upg = (this.state.upg && this.state.upg[i]) || 0;
    const vv = [CSP[i]*(1 + 0.085*upg), CST[i], CDU[i]], mx = [300, 10, 230];
    for(let k = 0; k < 3; k++){
      const y = y0 + gap*k;
      this._txtN(lb[k], cr, y + H*0.012, H*0.04, GOLD_M, 'right');
      c.fillStyle = '#3A3026';
      this._rr(cl + (cr-cl)*0.2, y - H*0.012, cr - (cr-cl)*0.36, y + H*0.012, 6); c.fill();
      const l2 = cl + (cr-cl)*0.2, r2 = l2 + (cr - (cr-cl)*0.36 - l2)*Math.min(1, vv[k]/mx[k]);
      const g = c.createLinearGradient(0, y - H*0.012, 0, y + H*0.012);
      g.addColorStop(0, GOLD_L); g.addColorStop(1, '#8C6A2A');
      c.fillStyle = g; this._rr(l2, y - H*0.012, r2, y + H*0.012, 6); c.fill();
      this._txtN('' + Math.floor(vv[k]), cl + (cr-cl)*0.02, y + H*0.012, H*0.036, GOLD_M, 'left');
    }
  }

  draw(){
    if(!this.ready) return;
    const c = this.ctx, W = this.W, H = this.H;
    this.btns = [];
    if(this.img){
      const ir = this.img.width/this.img.height, sr = W/H;
      let dw = W, dh = H;
      if(ir > sr) dw = H*ir; else dh = W/ir;
      c.drawImage(this.img, (W-dw)/2, (H-dh)/2, dw, dh);
    } else { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, H); }

    this._coinPill(W*0.045, H*0.03, W*0.2, H*0.12);
    this._music(4, W*0.215, H*0.03, W*0.37, H*0.12);
    c.fillStyle = 'rgba(26,21,18,0.94)'; this._rr(W*0.385, H*0.03, W*0.645, H*0.13, H*0.05); c.fill();
    c.fillStyle = '#2A2016'; this._rr(W*0.39, H*0.04, W*0.64, H*0.12, H*0.04); c.fill();
    this._txtN('العربيات', W*0.515, H*0.095, H*0.045, GOLD_M);
    this._fit('المتجر', W*0.80, H*0.095, H*0.065, '#FFD83A', 'center', W*0.13);
    this._rbtn(5, W*0.87, H*0.03, W*0.98, H*0.14, '#101010', '#FFFFFF', 'رجوع', '#FFFFFF', H*0.045);

    // فلاتر الفئات
    for(let k = 0; k < 5; k++){
      let cnt = 0, tt = 0;
      for(let i = 0; i < NC; i++) if(k === 0 || CCL[i] === k-1){ tt++; if(this.own(i)) cnt++; }
      const cr2 = W*0.69 - k*W*0.115, cl2 = cr2 - W*0.105;
      const on = this.filter === k-1;
      this._rbtn(30+k, cl2, H*0.19, cr2, H*0.27, on ? '#FFD83A' : '#F2EBD4', GOLD_M,
                 FL[k] + ' ' + cnt + '/' + tt, GOLD_M, H*0.034);
    }
    // قائمة العربيات بعد الفلتر
    const lst = [];
    for(let i = 0; i < NC; i++) if(this.filter < 0 || CCL[i] === this.filter) lst.push(i);
    if(lst.indexOf(this.idx) < 0 && lst.length) this.idx = lst[0];
    const i = this.idx;

    this._shadow(W*0.43, H*0.74, H*0.50);
    this._carSprite(i, W*0.43, H*0.74, H*0.50);

    // أسهم
    c.beginPath(); c.arc(W*0.29, H*0.58, H*0.05, 0, 7); c.fillStyle = '#EBCE86'; c.fill();
    this._txtN('›', W*0.29, H*0.62, H*0.08, '#2E2008');
    this.btns.push({id: 20, l: W*0.25, t: H*0.5, r: W*0.33, b: H*0.68});
    c.beginPath(); c.arc(W*0.57, H*0.58, H*0.05, 0, 7); c.fillStyle = '#EBCE86'; c.fill();
    this._txtN('‹', W*0.57, H*0.62, H*0.08, '#2E2008');
    this.btns.push({id: 21, l: W*0.53, t: H*0.5, r: W*0.61, b: H*0.68});

    // بانل التفاصيل
    const cl = W*0.71, cr = W*0.968, ct = H*0.17, cb = H*0.74;
    c.fillStyle = 'rgba(28,23,18,0.94)'; this._rr(cl, ct, cr, cb, H*0.03); c.fill();
    c.strokeStyle = GOLD_M; c.lineWidth = H*0.01; this._rr(cl, ct, cr, cb, H*0.03); c.stroke();
    this._fit('عربية ' + ar(i+1), cr - W*0.012, ct + H*0.085, H*0.058, GOLD_M, 'right', (cr-cl)*0.93);
    c.fillStyle = GOLD_M; this._rr(cr - W*0.085, ct + H*0.115, cr - W*0.012, ct + H*0.175, H*0.03); c.fill();
    this._txtN(CLS[CCL[i]], cr - W*0.0485, ct + H*0.157, H*0.036, '#FFFFFF');
    if(i === 0 || this.firstDisc(i)){
      const dl = i === 0 ? 'مجانية الأولى' : 'أول عربية · خصم ٣٠٪';
      c.fillStyle = '#DCD6C4'; this._rr(cl + W*0.012, ct + H*0.115, cr - W*0.095, ct + H*0.175, H*0.03); c.fill();
      this._fit(dl, (cl + W*0.012 + cr - W*0.095)/2, ct + H*0.157, H*0.030, GOLD_M, 'center', (cr - W*0.107 - cl)*0.88);
    }
    this._stats(i, cl + W*0.01, cr - W*0.012, ct + H*0.26, H*0.075);
    this._txtN('رقم العربية: ' + (i+1), (cl+cr)/2, ct + H*0.52, H*0.036, GOLD_M);

    // زرار الشراء
    const pr = this.priceOf(i), ow = this.own(i);
    const bf = ow ? (CARS[i].id === this.state.selected ? '#BDBDBD' : '#4DA8FF') : (this.coins >= pr ? '#3CDC6A' : '#E05A4A');
    const bad = bf === '#E05A4A';
    c.save();
    const gb = c.createLinearGradient(0, H*0.78, 0, H*0.94);
    gb.addColorStop(0, bad ? '#F0B0A0' : '#FFF0BE'); gb.addColorStop(1, bad ? '#9A3226' : '#C9922F');
    c.fillStyle = gb; this._rr(cl, H*0.78, cr, H*0.94, H*0.05); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.333)'; this._rr(cl + W*0.01, H*0.792, cr - W*0.01, H*0.83, H*0.03); c.fill();
    c.strokeStyle = '#FFF3C8'; c.lineWidth = H*0.008; this._rr(cl, H*0.78, cr, H*0.94, H*0.05); c.stroke();
    c.restore();
    const bcx = (cl + cr)/2;
    if(ow){
      this._txtN(CARS[i].id === this.state.selected ? 'مختارة ✓' : 'اختيارها', bcx, H*0.885, H*0.052, '#2E2008');
    } else {
      this._txtN('اشتريها', bcx, H*0.838, H*0.040, '#2E2008');
      const ps = pk(pr), olds = this.firstDisc(i) ? pk(CPR[i]) : null;
      this._font(H*0.044); const pw = c.measureText(ps).width;
      let oldw = 0;
      if(olds){ this._font(H*0.028); oldw = c.measureText(olds).width + H*0.014; }
      const cwid = H*0.036, total = cwid + H*0.012 + pw + oldw, sx0 = bcx - total/2;
      this._coin(sx0 + cwid/2, H*0.898, cwid/2);
      this._txtN(ps, sx0 + cwid + H*0.012, H*0.912, H*0.044, '#2E2008', 'left');
      if(olds){
        const ox = sx0 + cwid + H*0.012 + pw + H*0.010;
        this._txtN(olds, ox, H*0.906, H*0.028, '#6A3A3A', 'left');
        this._font(H*0.028); const ow2 = c.measureText(olds).width;
        c.strokeStyle = '#6A3A3A'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(ox, H*0.899); c.lineTo(ox + ow2, H*0.899); c.stroke();
      }
    }
    this.btns.push({id: 22, l: cl, t: H*0.78, r: cr, b: H*0.94});

    // شريط الصور تحت
    const sl = W*0.05, sr = W*0.69, st = H*0.77, sb = H*0.96, cw = W*0.098, gp = W*0.012;
    const tw = lst.length*(cw + gp);
    this.scroll = Math.max(0, Math.min(this.scroll, Math.max(0, tw - (sr - sl))));
    c.save();
    c.beginPath(); c.rect(sl, st, sr-sl, sb-st); c.clip();
    for(let k = 0; k < lst.length; k++){
      const idx = lst[k], x = sl + k*(cw + gp) - this.scroll;
      if(x + cw < sl || x > sr) continue;
      const on = idx === this.idx;
      c.fillStyle = on ? '#FFD83A' : '#F0E2B4';
      this._rr(x, st + H*0.03, x + cw, sb, H*0.025); c.fill();
      c.strokeStyle = '#B89A50'; c.lineWidth = 3; this._rr(x, st + H*0.03, x + cw, sb, H*0.025); c.stroke();
      this._carFit(idx, x + cw*0.08, st + H*0.04, x + cw*0.92, st + H*0.125);
      this._txtN('' + (idx+1), x + cw*0.12, st + H*0.075, H*0.03, GOLD_M, 'left');
      if(this.own(idx)){
        this._txtN(CARS[idx].id === this.state.selected ? '✓ مختارة' : 'مملوكة', x + cw/2, sb - H*0.025, H*0.03, '#1A7A2A');
      } else {
        this._coin(x + cw*0.22, sb - H*0.032, H*0.022);
        this._txtN(pk(this.priceOf(idx)), x + cw*0.9, sb - H*0.022, H*0.03, GOLD_M, 'right');
      }
      this.btns.push({id: 100+idx, l: Math.max(x, sl), t: st, r: Math.min(x+cw, sr), b: sb});
    }
    c.restore();

    if(this.toastT > 0) this._txt(this.toastS, W*0.43, H*0.45, H*0.045, '#FFD166');
  }

  tap(x, y){
    for(let i = this.btns.length-1; i >= 0; i--){
      const b = this.btns[i];
      if(x >= b.l && x <= b.r && y >= b.t && y <= b.b){ this._act(b.id); return true; }
    }
    return false;
  }
  _act(id){
    const lst = [];
    for(let i = 0; i < NC; i++) if(this.filter < 0 || CCL[i] === this.filter) lst.push(i);
    if(id === 20 || id === 21){
      const cur = Math.max(0, lst.indexOf(this.idx));
      const nxt = id === 20 ? (cur + lst.length - 1) % lst.length : (cur + 1) % lst.length;
      this.idx = lst[nxt];
    } else if(id === 22){
      const i = this.idx;
      if(this.own(i)){
        this.state.selected = CARS[i].id;
        this.acts('select', CARS[i].id);
        this.toastS = 'اتختارت ✓'; this.toastT = 2.4;
      } else {
        const pr = this.priceOf(i);
        if(this.coins >= pr){
          this.state.money -= pr;
          this.state.owned = (this.state.owned || []).concat([CARS[i].id]);
          this.state.selected = CARS[i].id;
          this.acts('buy', CARS[i].id);
          this.toastS = 'مبروك! اشتريت عربية ' + ar(i+1); this.toastT = 2.4;
        } else { this.toastS = 'فلوسك مش كفاية'; this.toastT = 2.4; }
      }
    } else if(id >= 30 && id <= 34){ this.filter = id - 31; this.scroll = 0; }
    else if(id >= 100){ this.idx = id - 100; }
    else if(id === 5){ this.acts('back'); return; }
    else if(id === 4){ this.acts('music'); return; }
    this.draw();
  }
}
