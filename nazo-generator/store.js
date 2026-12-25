'use strict';
/* 記録の保存。
   1回ごとの記録（op）をまず端末に置き、claude.ai のデータベースへ順に反映する。
   データベースが使えない場所では、端末に置いた op だけで成績を計算する。 */
const Store=(()=>{
const KEY='nazo-ops-v1';let ops=[],docs={},col=null,mode='wait',busy=false,on=()=>{};
try{ops=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){ops=[]}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(ops.slice(-3000)))}catch(e){}};
const copy=x=>x?JSON.parse(JSON.stringify(x)):null;
/* op を1件、書類に反映する */
const apply=(d,o)=>{
 if(o.kind==='try'){d=d||{kind:'fam',fam:o.fam,lv:{},recent:[]};if((d.seen||[]).includes(o.id))return d;const L=d.lv[o.lv]=d.lv[o.lv]||{n:0,ok:0,clean:0,sec:0};L.n++;if(o.ok){L.ok++;L.sec+=o.sec;if(!o.hint)L.clean++}d.recent=[...d.recent,{t:o.t,lv:o.lv,ok:o.ok,sec:o.sec,hint:o.hint,seed:o.seed,ex:o.ex||0}].slice(-30);d.seen=[...(d.seen||[]),o.id].slice(-40);return d}
 return o.data};
const idOf=o=>o.kind==='try'?'fam-'+o.fam:o.doc;
const view=()=>{const v={};for(const k in docs)v[k]=copy(docs[k]);for(const o of ops)v[idOf(o)]=apply(v[idOf(o)],o);return v};
const flush=async()=>{if(busy||!col)return;busy=true;let wait=0;
 while(ops.length){const o=ops[0],id=idOf(o);try{const ref=col.doc(id),s=await ref.get();if(!s.exists&&s.metadata&&s.metadata.fromCache)throw new Error('cache');const d=apply(s.exists?copy(s.data()):null,o);await ref.set(d);docs[id]=d;ops.shift();keep();wait=0;mode='cloud'}catch(e){if(++wait>3){mode='late';break}await new Promise(r=>setTimeout(r,1500*wait))}}
 busy=false;on()};
const push=o=>{ops.push(o);keep();flush();on()};
const boot=async f=>{on=f;const late=setTimeout(()=>{if(mode==='wait'){mode='local';on()}},10000);
 try{const c=window.claude;if(!c||!c.use){mode='local';return}
  const[db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=user&&await user.id();if(!db||!id){mode='local';return}
  const cl=db.collection('data/users/'+id);const s=await cl.get();s.docs.forEach(d=>docs[d.id]=copy(d.data()));col=cl;mode='cloud';flush()}
 catch(e){mode='local'}finally{clearTimeout(late);on()}};
let seq=0;const nid=()=>Date.now().toString(36)+(seq++).toString(36)+Math.floor(Math.random()*1296).toString(36);
return{boot,view,mode:()=>mode,left:()=>ops.length,
 attempt:x=>push({...x,kind:'try',id:nid(),t:Date.now()}),
 put:(doc,data)=>push({kind:'put',id:nid(),doc,data})}})();
