// ===== โหมด demo: แทนที่ @supabase/supabase-js ด้วยข้อมูลจำลองในเบราว์เซอร์ (ใช้เฉพาะ npm run build:demo) =====
// ===== โหมดตัวอย่าง: ข้อมูลจำลองในเบราว์เซอร์ (ไม่ได้เชื่อมต่อ Supabase จริง) =====
const KEY='bpp335-purple-demo-db3', AUTH='bpp335-demo-auth';
const seed = {
  admins:[{user_id:'demo'}],
  leaders:[{id:1,name:'พล.ต.ท.ณัฐ สิงห์อุดม',position:'ผบช.ตชด.',photo_path:'img/bpp.png',sort:1},{id:2,name:'พล.ต.ต.ประกอบ พลเตชา',position:'ผบก.ตชด.ภาค 3',photo_path:'img/bpp3.png',sort:2},{id:3,name:'พ.ต.อ.ผดุงเกียรติ ปัณฑรนนทกะ',position:'ผกก.ตชด.33',photo_path:'img/bpp33.jpg',sort:3}],
  news:[
    {id:5,title:'มอบสิ่งของสนับสนุนการปฏิบัติงาน (ข่าวตัวอย่าง)',body:'ข้อความตัวอย่างสำหรับแสดงหน้าตาเว็บไซต์\nเมื่อเชื่อมต่อ Supabase แล้ว ข่าวจริงจะแสดงตรงนี้',published_on:'2026-11-28',created_at:'2026-11-28'},
    {id:4,title:'ข่าวตัวอย่างที่ 2',body:'ข้อความตัวอย่าง',published_on:'2026-11-20',created_at:'2026-11-20'},
    {id:3,title:'ข่าวตัวอย่างที่ 3',body:'ข้อความตัวอย่าง',published_on:'2026-11-12',created_at:'2026-11-12'},
    {id:2,title:'ข่าวตัวอย่างที่ 4',body:'ข้อความตัวอย่าง',published_on:'2026-11-05',created_at:'2026-11-05'},
    {id:1,title:'ข่าวตัวอย่างที่ 5',body:'ข้อความตัวอย่าง',published_on:'2026-10-30',created_at:'2026-10-30'}],
  albums:[{id:1,title:'กิจกรรมแข่งขันกีฬา (อัลบั้มตัวอย่าง)',taken_on:'2026-11-15',created_at:'2026-11-15'}],
  photos:[
    {id:1,news_id:5,album_id:null,path:'demo/n1.jpg',sort:0},{id:2,news_id:5,album_id:null,path:'demo/n2.jpg',sort:1},
    {id:3,news_id:4,album_id:null,path:'demo/n2.jpg',sort:0},{id:4,news_id:3,album_id:null,path:'demo/n3.jpg',sort:0},
    {id:5,news_id:2,album_id:null,path:'demo/n4.jpg',sort:0},{id:6,news_id:1,album_id:null,path:'demo/n3.jpg',sort:0},
    {id:7,news_id:null,album_id:1,path:'demo/a1.jpg',sort:0},{id:8,news_id:null,album_id:1,path:'demo/a2.jpg',sort:1},{id:9,news_id:null,album_id:1,path:'demo/a3.jpg',sort:2}],
  commanders:[
    {id:1,rank:'พ.ต.ต.',first_name:'ชื่อตัวอย่าง',last_name:'หนึ่ง',photo_path:null,start_month:'2019-10-01',end_month:'2022-09-01'},
    {id:2,rank:'พ.ต.ท.',first_name:'ชื่อตัวอย่าง',last_name:'สอง',photo_path:null,start_month:'2022-10-01',end_month:'2024-09-01'},
    {id:3,rank:'พ.ต.ท.',first_name:'ชื่อตัวอย่าง',last_name:'สาม',photo_path:null,start_month:'2024-10-01',end_month:null}],
  documents:[
    {id:1,title:'เอกสารตัวอย่าง ประชาสัมพันธ์',category:'เอกสารประชาสัมพันธ์',file_path:'demo/sample.pdf',created_at:'2026-11-01'},
    {id:2,title:'เอกสารตัวอย่าง จัดซื้อจัดจ้าง',category:'ประกวดราคาจัดซื้อจัดจ้าง',file_path:'demo/sample.pdf',created_at:'2026-10-15'},
    {id:3,title:'เอกสารตัวอย่าง งบทดรอง',category:'งบทดรอง',file_path:'demo/sample.pdf',created_at:'2026-10-01'}]
};
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
(()=>{const imgs=['demo/n1.jpg','demo/n2.jpg','demo/n3.jpg','demo/n4.jpg'],aimgs=['demo/a1.jpg','demo/a2.jpg','demo/a3.jpg'];let pid=100;
for(let i=6;i<=14;i++){const d=new Date(2026,9,25-(i-6)*4).toISOString().slice(0,10);seed.news.push({id:i-20,title:'ข่าวตัวอย่างที่ '+i,body:'ข้อความตัวอย่าง',published_on:d,created_at:d});seed.photos.push({id:pid++,news_id:i-20,album_id:null,path:imgs[i%4],sort:0});}
for(let i=2;i<=12;i++){const d=new Date(2026,10,14-i*3).toISOString().slice(0,10);seed.albums.push({id:i,title:'อัลบั้มตัวอย่างที่ '+i,taken_on:d,created_at:d});seed.photos.push({id:pid++,news_id:null,album_id:i,path:aimgs[i%3],sort:0});}})();
let db; try{db=JSON.parse(store.get(KEY))}catch(e){} if(!db) db=JSON.parse(JSON.stringify(seed));
const save=()=>store.set(KEY,JSON.stringify(db));
let ids=Math.max(...Object.values(db).flat().map(r=>+r.id||0))+1;
const blobs={};
function builder(t){
  let filters=[],ord=[],lim=null,rng=null,op='select',payload=null,sel='*',cnt=false,single=false,retSel=false;
  const b={select(s='*',o={}){if(op==='select'){sel=s;cnt=!!o.count}else retSel=true;return b},
    eq(c,v){filters.push(r=>r[c]==v);return b},neq(c,v){filters.push(r=>r[c]!=v);return b},is(c,v){filters.push(r=>r[c]===v);return b},
    order(c,o={}){ord.push([c,o.ascending!==false]);return b},limit(n){lim=n;return b},range(a,z){rng=[a,z];return b},
    insert(p){op='insert';payload=Array.isArray(p)?p:[p];return b},update(p){op='update';payload=p;return b},delete(){op='delete';return b},
    maybeSingle(){single=true;return b},then(res,rej){try{res(run())}catch(e){rej(e)}}};
  function run(){
    const T=db[t], today=new Date().toISOString().slice(0,10);
    if(op==='insert'){const out=payload.map(p=>{const r={id:ids++,created_at:today,...p};if(t==='news'&&!r.published_on)r.published_on=today;if(t==='albums'&&!r.taken_on)r.taken_on=today;T.push(r);return r});save();return{data:retSel?out:null,error:null}}
    let r=T.filter(x=>filters.every(f=>f(x)));
    if(op==='update'){r.forEach(x=>Object.assign(x,payload));save();return{data:null,error:null}}
    if(op==='delete'){r.forEach(x=>{T.splice(T.indexOf(x),1);if(t==='news'||t==='albums'){const k=t==='news'?'news_id':'album_id';db.photos=db.photos.filter(p=>p[k]!==x.id)}});save();return{data:null,error:null}}
    for(const [c,asc] of [...ord].reverse()) r=[...r].sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*(asc?1:-1));
    const total=r.length; if(rng)r=r.slice(rng[0],rng[1]+1); if(lim)r=r.slice(0,lim);
    r=r.map(x=>{const o={...x};if(/photos\(/.test(sel)){const k=t==='news'?'news_id':'album_id';o.photos=db.photos.filter(p=>p[k]===x.id).map(p=>({...p}))}return o});
    if(single)return{data:r[0]||null,error:null};
    return{data:r,error:null,count:cnt?total:null};
  }
  return b;
}
let session=store.get(AUTH)?{user:{id:'demo',email:store.get(AUTH)}}:null;
export function createClient(){return{
  from:builder,
  storage:{from(){return{
    getPublicUrl(p){return{data:{publicUrl:(p.startsWith('demo/')||p.startsWith('img/'))?p:(blobs[p]||'camp-sign.jpg')}}},
    async upload(p,f){blobs[p]=URL.createObjectURL(f);return{error:null}},
    async remove(){return{error:null}}}}},
  auth:{async getSession(){return{data:{session}}},
    async signInWithPassword({email,password}){if(password==='demo'){store.set(AUTH,email);session={user:{id:'demo',email}};return{error:null}}return{error:{message:'Invalid login credentials'}}},
    async signOut(){store.del(AUTH);session=null;return{error:null}},onAuthStateChange(){return{data:{subscription:{unsubscribe(){}}}}}}
}}

document.addEventListener('DOMContentLoaded',()=>document.body.insertAdjacentHTML('afterbegin','<div style="background:#fff3cd;text-align:center;font-size:14px;padding:4px 8px">ตัวอย่างหน้าเว็บ — ข้อมูลจำลอง · ทดลองโหมดแอดมิน: อีเมลอะไรก็ได้ รหัสผ่าน <b>demo</b></div>'));
