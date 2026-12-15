// شاشة اختيار الخريطة + بانل التوقيت — نسخة من drawMapSel و drawTimePick بتوعه
// كل الأرقام كسور من W و H زي الكود الأصلي، والنصوص والألوان من جداول MN/MS/JD/SKY/GR

const GOLD_L = '#F5D98B', GOLD_M = '#D4A84A';
const CREAM = '#F7EEDC', BG_WARM = '#2A2118', BG_DARK = '#14100C';

const MN = ['الإسكندرية', 'الطريق الزراعي', 'الصحراء والأهرامات', 'طريق الجبال — السخنة', 'ساحة الصحاب'];
const MS = ['القاهرة ← الإسكندرية — رصيف أبيض وأسود', 'زرع وعماير ونخل وشجر', 'صحراء — التلات أهرامات قدامك',
            'جبال وطبقات صخر ويفط خضرا', 'مكان صغير للعب والهزار'];
const JD = [220, 200, 200, 180, 120];
const SKY = [
  ['#6F9AD2', '#93B4DC', '#B9CDE4', '#D6E1EC', '#EEF2F5'],
  ['#5FA6E0', '#8CC4EA', '#B6DCF2', '#DAEDF8', '#F2FAFE'],
  ['#B7C9DE', '#CFDCE8', '#E3E9EE', '#F2EDE2', '#FBF3E2'],
  ['#3E8FD8', '#6FB4E6', '#9FD0F0', '#C9E6F8', '#EAF6FE'],
  ['#6E7FB8', '#9A96C6', '#C9A8B8', '#E8C39E', '#F7E3C4'],
];
const SKYP = [0, 0.25, 0.5, 0.75, 1];
const GR = [
  ['#C8A868', '#C0A060', '#0B0B0E', '#09090C', '#B8A87E', '#9A9488', '#F4F4F0'],
  ['#7E9A50', '#748E48', '#0A0B08', '#080906', '#B0A470', '#9A9488', '#F0ECE0'],
  ['#D8B878', '#D0B070', '#0B0A08', '#090806', '#C8A870', '#9A9488', '#F4F0E4'],
  ['#C09A64', '#B89058', '#0B0A08', '#090806', '#B09068', '#9A9488', '#F2EEE2'],
  ['#9A8E82', '#8E8276', '#0B0A0C', '#09080A', '#8A8078', '#9A9488', '#F8F0E8'],
];
const TN = ['صباح', 'عصر', 'غروب', 'ليل'];
const TC = ['#7EC8F0', '#F0A050', '#E0563C', '#101A38'];
const TIMES = ['morning', 'afternoon', 'sunset', 'night'];
const MAPID = ['alex', 'farm', 'pyramids', 'sokhna', 'plaza'];

export class MapSel {
  constructor(canvas, state, onStart, onBack){
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.state = state; this.onStart = onStart; this.onBack = onBack;
    this.btns = []; this.img = null; this.ready = false;
    this.pendMap = -1; this.rain = false;
    this._load('art/garage.webp').then(im=>{ this.img = im; this.ready = true; this.resize(); });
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
  _font(size){ this.ctx.font = `700 ${size}px system-ui,-apple-system,"Segoe UI",Roboto,"Noto Kufi Arabic",Tahoma,sans-serif`; }
  // txt بتاعه: ظل أسود 0xAA بمقدار size*0.05 ورا النص
  _txt(s, x, y, size, col, align){
    const c = this.ctx;
    this._font(size); c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(0,0,0,0.667)'; c.fillText(s, x + size*0.05, y + size*0.05);
    c.fillStyle = col; c.fillText(s, x, y);
  }
  // txtN بتاعه: من غير ظل، والأبيض بيبقى كريمي F6E7C2
  _txtN(s, x, y, size, col, align){
    const c = this.ctx;
    if(col === '#FFFFFF') col = '#F6E7C2';
    this._font(size); c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = col; c.fillText(s, x, y);
  }
  // نفس مقاسه بالظبط، بس لو النص أوسع من الكارت بينضغط لحد ما يدخل (خط الويب أعرض من خط أندرويد)
  _txtFit(s, x, y, size, col, maxW){
    const c = this.ctx;
    let sz = size;
    this._font(sz);
    while(c.measureText(s).width > maxW && sz > size*0.55){ sz *= 0.94; this._font(sz); }
    if(col === '#FFFFFF') col = '#F6E7C2';
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = col; c.fillText(s, x, y);
  }
  _rr(l, t, r, b, rad){
    const c = this.ctx;
    c.beginPath(); c.moveTo(l+rad, t); c.arcTo(r, t, r, t+rad, rad); c.arcTo(r, b, r-rad, b, rad);
    c.arcTo(l, b, l, b-rad, rad); c.arcTo(l, t, l+rad, t, rad); c.closePath();
  }
  _gbtn(id, l, t, r, b, gold, text, size){
    const c = this.ctx, h = b - t;
    c.save();
    if(gold){ const g = c.createLinearGradient(0, t, 0, b); g.addColorStop(0, '#F4D888'); g.addColorStop(1, '#C8963A'); c.fillStyle = g; }
    else c.fillStyle = 'rgba(16,14,12,0.94)';
    this._rr(l, t, r, b, h*0.32); c.fill();
    c.strokeStyle = gold ? '#FFEBB0' : GOLD_M; c.lineWidth = Math.max(1, this.H*0.006);
    this._rr(l, t, r, b, h*0.32); c.stroke();
    c.restore();
    let sz = size;
    this._font(sz);
    while(c.measureText(text).width > (r-l)*0.86 && sz > this.H*0.014){ sz *= 0.92; this._font(sz); }
    this._txt(text, (l+r)/2, (t+b)/2 + sz*0.35, sz, gold ? '#2A1E08' : GOLD_M);
    this.btns.push({id, l, t, r, b});
  }
  cardX(i, W){ const cw = W*0.175, gap = W*0.02, t2 = 5*cw + 4*gap; return (W - t2)/2 + i*(cw + gap); }

  draw(){
    if(!this.ready) return;
    const c = this.ctx, W = this.W, H = this.H;
    this.btns = [];
    // garageBg
    if(this.img){
      const ir = this.img.width/this.img.height, sr = W/H;
      let dw = W, dh = H;
      if(ir > sr) dw = H*ir; else dh = W/ir;
      c.drawImage(this.img, (W-dw)/2, (H-dh)/2, dw, dh);
    } else { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(0,0,0,0.667)'; c.fillRect(0, 0, W, H);

    this._txtN('اختار الخريطة', W*0.5, H*0.14, H*0.09, GOLD_L);
    this._gbtn(5, W*0.02, H*0.04, W*0.14, H*0.14, false, 'رجوع', H*0.045);

    const cw = W*0.175, top = H*0.24, bot = H*0.84;
    for(let m = 0; m < 5; m++){
      const x = this.cardX(m, W);
      c.save();
      this._rr(x, top, x+cw, bot, H*0.03); c.clip();
      const hy = top + (bot-top)*0.55;
      const g = c.createLinearGradient(0, top, 0, hy);
      SKY[m].forEach((col, i)=>g.addColorStop(SKYP[i], col));
      c.fillStyle = g; c.fillRect(x, top, cw, hy-top);
      c.fillStyle = GR[m][0]; c.fillRect(x, hy, cw, bot-hy);
      c.beginPath();
      c.moveTo(x+cw*0.46, hy); c.lineTo(x+cw*0.54, hy);
      c.lineTo(x+cw*0.90, bot); c.lineTo(x+cw*0.10, bot); c.closePath();
      c.fillStyle = GR[m][2]; c.fill();
      const g2 = c.createLinearGradient(0, bot-H*0.22, 0, bot);
      g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.8)');
      c.fillStyle = g2; c.fillRect(x, bot-H*0.22, cw, H*0.22);
      c.restore();
      c.strokeStyle = GOLD_M; c.lineWidth = H*0.006;
      this._rr(x, top, x+cw, bot, H*0.03); c.stroke();

      this._txtFit(MN[m], x+cw/2, bot-H*0.085, H*0.05, GOLD_L, cw*0.92);
      this._txtFit(MS[m], x+cw/2, bot-H*0.03, H*0.026, '#FFFFFF', cw*0.92);
      this._txt(String(JD[m]) + ' كم', x+cw/2, bot+H*0.06, H*0.035, '#FFFFFF');
      this.btns.push({id: 10+m, l: x, t: top, r: x+cw, b: bot});
    }
    this._timePick();
  }

  _timePick(){
    const c = this.ctx, W = this.W, H = this.H;
    if(this.pendMap < 0) return;
    c.fillStyle = 'rgba(10,8,6,0.8)'; c.fillRect(0, 0, W, H);
    const pl = W*0.18, pr = W*0.82, pt = H*0.22, pb = H*0.78;
    const g = c.createLinearGradient(0, pt, 0, pb);
    g.addColorStop(0, BG_WARM); g.addColorStop(1, BG_DARK);
    c.fillStyle = g; this._rr(pl, pt, pr, pb, H*0.03); c.fill();
    c.strokeStyle = GOLD_M; c.lineWidth = Math.max(2, H*0.005);
    this._rr(pl, pt, pr, pb, H*0.03); c.stroke();

    this._txtN('توقيت إيه؟', W*0.5, pt+H*0.085, H*0.058, GOLD_L);
    this._txtN(MN[this.pendMap], W*0.5, pt+H*0.145, H*0.034, CREAM);

    const bw = (pr-pl - W*0.06 - 3*W*0.014)/4, bh = H*0.115;
    for(let i = 0; i < 4; i++){
      const x = pl + W*0.03 + i*(bw + W*0.014), y = pt + H*0.215;
      const gt = c.createLinearGradient(0, y, 0, y+bh);
      gt.addColorStop(0, TC[i]); gt.addColorStop(1, shade(TC[i], 0.45));
      c.fillStyle = gt; this._rr(x, y, x+bw, y+bh, H*0.02); c.fill();
      c.strokeStyle = GOLD_M; c.lineWidth = Math.max(2, H*0.004);
      this._rr(x, y, x+bw, y+bh, H*0.02); c.stroke();
      this._txtN(TN[i], x+bw/2, y+bh*0.66, H*0.048, CREAM);
      this.btns.push({id: 90+i, l: x, t: y, r: x+bw, b: y+bh});
    }
    this._gbtn(95, pl+W*0.03, pt+H*0.355, pr-W*0.03, pt+H*0.355+H*0.105, this.rain,
               this.rain ? 'مطر: أي' : 'مطر: لأ', H*0.042);
    this._gbtn(94, W*0.40, pb-H*0.075, W*0.60, pb-H*0.018, false, 'رجوع', H*0.034);
  }

  tap(x, y){
    for(let i = this.btns.length-1; i >= 0; i--){
      const b = this.btns[i];
      if(x >= b.l && x <= b.r && y >= b.t && y <= b.b){ this._act(b.id); return true; }
    }
    return false;
  }
  _act(id){
    if(id >= 10 && id <= 14){ this.pendMap = id - 10; this.draw(); return; }
    if(id >= 90 && id <= 93){
      const m = this.pendMap, sky = id - 90;
      this.pendMap = -1;
      if(m >= 0) this.onStart(MAPID[m], TIMES[sky], this.rain);
      return;
    }
    if(id === 94){ this.pendMap = -1; this.draw(); return; }
    if(id === 95){ this.rain = !this.rain; this.draw(); return; }
    if(id === 5){ this.pendMap = -1; this.onBack(); return; }
  }
}

function shade(hex, k){
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n>>16)&255)*(1-k)), g = Math.round(((n>>8)&255)*(1-k)), b = Math.round((n&255)*(1-k));
  return `rgb(${r},${g},${b})`;
}
