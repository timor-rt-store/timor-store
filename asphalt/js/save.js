const KEY = 'asfalt_save_v1';
const DEFAULT = {
  money: 8000,
  owned: ['shahin5_f'],
  selected: 'shahin5_f',
  paint: {},
  map: 'alex',
  time: 'morning',
  weather: 'clear',
  auto: true,
  best: {},
  km: 0,
};
export function load(){
  try{
    const raw = localStorage.getItem(KEY);
    if(!raw) return {...DEFAULT};
    const s = JSON.parse(raw);
    return {...DEFAULT, ...s, owned: Array.isArray(s.owned) && s.owned.length ? s.owned : DEFAULT.owned};
  }catch(e){ return {...DEFAULT}; }
}
export function save(state){
  try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){}
}
