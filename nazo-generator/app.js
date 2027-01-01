'use strict';
{
const $=(s,r=document)=>r.querySelector(s),main=$('#main');
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FAM=NAZO.FAM,byId=NAZO.byId,CATS=['言葉遊び','題材系','図形／イラスト','パズル'],SK=['ひらめき力','注意力','分析力','推理力','持久力'];
const GOAL={3:40,4:80,5:180,6:300};
/* 難しさの選択。hard は 5 と 6 */
const lvOf=f=>pref.lv==='mix'?f.lvs:pref.lv==='hard'?f.lvs.filter(l=>l>=5):f.lvs.filter(l=>l===+pref.lv),fits=f=>lvOf(f).length>0;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const newSeed=()=>Math.floor(Math.random()*4294967295);
const pct=x=>Math.round(x*100)+'%';
const pref=(()=>{let p={fam:'auto',lv:'mix'};try{Object.assign(p,JSON.parse(localStorage.getItem('nazo-pref')||'{}'))}catch(e){}return p})();
const savePref=()=>{try{localStorage.setItem('nazo-pref',JSON.stringify(pref))}catch(e){}};
let data={};
const paper=(p,over='')=>`<div class="paper"><svg class="q" viewBox="0 0 400 400" role="img" aria-label="${E(byId[p.fam]?byId[p.fam].name:'まとめ問題')}の問題">${p.svg}${over}</svg></div>`;
/* 解答を問題の図に重ねる */
const overlay=p=>{
 if(p.path){const{p:P,n,x0,y0,s}=p.path;return`<polyline points="${P.map(i=>(x0+(i%n+.5)*s)+','+(y0+(Math.floor(i/n)+.5)*s)).join(' ')}" fill="none" stroke="#1f6fd0" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/>`}
 if(p.board){const{W,H,own,L}=p.board,s=32,x0=200-W*s/2,y0=14,C=['#dfeefe','#e6f6e3','#fff1cc','#f3e5fb','#fde3da','#e0f5f5'];return own.map((o,i)=>{const x=x0+i%W*s,y=y0+Math.floor(i/W)*s;return`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${C[o]}" stroke="#16161a" stroke-width="1"/><text x="${x+s/2}" y="${y+s/2}" font-size="19" font-weight="700" text-anchor="middle" dominant-baseline="central">${L[i]}</text>`}).join('')}
 if(p.pix){const{ps,s,rows}=p.pix;return rows.map((R,k)=>R.map((r,y)=>[...r].map((c,x)=>c==='#'?`<rect x="${ps[k][0]+x*s}" y="${ps[k][1]+y*s}" width="${s}" height="${s}" fill="#d3202f" opacity=".5"/>`:'').join('')).join('')).join('')}
 return''};
const nameOf=p=>byId[p.fam]?byId[p.fam].name:'まとめ問題';
const stars=n=>'難しさ '+n;
const ansText=p=>{const l=p.choices&&p.choices.find(c=>c.r===p.ans);if(p.num)return p.disp;return p.disp&&p.disp!==p.ans?`${p.disp}（${p.ans}）`:p.ans+(l?'':'')};
/* ---------- 成績の計算 ---------- */
const famStat=id=>{const d=data['fam-'+id];const o={n:0,ok:0,clean:0,sec:0};if(d)for(const k in d.lv)for(const q in o)o[q]+=d.lv[k][q]||0;o.recent=d?d.recent:[];const r=o.recent.slice(-10);o.rate=r.length?r.filter(x=>x.ok&&!x.hint).length/r.length:null;return o};
const pickNext=()=>{const ok=FAM.filter(fits);let f;if(byId[pref.fam])f=byId[pref.fam];else{const pool=pref.fam.startsWith('cat:')?ok.filter(x=>x.cat===pref.fam.slice(4)):pref.fam.startsWith('sk:')?ok.filter(x=>x.skill===pref.fam.slice(3)):ok;const L=(pool.length?pool:ok).filter(x=>!lastF.includes(x.id)||pool.length<6);const w=L.map(x=>{const s=famStat(x.id),fr=(FREQ[x.id]||{size:0}).size;const weak=s.rate===null?1.6:.5+2.5*(1-s.rate);return pref.fam==='auto'?weak*(1+fr*.25):1});let t=Math.random()*w.reduce((a,b)=>a+b,0);f=L[0];for(let i=0;i<L.length;i++){t-=w[i];if(t<0){f=L[i];break}}}
 const lvs=fits(f)?lvOf(f):f.lvs;return[f,lvs[Math.floor(Math.random()*lvs.length)]]};
let lastF=[];
/* ---------- 1問の画面（練習・答えから作る） ---------- */
let cur=null;
const load=(p,back)=>{cur={p,t0:Date.now(),used:0,hint:0,miss:0,end:null,back:back||null,msg:'',flag:'',note:'',coach:''};lastF=[p.fam,...lastF].slice(0,4)};
const next=()=>{for(let i=0;i<20;i++){const[f,lv]=pickNext();const p=NAZO.generate(f.id,newSeed(),lv);if(p){load(p);return}}};
const secs=()=>cur.end?cur.end.sec:Math.round(cur.used+(Date.now()-cur.t0)/1000);
const finish=(ok)=>{const sec=secs();cur.end={ok,sec};Store.attempt({fam:cur.p.fam,lv:cur.p.lv,seed:cur.p.seed,ok,sec,hint:cur.hint+(cur.asked||0)})};
const inputFor=(p,id,val='')=>p.choices?`<div class="choices">${p.choices.map(c=>`<button type="button" data-c="${E(c.r)}" aria-pressed="${val===c.r}">${E(c.l)}</button>`).join('')}</div>`:`<form class="ans" id="${id}f"><input class="big" type="text" id="${id}" aria-label="答え" placeholder="${p.num?'数字で':'ひらがなでOK'}" ${p.num?'inputmode="numeric"':''} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" value="${E(val)}"><button class="main">${id==='ans'?'答える':'決定'}</button></form>`;
let sample=null;
const playHTML=()=>{const p=cur.p,f=byId[p.fam],e=cur.end,s=famStat(p.fam);
 return`<div class="play"><div>${paper(p,e?overlay(p):'')}</div><div class="side">
 <div class="meta">${e?`<b>${E(f.name)}</b>`:'<b>答えは？</b>'}<span>${stars(p.lv)}</span><span class="clock" id="clock" role="timer">${mmss(secs())}</span></div>
 ${e?`<div class="result"><p class="${e.ok?'good':'bad'}" role="status"><b>${e.ok?(cur.hint?'正解。ヒント'+cur.hint+'つ':'正解'):'答えはこちら'}</b> ${e.ok?`（${mmss(e.sec)}、目標 ${mmss(GOAL[p.lv])}）`:''}</p><p class="a">${E(ansText(p))}</p><p>${E(p.sol)}</p><p><b>着眼点</b>　${E(f.look)}</p><p class="sub">別解の確認：${E(p.chk)}</p></div>
 <div class="row"><button class="main" id="next">次の問題へ</button><button id="same">同じ型をもう1問</button>${cur.back?'<button class="text" id="back">作った一覧に戻る</button>':''}</div>
 <div class="row"><button class="text" data-flag="good">良問だった</button><button class="text" data-flag="odd">おかしい、別解がある</button><span id="flagmsg" class="sub">${E(cur.flag)}</span></div>`
 :`${inputFor(p,'ans')}<p class="msg bad" id="msg" role="status">${E(cur.msg)}</p>
 ${cur.hint?`<ol class="hints">${p.hints.slice(0,cur.hint).map((h,i)=>`<li><b>ヒント${i+1}</b>${E(h)}</li>`).join('')}</ol>`:''}
 <div class="row">${cur.hint<3?`<button id="hint">ヒント${cur.hint+1}を見る</button>`:''}<button id="give">答えを見る</button><button class="text" id="skip">飛ばす</button></div>
 ${sample?`<details id="cd" ${cur.coachOpen?'open':''}><summary>行きづまったら Claude に相談</summary><div class="stack2"><label for="note">いま考えていること（空でもOK）</label><textarea id="note" placeholder="例：矢印の意味がわからない">${E(cur.note)}</textarea><button id="ask">答えを言わずに助言をもらう</button><p class="coach" id="coach" ${cur.coach?'':'hidden'}>${E(cur.coach)}</p></div></details>`:''}`}
 </div></div>`};
const setHTML=()=>{const o=(v,l)=>`<option value="${E(v)}" ${pref.fam===v?'selected':''}>${E(l)}</option>`;return`<div class="set"><div><label for="fam"><b>出す型</b></label><select id="fam">${o('auto','おまかせ（苦手と頻出を多めに）')}${o('all','全部を均等に')}<optgroup label="分野">${CATS.map(c=>o('cat:'+c,c)).join('')}</optgroup><optgroup label="のばす力">${SK.map(c=>o('sk:'+c,c)).join('')}</optgroup>${CATS.map(c=>`<optgroup label="${c}の型">${FAM.filter(f=>f.cat===c).map(f=>o(f.id,f.name)).join('')}</optgroup>`).join('')}</select></div>
 <fieldset><legend>難しさ</legend><div class="seg">${[['mix','混ぜる'],['3','3'],['4','4'],['5','5'],['hard','ちょい難（5と6）']].map(([v,l])=>`<label><input type="radio" name="lv" value="${v}" ${String(pref.lv)===v?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset></div>`};
const bindPlay=(root,re)=>{const p=cur.p;
 const tryAns=v=>{if(cur.end)return;if(!NAZO.norm(v)){cur.msg='答えを入れてください';$('#msg').textContent=cur.msg;return}if(NAZO.judge(p,v)||p.choices&&v===p.ans){finish(true);re();$('#next')&&$('#next').focus({preventScroll:true})}else{cur.miss++;cur.msg=`「${v}」ではありません`;if(p.choices)re();else{$('#msg').textContent=cur.msg;const i=$('#ans');i.select();}}};
 const f=$('#ansf',root);if(f)f.onsubmit=e=>{e.preventDefault();tryAns($('#ans').value)};
 root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>tryAns(b.dataset.c));
 const on=(id,fn)=>{const b=$('#'+id,root);if(b)b.onclick=fn};
 on('hint',()=>{const v=$('#ans')&&$('#ans').value;cur.hint++;re();if(v)$('#ans').value=v});
 on('give',()=>{finish(false);re()});on('skip',()=>{next();re()});
 on('next',()=>{if(cur.back){location.hash='train'}next();show(true)});
 on('same',()=>{const lv=cur.p.lv,id=cur.p.fam;let q=null;for(let i=0;i<20&&!q;i++)q=NAZO.generate(id,newSeed(),lv);load(q);if(view()!=='train')location.hash='train';show(true)});
 on('back',()=>{const b=cur.back;cur=null;b()});
 const n=$('#note',root);if(n)n.oninput=()=>cur.note=n.value;const cd=$('#cd',root);if(cd)cd.ontoggle=()=>{if(cur)cur.coachOpen=cd.open};
 on('ask',()=>ask());
 root.querySelectorAll('[data-flag]').forEach(b=>b.onclick=()=>{const k=b.dataset.flag;Store.put('flag-'+p.fam+'-'+p.lv+'-'+p.seed,{kind:'flag',v:k,fam:p.fam,lv:p.lv,seed:p.seed,ans:p.ans,want:cur.back?p.ans:'',t:Date.now()});cur.flag=k==='good'?'良問として記録しました':'おかしい問題として記録しました';$('#flagmsg').textContent=cur.flag})};
const ask=async()=>{const c=cur,p=c.p,b=$('#ask'),o=$('#coach');b.disabled=true;o.hidden=false;o.textContent='考えています…';c.asked=1;
 const q=`あなたは謎解きのコーチです。相手は謎検の準1級をめざして練習中です。答えの言葉も、答えの一部の文字も、決して書かないでください。「次にどこを見るか」を1つだけ、2〜3文のやさしい日本語で助言してください。Markdownは使わないでください。
問題の型：${byId[p.fam].name}
解き方（相手には見えていない）：${p.sol}
すでに見せたヒント：${p.hints.slice(0,c.hint).join(' ')||'なし'}
不正解の回数：${c.miss}
相手が考えていること：${c.note||'（書かれていない）'}`;
 try{const r=await sample(q,{cache:false,onText:({text})=>{if(cur===c&&!c.end){c.coach=text;const x=$('#coach');if(x)x.textContent=text}}});c.coach=r.text}
 catch(e){if(e&&e.code==='not_granted'){sample=null}c.coach=e&&e.code==='rate_limited'?'いまは混み合っています。少し待ってからもう一度どうぞ。':'相談できませんでした。上のヒントを使ってください。'}
 if(cur===c&&!c.end){const x=$('#coach');if(x)x.textContent=c.coach;const y=$('#ask');if(y)y.disabled=false}};
const vTrain=()=>{if(!cur||cur.back)next();const re=()=>vTrain();main.innerHTML=`<section class="band desk">${playHTML()}</section><section class="band"><div class="in">${setHTML()}</div></section>`;bindPlay(main,re);
 $('#fam').onchange=e=>{pref.fam=e.target.value;savePref();if(byId[pref.fam]&&!fits(byId[pref.fam]))pref.lv='mix';next();show(true)};
 main.querySelectorAll('[name=lv]').forEach(r=>r.onchange=()=>{pref.lv=r.value;savePref();const f=byId[pref.fam];if(f&&!fits(f))pref.fam='auto';next();show(true)})};
/* ---------- 模試 ---------- */
let ex=null;const exKey='nazo-exam-v1';
const GR=[[100,'1級'],[90,'準1級'],[80,'2級'],[70,'準2級'],[60,'3級'],[50,'4級'],[40,'5級'],[0,'級なし']];
const gradeOf=s=>GR.find(g=>s>=g[0])[1];
const SHAPE={mini:{n:10,min:12,t:'ミニ模試',pts:[6,6,8,8,10,10,12,12,13,15],lv:[3,3,3,3,4,4,4,5,5]},full:{n:50,min:60,t:'フル模試',pts:[...Array(15).fill(1),...Array(22).fill(2),...Array(12).fill(3),5],lv:[...Array(15).fill(3),...Array(22).fill(4),...Array(12).fill(5)]}};
const rebuild=s=>{const ps=s.q.map(([f,l,d])=>NAZO.generate(f,d,l));ps.push(NAZO.matome(ps,s.ms));return ps};
const saveEx=()=>{try{ex?localStorage.setItem(exKey,JSON.stringify(ex.s)):localStorage.removeItem(exKey)}catch(e){}};
const startEx=async kind=>{const S=SHAPE[kind],m=S.n-1;main.innerHTML='<p class="wait" id="mk">問題を作っています… 0問</p>';
 const cnt={},q=[],ps=[],ansS=new Set();for(let i=0;i<m;i++){const lv=S.lv[i];let p=null;for(let k=0;k<60&&!p;k++){const L=FAM.filter(f=>f.lvs.includes(lv)),w=L.map(f=>(1+(FREQ[f.id]||{size:0}).size*.35)/Math.pow(1+3*(cnt[f.id]||0),1.5));let t=Math.random()*w.reduce((a,b)=>a+b,0),f=L[0];for(let j=0;j<L.length;j++){t-=w[j];if(t<0){f=L[j];break}}const sd=newSeed(),x=NAZO.generate(f.id,sd,lv);if(x&&!ansS.has(x.ans)){p=x;q.push([f.id,lv,sd]);cnt[f.id]=(cnt[f.id]||0)+1;ansS.add(x.ans)}}ps.push(p);if(i%3===2){$('#mk')&&($('#mk').textContent=`問題を作っています… ${i+1}問`);await new Promise(r=>setTimeout(r))}}
 let ms=newSeed(),z=null;for(let k=0;k<200&&!z;k++){ms=newSeed();z=NAZO.matome(ps,ms);if(!z&&k%4===3){const i=Math.floor(Math.random()*m),lv=S.lv[i],f=FAM.filter(f=>f.lvs.includes(lv));const g=f[Math.floor(Math.random()*f.length)],sd=newSeed(),x=NAZO.generate(g.id,sd,lv);if(x&&!x.num){ps[i]=x;q[i]=[g.id,lv,sd]}}}
 ps.push(z);ex={ps,s:{kind,q,ms,a:Array(S.n).fill(''),sec:Array(S.n).fill(0),i:0,t0:Date.now(),done:0}};saveEx();vExam()};
const exLeft=()=>SHAPE[ex.s.kind].min*60-Math.floor((Date.now()-ex.s.t0)/1000);
const tickEx=()=>{ex.s.sec[ex.s.i]++};
const right=(p,v)=>!!p&&(NAZO.judge(p,v)||!!p.choices&&v===p.ans);
const endEx=()=>{const s=ex.s,S=SHAPE[s.kind];if(s.done)return;s.done=Date.now();const el=Math.min(S.min*60,Math.floor((s.done-s.t0)/1000));let sc=0,n=0;const sk={};ex.ps.forEach((p,i)=>{const ok=right(p,s.a[i]);if(ok){sc+=S.pts[i];n++}const f=byId[p.fam];if(f){(sk[f.skill]=sk[f.skill]||[0,0])[1]+=S.pts[i];if(ok)sk[f.skill][0]+=S.pts[i];if(s.sec[i]>2||s.a[i])Store.attempt({fam:p.fam,lv:p.lv,seed:p.seed,ok,sec:s.sec[i],hint:0,ex:1})}});
 s.score=sc;s.hit=n;s.el=el;s.sk=sk;Store.put('exam-'+s.t0,{kind:'exam',type:s.kind,t:s.t0,score:sc,hit:n,n:S.n,sec:el,sk,grade:gradeOf(sc)});saveEx();show(true)};
const vExam=()=>{if(!ex){try{const s=JSON.parse(localStorage.getItem(exKey)||'null');if(s&&s.q){const ps=rebuild(s);if(ps.every(Boolean))ex={s,ps}}}catch(e){}}
 if(!ex)return vExTop();const s=ex.s,S=SHAPE[s.kind];if(s.done)return vExEnd();if(exLeft()<=0)return endEx();
 const p=ex.ps[s.i],last=s.i===S.n-1;main.innerHTML=`<section class="band desk"><div class="play"><div>${paper(p)}</div><div class="side"><div class="meta"><b>第${s.i+1}問</b><span>${S.pts[s.i]}点</span><span class="clock" id="clock" role="timer">残り ${mmss(exLeft())}</span></div>
 ${last?'<p>前の問題の答えを使います。下の数字でいつでも戻れます。</p>':''}${inputFor(p,'exa',s.a[s.i])}<div class="row"><button id="prev" ${s.i?'':'disabled'}>前へ</button><button id="nx" ${last?'disabled':''}>次へ</button></div>
 <div class="grid" role="group" aria-label="問題を選ぶ">${s.a.map((a,i)=>`<button type="button" data-i="${i}" class="${i===s.i?'now':a?'done':''}" aria-label="第${i+1}問${a?'、回答ずみ':''}">${i+1}</button>`).join('')}</div>
 <p class="sub">色つきは回答ずみ（${s.a.filter(Boolean).length} / ${S.n}）。1分考えて手がかりがなければ飛ばすのがコツ。</p>
 <div class="row"><button class="main" id="fin">終わって採点する</button><button class="text" id="quit">やめる</button><span id="sure" class="sub"></span></div></div></div></section>`;
 const go=i=>{const v=$('#exa');if(v)s.a[s.i]=v.value.trim();s.i=Math.max(0,Math.min(S.n-1,i));saveEx();vExam();const w=$('#exa');if(w&&matchMedia('(pointer:fine)').matches)w.focus({preventScroll:true})};
 const inp=$('#exa');if(inp){inp.oninput=()=>{s.a[s.i]=inp.value.trim();saveEx()};$('#exaf').onsubmit=e=>{e.preventDefault();go(s.i+1)}}
 main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{s.a[s.i]=b.dataset.c;go(s.i+1)});main.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>go(+b.dataset.i));
 $('#prev').onclick=()=>go(s.i-1);$('#nx').onclick=()=>go(s.i+1);
 const twice=(id,m,fn)=>{let k=0;$(id).onclick=()=>{if(k++)fn();else $('#sure').textContent=m}};twice('#fin','もう一度押すと採点します',endEx);twice('#quit','もう一度押すと、記録せずに終わります',()=>{ex=null;saveEx();show(true)})};
const gradeBar=sc=>`<div class="grade">${[...GR].reverse().slice(1).map(([m,n])=>`<div class="${sc!==null&&gradeOf(sc)===n?'on':''}"><b>${n}</b>${m}点${m===100?'':'〜'}</div>`).join('')}</div>`;
const vExTop=()=>{const L=Object.values(data).filter(d=>d.kind==='exam').sort((a,b)=>b.t-a.t);main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>90点で準1級</h2>${gradeBar(L[0]?L[0].score:null)}<div class="row"><button class="main" id="mini">ミニ模試（10問、12分）</button><button id="full">フル模試（50問、60分）</button></div><p>後ろほど難しく配点が高い。最後の1問は、前の答えを組み合わせる問題です。${L[0]?`前回は${L[0].score}点。`:''}</p></div></section>
 <section class="band"><div class="in cols"><div class="stack2"><h3>時間の使い方</h3><p>本番は50問で60分。1問あたり72秒しかありません。前半は1問20〜40秒で通り、1分で手がかりがなければ飛ばす。最後のまとめ問題に20分ほど残すと安心です。</p><p>まとめ問題のマスの数は、前の答えの文字数と同じ。文字数が合わなければ、前の答えの間違いに気づけます。</p></div><div class="stack2"><h3>この模試でわかること、わからないこと</h3><p>級と点数の区切り、問題数、時間は公式と同じです。1問ごとの難しさは実際の受検者の正答率で調整したものではないので、点数は「自分の前回との比較」に使ってください。</p></div></div></section>`;$('#mini').onclick=()=>startEx('mini');$('#full').onclick=()=>startEx('full')};
const vExEnd=()=>{const s=ex.s,S=SHAPE[s.kind];main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>${s.score>=90?'準1級の合格ラインを超えました':`準1級まで、あと${90-s.score}点`}</h2><p class="big">${s.score}点</p>${gradeBar(s.score)}<p>${S.n}問中${s.hit}問正解、${mmss(s.el)}で終了（${S.t}）</p><div class="row"><button class="main" id="again">新しい模試を受ける</button></div></div></section>
 <section class="band"><div class="in stack2"><h3>力ごとの得点率</h3>${bars(SK.filter(k=>s.sk[k]).map(k=>[k,s.sk[k][0]/s.sk[k][1],`${s.sk[k][0]} / ${s.sk[k][1]}点`]))}<h3>答え合わせ</h3><div>${ex.ps.map((p,i)=>{const ok=right(p,s.a[i]);return`<details class="rev" data-r="${i}"><summary><span class="${ok?'good':'bad'}">${ok?'正解':s.a[i]?'不正解':'未回答'}</span><span>第${i+1}問　${E(nameOf(p))}</span></summary><div class="slot"></div></details>`}).join('')}</div></div></section>`;
 $('#again').onclick=()=>{ex=null;saveEx();show(true)};main.querySelectorAll('[data-r]').forEach(d=>d.ontoggle=()=>{const i=+d.dataset.r,p=ex.ps[i],o=$('.slot',d);if(d.open&&!o.innerHTML)o.innerHTML=`<div class="open"><div>${paper(p,overlay(p))}</div><div class="stack2"><p class="a"><b>${E(ansText(p))}</b></p><p>${E(p.sol)}</p><p class="sub">あなたの答え：${E(s.a[i]||'なし')}　かけた時間：${mmss(s.sec[i])}　配点：${S.pts[i]}点</p>${byId[p.fam]?`<p><b>着眼点</b>　${E(byId[p.fam].look)}</p>`:''}</div></div>`})};
const bars=L=>`<div class="bars">${L.map(([n,v,t])=>`<div class="bar ${v<.5?'low':''}"><span>${E(n)}</span><div class="tr"><i style="width:${Math.max(0,Math.min(100,v*100))}%"></i></div><em>${E(t)}</em></div>`).join('')}</div>`;
/* ---------- 4枚謎 ---------- */
let fo=null;const foKey='nazo-four-v1',FN=['1枚目','2枚目','3枚目','最終問題'];
const foSave=()=>{try{localStorage.setItem(foKey,JSON.stringify(fo.s))}catch(e){}};
const foLoad=(seed,s)=>{const z=NAZO.four.make(seed);if(!z)return false;fo={z,s:s||{seed,i:0,st:[0,1,2,3].map(()=>({ok:0,hint:0,gave:0,msg:''})),used:0,end:0,mech:[]}};fo.t0=Date.now();return true};
const foNew=()=>{const old=(fo?[fo.z.mech,...(fo.s.mech||[])]:[]).slice(0,4);for(let i=0;i<60;i++){const sd=1+Math.floor(Math.random()*99999),z=NAZO.four.make(sd);if(z&&(!old.includes(z.mech)||i>40)){foLoad(sd);fo.s.mech=old;foSave();return}}};
const foSec=()=>fo.s.end||Math.round(fo.s.used+(Date.now()-fo.t0)/1000);
const vFour=()=>{if(!fo){try{const s=JSON.parse(localStorage.getItem(foKey)||'null');if(s&&s.st)foLoad(s.seed,s)}catch(e){}if(!fo)foNew()}
 const{z,s}=fo,i=s.i,p=z.p[i],c=s.st[i],last=i===3,done=s.st[3].ok||s.st[3].gave,open=c.ok||c.gave,left=[0,1,2].filter(k=>!s.st[k].ok&&!s.st[k].gave),hints=s.st.reduce((a,x)=>a+x.hint,0),gave=s.st.filter(x=>x.gave).length;
 main.innerHTML=`<section class="band desk"><div class="four" role="group" aria-label="見る問題を選ぶ">${z.p.map((q,k)=>`<button type="button" data-k="${k}" aria-pressed="${k===i}">${paper(q)}<span class="cap"><b>${FN[k]}</b><span>${s.st[k].ok||s.st[k].gave?E(q.ans):'？'}</span></span></button>`).join('')}</div>
 <div class="play"><div>${paper(p,open?overlay(p):'')}</div><div class="side"><div class="meta"><b>${FN[i]}</b><span>No.${s.seed}</span><span class="clock" id="clock" role="timer">${mmss(foSec())}</span></div>
 ${last&&!open&&left.length?`<p>${left.map(k=>FN[k]).join('と')}の答えが、まだ空いています。</p>`:last&&!open?'<p>前の3枚は、見返してもいいし、もう一度使ってもかまいません。</p>':''}
 ${open?`<div class="result"><p class="${c.ok?'good':'bad'}" role="status"><b>${c.ok?(c.hint?'正解。ヒント'+c.hint+'つ':'正解'):'答えはこちら'}</b>${last?`（全体で${mmss(foSec())}）`:''}</p><p class="a">${E(ansText(p))}</p><p>${E(p.sol)}</p>${last?`<p><b>この4枚謎の仕掛け</b>　${E(z.n)}</p><p class="sub">別解の確認：${E(p.chk)}</p>`:''}</div>
 <div class="row">${last?'<button class="main" id="fnew">新しい4枚謎</button>':`<button class="main" id="fnext">${left.length?FN[left[0]]:'最終問題'}へ</button>`}</div>`
 :`${inputFor(p,'ans')}<p class="msg bad" id="msg" role="status">${E(c.msg)}</p>${c.hint?`<ol class="hints">${p.hints.slice(0,c.hint).map((h,j)=>`<li><b>ヒント${j+1}</b>${E(h)}</li>`).join('')}</ol>`:''}
 <div class="row">${c.hint<3?`<button id="hint">ヒント${c.hint+1}を見る</button>`:''}<button id="give">答えを見る</button><span id="sure" class="sub"></span></div>`}
 </div></div></section>
 <section class="band"><div class="in cols"><div class="stack2"><h3>4枚謎とは</h3><p>3枚の小さな謎を解き、その答えや道具を最後の1枚で使う形式です。最終問題の仕掛けは${NAZO.four.KEYS.length}種類あり、どれが来るかは解くまでわかりません。</p></div><div class="stack2"><h3>番号で選ぶ</h3><p>同じ番号なら、だれが開いても同じ4枚謎になります。</p><form class="ans" id="fno"><input type="text" inputmode="numeric" id="fnum" aria-label="4枚謎の番号" placeholder="1〜99999"><button>この番号を解く</button></form><div class="row"><button class="text" id="fskip">別の4枚謎にする</button><span id="fmsg" class="sub" role="status"></span></div></div></div></section>`;
 const go=k=>{s.i=k;foSave();vFour()},fin=ok=>{c.ok=ok?1:0;c.gave=ok?0:1;c.msg='';if(p.fam!=='four')Store.attempt({fam:p.fam,lv:p.lv,seed:0,ok,sec:0,hint:c.hint,ex:2});else{s.end=Math.round(s.used+(Date.now()-fo.t0)/1000);Store.put('four-'+s.seed,{kind:'four',seed:s.seed,mech:z.mech,ok:!!ok,sec:s.end,hint:hints,gave:s.st.filter(x=>x.gave).length,t:Date.now()})}foSave();vFour()};
 main.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;go(k);$(`[data-k="${k}"]`).focus({preventScroll:true})});
 const f=$('#ansf');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('#ans').value;if(!NAZO.norm(v)){$('#msg').textContent='答えを入れてください';return}if(NAZO.judge(p,v)){fin(true);const n=$('#fnext')||$('#fnew');n&&n.focus({preventScroll:true})}else{c.msg=`「${v}」ではありません`;$('#msg').textContent=c.msg;$('#ans').select()}};
 const on=(id,fn)=>{const b=$('#'+id);if(b)b.onclick=fn};
 on('hint',()=>{const v=$('#ans').value;c.hint++;foSave();vFour();$('#ans').value=v});let g=0;on('give',()=>{if(g++)fin(false);else $('#sure').textContent='もう一度押すと答えが出ます'});
 on('fnext',()=>{go(left.length?left[0]:3);scrollTo(0,0)});on('fnew',()=>{foNew();show(true)});let q=0;on('fskip',()=>{if(q++||done){foNew();show(true)}else $('#fmsg').textContent='もう一度押すと、いまの問題をやめて切りかえます'});
 $('#fno').onsubmit=e=>{e.preventDefault();const n=+$('#fnum').value.normalize('NFKC');if(!(Number.isInteger(n)&&n>=1&&n<=99999)){$('#fmsg').textContent='1〜99999の数字を入れてください';return}if(foLoad(n)){foSave();show(true)}else $('#fmsg').textContent='この番号は作れませんでした。別の番号でどうぞ。'}};
/* ---------- 答えから作る ---------- */
let mk={w:'',L:null,err:''};
const make=()=>{const w=NAZO.hira(mk.w.normalize('NFKC').trim()).replace(/[-−–—―]/g,'ー');mk.L=null;mk.err='';if(!/^[ぁ-ゖー]+$/.test(w)){mk.err='ひらがなかカタカナで入れてください。';return}if(w.length<2||w.length>8){mk.err='2〜8文字の言葉で作れます。';return}const L=[];for(const f of FAM.filter(f=>f.want))for(const lv of [...f.lvs].reverse()){let p=null;for(let k=0;k<2&&!p;k++)p=NAZO.generate(f.id,newSeed(),lv,w);if(p){L.push(p);break}}mk.L=L;if(!L.length)mk.err=`「${w}」では作れる型がありませんでした。3〜6文字の身近な名詞だと作りやすいです。`};
const vMake=()=>{if(cur&&cur.back){main.innerHTML=`<section class="band desk">${playHTML()}</section>`;bindPlay(main,()=>vMake());return}
 main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>答えを決めて、謎を作る</h2><form class="ans" id="mf" style="max-width:560px"><input class="big" id="mw" type="text" aria-label="答えにする言葉" placeholder="例：にんじゃ" autocomplete="off" value="${E(mk.w)}"><button class="main">作る</button></form><p class="msg" role="status">${E(mk.err||(mk.L?`${mk.L.length}種類できました。答えはどれも「${mk.w}」です。`:'誕生日の合言葉や、友だちに出す謎にも使えます。'))}</p></div></section>
 ${mk.L&&mk.L.length?`<section class="band"><div class="in cards">${mk.L.map((p,i)=>`<div class="type"><h3>${E(nameOf(p))}</h3>${paper(p)}<div class="row"><button data-o="${i}">解説を見る</button><button class="text" data-n="${i}">作り直す</button></div></div>`).join('')}</div></section>`:''}`;
 $('#mf').onsubmit=e=>{e.preventDefault();mk.w=$('#mw').value.trim();make();vMake()};
 main.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const p=mk.L[+b.dataset.n],y=scrollY;const f=byId[p.fam];const q=NAZO.generate(p.fam,newSeed(),f.lvs[Math.floor(Math.random()*f.lvs.length)],p.ans);if(q)mk.L[+b.dataset.n]=q;vMake();scrollTo(0,y)});
 main.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const p=mk.L[+b.dataset.o];const c=b.closest('.type');c.innerHTML=`<h3>${E(nameOf(p))}</h3>${paper(p,overlay(p))}<p>${E(p.sol)}</p><p class="sub">${E(p.hints.join(' ／ '))}</p>`})};
/* ---------- 図鑑 ---------- */
let bookEx={};
const vBook=()=>{const C=Object.entries(CORPUS).map(([n,l])=>[n,l.split(' ').length]),mx=Math.max(...C.map(c=>c[1])),tot=C.reduce((a,c)=>a+c[1],0);
 main.innerHTML=`<section class="band desk"><div class="in cols"><div class="stack2"><h2>謎の見た目から、解き方の型を引く</h2><p>謎検が事前に公開した7回分の出題ジャンルと、公開の練習問題${tot}問の解き方を調べ、${FAM.length}の型にまとめました。難しめの問題の解説や、4枚謎の作り方の記事も取り入れています。まず、見た目ごとに疑う型を覚えるのが近道です。</p></div><div class="stack2"><h3>練習問題${tot}問で使われた解き方</h3><div class="bars">${C.map(([n,v])=>`<div class="bar"><span>${E(n.replace(/（.*/,''))}</span><div><i style="width:${v/mx*100}%"></i></div><em>${v}問</em></div>`).join('')}</div></div></div></section>
 ${CATS.map(c=>`<section class="band"><div class="in stack2"><h2>${c}</h2><div class="cards">${FAM.filter(f=>f.cat===c).map(f=>{const n=(FREQ[f.id]||new Set());return`<article class="type" data-f="${f.id}"><h3>${E(f.name)}</h3><div class="pp"></div><p>${E(f.look)}</p><div class="freq" aria-label="7回中${n.size}回">${ROUNDS.map((x,i)=>`<i class="${n.has(i)?'on':''}" title="${x.r}"></i>`).join('')}<span>${n.size?`7回中${n.size}回、公開ジャンルに登場`:'公開ジャンルには未登場'}</span></div><button data-go="${f.id}">この型を練習</button></article>`}).join('')}</div></div></section>`).join('')}
 <section class="band"><div class="in cols"><div class="stack2"><h3>まだ作れないジャンル</h3><p>${E(YET.join('、'))}。絵の細かい描き分けが要るものが多く、公式の練習問題で補ってください。</p><p class="sub">丸の並びは左から新しい順（${ROUNDS[0].r}〜${ROUNDS.at(-1).r}）。近いジャンルを型に当てはめたので、数は目安です。</p></div><div class="stack2"><h3>調べた元のページ</h3><ul>${SOURCES.map(([n,u])=>`<li><a href="${u}">${E(n)}</a></li>`).join('')}</ul></div></div></section>`;
 main.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{pref.fam=b.dataset.go;pref.lv='mix';savePref();next();location.hash='train'});
 if(self.bookIO)bookIO.disconnect();self.bookIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;bookIO.unobserve(e.target);const id=e.target.dataset.f;const p=bookEx[id]=bookEx[id]||NAZO.generate(id,20261225,byId[id].lvs[0]);$('.pp',e.target).innerHTML=paper(p)}),{rootMargin:'600px'});
 main.querySelectorAll('[data-f]').forEach(x=>{$('.pp',x).style.aspectRatio='1';bookIO.observe(x)})};
/* ---------- 成績 ---------- */
const vScore=()=>{const all=FAM.map(f=>({f,s:famStat(f.id)})),done=all.filter(x=>x.s.n),n=done.reduce((a,x)=>a+x.s.n,0),cl=done.reduce((a,x)=>a+x.s.clean,0),ok=done.reduce((a,x)=>a+x.s.ok,0);const exs=Object.values(data).filter(d=>d.kind==='exam').sort((a,b)=>a.t-b.t);const fs=Object.values(data).filter(d=>d.kind==='four');const mode=Store.mode(),where=mode==='wait'?'記録を読み込んでいます…':mode==='cloud'?(Store.left()?'記録を保存中です。':'記録はあなたの claude.ai アカウントに保存され、他の端末でも続きから使えます。'):mode==='late'?'いま保存先につながりません。記録は端末に置いてあり、次に開いたとき送ります。':'記録はこの端末のブラウザに保存しています。';
 if(!n){main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>${mode==='wait'?'記録を読み込んでいます':'最初の10問で、苦手が見えてきます'}</h2><p>解いた型ごとに正解率と時間を記録し、苦手な型を「おまかせ」で多めに出します。</p><div class="row"><button class="main" id="go">練習を始める</button></div><p class="sub">${where}</p></div></section>`;$('#go').onclick=()=>location.hash='train';return}
 const sk=SK.map(k=>{const L=done.filter(x=>x.f.skill===k).flatMap(x=>x.s.recent);return[k,L.length?L.filter(x=>x.ok&&!x.hint).length/L.length:0,L.length?pct(L.filter(x=>x.ok&&!x.hint).length/L.length):'未挑戦',L.length]});
 const weak=done.filter(x=>x.s.recent.length>=2&&x.s.rate<.7).sort((a,b)=>a.s.rate-b.s.rate).slice(0,3);const fl=Object.values(data).filter(d=>d.kind==='flag');
 main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>${weak.length?`いちばんの伸びしろは「${E(weak[0].f.name)}」`:n<10?'もう少し解くと、苦手がはっきりします':'目立った苦手はありません'}</h2><div class="nums"><div><b>${n}</b>解いた数</div><div><b>${pct(cl/n)}</b>ヒントなし正解率</div><div><b>${ok?mmss(done.reduce((a,x)=>a+x.s.sec,0)/ok):'–'}</b>正解までの平均</div>${fs.length?`<div><b>${fs.filter(x=>x.ok).length}</b>解けた4枚謎</div>`:''}${exs.length?`<div><b>${Math.max(...exs.map(e=>e.score))}点</b>模試の最高点</div>`:''}</div>${weak.length?`<div class="row">${weak.map(x=>`<button data-go="${x.f.id}">${E(x.f.name)}を練習</button>`).join('')}</div>`:''}</div></section>
 <section class="band"><div class="in cols"><div class="stack2"><h3>5つの力（最近のヒントなし正解率）</h3>${bars(sk.map(x=>x))}</div>${exs.length?`<div class="stack2"><h3>模試の記録</h3>${bars(exs.slice(-8).reverse().map(e=>{const d=new Date(e.t);return[`${d.getMonth()+1}/${d.getDate()} ${e.type==='mini'?'ミニ':'フル'}`,e.score/100,`${e.score}点 ${e.grade}`]}))}</div>`:''}</div></section>
 <section class="band"><div class="in stack2"><h3>型ごとの成績（直近10問、ヒントなし正解率）</h3>${bars(done.sort((a,b)=>a.s.rate-b.s.rate).map(x=>[x.f.name,x.s.rate,`${pct(x.s.rate)}（${x.s.n}問）`]))}<p class="sub">まだ解いていない型：${E(all.filter(x=>!x.s.n).map(x=>x.f.name).join('、')||'なし')}</p>${fl.length?`<p class="sub">良問 ${fl.filter(f=>f.v==='good').length}件、おかしい ${fl.filter(f=>f.v==='odd').length}件を記録ずみ。Claude に「報告した問題を直して」と頼めます。</p>`:''}<p class="sub">${where}</p></div></section>`;
 main.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{pref.fam=b.dataset.go;pref.lv='mix';savePref();next();location.hash='train'})};
/* ---------- 年末年始の謎（外部リンク） ---------- */
let lk='all';
const LKS=[['web','ブラウザだけで遊べる','無料。登録もLINEもいりません。'],['x','一枚謎（Xの画像など）','投稿の画像を見て解きます。返信欄に答えが見えることがあるので、解くまで下へ進まないのがおすすめ。'],['line','LINEで遊ぶ','無料ですが、公式LINEの友だち登録が必要です。'],['pay','有料','買ってから遊ぶものです。']];
const vLinks=()=>{const now=Date.now(),end=l=>l.until?new Date(l.until).getTime():0,over=l=>end(l)&&end(l)<now,did=l=>(data['link-'+l.id]||{}).v===1;
 const day=l=>{const[,m,d]=l.until.slice(0,10).split('-').map(Number);return`${m}/${d}まで`};
 const li=l=>`<li class="${did(l)?'did':''}"><div><h3><a href="${E(l.u)}" target="_blank" rel="noopener">${E(l.t)}</a></h3><p class="sub">${E(l.by)}、${l.d}公開${l.until?`、<b class="${over(l)?'':'bad'}">${over(l)?'受付終了':day(l)}</b>`:''}</p>${l.n?`<p>${E(l.n)}</p>`:''}</div><label><input type="checkbox" data-l="${l.id}" ${did(l)?'checked':''} aria-label="${E(l.t)}を解いた"><span>解いた</span></label></li>`;
 const on=LINKS.filter(l=>lk==='all'||l.k===lk),soon=on.filter(l=>l.until&&!over(l)).sort((a,b)=>end(a)-end(b));
 const sec=(h,s,L)=>L.length?`<section class="band"><div class="in stack2"><h2>${h}<small>${L.length}</small></h2>${s?`<p>${s}</p>`:''}<ul class="links">${L.map(li).join('')}</ul></div></section>`:'';
 main.innerHTML=`<section class="band desk"><div class="in stack2"><h2>年末年始に公開された謎、${LINKS.length}件</h2><p>2026年の暮れから2027年の元日にかけて、いろいろな団体や作者が出した謎へのリンクです。答えは載せていません。</p>
 <fieldset><legend>遊ぶ場所</legend><div class="seg">${[['all','すべて'],['web','ブラウザだけ'],['x','一枚謎'],['line','LINE'],['pay','有料']].map(([v,n])=>`<label><input type="radio" name="lk" value="${v}" ${lk===v?'checked':''}><span>${n}</span></label>`).join('')}</div></fieldset>
 <p class="sub">解いた数 <b id="lkn">${LINKS.filter(did).length}</b> / ${LINKS.length}</p></div></section>
 ${sec('締切があるもの','',soon)}${LKS.map(([k,h,s])=>sec(h,s,on.filter(l=>l.k===k&&!l.o&&(!l.until||over(l))).sort((a,b)=>over(a)-over(b)))).join('')}${sec('おみくじと小さなゲーム','謎よりも、運だめしや遊びが中心のものです。',on.filter(l=>l.o&&(!l.until||over(l))))}
 <section class="band"><div class="in stack2"><p class="sub">${LINKS_AT}に集めました。公開日や期間は作者の告知か下のまとめで確かめていますが、すべてを最後まで遊んではいません。参考にしたのは <a href="https://x.com/hane_chun/status/2139043206348337320" target="_blank" rel="noopener">HANEさんのまとめ</a>、<a href="https://note.com/answer_is_cocoa/n/n5bcee302582d" target="_blank" rel="noopener">A。COCOAさんのまとめ</a>です。</p></div></section>`;
 main.querySelectorAll('[name=lk]').forEach(r=>r.onchange=()=>{lk=r.value;vLinks();$(`[name=lk][value=${lk}]`).focus()});
 main.querySelectorAll('[data-l]').forEach(c=>c.onchange=()=>{Store.put('link-'+c.dataset.l,{kind:'link',v:c.checked?1:0,t:Date.now()});data=Store.view();c.closest('li').classList.toggle('did',c.checked);$('#lkn').textContent=LINKS.filter(did).length})};
/* ---------- 画面の切りかえ ---------- */
const V={train:vTrain,four:vFour,exam:vExam,make:vMake,links:vLinks,book:vBook,score:vScore};
const view=()=>V[location.hash.slice(1)]?location.hash.slice(1):'train';
let shown='';
const show=top=>{const v=view();if(v!==shown&&cur&&shown==='train'){cur.used+=cur.end?0:(Date.now()-cur.t0)/1000}if(v!==shown&&cur&&v==='train')cur.t0=Date.now();if(v!==shown&&fo){if(shown==='four'&&!fo.s.end){fo.s.used+=(Date.now()-fo.t0)/1000;foSave()}fo.t0=Date.now()}shown=v;document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));V[v]();const na=$('#nav a[aria-current]');if(na){const n=na.parentNode;n.scrollLeft=na.offsetLeft-n.offsetLeft-(n.clientWidth-na.offsetWidth)/2}if(top)scrollTo(0,0)};
addEventListener('hashchange',()=>show(true));
setInterval(()=>{const c=$('#clock');if(shown==='exam'&&ex&&!ex.s.done){if(exLeft()<=0)endEx();else{if(!document.hidden)tickEx();if(c)c.textContent='残り '+mmss(exLeft())}}else if(shown==='four'){if(c&&fo&&!fo.s.end){c.textContent=mmss(foSec());if(foSec()%10===0)try{localStorage.setItem(foKey,JSON.stringify({...fo.s,used:foSec()}))}catch(e){}}}else if(c&&cur&&!cur.end)c.textContent=mmss(secs())},1000);
const start=d=>{if(d&&d.p){const p=NAZO.generate(d.p[0],d.p[1],d.p[2]);if(p){load(p);Object.assign(cur,d.c)}}show();if(d&&d.v&&$('#ans'))$('#ans').value=d.v;
 Store.boot(()=>{data=Store.view();if(shown==='score')vScore();else if(shown==='links'){const f=document.activeElement;if(!f||!f.dataset||!f.dataset.l)vLinks()}else if(shown==='exam'&&!ex)vExTop()});data=Store.view();
 if(window.claude&&claude.use)claude.use('sample').then(s=>{sample=s;if(s&&shown==='train'&&!cur.end){const v=$('#ans')&&$('#ans').value;const had=document.activeElement===$('#ans');vTrain();if($('#ans')){$('#ans').value=v||'';if(had)$('#ans').focus()}}}).catch(()=>{})};
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>cur&&!cur.back?{p:[cur.p.fam,cur.p.seed,cur.p.lv],c:{hint:cur.hint,miss:cur.miss,note:cur.note,end:cur.end,used:secs()},v:$('#ans')?$('#ans').value:''}:{});
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
}
