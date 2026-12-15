// بيانات اللعبة: العربيات، الخرايط، الأوقات
export const CARS = [
  {id:'shahin5_f', name:'فيات شاهين',      price:6000,  top:150, acc:4.6, cls:'قديمة'},
  {id:'fiat128',   name:'فيات 128',        price:7000,  top:145, acc:4.4, cls:'قديمة'},
  {id:'lanosr',    name:'دايو لانوس',      price:9000,  top:165, acc:5.0, cls:'قديمة'},
  {id:'optra_f4',  name:'شيفروليه أوبترا', price:11000, top:175, acc:5.4, cls:'عائلية'},
  {id:'spresso6',  name:'سوزوكي سبرسو',    price:12000, top:160, acc:5.2, cls:'صغيرة'},
  {id:'logan2',    name:'رينو لوجان',      price:13000, top:170, acc:5.3, cls:'عائلية'},
  {id:'lancer_glx',name:'ميتسوبيشي لانسر', price:15000, top:185, acc:5.8, cls:'عائلية'},
  {id:'vernar',    name:'هيونداي فيرنا',   price:16000, top:180, acc:5.6, cls:'عائلية'},
  {id:'fiat500',   name:'فيات 500',        price:17000, top:165, acc:5.5, cls:'صغيرة'},
  {id:'beetle_e3', name:'فولكس بيتل',      price:19000, top:170, acc:5.4, cls:'كلاسيك'},
  {id:'arrizo11',  name:'شيري أريزو 5',    price:20000, top:190, acc:6.0, cls:'عائلية'},
  {id:'sentra_w11',name:'نيسان صني',       price:21000, top:185, acc:5.8, cls:'عائلية'},
  {id:'cerato',    name:'كيا سيراتو',      price:22000, top:195, acc:6.3, cls:'عائلية'},
  {id:'elan15b',   name:'هيونداي إلنترا',  price:24000, top:200, acc:6.5, cls:'عائلية'},
  {id:'w124_b10',  name:'مرسيدس W124',     price:26000, top:205, acc:6.4, cls:'كلاسيك'},
  {id:'golf_c2',   name:'فولكس جولف',      price:28000, top:210, acc:6.8, cls:'هاتشباك'},
  {id:'elan21b',   name:'هيونداي إلنترا CN7',price:30000, top:205, acc:6.6, cls:'عائلية'},
  {id:'mini_h',    name:'ميني كوبر',       price:32000, top:215, acc:7.2, cls:'هاتشباك'},
  {id:'tucson3',   name:'هيونداي توسان',   price:34000, top:200, acc:6.2, cls:'جيب'},
  {id:'sportage_r',name:'كيا سبورتاج',     price:36000, top:200, acc:6.2, cls:'جيب'},
  {id:'abar_f6',   name:'أبارث 695',       price:38000, top:225, acc:7.6, cls:'رياضية'},
  {id:'fort4',     name:'تويوتا فورتشنر',  price:42000, top:190, acc:5.6, cls:'جيب'},
  {id:'bmw520r',   name:'بي إم دبليو 520i',price:55000, top:235, acc:7.8, cls:'فخمة'},
  {id:'charger_b6',name:'دودج تشارجر',     price:70000, top:245, acc:8.2, cls:'رياضية'},
  {id:'gclassr',   name:'مرسيدس G-Class',  price:85000, top:210, acc:6.4, cls:'جيب'},
  {id:'m4r',       name:'بي إم دبليو M4',  price:95000, top:260, acc:9.2, cls:'رياضية'},
  {id:'rrs_c',     name:'رينج روفر سبورت', price:105000,top:225, acc:7.4, cls:'فخمة'},
  {id:'gt3_t',     name:'بورش 911 GT3',    price:125000,top:280, acc:10.0,cls:'رياضية'},
  {id:'huracan',   name:'لامبورجيني هوراكان',price:150000,top:290,acc:10.6,cls:'سوبر'},
  {id:'roma_d',    name:'فيراري روما',     price:175000,top:300, acc:10.8,cls:'سوبر'},
];

export const PAINTS = ['#f2f4f7','#111417','#8b8f96','#b81d24','#1c4fa1','#0f6b3a','#e2b33c','#5b2a86','#ff7a18','#2aa7a0'];

export const MAPS = [
  {id:'alex',    name:'طريق إسكندرية', desc:'طريق سريع وعلامات وكباري', road:12, ground:'#3d4350',
   sky:'city', scenery:'city', sign:'الأسكندرية', kmSigns:true},
  {id:'pyramids',name:'الصحرا والأهرامات', desc:'رمل وأهرامات بعيدة', road:12, ground:'#c9a877',
   sky:'desert', scenery:'pyramids', sign:'الجيزة', kmSigns:false},
  {id:'farm',    name:'الأراضي الزراعية', desc:'خضرة ونخل وبيوت طوب', road:12, ground:'#2f6b34',
   sky:'farm', scenery:'farm', sign:'الدلتا', kmSigns:false},
  {id:'sokhna',  name:'طريق السخنة', desc:'جبال وصحرا وعلامات', road:12, ground:'#b08d63',
   sky:'desert', scenery:'mountains', sign:'السخنة', kmSigns:true},
  {id:'plaza',   name:'الساحة', desc:'مكان واسع للفركسة', road:44, ground:'#2a2f38',
   sky:'city', scenery:'plaza', sign:'الساحة', kmSigns:false},
];

export const TIMES = [
  {id:'morning',  name:'الصبح'},
  {id:'afternoon',name:'العصرية'},
  {id:'sunset',   name:'المغرب'},
  {id:'night',    name:'بالليل'},
];

export const WEATHERS = [
  {id:'clear', name:'صافي'},
  {id:'rain',  name:'مطرة'},
];

export const START_MONEY = 8000;
