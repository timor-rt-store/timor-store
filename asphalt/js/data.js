// بيانات اللعبة: العربيات، الخرايط، الأوقات
export const CARS = [
  {id:'spresso6', name:'عربية ١', price:3000, top:140, acc:5.2, cls:'كحيان'},
  {id:'beetle_e3', name:'عربية ٢', price:4000, top:148, acc:5.4, cls:'كحيان'},
  {id:'fiat128', name:'عربية ٣', price:5000, top:155, acc:4.4, cls:'كحيان'},
  {id:'gclassr', name:'عربية ٤', price:7000, top:160, acc:6.4, cls:'كحيان'},
  {id:'vernar', name:'عربية ٥', price:9000, top:166, acc:5.6, cls:'كحيان'},
  {id:'lancer_glx', name:'عربية ٦', price:12000, top:172, acc:5.8, cls:'كحيان'},
  {id:'cerato', name:'عربية ٧', price:15000, top:178, acc:6.3, cls:'كحيان'},
  {id:'mini_h', name:'عربية ٨', price:20000, top:184, acc:7.2, cls:'متوسط'},
  {id:'elan15b', name:'عربية ٩', price:26000, top:190, acc:6.5, cls:'متوسط'},
  {id:'elan21b', name:'عربية ١٠', price:34000, top:196, acc:6.6, cls:'متوسط'},
  {id:'sentra_w11', name:'عربية ١١', price:44000, top:202, acc:5.8, cls:'متوسط'},
  {id:'arrizo11', name:'عربية ١٢', price:58000, top:208, acc:6.0, cls:'متوسط'},
  {id:'golf_c2', name:'عربية ١٣', price:76000, top:214, acc:6.8, cls:'متوسط'},
  {id:'charger_b6', name:'عربية ١٤', price:100000, top:220, acc:8.2, cls:'متوسط'},
  {id:'m4r', name:'عربية ١٥', price:130000, top:226, acc:9.2, cls:'غني'},
  {id:'bmw520r', name:'عربية ١٦', price:170000, top:232, acc:7.8, cls:'غني'},
  {id:'tucson3', name:'عربية ١٧', price:220000, top:238, acc:6.2, cls:'غني'},
  {id:'sportage_r', name:'عربية ١٨', price:290000, top:243, acc:6.2, cls:'غني'},
  {id:'optra_f4', name:'عربية ١٩', price:380000, top:248, acc:5.4, cls:'غني'},
  {id:'fort4', name:'عربية ٢٠', price:500000, top:254, acc:5.6, cls:'غني'},
  {id:'rrs_c', name:'عربية ٢١', price:650000, top:258, acc:7.4, cls:'غني'},
  {id:'gt3_t', name:'عربية ٢٢', price:1100000, top:266, acc:10.0, cls:'أغنى'},
  {id:'abar_f6', name:'عربية ٢٣', price:1450000, top:270, acc:7.6, cls:'أغنى'},
  {id:'roma_d', name:'عربية ٢٤', price:1900000, top:273, acc:10.8, cls:'أغنى'},
  {id:'huracan', name:'عربية ٢٥', price:2500000, top:275, acc:10.6, cls:'أغنى'},
  {id:'w124_b10', name:'عربية ٢٦', price:240000, top:232, acc:6.4, cls:'متوسط'},
  {id:'logan2', name:'عربية ٢٧', price:90000, top:205, acc:5.3, cls:'كحيان'},
  {id:'lanosr', name:'عربية ٢٨', price:60000, top:196, acc:5.0, cls:'كحيان'},
  {id:'fiat500', name:'عربية ٢٩', price:75000, top:190, acc:5.5, cls:'كحيان'},
  {id:'shahin5_f', name:'عربية ٣٠', price:45000, top:175, acc:4.6, cls:'كحيان'},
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
