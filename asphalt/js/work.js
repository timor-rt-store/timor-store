// ورشة التعديل — نسخة من drawWork بتاعه (سطر 5095): النمرة / اللون / شد العربية
import {CARS} from './data.js';

const GOLD_L = '#F5D98B', GOLD_M = '#D4A84A';
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/[0-9]/g, d=>AR[+d]);
const CCL = [0,0,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,3,1,0,0,0,0];
const CSP = [140,148,155,160,166,172,178,184,190,196,202,208,214,220,226,232,238,243,248,254,258,266,270,273,275,232,205,196,190,175];
const CST = [3,3,4,4,4,5,5,5,5,6,6,6,6,6,7,7,7,7,8,8,8,9,9,9,10,7,6,5,5,4];
const CDU = [95,100,105,110,115,120,125,130,135,140,145,150,155,160,165,170,175,180,185,190,195,205,210,215,220,185,165,150,140,130];
const SPW = [140,161,176,189,168,180,180,146,178,183,174,188,167,198,188,195,177,176,178,188,199,180,173,178,194,102,212,215,137,168,160,169];
const PAL6 = ['#8E1116','#14335F','#B08420','#14512D','#9AA0A6','#2C3340'];
const PAL6N = ['أحمر','أزرق','أصفر','أخضر','فضي','أسود'];
const TB = ['النمرة','اللون','شد العربية'];

function hsvHex(h, s2, v){
  const i = Math.floor(h*6), f = h*6 - i;
  const p2 = v*(1-s2), q = v*(1-f*s2), t2 = v*(1-(1-f)*s2);
  let r, g, b;
  switch(i % 6){
    case 0: r=v; g=t2; b=p2; break;
    case 1: r=q; g=v; b=p2; break;
    case 2: r=p2; g=v; b=t2; break;
    case 3: r=p2; g=q; b=v; break;
    case 4: r=t2; g=p2; b=v; break;
    default: r=v; g=p2; b=q;
  }
  const to = x => Math.round(x*255).toString(16).padStart(2, '0');
  return '#' + to(r) + to(g) + to(b);
}

export class Work {
  constructor(canvas, state, acts){
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.state = state; this.acts = acts;
    this.btns = []; this.img = null; this.atlas = null; this.ready = false;
    this.tab = 0; this.toastS = ''; this.toastT = 0; this.picker = false; this.pkx = 0.5; this.pky = 0.5;
    this.tintCache = {};
    Promise.all([this._load('art/garage.webp'), this._load('art/cars_atlas.webp')]).then(([g,a])=>{
      this.img = g; this.atlas = a; this.ready = true; this.resize();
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
  get idx(){
    const i = CARS.findIndex(c=>c.id === this.state.selected);
    return i < 0 ? 0 : i;
  }
  get coins(){ return this.state.money || 0; }
  get upg(){ return (this.state.upg && this.state.upg[this.idx]) || 0; }
  get paint(){ return (this.state.paint && this.state.paint[CARS[this.idx].id]) || 0; }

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
  _rbtn(id, l, t, r, b, fill, stroke, text, tc, size){
    const c = this.ctx, h = b-t;
    c.fillStyle = fill; this._rr(l, t, r, b, h*0.42); c.fill();
    c.strokeStyle = stroke; c.lineWidth = Math.max(1, this.H*0.0035);
    this._rr(l, t, r, b, h*0.42); c.stroke();
    this._fit(text, (l+r)/2, (t+b)/2 + size*0.35, size, tc, 'center', (r-l)*0.88);
    this.btns.push({id, l, t, r, b});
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
    this._fit(text, (l+r)/2, (t+b)/2 + size*0.35, size, gold ? '#2A1E08' : GOLD_M, 'center', (r-l)*0.86);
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
  // ماسك البودي + التلوين (بند ١٢ في كوده): كتل أبيض متصلة، استبعاد الكاوتش، ضرب RGB في اللون
  _tinted(i, colour){
    const key = i + '|' + colour;
    if(this.tintCache[key]) return this.tintCache[key];
    const CW = this.atlas.width/14, CH = this.atlas.height/32;
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    const x = cv.getContext('2d', {willReadFrequently:true});
    x.drawImage(this.atlas, 2*CW, i*CH, CW, CH, 0, 0, CW, CH);
    if(colour){
      const im = x.getImageData(0, 0, CW, CH), d = im.data;
      const tr = (colour >> 16) & 255, tg = (colour >> 8) & 255, tb = colour & 255;
      const mask = new Uint8Array(CW*CH);
      let opTop = CH, opBot = -1;
      for(let p = 0; p < CW*CH; p++){
        const o = p*4;
        if(d[o+3] >= 60){ const yy = Math.floor(p/CW); if(yy < opTop) opTop = yy; if(yy > opBot) opBot = yy; }
      }
      const oh = Math.max(1, opBot - opTop + 1);
      for(let p = 0; p < CW*CH; p++){
        const o = p*4, r = d[o], g = d[o+1], b = d[o+2], a = d[o+3];
        if(a >= 60 && Math.min(r,g,b) > 150 && Math.max(r,g,b) - Math.min(r,g,b) < 40) mask[p] = 1;
      }
      const seen = new Uint8Array(CW*CH), keep = new Uint8Array(CW*CH);
      let body = 0;
      for(let p = 0; p < CW*CH; p++){
        if(!mask[p] || seen[p]) continue;
        const st = [p], blobs = [];
        seen[p] = 1;
        while(st.length){
          const q = st.pop(); blobs.push(q);
          const qx = q % CW, qy = (q - qx)/CW;
          for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){
            const nx = qx+dx, ny = qy+dy;
            if(nx < 0 || ny < 0 || nx >= CW || ny >= CH) continue;
            const nq = ny*CW + nx;
            if(mask[nq] && !seen[nq]){ seen[nq] = 1; st.push(nq); }
          }
        }
        if(blobs.length < 12) continue;
        let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
        for(const q of blobs){ const qx = q % CW, qy = (q - qx)/CW;
          if(qx < x0) x0 = qx; if(qx > x1) x1 = qx; if(qy < y0) y0 = qy; if(qy > y1) y1 = qy; }
        const bw = x1-x0+1, bh = y1-y0+1, yc = (y0+y1)/2;
        if(bw <= 22 && bh <= 24 && ((yc - opTop)/oh) >= 0.60) continue;   // كاوتش: التلاتة مع بعض
        body += blobs.length;
        for(const q of blobs) keep[q] = 1;
      }
      if(body >= 200){
        for(let p = 0; p < CW*CH; p++){
          if(!keep[p]) continue;
          const o = p*4;
          d[o]   = Math.round(tr * d[o]   / 255);
          d[o+1] = Math.round(tg * d[o+1] / 255);
          d[o+2] = Math.round(tb * d[o+2] / 255);
        }
      }
      x.putImageData(im, 0, 0);
    }
    this.tintCache[key] = cv;
    return cv;
  }
  _carSprite(i, cx, by, w){
    const c = this.ctx;
    if(!this.atlas || i >= 25) return;
    const CW = this.atlas.width/14, CH = this.atlas.height/32;
    const dwc = w*CW/Math.max(1, SPW[i]), dhc = dwc*CH/CW;
    const src = this.paint ? this._tinted(i, this.paint) : this.atlas;
    if(this.paint) c.drawImage(src, 0, 0, CW, CH, cx-dwc/2, by-dhc*0.88, dwc, dhc);
    else c.drawImage(this.atlas, 2*CW, i*CH, CW, CH, cx-dwc/2, by-dhc*0.88, dwc, dhc);
  }
  _plate(cx, cy, w){
    const c = this.ctx, h = w*0.50, l = cx - w/2, t = cy - h/2;
    c.fillStyle = '#FBFCFD'; c.fillRect(l, t, w, h);
    c.fillStyle = '#1B4EA0'; c.fillRect(l, t, w, h*0.30);
    if(w < 44) return;
    const dd = ((this.state.plateD || '1234') + '').replace(/[^0-9]/g, '');
    const ll = (this.state.plateL || 'أ ب ج').trim();
    let s2 = h*0.34;
    this._font(s2);
    while(c.measureText(dd).width > (w*0.41)*0.90 && s2 > h*0.10){ s2 *= 0.92; this._font(s2); }
    this._txtN(dd, l + w*0.765, t + h*0.76, s2, '#111418');
    let s3 = h*0.30; this._font(s3);
    while(c.measureText(ll).width > (w*0.50)*0.92 && s3 > h*0.10){ s3 *= 0.92; this._font(s3); }
    this._txtN(ll, l + w*0.30, t + h*0.72, s3, '#111418');
  }
  _stats(cl, cr, y0, gap){
    const c = this.ctx, H = this.H, i = this.idx;
    const lb = ['السرعة','الثبات','التحمل'];
    const vv = [CSP[i]*(1 + 0.085*this.upg), CST[i], CDU[i]], mx = [300, 10, 230];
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
    if(this.picker){ this.drawPicker(); return; }
    const c = this.ctx, W = this.W, H = this.H, i = this.idx;
    this.btns = [];
    if(this.img){
      const ir = this.img.width/this.img.height, sr = W/H;
      let dw = W, dh = H;
      if(ir > sr) dw = H*ir; else dh = W/ir;
      c.drawImage(this.img, (W-dw)/2, (H-dh)/2, dw, dh);
    } else { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, H); }

    this._coinPill(W*0.045, H*0.03, W*0.2, H*0.12);
    this._music(4, W*0.215, H*0.03, W*0.37, H*0.12);
    c.fillStyle = 'rgba(26,21,18,0.94)'; this._rr(W*0.385, H*0.03, W*0.685, H*0.13, H*0.05); c.fill();
    for(let k = 0; k < 3; k++){
      const cr2 = W*0.68 - k*W*0.098, cl2 = cr2 - W*0.095;
      if(this.tab === k){ c.fillStyle = '#E8C070'; this._rr(cl2, H*0.04, cr2, H*0.12, H*0.04); c.fill(); }
      this._fit(TB[k], (cl2+cr2)/2, H*0.095, H*0.036, this.tab === k ? '#2E2008' : GOLD_M, 'center', (cr2-cl2)*0.9);
      this.btns.push({id: 50+k, l: cl2, t: H*0.04, r: cr2, b: H*0.12});
    }
    this._fit('الورشة', W*0.80, H*0.095, H*0.065, '#FFD83A', 'center', W*0.13);
    this._rbtn(5, W*0.87, H*0.03, W*0.98, H*0.14, '#101010', '#FFFFFF', 'رجوع', '#FFFFFF', H*0.045);

    this._shadow(W*0.40, H*0.80, H*0.58);
    this._carSprite(i, W*0.40, H*0.80, H*0.58);
    this._txt('عربية ' + ar(i+1), W*0.40, H*0.20, H*0.06, '#FFFFFF');

    const cl = W*0.71, cr = W*0.968, ct = H*0.17, cb = H*0.90;
    c.fillStyle = 'rgba(28,23,18,0.94)'; this._rr(cl, ct, cr, cb, H*0.03); c.fill();
    c.strokeStyle = GOLD_M; c.lineWidth = H*0.01; this._rr(cl, ct, cr, cb, H*0.03); c.stroke();

    if(this.tab === 0){
      this._txtN('نمرة العربية', cr - W*0.012, ct + H*0.09, H*0.055, GOLD_M, 'right');
      this._plate((cl+cr)/2, ct + H*0.30, (cr-cl)*0.32);
      this._txtN('اكتب الحروف والأرقام', (cl+cr)/2, ct + H*0.52, H*0.036, GOLD_M);
      this._txtN('بنفسك وركّبها على العربية', (cl+cr)/2, ct + H*0.565, H*0.036, GOLD_M);
      this._rbtn(60, cl + W*0.02, ct + H*0.62, cr - W*0.02, ct + H*0.72, '#3CDC6A', '#FFFFFF', 'تعديل النمرة', '#2E2008', H*0.05);
    } else if(this.tab === 1){
      this._txtN('لون العربيات', cr - W*0.012, ct + H*0.09, H*0.055, GOLD_M, 'right');
      c.fillStyle = '#1A1A1A'; this._rr(cl + W*0.05, ct + H*0.14, cr - W*0.05, ct + H*0.30, H*0.04); c.fill();
      c.fillStyle = this.paint ? '#' + this.paint.toString(16).padStart(6, '0') : '#2A2620';
      this._rr(cl + W*0.056, ct + H*0.147, cr - W*0.056, ct + H*0.293, H*0.035); c.fill();
      let cnm = 'اللون الحالي';
      const pi = this.paint ? PAL6.indexOf('#' + this.paint.toString(16).padStart(6, '0').toUpperCase()) : -1;
      if(pi >= 0) cnm = PAL6N[pi];
      this._txtN(cnm, (cl+cr)/2, ct + H*0.235, H*0.038, GOLD_M);
      const scw = (cr - cl - W*0.05)/3;
      for(let k = 0; k < 6; k++){
        const ccx = cl + W*0.025 + scw*(k%3) + scw/2, ccy = ct + H*0.345 + Math.floor(k/3)*H*0.115;
        const rr = Math.min(scw, H*0.105)*0.34;
        c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.arc(ccx, ccy + rr*0.12, rr*1.12, 0, 7); c.fill();
        c.fillStyle = PAL6[k]; c.beginPath(); c.arc(ccx, ccy, rr, 0, 7); c.fill();
        if(this.paint && PAL6[k] === '#' + this.paint.toString(16).padStart(6, '0').toUpperCase()){
          c.strokeStyle = '#FFF3C8'; c.lineWidth = H*0.007;
          c.beginPath(); c.arc(ccx, ccy, rr*1.22, 0, 7); c.stroke();
        }
        this._txtN(PAL6N[k], ccx, ccy + rr + H*0.035, H*0.028, GOLD_M);
        this.btns.push({id: 70+k, l: ccx - rr*1.3, t: ccy - rr*1.3, r: ccx + rr*1.3, b: ccy + rr*1.5});
      }
      this._rbtn(63, cl + W*0.02, ct + H*0.565, cr - W*0.02, ct + H*0.640, '#F2EBD4', GOLD_M, 'اللون الأصلي', GOLD_M, H*0.038);
      this._rbtn(62, cl + W*0.02, ct + H*0.660, cr - W*0.02, ct + H*0.735, '#3CDC6A', '#FFFFFF', 'لون حر', '#2E2008', H*0.038);
    } else {
      this._txtN('شد العربية', cr - W*0.012, ct + H*0.09, H*0.055, GOLD_M, 'right');
      this._stats(cl + W*0.01, cr - W*0.012, ct + H*0.15, H*0.052);
      this._txtN('المستوى ' + ar(this.upg) + ' / ' + ar(7), (cl+cr)/2, ct + H*0.335, H*0.038, GOLD_M);
      const up = 1500 + 1500*this.upg;
      if(this.upg < 7) this._rbtn(61, cl + W*0.02, ct + H*0.375, cr - W*0.02, ct + H*0.465, this.coins >= up ? '#3CDC6A' : '#E05A4A', '#FFFFFF', 'ترقية · ' + up.toLocaleString('en-US'), '#2E2008', H*0.044);
      else this._txtN('أقصى مستوى ✓', (cl+cr)/2, ct + H*0.43, H*0.042, '#1A7A2A');
    }
    if(this.toastT > 0) this._txt(this.toastS, W*0.40, H*0.45, H*0.045, '#FFD166');
  }

  // drawPicker بتاعه (سطر 5165)
  colorAt(nx, ny){
    const hue = ((60 + 300*nx) % 360) / 360;
    let s2, v;
    if(ny < 0.5){ s2 = ny/0.5; v = 1; } else { s2 = 1; v = 1 - (ny - 0.5)/0.5; }
    s2 = 0.32 + 0.68*Math.max(0, Math.min(1, s2));
    v = 0.44 + 0.51*Math.max(0, Math.min(1, v));
    s2 = Math.min(1, s2);
    const i = Math.floor(hue*6), f = hue*6 - i;
    const p2 = v*(1-s2), q = v*(1-f*s2), t2 = v*(1-(1-f)*s2);
    let r, g, b;
    switch(i % 6){
      case 0: r=v; g=t2; b=p2; break;
      case 1: r=q; g=v; b=p2; break;
      case 2: r=p2; g=v; b=t2; break;
      case 3: r=p2; g=q; b=v; break;
      case 4: r=t2; g=p2; b=v; break;
      default: r=v; g=p2; b=q;
    }
    return (Math.round(r*255) << 16) | (Math.round(g*255) << 8) | Math.round(b*255);
  }
  drawPicker(){
    const c = this.ctx, W = this.W, H = this.H;
    this.btns = [];
    const g0 = c.createLinearGradient(0, 0, 0, H);
    g0.addColorStop(0, '#2A2118'); g0.addColorStop(1, '#14100C');
    c.fillStyle = g0; c.fillRect(0, 0, W, H);
    const rg = c.createRadialGradient(W*0.5, H*0.28, 0, W*0.5, H*0.28, W*0.62);
    rg.addColorStop(0, 'rgba(255,208,138,0.15)'); rg.addColorStop(1, 'rgba(255,208,138,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);
    this._txt('لون العربيات', W*0.5, H*0.118, H*0.068, GOLD_L);

    const rl = W*0.055, rt = H*0.185, rr = W*0.615, rb = H*0.800;
    c.save();
    this._rr(rl, rt, rr, rb, H*0.045); c.clip();
    const hc = c.createLinearGradient(rl, 0, rr, 0);
    for(let k = 0; k <= 10; k++){
      const hue = ((60 + 300*k/10) % 360)/360;
      hc.addColorStop(k/10, hsvHex(hue, 1, 1));
    }
    c.fillStyle = hc; c.fillRect(rl, rt, rr-rl, rb-rt);
    const vg = c.createLinearGradient(0, rt, 0, rb);
    vg.addColorStop(0, '#FFFFFF'); vg.addColorStop(0.5, 'rgba(255,255,255,0)');
    vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, '#000000');
    c.fillStyle = vg; c.fillRect(rl, rt, rr-rl, rb-rt);
    c.restore();
    c.strokeStyle = GOLD_M; c.lineWidth = Math.max(2, H*0.006);
    this._rr(rl, rt, rr, rb, H*0.045); c.stroke();
    const mx = rl + this.pkx*(rr-rl), my = rt + this.pky*(rb-rt);
    const col = this.paint ? '#' + this.paint.toString(16).padStart(6, '0') : '#FFFFFF';
    c.fillStyle = col; c.beginPath(); c.arc(mx, my, H*0.042, 0, 7); c.fill();
    c.strokeStyle = '#15130F'; c.lineWidth = H*0.012; c.beginPath(); c.arc(mx, my, H*0.042, 0, 7); c.stroke();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = H*0.005; c.beginPath(); c.arc(mx, my, H*0.050, 0, 7); c.stroke();
    this.btns.push({id: 'pick', l: rl, t: rt, r: rr, b: rb});

    const pl = W*0.645, pr2 = W*0.945;
    const pg = c.createLinearGradient(0, rt, 0, rb);
    pg.addColorStop(0, '#1C1712'); pg.addColorStop(1, '#0B0906');
    c.fillStyle = pg; this._rr(pl, rt, pr2, rb, H*0.035); c.fill();
    c.strokeStyle = GOLD_M; c.lineWidth = Math.max(2, H*0.005);
    this._rr(pl, rt, pr2, rb, H*0.035); c.stroke();
    const i = this.idx;
    const w2 = (pr2 - pl)*0.76;
    this._shadow((pl+pr2)/2, rb - H*0.055, w2*0.9);
    this._carSprite(i, (pl+pr2)/2, rb - H*0.055, w2);
    this._gbtn(64, W*0.03, H*0.845, W*0.235, H*0.945, true, 'تم', H*0.045);
    this._gbtn(63, W*0.765, H*0.845, W*0.97, H*0.945, false, 'اللون الأصلي', H*0.036);
  }
  tap(x, y){
    for(let i = this.btns.length-1; i >= 0; i--){
      const b = this.btns[i];
      if(x >= b.l && x <= b.r && y >= b.t && y <= b.b){
        if(b.id === 'pick'){
          this.pkx = Math.max(0, Math.min(1, (x-b.l)/(b.r-b.l)));
          this.pky = Math.max(0, Math.min(1, (y-b.t)/(b.b-b.t)));
          const n = this.colorAt(this.pkx, this.pky);
          this.state.paint = this.state.paint || {};
          this.state.paint[CARS[this.idx].id] = n;
          this.acts('paint');
          this.draw();
          return true;
        }
        this._act(b.id); return true;
      }
    }
    return false;
  }
  _act(id){
    const car = CARS[this.idx];
    if(id >= 50 && id <= 52){ this.tab = id - 50; }
    else if(id === 5){ this.acts('back'); return; }
    else if(id === 4){ this.acts('music'); return; }
    else if(id >= 70 && id <= 75){
      const n = parseInt(PAL6[id-70].slice(1), 16);
      this.state.paint = this.state.paint || {};
      this.state.paint[car.id] = n;
      this.acts('paint');
    }
    else if(id === 63){
      this.state.paint = this.state.paint || {};
      delete this.state.paint[car.id];
      this.acts('paint');
    }
    else if(id === 61){
      const up = 1500 + 1500*this.upg;
      if(this.upg < 7){
        if(this.coins >= up){
          this.state.money -= up;
          this.state.upg = this.state.upg || [];
          this.state.upg[this.idx] = this.upg + 1;
          this.acts('upgrade');
          this.toastS = 'تمت الترقية ✓'; this.toastT = 2.4;
        } else { this.toastS = 'فلوسك مش كفاية'; this.toastT = 2.4; }
      }
    }
    else if(id === 60){ this.acts('plate'); return; }
    else if(id === 62){ this.picker = true; }
    else if(id === 64){ this.picker = false; this.acts('paint'); }
    this.draw();
  }
}
