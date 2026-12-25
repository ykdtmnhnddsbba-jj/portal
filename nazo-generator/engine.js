'use strict';
/* 謎の出題エンジン。型ごとに「作る → 自分で解いて答えが1つか確かめる」を行う */
if(typeof require!=='undefined'&&typeof module!=='undefined'){Object.assign(globalThis,require('./data.js'));globalThis.DICT=require('./dict.js');globalThis.ICONS=require('./icons.js')}
const NAZO=(()=>{
/* ---------- 乱数と小道具 ---------- */
const rngOf=seed=>{let a=seed>>>0;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 f.int=n=>Math.floor(f()*n);f.pick=a=>a[f.int(a.length)];f.shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=f.int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};return f};
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const kata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
const uniq=a=>[...new Set(a)];
const CIR='①②③④⑤⑥⑦⑧⑨';
const range=n=>[...Array(n).keys()];
/* ---------- 辞書 ---------- */
/* 練習で出したくない言葉を外す */
const NG=/[裸妊姦淫殺屍娼奴虐拷癌痴尿葬獄襲癖妾]|性欲|欲望|性癖|戦争|犯罪|死刑|死体|死者|死亡|自殺|死後|死去|死因|同性愛|乳首|母乳|便器|便所|便秘|小便|麻薬|大麻|薬物|中毒|爆撃|空爆|原爆|被爆|自爆|暴行|銃|テロ|アダルト|ナチス|ヌード|エロ|ドラッグ|ゲイ$|おなら/;
const F=DICT.f.split(' ').map(x=>{const c=!x.endsWith(';');if(!c)x=x.slice(0,-1);const[r,k]=x.split(',');return{r,k:k==='*'?kata(r):k||r,c}}).filter(w=>!NG.test(w.k)||/イエロー/.test(w.k));
const FM=new Map();F.forEach(w=>FM.has(w.r)||FM.set(w.r,w));
const PIC=PIC_SRC.split(',').map(x=>{const[r,i]=x.split(':');return{r,i,k:FM.has(r)?FM.get(r).k:r}});
const PICM=new Map(PIC.map(p=>[p.r,p]));
const KATA_PIC='らいおん ごりら きりん ぱんだ こあら はむすたー かんがるー ぺんぎん ふらみんご れもん ばなな めろん ぱいなっぷる とまと あぼかど ぶろっこりー ぱん くろわっさん ちーず はんばーがー ぴざ ほっとどっぐ かれー けーき どーなつ くっきー ちょこれーと ぷりん ぽっぷこーん びーる わいん ばす たくしー へりこぷたー ろけっと よっと まふらー ねくたい りぼん ばけつ べっど どあ てれび らじお かめら ぽすと ぎたー ばいおりん とらんぺっと さっかー ぼうりんぐ まいく すぷーん ぷれぜんと さんた ろぼっと ぱらしゅーと ちゅーりっぷ てんと すまほ ぱそこん'.split(' ');
PIC.forEach(p=>{if(KATA_PIC.includes(p.r))p.k=kata(p.r)});
Object.entries({つき:'月',ほし:'星',はな:'鼻',はし:'箸',くも:'クモ',かに:'カニ',かめ:'亀',かば:'カバ',たて:'盾',けん:'剣',いか:'イカ',たこ:'タコ',わに:'ワニ',はと:'鳩',わし:'鷲',とら:'虎',さる:'猿',くり:'栗',なす:'ナス',もも:'桃',はち:'蜂',あり:'蟻',ばら:'バラ',かき:'柿',りす:'リス',さめ:'サメ',えび:'エビ',おに:'鬼',かぎ:'鍵',かさ:'傘',ぞう:'象',しか:'鹿',くま:'熊',うし:'牛',うま:'馬',ぶた:'豚',やぎ:'ヤギ',へび:'ヘビ'}).forEach(([r,k])=>{if(PICM.has(r))PICM.get(r).k=k});
const CLUE=CLUE_SRC.split('\n').map(l=>{const[r,k,h]=l.split(':');return{r,k,h}});
const EN=EN_SRC.split(',').map(x=>{const[r,e,s]=x.split(':');const rr=r.replace(/\d/,'');return{r:rr,e,s,k:r==='はな2'?'鼻':r==='しろ2'?'城':(rr==='はな'?'花':rr==='しろ'?'白':rr==='はし'?'橋':rr==='くも'?'雲':rr==='かみ'?'紙':rr==='あめ'?'雨':rr==='ひ'?'火':rr==='き'?'木':rr==='え'?'絵':rr==='ち'?'血':rr==='ね'?'根':rr==='と'?'戸':rr==='て'?'手':rr==='め'?'目':rr==='かわ'?'川':rr==='ふく'?'服':rr==='きん'?'金':rr==='ぎん'?'銀':rr==='ふえ'?'笛':rr==='はち'?'蜂':rr==='くま'?'熊':rr==='にわ'?'庭':rr==='かね'?'鐘':rr==='すず'?'鈴':rr==='ぬの'?'布':rr==='つの'?'角':rr==='たね'?'種':rr==='あい'?'愛':rr==='くさ'?'草':rr==='たて'?'盾':rr==='はた'?'旗':rr==='あし'?'足':rr==='かに'?'カニ':rr==='あり'?'蟻':rr==='しか'?'鹿':rr==='いし'?'石':rr==='すな'?'砂':rr==='いと'?'糸':rr==='はり'?'針':rr==='えき'?'駅':({ぼうし:'帽子',とり:'鳥',まめ:'豆',かぜ:'風',そら:'空',くち:'口',みみ:'耳',ゆみ:'弓',かぎ:'鍵',まど:'窓',ふね:'船',ひつじ:'羊',しお:'塩',みち:'道',うた:'歌',もり:'森',はこ:'箱',いぬ:'犬',ねこ:'猫',ほね:'骨',とけい:'時計',ともだち:'友達',かえる:'カエル',ゆめ:'夢'}[rr]||(FM.get(rr)||{k:rr}).k))}});
const AMAP=new Map();[...CLUE,...PIC].forEach(w=>{if(!AMAP.has(w.r))AMAP.set(w.r,w)});
const A=[...AMAP.values()].filter(w=>w.r.length>1);
const D=new Set(DICT.d.split(' '));A.forEach(a=>D.add(a.r));EN.forEach(a=>D.add(a.r));
const isWord=r=>D.has(r);
const dispOf=r=>(AMAP.get(r)||FM.get(r)||{k:r}).k;
const J2=DICT.j,JSET=new Set(),JIN={},JOUT={};
for(let i=0;i<J2.length;i+=2){const a=J2[i],b=J2[i+1];JSET.add(a+b);(JIN[b]=JIN[b]||[]).push(a);(JOUT[a]=JOUT[a]||[]).push(b)}
const JR=DICT.r.split(' ').map(x=>{const c=!x.endsWith(';');if(!c)x=x.slice(0,-1);return{k:x.slice(0,2),r:x.slice(2),c}}).filter(x=>!NG.test(x.k));
const JRM=new Map(JR.map(x=>[x.k,x]));
/* ---------- 五十音 ---------- */
const GO=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わ　　　を','ん　　　　'];
const GP={};GO.forEach((row,c)=>[...row].forEach((x,r)=>{if(x!=='　')GP[x]=[c,r]}));
const G46=GO.join('').replace(/　/g,'');
const DAK={が:'か',ぎ:'き',ぐ:'く',げ:'け',ご:'こ',ざ:'さ',じ:'し',ず:'す',ぜ:'せ',ぞ:'そ',だ:'た',ぢ:'ち',づ:'つ',で:'て',ど:'と',ば:'は',び:'ひ',ぶ:'ふ',べ:'へ',ぼ:'ほ'};
const HAN={ぱ:'は',ぴ:'ひ',ぷ:'ふ',ぺ:'へ',ぽ:'ほ'};
const UND={};Object.entries(DAK).forEach(([a,b])=>UND[b]=a);
const SML={ぁ:'あ',ぃ:'い',ぅ:'う',ぇ:'え',ぉ:'お',っ:'つ',ゃ:'や',ゅ:'ゆ',ょ:'よ'};
const base=c=>DAK[c]?[DAK[c],'゛']:HAN[c]?[HAN[c],'゜']:SML[c]?[SML[c],'小']:[c,''];
const plain=w=>[...w].every(c=>GP[c]);
const mv=(c,dc,dr)=>{const p=GP[c];if(!p||c==='ん')return null;const c2=p[0]+dc,r2=p[1]+dr;if(c2<0||c2>9||r2<0||r2>4)return null;const x=GO[c2][r2];return x==='　'?null:x};
const mvw=(w,dc,dr)=>{let o='';for(const c of w){const x=mv(c,dc,dr);if(!x)return null;o+=x}return o};
/* ---------- 図を描く道具 ---------- */
const INK='#16161a',RED='#d3202f',BLU='#1f6fd0',GRY='#8b8b93',PALE='#ececf0';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=(x,y,s,z=24,o={})=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${o.a||'middle'}" dominant-baseline="central" fill="${o.f||INK}" font-weight="${o.w||700}"${o.ls?` letter-spacing="${o.ls}"`:''}${o.x||''}>${esc(s)}</text>`;
const rc=(x,y,w,h,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f||'#fff'}" stroke="${o.s===undefined?INK:o.s}" stroke-width="${o.sw||1.6}"${o.r?` rx="${o.r}"`:''}/>`;
const ln=(x1,y1,x2,y2,o={})=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.s||INK}" stroke-width="${o.sw||2}" stroke-linecap="round"${o.d?` stroke-dasharray="${o.d}"`:''}/>`;
const ar=(x1,y1,x2,y2,o={})=>{const s=o.s||INK,w=o.sw||3,h=o.h||w*3.2,a=Math.atan2(y2-y1,x2-x1),p=(d,e)=>`${(x2-h*d*Math.cos(a)-h*e*Math.sin(a)).toFixed(1)},${(y2-h*d*Math.sin(a)+h*e*Math.cos(a)).toFixed(1)}`;return ln(x1,y1,x2-h*.8*Math.cos(a),y2-h*.8*Math.sin(a),{s,sw:w})+`<polygon points="${x2},${y2} ${p(1.1,.62)} ${p(1.1,-.62)}" fill="${s}"/>`};
const ic=(n,x,y,s)=>ICONS[n]?`<svg x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" viewBox="0 0 32 32">${ICONS[n]}</svg>`:'';
const ro=(s,a,x,y)=>`<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
const Q=(x,y,z=30)=>t(x,y,'？',z,{f:RED,w:900});
const cells=(x,y,n,s,fn=()=>'',o={})=>range(n).map(i=>rc(x+i*s,y,s,s,typeof o==='function'?o(i):o)+(fn(i)||'')).join('');
/* 下に置く「1 2 3 ＝ ？」 */
const eq=(y,n,o={})=>{const s=o.s||30,w=n*(s+4)+70,x=200-w/2;return range(n).map(i=>t(x+i*(s+4)+s/2,y,o.lab?o.lab[i]:i+1,o.z||25,{f:o.f||RED})).join('')+t(x+n*(s+4)+18,y,'＝',24)+Q(x+n*(s+4)+52,y,28)};
/* ---------- 言葉選び ---------- */
const chooseAns=(r,want,fil,pool=A)=>{if(want)return fil(want)?{r:want,k:dispOf(want)}:null;for(let i=0;i<60;i++){const a=r.pick(pool);if(fil(a.r))return a}return null};
const noSmall=w=>![...w].some(c=>SML[c]||c==='ー');
const FC=F.filter(w=>w.c&&(w.k!==w.r||AMAP.has(w.r))),FP=FC.filter(w=>plain(w.r)&&w.r.length<=4);
/* 二つの言葉が同じ字を含む（＝見ただけで分かる）かどうか */
const shareKanji=(a,b)=>[...a].some(c=>/[一-龥]/.test(c)&&b.includes(c));

/* ---------- 変換の法則（五十音・抜く・入れかえる…） ---------- */
const OPS=[
['逆から読む',w=>[...w].reverse().join('')],
['最初の文字を取る',w=>w.slice(1)],
['最後の文字を取る',w=>w.slice(0,-1)],
['まん中の文字を取る',w=>w.length%2?w.slice(0,(w.length-1)/2)+w.slice((w.length+1)/2):null],
['1つおきに読む（1、3、5文字目）',w=>w.length>3?[...w].filter((_,i)=>i%2===0).join(''):null],
['1つおきに読む（2、4文字目）',w=>w.length>3?[...w].filter((_,i)=>i%2).join(''):null],
['最初と最後の文字だけ読む',w=>w.length>3?w[0]+w.at(-1):null],
['最初と最後の文字を入れかえる',w=>w.length>2?w.at(-1)+w.slice(1,-1)+w[0]:null],
['最初の文字を最後に回す',w=>w.length>2?w.slice(1)+w[0]:null],
['最後の文字を最初に回す',w=>w.length>2?w.at(-1)+w.slice(0,-1):null],
['濁点をすべて取る',w=>{const o=[...w].map(c=>DAK[c]||c).join('');return o===w?null:o}],
['濁点と半濁点をすべて取る',w=>{const o=[...w].map(c=>DAK[c]||HAN[c]||c).join('');return o===w?null:o}],
['最初の文字に濁点をつける',w=>UND[w[0]]?UND[w[0]]+w.slice(1):null],
['最後の文字に濁点をつける',w=>UND[w.at(-1)]?w.slice(0,-1)+UND[w.at(-1)]:null],
['最初の文字を五十音で1つ後ろにする',w=>{const i=G46.indexOf(w[0]);return i<0||i>44?null:G46[i+1]+w.slice(1)}],
['最初の文字を五十音で1つ前にする',w=>{const i=G46.indexOf(w[0]);return i<1?null:G46[i-1]+w.slice(1)}],
['最後の文字を五十音で1つ後ろにする',w=>{const i=G46.indexOf(w.at(-1));return i<0||i>44?null:w.slice(0,-1)+G46[i+1]}],
['最後の文字を五十音で1つ前にする',w=>{const i=G46.indexOf(w.at(-1));return i<1?null:w.slice(0,-1)+G46[i-1]}],
['全部の文字を五十音で1つ後ろにする',w=>{let o='';for(const c of w){const i=G46.indexOf(c);if(i<0||i>44)return null;o+=G46[i+1]}return o}],
['全部の文字を五十音で1つ前にする',w=>{let o='';for(const c of w){const i=G46.indexOf(c);if(i<1)return null;o+=G46[i-1]}return o}],
['伸ばし棒を取る',w=>w.includes('ー')?w.replace(/ー/g,''):null],
['小さい文字を取る',w=>{const o=[...w].filter(c=>!SML[c]).join('');return o===w?null:o}],
['2文字目を取る',w=>w.length>3?w[0]+w.slice(2):null],
['後ろから2文字目を取る',w=>w.length>4?w.slice(0,-2)+w.at(-1):null],
['前から2文字だけ読む',w=>w.length>3?w.slice(0,2):null],
['後ろから2文字だけ読む',w=>w.length>3?w.slice(-2):null],
];
/* 例に合う法則をすべて探し、？の答えの候補を返す（文字を足す・置きかえる法則は例から推定） */
const fitOps=(ex,q)=>{const out=new Map(),add=(o,n)=>{if(o&&isWord(o)&&!out.has(o))out.set(o,n)};
 const L=[...OPS];
 const[a0,b0]=ex[0];
 if(b0.length===a0.length+1){if(b0.endsWith(a0))L.push([`最初に「${b0[0]}」を足す`,w=>b0[0]+w]);if(b0.startsWith(a0))L.push([`最後に「${b0.at(-1)}」を足す`,w=>w+b0.at(-1)]);
  for(let i=1;i<a0.length;i++)if(a0.slice(0,i)+b0[i]+a0.slice(i)===b0)L.push([`${i}文字目の後ろに「${b0[i]}」を足す`,w=>w.slice(0,i)+b0[i]+w.slice(i)])}
 if(b0.length===a0.length)for(let i=0;i<a0.length;i++)if(a0[i]!==b0[i]){L.push([`「${a0[i]}」を「${b0[i]}」に変える`,w=>w.includes(a0[i])?w.replaceAll(a0[i],b0[i]):null]);L.push([`${i+1}文字目を「${b0[i]}」に変える`,w=>w.length>i?w.slice(0,i)+b0[i]+w.slice(i+1):null])}
 if(b0.length<a0.length)for(const c of new Set(a0))if(a0.replaceAll(c,'')===b0)L.push([`「${c}」を取る`,w=>w.includes(c)?w.replaceAll(c,''):null]);
 for(let dc=-2;dc<=2;dc++)for(let dr=-2;dr<=2;dr++)if(dc||dr)L.push(['五十音表の上で動かす',w=>mvw(w,dc,dr)]);
 for(const[n,f]of L)if(ex.every(([x,y])=>f(x)===y))add(f(q),n);
 return out};

/* ======================= 謎の型 ======================= */
const FAM=[];
const def=(id,name,cat,skill,lvs,want,make,look)=>FAM.push({id,name,cat,skill,lvs,want,make,look});

/* 1 特殊矢印（五十音表の上で動く） */
let YP=null;const yp=()=>{if(YP)return YP;YP={};const S=new Map(FP.map(w=>[w.r,w]));for(const[k,dc,dr]of[['←',1,0],['→',-1,0],['↓',0,1],['↑',0,-1],['←←',2,0],['→→',-2,0],['↓↓',0,2],['↑↑',0,-2],['←↓',1,1],['←↑',1,-1],['→↓',-1,1],['→↑',-1,-1]]){YP[k]=[];for(const w of FP){if(w.r.length<2)continue;const o=mvw(w.r,dc,dr);if(o&&S.has(o))YP[k].push([w.r,o])}}return YP};
const DV={'←':[-1,0],'→':[1,0],'↓':[0,1],'↑':[0,-1]};
const drawAr=(x,y,k,z=38)=>{const g=[...k];if(g.length===2&&g[0]===g[1]){const[d,e]=DV[g[0]];const z2=z*1.0;return ar(x-d*z2*.75,y-e*z2*.62,x+d*z2*.75,y+e*z2*.62,{s:BLU,sw:5})+(d?ln(x-d*2,y-7,x-d*2,y+7,{s:BLU,sw:3}):ln(x-7,y-e*2,x+7,y-e*2,{s:BLU,sw:3}))}
 return g.map((c,i)=>{const[d,e]=DV[c],o=g.length===2?(i?20:-20):0;return ar(x+o-d*z*.38,y-e*z*.38,x+o+d*z*.38,y+e*z*.38,{s:BLU,sw:5})}).join('')};
def('yaji','矢印の変換','図形／イラスト','分析力',[3,4,5],true,(r,lv,want)=>{const P=yp(),one=['←','→','↓','↑'];
 let exK,qK;if(lv===3){qK=r.pick(one);exK=[qK,qK]}else if(lv===4){const s=r.shuf(one);qK=s[0];exK=[s[1],s[2]]}else{const s=r.shuf(one);qK=r.pick(['←←','→→','↓↓','↑↑','←↓','←↑','→↓','→↑']);exK=[s[0],s[1],s[2]]}
 let qs=P[qK];if(want)qs=qs.filter(p=>p[1]===want);if(!qs.length)return null;const qg=qs.filter(p=>AMAP.has(p[1])||ENR.has(p[1]));const q=r.pick(qg.length>3&&!want?qg:qs);
 const used=new Set(q),ex=[];for(const k of exK){const c=P[k].filter(p=>!used.has(p[0])&&!used.has(p[1]));if(!c.length)return null;const e=r.pick(c);e.forEach(w=>used.add(w));ex.push(e)}
 if(lv===3){const f=fitOps(ex,q[0]);if(f.size!==1)return null}
 const rows=[...ex.map((e,i)=>[e,exK[i]]),[q,qK]],h=rows.length===4?82:100,y0=200-h*(rows.length-1)/2;
 const g=rows.map(([e,k],i)=>{const y=y0+i*h;return t(105,y,e[0],38,{ls:4})+drawAr(200,y,k)+(i===rows.length-1?Q(300,y,40):t(300,y,e[1],38,{ls:4}))}).join('');
 const W={'←':'左（次の行。か→さ）','→':'右（前の行。さ→か）','↓':'下（次の段。か→き）','↑':'上（前の段。き→か）'};
 return{svg:g,ans:q[1],hints:['矢印は「変化」ではなく「動く向き」を表している。','1文字ずつ見比べよう。ひらがなが規則正しく並んだ表を思い出して。','縦書きの五十音表（右端が「あいうえお」）の上で、矢印の向きに文字を動かす。'],
 sol:`五十音表（右からあ行、か行…）の上で、1文字ずつ矢印の向きに動かす。${uniq([...qK]).map(c=>`「${c}」は${W[c]}`).join('、')}${qK[0]===qK[1]?'を2回分（長い矢印）':''}。「${q[0]}」→「${q[1]}」。`,
 chk:lv===3?'抜く・足す・ずらすなど約60種類の法則を例に当てはめ、残る答えが1つだけと確認':'例の言葉、答えの言葉とも辞書にあり、矢印の向きどおりに動くことを確認'}},
 '言葉の間に色つきや長さの違う矢印があったら、五十音表の上の移動を疑う。');

/* 2 五十音表 */
def('gojuon','五十音表','題材系','ひらめき力',[3,4,5],true,(r,lv,want)=>{
 const a=chooseAns(r,want,w=>w.length>=3&&w.length<=6&&noSmall(w)&&[...w].every(c=>GP[base(c)[0]]));if(!a)return null;
 const cs=[...a.r].map(base),pos=cs.map(c=>GP[c[0]]);let c0=0,c1=10;
 if(lv>=4){c0=Math.min(...pos.map(p=>p[0]));c1=Math.max(...pos.map(p=>p[0]));if(c1-c0>6)return null;while(c1-c0<3){if(c0>0&&(r()<.5||c1>=10))c0--;else c1++}if(c1<7||c0>9){if(c1<7&&7-c0<=6)c1=7;else return null}}
 const ori=lv===5?r.pick(['tate','yoko','mirror']):'tate';
 const mask=(o,cc,rr)=>cc>=0&&cc<=10&&GO[cc][rr]!=='　';
 const read=(off,o)=>pos.map(([c,ro2])=>GO[c-c0+off]&&GO[c-c0+off][ro2]);
 /* 検証: 形が同じになる場所すべてに当てはめて読む */
 const n=c1-c0+1,cand=new Set();
 const put=(cc,rr,o)=>o==='tate'?[n-1-cc,rr]:o==='mirror'?[cc,rr]:[rr,cc];
 const shape=(off,o)=>{const m=new Set();for(let c=0;c<n;c++)for(let q=0;q<5;q++)if(off+c<=10&&GO[off+c][q]!=='　')m.add(put(c,q,o).join());return m};
 const me=shape(c0,ori),mk=pos.map(([c,q])=>put(c-c0,q,ori).join());
 for(const o of(lv===5?['tate','yoko','mirror']:['tate']))for(let off=0;off+n<=11;off++){const m=shape(off,o);if(m.size!==me.size||[...m].some(x=>!me.has(x)))continue;const inv={};for(let c=0;c<n;c++)for(let q=0;q<5;q++)if(GO[off+c][q]!=='　')inv[put(c,q,o).join()]=GO[off+c][q];
  const s=mk.map((k,i)=>{const ch=inv[k];return cs[i][1]==='゛'?UND[ch]:cs[i][1]==='゜'?Object.keys(HAN).find(h=>HAN[h]===ch):ch}).join('');if(isWord(s))cand.add(s)}
 if(cand.size!==1||!cand.has(a.r))return null;
 const cols=ori==='yoko'?5:n,rowsN=ori==='yoko'?n:5,s=Math.min(lv===3?32:46,Math.floor(270/rowsN),Math.floor(360/cols)),x0=200-cols*s/2,y0=165-rowsN*s/2;
 let g=[...me].map(k=>{const[x,y]=k.split(',').map(Number);return rc(x0+x*s,y0+y*s,s,s)}).join('');
 const at={};mk.forEach((k,i)=>(at[k]=at[k]||[]).push(i+1));
 for(const k in at){const[x,y]=k.split(',').map(Number);g+=t(x0+(x+.5)*s,y0+(y+.5)*s,at[k].join('・'),at[k].length>1?s*.38:s*.6,{f:RED})}
 g+=eq(355,cs.length,{lab:cs.map((c,i)=>(i+1)+c[1]),s:36});
 return{svg:g,ans:a.r,disp:a.k,hints:['マスの並び方、とくに欠けている所に注目。何かの表の形をしている。','5マス1組で並び、途中だけマスが少ない。日本語でいちばん有名な表は？',`五十音表${lv>3?'の一部分':''}。欠けている所が「や行」や「わ行」。${ori==='yoko'?'横書きの表になっている。':ori==='mirror'?'左から右へ、あ行、か行…と並ぶ向き。':'右から左へ、あ行、か行…と並ぶ。'}`],
 sol:`マスは五十音表${lv>3?`（${GO[c0][0]}行〜${GO[c1][0]}行）`:''}。番号の順に ${[...a.r].map((c,i)=>`${i+1}＝${c}`).join('、')}。`,
 chk:`同じ形になる場所を表の全体${lv===5?'と3通りの向き':''}で探し、言葉になる読み方が1つだけと確認`}},
 '5マスずつの列と、欠けのある列を見たら五十音表。欠けは「や行」「わ行」。');

/* 3 題材のマス（曜日、惑星、干支…） */
def('narabi','並びのマス埋め','題材系','ひらめき力',[3,4,5],true,(r,lv,want)=>{
 const sq=r.pick(SEQ.filter(s=>s.v.length>=4&&s.v.join('').length>8));const off=lv===5&&sq.loop?r.int(sq.v.length):0;const v=[...sq.v.slice(off),...sq.v.slice(0,off)];
 const a=chooseAns(r,want,w=>w.length>=3&&w.length<=6&&!sq.v.includes(w)&&[...w].every(c=>sq.v.some(x=>x.includes(c))),r()<.6?A:FC);if(!a)return null;
 const used=new Set(),num={};for(const[i,c]of[...a.r].entries()){const o=[];v.forEach((x,y)=>[...x].forEach((d,z)=>{if(d===c&&!used.has(y+','+z))o.push([y,z])}));if(!o.length)return null;const fr=o.filter(p=>!Object.values(num).some(n=>n[0]===p[0]));const p=r.pick(fr.length?fr:o);used.add(p.join());num[i+1]=p}
 if(new Set(Object.values(num).map(p=>p[0])).size<Math.min(3,a.r.length))return null;
 const all=[];v.forEach((x,y)=>[...x].forEach((_,z)=>used.has(y+','+z)||all.push([y,z])));
 const tot=v.join('').length,show=r.shuf(all).slice(0,lv===3?Math.max(2,Math.round(tot*.18)):lv===4?1:0);
 const cand=new Set();for(const s of SEQ)for(let o=0;o<(s.loop?s.v.length:1);o++)for(const rev of[0,1]){let u=[...s.v.slice(o),...s.v.slice(0,o)];if(rev)u=[...u].reverse();if(u.length!==v.length||u.some((x,i)=>x.length!==v[i].length)||show.some(([y,z])=>u[y][z]!==v[y][z]))continue;const w=Object.values(num).map(([y,z])=>u[y][z]).join('');if(isWord(w))cand.add(w)}
 if(cand.size!==1||!cand.has(a.r))return null;
 const m=v.length,mx=Math.max(...v.map(x=>x.length)),s=Math.min(38,Math.floor(300/m),Math.floor(330/mx)),gap=Math.min(6,Math.floor((310-s*m)/m)),x0=200-mx*s/2,y0=165-(m*(s+gap)-gap)/2;let g='';
 v.forEach((x,y)=>{g+=cells(x0,y0+y*(s+gap),x.length,s,z=>{const n=Object.entries(num).find(([,p])=>p[0]===y&&p[1]===z);const cx=x0+(z+.5)*s,cy=y0+y*(s+gap)+s/2;return n?t(cx,cy,n[0],s*.62,{f:RED}):show.some(p=>p[0]===y&&p[1]===z)?t(cx,cy,x[z],s*.62):''})});
 g+=eq(362,a.r.length);
 return{svg:g,ans:a.r,disp:a.k||dispOf(a.r),hints:[`段の数は${m}。${m}個で1組のものは？`,`文字数のリズムに注目。${v.map(x=>x.length).join('・')} 文字。${sq.loop&&off?'始まりの位置はずれている。':''}`,`入るのは「${sq.n}」。${off?`「${v[0]}」から始まる。`:''}`],
 sol:`入るのは${sq.n}：${v.join('、')}。番号の順に拾うと「${a.r}」。`,chk:`手持ちの並び${SEQ.length}種類すべて（逆順、始まりのずれも）をマスに当てはめ、答えが1つだけと確認`}},
 '段の数を数える。4＝四季・方角、5＝指・五感、7＝曜日・虹、8＝惑星、12＝月・干支・星座。');

/* 4 頭文字の列 */
def('kashira','頭文字の列','題材系','分析力',[3,4],true,(r,lv,want)=>{
 const SS=SEQ.filter(s=>s.v.length>=4&&s.id!=='yobi2'),has=c=>SS.filter(s=>s.v.some(x=>x[0]===c));
 const a=chooseAns(r,want,w=>w.length>=2&&w.length<=(lv===3?3:4)&&[...w].every(c=>has(c).length),r()<.7?A:FC);if(!a)return null;const used=new Set(),rows=[];
 for(const c of a.r){const o=has(c).filter(s=>!used.has(s.id));if(!o.length)return null;const s=r.pick(o);used.add(s.id);const ini=s.v.map(x=>x[0]);const ix=r.pick(ini.map((x,i)=>x===c?i:-1).filter(i=>i>=0));let lo=0,hi=ini.length;if(ini.length>8){lo=Math.max(0,Math.min(ix-3,ini.length-7));hi=lo+7}
  const vis=ini.slice(lo,hi),q=ix-lo;const c2=new Set();for(const u of SEQ){const I=u.v.map(x=>x[0]);const LL=u.loop?[...I,...I]:I;for(let o2=0;o2+vis.length<=LL.length;o2++)if(vis.every((x,i)=>i===q||LL[o2+i]===x))c2.add(LL[o2+q])}
  if(c2.size!==1)return null;rows.push({s,vis,q,lo:lo>0,hi:hi<ini.length})}
 const h=Math.min(84,270/rows.length),y0=170-h*(rows.length-1)/2;let g='';
 rows.forEach((w,i)=>{const n=w.vis.length,sp=Math.min(44,330/n),x0=200-sp*(n-1)/2,y=y0+i*h;if(w.lo)g+=t(x0-sp*.75,y,'…',20,{f:GRY});if(w.hi)g+=t(x0+sp*(n-.25),y,'…',20,{f:GRY});w.vis.forEach((c,j)=>g+=j===w.q?rc(x0+j*sp-17,y-17,34,34,{s:RED,sw:2.4})+t(x0+j*sp,y,i+1,21,{f:RED}):t(x0+j*sp,y,c,28))});
 g+=eq(350,a.r.length);
 return{svg:g,ans:a.r,disp:a.k||dispOf(a.r),hints:['1段ごとに独立している。各段は、順番が決まっているものの一部だけを抜き出した列。','書いてあるのは、それぞれの言葉の「最初の1文字」。声に出して数えたり並べたりしてみよう。',`上から順に ${rows.map(w=>w.s.n).join('／')}。`],
 sol:rows.map((w,i)=>`${i+1}段目は${w.s.n}の頭文字 → ${a.r[i]}`).join('。')+'。',chk:'各段の空欄を手持ちの並びすべてと照らし合わせ、入る文字が1つだけと確認'}},
 'ばらばらのかなが順番に並んでいたら、頭文字だけを抜いた「決まった並び」。');

/* 5 分数 */
const ENP=EN.filter(e=>PICM.has(e.r)&&/^[A-Z]+$/.test(e.s)&&!['まうす','くらぶ','べる'].includes(e.e));
def('bunsu','分数の謎','言葉遊び','分析力',[3,4,5],true,(r,lv,want)=>{let g='',a,hints,sol,chk;
 const fr=(x,y,p,q,z=24)=>t(x,y-z*.72,p,z)+ln(x-z*.85,y,x+z*.85,y,{sw:2.4})+t(x,y+z*.72,q,z);
 const type=want?r.pick(['g46','pic']):lv===3?'abc':lv===4?r.pick(['g46','pic','pic']):'enpic';
 if(type==='abc'){const e=r.pick(EN.filter(e=>e.s.length>=4&&e.s.length<=6&&!['まうす','べる'].includes(e.e)&&EN.filter(x=>x.s===e.s).length===1));a={r:e.r,k:e.k};const n=e.s.length,sp=Math.min(70,340/n);[...e.s].forEach((c,i)=>g+=fr(200+(i-(n-1)/2)*sp,180,c.charCodeAt(0)-64,26,27));g+=t(200,310,'日本語で答えよ',20,{w:500});
  hints=['分母がどれも同じ。26個で1組のものは？','アルファベットは26文字。分子は「何番目か」。','読めた英単語を日本語にすれば答え。'];sol=`分母26はアルファベット。${[...e.s].map(c=>`${c.charCodeAt(0)-64}＝${c}`).join('、')} で「${e.s}」。日本語で「${e.r}」。`;chk='26文字との対応は1通り。つづりが辞書の1語だけに対応することを確認'}
 else if(type==='g46'){a=chooseAns(r,want,w=>w.length>=3&&w.length<=5&&plain(w));if(!a)return null;const n=a.r.length,sp=Math.min(74,340/n);[...a.r].forEach((c,i)=>g+=fr(200+(i-(n-1)/2)*sp,190,G46.indexOf(c)+1,46,27));
  hints=['分母がどれも同じ46。46個で1組のものは？','アルファベットの26では足りない。もっと身近な文字の表は「五十」といいながら…','五十音は、じつは46文字。あ＝1、い＝2、…、ん＝46。'];sol=`いまの五十音は「あ」から「ん」まで46文字。${[...a.r].map(c=>`${G46.indexOf(c)+1}＝${c}`).join('、')}。`;chk='46文字との対応が1通りで、答えが辞書にあることを確認'}
 else if(type==='pic'){a=chooseAns(r,want,w=>w.length>=3&&w.length<=5&&[...w].every(c=>PIC.some(p=>p.r.includes(c)&&p.r!==w)));if(!a)return null;const n=a.r.length,sp=Math.min(92,360/n),us=new Set();for(const[i,c]of[...a.r].entries()){const p=r.pick(PIC.filter(p=>p.r.includes(c)&&p.r.length>1&&p.r!==a.r&&!us.has(p.r))||[]);if(!p)return null;us.add(p.r);const x=200+(i-(n-1)/2)*sp;const ks=[...p.r].map((d,j)=>d===c?j+1:0).filter(Boolean);g+=ic(p.i,x,140,Math.min(68,sp-14))+fr(x,238,r.pick(ks),p.r.length,24)}
  const L=[...us];hints=['分数の分母は絵によって違う。絵の「何か」の数を表している。','絵の名前をひらがなにして、文字数を数えてみよう。','分母は名前の文字数、分子は「その何文字目か」。'];sol=`分母は名前の文字数、分子は何文字目か。${L.map((w,i)=>`${w}→${a.r[i]}`).join('、')}。`;chk='分母と絵の名前の文字数が一致し、拾った文字が辞書の言葉になることを確認'}
 else{const e=r.pick(EN.filter(e=>e.s.length>=3&&e.s.length<=5&&!['まうす','べる'].includes(e.e)&&EN.filter(x=>x.s===e.s).length===1));const n=e.s.length,sp=Math.min(92,360/n),us=[];for(const[i,c]of[...e.s].entries()){const o=ENP.filter(p=>p.s.includes(c)&&!us.includes(p)&&p.s!==e.s);if(!o.length)return null;const p=r.pick(o);us.push(p);const x=200+(i-(n-1)/2)*sp,ks=[...p.s].map((d,j)=>d===c?j+1:0).filter(Boolean);g+=ic(PICM.get(p.r).i,x,130,Math.min(68,sp-14))+fr(x,228,r.pick(ks),p.s.length,24)}
  if(!us.some(p=>p.s.length!==p.r.length))return null;a={r:e.r,k:e.k};g+=t(200,330,'日本語で答えよ',20,{w:500});
  hints=['分母は絵の名前の文字数、と考えたいが、数が合わない絵がある。','文字数が合うように、絵の名前を別の言葉で言いかえよう。','英語にする。出てきた英単語を、最後に日本語へ。'];sol=`絵を英語にすると分母と文字数が合う。${us.map((p,i)=>`${p.s}→${e.s[i]}`).join('、')} で「${e.s}」。日本語で「${e.r}」。`;chk='日本語では文字数が合わず、英語でだけ分母と一致する絵を必ず含むことを確認'}
 return{svg:g,ans:a.r,disp:a.k,hints,sol,chk}},
 '分母は「全部で何個か」。26＝アルファベット、46＝五十音、7＝曜日。ばらばらなら文字数。');

/* 6 たぬき・めがね */
const eraser=(x,y,s)=>`<g transform="translate(${x-s/2} ${y-s/2}) scale(${s/64})"><g transform="rotate(-24 32 32)"><rect x="8" y="20" width="48" height="24" rx="4" fill="#f7f7fa" stroke="#555" stroke-width="1.5"/><rect x="24" y="20" width="32" height="24" rx="2" fill="#2f74d0"/><rect x="24" y="28" width="32" height="8" fill="#fff"/></g></g>`;
def('tanuki','たぬき・めがね問題','言葉遊び','ひらめき力',[3,4,5],true,(r,lv,want)=>{
 const nd=lv===5?2:1,nr=lv===3?1:2;const rep=INST.filter(x=>x[2]==='rep'),del=INST.filter(x=>x[2]==='del');
 const a=chooseAns(r,want,w=>w.length>=3&&w.length<=7&&rep.some(x=>w.includes(x[4])));if(!a)return null;let c=a.r;const ins=[];
 const cr=r.shuf(rep.filter(x=>a.r.includes(x[4])&&!a.r.includes(x[3])));if(cr.length<nr)return null;const tg=new Set();for(const x of cr){if(ins.length>=nr)break;if(tg.has(x[4])||[...tg].some(z=>z.includes(x[4])||x[4].includes(z)))continue;if(!c.includes(x[4]))continue;c=c.replaceAll(x[4],x[3]);tg.add(x[4]);ins.push(x)}
 if(ins.length<nr)return null;
 const dl=[];for(const x of r.shuf(del)){if(dl.length>=nd)break;if(a.r.includes(x[3][0])||c.includes(x[3][0])||dl.some(d=>d[3].includes(x[3][0])))continue;dl.push(x)}if(dl.length<nd)return null;
 for(const x of dl){const k=x[3].length>1?1+r.int(2):2+r.int(2);for(let i=0;i<k;i++){const p=r.int(c.length+1);c=c.slice(0,p)+x[3]+c.slice(p)}}
 if(c.length>13)return null;const I=r.shuf([...ins,...dl]);const app=(w,x)=>w.replaceAll(x[3],x[4]);
 const perm=(l)=>l.length<2?[l]:l.flatMap((x,i)=>perm([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p]));for(const p of perm(I))if(p.reduce(app,c)!==a.r)return null;if(isWord(c))return null;
 let g=t(200,125,c,Math.min(46,350/c.length),{ls:3});const sp=350/I.length;I.forEach((x,i)=>{const X=200+(i-(I.length-1)/2)*sp,Y=255;
  if(x[5]&&r()<.75){g+=ic(x[5],X,Y-8,72);if(x[5]==='raccoon')g+=`<path d="M${X-9} ${Y-38}q9 -15 18 0q-9 8 -18 0z" fill="#3e9b4f"/>`;g+=cells(X-x[1].length*8,Y+38,x[1].length,16,()=>'',{sw:1.2})}
  else if(x[0]==='消しゴム')g+=eraser(X,Y,78);else g+=rc(X-sp/2+8,Y-32,sp-16,64,{r:10,f:'#fff7e0',s:'#d9a400'})+t(X,Y,x[0],Math.min(28,(sp-26)/x[0].length))});
 return{svg:g,ans:a.r,disp:a.k,hints:['上の文字列はそのままでは読めない。下にあるものを、ひらがなで声に出してみよう。','名前が「命令」になっている。「○ぬき」「○が△」のように区切れないか？',I.map(x=>x[2]==='del'?`「${x[1]}」＝「${x[3]}」をなくす`:`「${x[1]}」＝「${x[3]}」が「${x[4]}」`).join('、')+'。'],
 sol:`${I.map(x=>x[2]==='del'?`${x[1]}＝「${x[3]}」を取る`:`${x[1]}＝「${x[3]}」が「${x[4]}」になる`).join('、')}。「${c}」に当てはめると「${a.r}」。`,chk:'指示をどの順番で行っても同じ答えになることを確認'}},
 '絵や言葉をひらがなで読む。「た・ぬき」「め・が・ね」のように、抜く／〜が〜に変わる、で区切る。');

/* 7 あるなし */
const STOPW=new Set('ひじょう すこし いいかた かたがた たがい いくつ いくら ひとつ うまれ かたづけ けっして かならず たぶん すべて ぜんぶ しだい いったい'.split(' '));
let HW=null;const KJ='犬猫牛馬虎猿熊鹿狐象鰐亀蛇豚蟹赤青白黒緑茶灰耳口頭肩胸腰膝指肘首尻眉一三六七八九市母父兄姉叔伯祖孫妻夫雨雪晴曇霧虹風数回';
const hw=()=>HW||(HW=HIDE.map(h=>({n:h.n,v:h.v,w:FC.filter(w=>w.r.length>=3&&!h.v.includes(w.r)&&!STOPW.has(w.r)&&![...KJ].some(k=>w.k.includes(k))).map(w=>({...w,h:h.v.filter(x=>w.r.includes(x))})).filter(w=>w.h.length===1&&!(w.k===w.r&&w.r.startsWith(w.h[0])&&w.r.length===w.h[0].length+1))})));
def('aruna','あるなし問題','言葉遊び','分析力',[3,4],false,(r,lv)=>{const H=r.pick(hw().filter(h=>h.w.length>=8));const by={};r.shuf(H.w).forEach(w=>(by[w.h[0]]=by[w.h[0]]||[]).push(w));const s=[...r.shuf(Object.values(by).map(l=>l[0])),...Object.values(by).flatMap(l=>l.slice(1,2))],pickd=[],uh={};for(const w of s){if((uh[w.h[0]]||0)>=(H.v.length>6?1:2))continue;uh[w.h[0]]=(uh[w.h[0]]||0)+1;pickd.push(w);if(pickd.length===5)break}if(pickd.length<5)return null;
 const allH=HIDE.flatMap(h=>h.v);const no=r.shuf(FC.filter(w=>w.r.length>=3&&w.r.length<=5&&!allH.some(x=>w.r.includes(x)))).slice(0,7);
 const ar4=pickd.slice(0,4),q=pickd[4],nn=no.slice(0,4),ds=no.slice(4);
 for(const f of[w=>w.length,w=>w[0],w=>w.at(-1),w=>/ん/.test(w),w=>[...w].some(c=>DAK[c]||HAN[c]),w=>/ー/.test(w),w=>[...w].some(c=>SML[c]),w=>new Set(w).size===w.length]){const s1=new Set(ar4.map(w=>f(w.r)));if(s1.size===1&&!nn.some(w=>s1.has(f(w.r))))return null}
 if([...ar4[0].r].some(c=>ar4.every(w=>w.r.includes(c))))return null;const isK=w=>/^[ァ-ヶー]+$/.test(w.k);if(ar4.every(isK)&&!nn.some(isK))return null;
 const sh=w=>lv===3?w.r:w.k,ch=r.shuf([q,...ds]);let g=rc(38,28,150,220,{r:12,s:GRY})+rc(212,28,150,220,{r:12,s:GRY})+t(113,52,'ある',20,{f:RED})+t(287,52,'なし',20,{f:BLU});
 ar4.forEach((w,i)=>g+=t(113,92+i*41,sh(w),Math.min(27,130/sh(w).length)));nn.forEach((w,i)=>g+=t(287,92+i*41,sh(w),Math.min(27,130/sh(w).length)));g+=t(200,280,'「ある」に入るのはどれ？',19,{w:500});
 ch.forEach((w,i)=>g+=t(110+(i%2)*180,320+Math.floor(i/2)*42,CIR[i]+' '+sh(w),Math.min(24,150/(sh(w).length+1))));
 return{svg:g,ans:q.r,disp:q.k,choices:ch.map((w,i)=>({l:CIR[i]+' '+sh(w),r:w.r})),hints:['言葉の意味は関係ない。ひらがなで書き出してみよう。','「ある」の言葉には、別の言葉がまるごと隠れている。',`隠れているのは「${H.n}」の仲間。`],
 sol:`「ある」には${H.n}が隠れている。${[...ar4,q].map(w=>w.r.replace(w.h[0],`【${w.h[0]}】`)).join('、')}。`,chk:'選択肢のうち条件に合うのが1つだけで、文字数や濁点など別の見分け方が成り立たないことを確認'}},
 '意味ではなく文字を見る。ひらがなに直して、中に動物・色・数字などが隠れていないか探す。');

/* 8 共通して入る言葉 */
const KYOK=new Set('うそ いき つめ わく おと もの いた うら いわ ばん きん うし あい くち うみ いと いえ ふく うた かげ かた かみ こえ さか さき しま すみ すじ たね つち つの とし なか なみ にく にわ ぬの ねつ はら ひげ ひも ふえ ふた ほこ まち みせ むね もと やね ゆか わた わに げんき せいと かいしゃ いろ きず くせ さら しる すき そと たな つな てら とこ なわ ぬし のど はい ひざ ふし へや まえ むら めん よこ わざ さむい あき おく いみ みぎ ひと'.split(' '));
let KY=null;const ky=()=>{if(KY)return KY;const m=new Map();for(const w of FC){const L=w.r.length;if(L<4)continue;for(let n=2;n<=3;n++)for(let i=0;i+n<=L;i++){const s=w.r.slice(i,i+n);const a=FM.get(s);if(!a||!AMAP.has(s)&&!KYOK.has(s))continue;if(shareKanji(w.k,a.k)||w.k===w.r&&n>2)continue;if(!m.has(s))m.set(s,[]);m.get(s).push([w,i])}}return KY=[...m].filter(([s,l])=>l.length>=3&&!/^[んーっゃゅょぁぃぅぇぉ]/.test(s))};
def('kyotsu','共通して入る言葉','言葉遊び','ひらめき力',[3,4],false,(r,lv)=>{const[s,l]=r.pick(ky().filter(([s])=>s.length===(lv===3&&r()<.35?3:2)));let c=r.shuf(l).slice(0,3+(s.length===2?1:0));if(c.length<3)return null;if(new Set(c.map(x=>x[1]?1:0)).size<2&&lv>3)return null;
 const n=s.length,pats=c.map(([w,i])=>[w.r.slice(0,i),w.r.slice(i+n)]);let cand=null;for(const[p,q]of pats){const S=new Set();for(const w of D)if(w.length===p.length+n+q.length&&w.startsWith(p)&&w.endsWith(q)){const m=w.slice(p.length,p.length+n);if(!cand||cand.has(m))S.add(m)}cand=S}
 const cw=[...cand].filter(isWord);if(cw.length!==1)return null;
 const h=c.length===4?66:84,y0=170-h*(c.length-1)/2;let g='';c.forEach(([w],i)=>{const[p,q]=pats[i],z=40,tot=w.r.length*z,x0=200-tot/2,y=y0+i*h;[...p].forEach((d,j)=>g+=t(x0+(j+.5)*z,y,d,32));g+=rc(x0+p.length*z+2,y-22,n*z-4,44,{s:RED,sw:2.4});for(let j=1;j<n;j++)g+=ln(x0+(p.length+j)*z,y-20,x0+(p.length+j)*z,y+20,{s:'#e9a5ab',sw:1.2,d:'3 4'});[...q].forEach((d,j)=>g+=t(x0+(p.length+n+j+.5)*z,y,d,32))});
 g+=t(200,345,`共通して入る${n}文字の言葉は？`,20,{w:500});
 return{svg:g,ans:s,disp:dispOf(s),hints:['赤い枠には全部同じ言葉が入り、それぞれ意味の通る言葉になる。','いちばん言葉が思いつきやすい段から攻める。入れた候補を、ほかの段で試そう。',`1文字目は「${s[0]}」。`],sol:c.map(([w])=>`${w.r}${w.k!==w.r?`（${w.k}）`:''}`).join('、')+`。共通するのは「${s}」。`,
 chk:`約${Math.round(D.size/1000)/10}万語の辞書を総当たりし、全部の段に入る言葉が1つだけと確認`}},
 '思いつきやすい段から候補を出し、ほかの段で確かめる。前に付くか後ろに付くかも見る。');

/* 9 和同開珎 */
def('wado','漢字の穴埋め（和同開珎）','パズル','持久力',[3,4],false,(r,lv)=>{const a=r.pick(JR.filter(x=>x.c&&x.k[0]!==x.k[1]));const part=[];const cntIn=lv===4?1:2;
 for(const c of a.k){const i=r.shuf((JIN[c]||[]).filter(x=>{const m=JRM.get(x+c);return m&&!a.k.includes(x)})),o=r.shuf((JOUT[c]||[]).filter(x=>{const m=JRM.get(c+x);return m&&!a.k.includes(x)}));if(i.length<cntIn||o.length<2)return null;const In=i.slice(0,cntIn),Ou=o.filter(x=>!In.includes(x)).slice(0,2);if(Ou.length<2)return null;
  const S=(JOUT[In[0]]||[]).filter(x=>In.every(y=>JSET.has(y+x))&&Ou.every(y=>JSET.has(x+y)));if(S.length!==1)return null;part.push([In,Ou,c])}
 let g='';part.forEach(([In,Ou,c],i)=>{const X=105+i*190,Y=165;g+=rc(X-24,Y-24,48,48,{s:RED,sw:2.6})+t(X,Y,i+1,26,{f:RED});const P=[[0,-1],[-1,0],[1,0],[0,1]];const it=[[In[0],P[0],1],[In[1],P[1],1],[Ou[0],P[2],0],[Ou[1],P[3],0]];it.forEach(([k,[dx,dy],inn])=>{if(!k)return;g+=t(X+dx*72,Y+dy*82,k,33);const p=dx?30:32,q=dx?50:58;g+=inn?ar(X+dx*q,Y+dy*q,X+dx*p,Y+dy*p,{sw:2.4,s:GRY}):ar(X+dx*p,Y+dy*p,X+dx*q,Y+dy*q,{sw:2.4,s:GRY})})});g+=eq(330,2);
 return{svg:g,ans:a.r,disp:a.k,alts:[a.k],hints:['矢印の向きに読むと二字熟語になる漢字が、まん中に入る。','熟語が少ない漢字（候補がしぼれる漢字）から考えるのが近道。',`1は「${part[0][0][0]}□」「□${part[0][1][0]}」。答えの読みは${a.r.length}文字で「${a.r[0]}」から始まる。`],
 sol:part.map(([I,O,c],i)=>`${i+1}＝${c}（${I.map(x=>x+c).join('、')}、${O.map(x=>c+x).join('、')}）`).join('。')+`。答えは「${a.k}」。`,chk:`二字熟語 約${Math.round(JSET.size/1000)/10}万語を総当たりし、それぞれのマスに入る漢字が1つだけと確認`}},
 '熟語の候補が少ない漢字から考える。2つ目の矢印で確かめる。');

/* 10 合体漢字 */
const OKK=new Set([...'明林森岩男好休体信位他仏化何町畑秋和知鳴吹味唱時晴映暗星音意新親校村材板枝植相想思里界雷雪雲露汁油泣活洋湖江沖酒地坂城計記訪談針鏡花草芽苦若英国固困回安字守客宿妹姉始姿絵細線組給紅虹間聞問閉駅動助功加協古名外多品晶仙炎灯灰志忘念悲恋情性息理球現皇習鮮鯨群美臭切分利列刊放順額頂願近返運速連迷込路軽付店床病破石秒私科種香季委秀算箱笛筆粉粒精静清請期朗有背胃点黒照招持指打包抱拾押折技授拍集早昨'.replace(/[石]/g,'')].filter(k=>KDEC[k]));
const PM={イ:'亻'};const dec=k=>OKK.has(k)?KDEC[k].map(p=>PM[p]||p):[k];let GK=null;const gk=()=>{if(GK)return GK;GK=new Map();for(const w of JSET){if(!OKK.has(w[0])&&!OKK.has(w[1]))continue;const k=[...dec(w[0]),...dec(w[1])].sort().join('');if(!GK.has(k))GK.set(k,[]);GK.get(k).push(w)}return GK};
def('gattai','合体漢字','言葉遊び','分析力',[3,4,5],false,(r,lv)=>{const a=r.pick(JR.filter(x=>(lv>3||x.c)&&OKK.has(x.k[0])&&OKK.has(x.k[1])&&x.k[0]!==x.k[1]));const P=[...dec(a.k[0]),...dec(a.k[1])];if(P.length!==(lv===3?4:lv===4?4+r.int(2):5)&&!(lv===5&&P.length>=5))return null;if(gk().get([...P].sort().join('')).length!==1)return null;
 const n=P.length,S=r.shuf(P);let g='';const ps=n<=4?[[115,95],[285,110],[120,235],[280,240]]:n===5?[[100,90],[290,90],[200,165],[105,245],[295,245]]:[[90,90],[200,80],[310,95],[95,235],[205,245],[305,230],[200,160]];S.forEach((p,i)=>{const[x,y]=ps[i],w=lv===3?0:r.int(5)*8-16;g+=ro(t(x,y,p,66,{w:600}),w,x,y)});g+=t(200,330,'すべて組み合わせて熟語を作り、',19,{w:500})+t(200,358,'ひらがなで答えよ',19,{w:500});
 return{svg:g,ans:a.r,disp:a.k,alts:[a.k],hints:['二字熟語になる。どの部品が「へん（左）」や「かんむり（上）」になりやすい？','部品の組み合わせは左右とは限らない。上下に重なることもある。',`片方の漢字は ${dec(a.k[0]).join('＋')}。`],sol:[...a.k].map(k=>`${dec(k).join('＋')}＝${k}`).join('、')+`。「${a.k}（${a.r}）」。`,chk:'同じ部品の組からできる二字熟語を約1.6万語から探し、1つだけと確認'}},
 'さんずい・きへんなど置き場所の決まる部品を先に決め、残りを当てはめる。');

/* 11 漢字の一部をカタカナに */
let KW=null;const kw=()=>KW||(KW=[...new Map([...A,...FC].filter(w=>w.r.length>=2&&w.r.length<=5&&[...w.r].every(c=>KPART[kata(base(c)[0])]&&base(c)[1]!=='小')).map(w=>[w.r,w])).values()]);
def('kanakan','漢字の中のカタカナ','言葉遊び','注意力',[3,4,5],false,(r,lv)=>{const L=kw().filter(w=>w.r.length>=(lv===3?3:3));const a=r.pick(L);const used=new Set();const enc=w=>{const o=[];for(const c of w){const[b,m]=base(c);const p=r.pick(KPART[kata(b)].filter(x=>!used.has(x[0])));if(!p)return null;used.add(p[0]);o.push([p[0],p[1],m])}return o};
 const e=enc(a.r);if(!e)return null;let ex=null,exw=null;if(lv<=4){exw=r.pick(L.filter(w=>w.r.length===3&&![...w.r].some(c=>a.r.includes(c))));if(!exw)return null;ex=enc(exw.r);if(!ex)return null}
 const row=(E,y,z)=>{const sp=z+16,x0=200-sp*(E.length-1)/2;return E.map(([k,d,m],i)=>{const x=x0+i*sp;return t(x,y,k,z,{w:600})+(m?t(x+z*.56,y-z*.36,m,z*.6,{f:RED}):'')+(()=>{const[dx,dy]=DV[d];return ar(x-dx*11,y+z*.86-dy*11,x+dx*11,y+z*.86+dy*11,{s:BLU,sw:3.6})})()}).join('')};
 let g;if(ex&&lv===3)g=row(ex,70,46)+t(200,150,'＝ '+kata(exw.r),25)+row(e,235,54)+t(200,338,'＝',26)+Q(240,338,30);else if(ex)g=row(e,170,62);else g=row(e,170,58);if(lv===4)g+=t(200,320,`カタカナ${a.r.length}文字で答えよ`,20,{w:500});
 return{svg:g,ans:a.r,disp:a.k,hints:['漢字の意味や読みは使わない。形だけを見よう。','矢印は、漢字のどちら側を見るかを表している。','矢印の側にある部分だけを、カタカナとして読む。'],sol:e.map(([k,d,m],i)=>`${k}の${{'↑':'上','↓':'下','←':'左','→':'右'}[d]}＝${kata(a.r[i])}`).join('、')+`。「${kata(a.r)}」。`,chk:'形の対応表どおりに読め、答えが辞書にあることを確認'}},
 '漢字に矢印や塗り分けがあったら、一部だけを見る。イ・ム・ロ・タ・ハなどが隠れている。');

/* 12 デジタル数字 */
const SEG={0:0x77,1:0x24,2:0x5d,3:0x6d,4:0x2e,5:0x6b,6:0x7b,7:0x25,8:0x7f,9:0x6f};/* bit: 上0 左上1 右上2 中3 左下4 右下5 下6 */
const seg=(d,x,y,h,o={})=>{const w=h*.5,m=typeof d==='number'&&d>9?d-100:SEG[d],k=h*.09,q=h/2,L=[[k,0,w-k,0],[0,k,0,q-k],[w,k,w,q-k],[k,q,w-k,q],[0,q+k,0,h-k],[w,q+k,w,h-k],[k,h,w-k,h]];return L.map((l,i)=>m>>i&1?`<line x1="${x+l[0]}" y1="${y+l[1]}" x2="${x+l[2]}" y2="${y+l[3]}" stroke="${o.s||INK}" stroke-width="${h*.115}" stroke-linecap="round"/>`:'').join('')};
const segNum=(s,x,y,h)=>[...String(s)].map((d,i)=>seg(+d,x+i*h*.72,y,h)).join('');
const DW=[['EGG','993','たまご','卵'],['BEE','338','はち','蜂'],['OIL','710','あぶら','油',['せきゆ','おいる']],['SHOE','3045','くつ','靴'],['HOLE','3704','あな','穴'],['LEG','937','あし','脚',['足']],['BELL','7738','すず','鈴',['かね','鐘','べる']],['HILL','7714','おか','丘'],['SOIL','7105','つち','土'],['SHELL','77345','かいがら','貝殻',['かい','貝']],['HEEL','7334','かかと','踵'],['EEL','733','うなぎ','鰻'],['LOG','907','まるた','丸太'],['GOOSE','35009','がちょう','ガチョウ'],['SIGH','4915','ためいき','ため息'],['EGGSHELL','77345993','たまごのから','卵の殻']];
def('deji','デジタル数字','題材系','ひらめき力',[3,4],false,(r,lv)=>{const s=r.shuf(DW.filter(x=>x[1].length<6)),n=lv===3?2:1,ex=s.slice(1,1+n),q=s[0];const rows=[...ex,q],h=rows.length===3?96:120,y0=195-h*(rows.length-1)/2;const g=rows.map((w,i)=>{const y=y0+i*h;return segNum(w[1],40,y-24,48)+t(262,y,'＝',26)+(w===q?Q(325,y,36):t(325,y,w[3],w[3].length>2?26:34))}).join('');
 return{svg:g,ans:q[2],disp:q[3],alts:q[4]||[],hints:['数の大きさや計算は関係ない。数字の「形」がポイント。','数字がデジタル表示になっているのには理由がある。見る向きを変えてみよう。','紙を逆さ（180度回転）にして、アルファベットとして読む。'],sol:`180度回すと英単語になる。${rows.map(w=>`${w[1]}→${w[0]}（${w[2]}）`).join('、')}。`,chk:'0〜9を回転させた文字の対応が1通りで、例と問題が同じ規則になることを確認'}},
 'わざわざデジタル表示なら、回転・反転・棒の本数・重ね合わせを疑う。');

/* 13 デジタル数字の計算 */
const M2D=Object.fromEntries(Object.entries(SEG).map(([d,m])=>[m,+d]));
const BIN=[['たし算',(a,b)=>a+b],['ひき算',(a,b)=>a-b],['かけ算',(a,b)=>a*b],['差',(a,b)=>Math.abs(a-b)],['一の位だけのたし算',(a,b)=>(a+b)%10],['時計のたし算',(a,b)=>(a+b-1)%12+1],['重ねて光る棒を合わせる',(a,b)=>M2D[SEG[a]|SEG[b]]],['重なる棒だけ残す',(a,b)=>M2D[SEG[a]&SEG[b]]],['重なった棒を消す',(a,b)=>M2D[SEG[a]^SEG[b]]],['大きい方',(a,b)=>Math.max(a,b)],['小さい方',(a,b)=>Math.min(a,b)]];
def('segcalc','デジタル数字の計算','題材系','推理力',[4,5],false,(r,lv)=>{const op=lv===4?6:7,f=BIN[op][1],T=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++){const c=f(a,b);if(a!==b&&c!==undefined)T.push([a,b,c])}
 const hard=T.filter(e=>e[2]!==e[0]&&e[2]!==e[1]);const mk=()=>{const d=r.shuf([r.pick(hard),r.pick(T)]);return[0,1,2].map(i=>d.map(e=>e[i]).join(''))};const rows=[];for(let i=0;i<80&&rows.length<4;i++){const x=mk();if(x.some(v=>v[0]==='0')||x[0]===x[1]||rows.some(y=>y[2]===x[2]||y[0]===x[0]))continue;rows.push(x)}if(rows.length<4)return null;const q=rows[3],ex=rows.slice(0,3);
 const dg=g=>(a,b)=>[0,1].map(i=>g(+a[i],+b[i])).join(''),wh=g=>(a,b)=>String(g(+a,+b));const H=[...BIN.map(([,g])=>dg(g)),...BIN.slice(0,6).map(([,g])=>wh(g))];const cand=new Set(H.filter(g=>ex.every(e=>g(e[0],e[1])===e[2])).map(g=>g(q[0],q[1])));if(cand.size!==1||!cand.has(q[2]))return null;
 const g=rows.map((e,i)=>{const y=56+i*92;return segNum(e[0],36,y-25,50)+t(127,y,lv===4?'＋':'×',28)+segNum(e[1],156,y-25,50)+t(247,y,'＝',28)+(e===q?Q(310,y,38):segNum(e[2],280,y-25,50))}).join('');
 return{svg:g,ans:q[2],disp:q[2],num:true,hints:['ふつうの計算では成り立たない。表示のしかたに意味がある。','十の位どうし、一の位どうしで、数字を作っている「光る棒」を見比べよう。',BIN[op][0]+'。'],sol:`数字の形を重ねて、${BIN[op][0]}。十の位は${q[0][0]}と${q[1][0]}で${q[2][0]}、一の位は${q[0][1]}と${q[1][1]}で${q[2][1]}。答えは「${q[2]}」。`,chk:'たし算、大小、重ね合わせなど17種類の計算を例に当てはめ、残る答えが1つだけと確認'}},
 '計算が合わないデジタル数字は、2つを重ねた形を考える。');

/* 14 数の法則 */
const UN=[['漢数字にしたときの画数',{1:1,2:2,3:3,4:5,5:4,6:4,7:2,8:2,9:2,10:2}],['英語にしたときの文字数',{1:3,2:3,3:5,4:4,5:4,6:3,7:5,8:5,9:4,10:3,11:6,12:6}],['デジタル表示の棒の本数',{0:6,1:2,2:5,3:5,4:4,5:5,6:6,8:7,9:6,10:8,11:4,12:7,15:7,18:9,20:11,24:9}],['さいころの裏の目',{1:6,2:5,3:4,4:3,5:2,6:1}],['時計の向かい側の数字',{1:7,2:8,3:9,4:10,5:11,6:12,7:1,8:2,9:3,10:4,11:5,12:6}],['その月の日数の下1けた',{1:1,3:1,4:0,5:1,6:0,7:1,8:1,9:0,10:1,11:0,12:1}],['数字の中にある丸（輪）の数',{0:1,1:0,3:0,5:0,6:1,7:0,8:2,9:1,10:1,18:2,60:2,68:3,80:3,88:4,86:3,90:2}],['ひらがなで読んだときの文字数',{1:2,2:1,3:2,5:1,6:2,8:2,10:3,11:5,12:4,13:5,15:4,20:4,30:5,50:4,100:3}]].map(([n,m])=>[n,x=>m[x],Object.keys(m).map(Number)]);
const UGEN=[];for(let a=-3;a<=5;a++)for(let b=-15;b<=15;b++)UGEN.push(['',x=>a*x+b]);UGEN.push(['',x=>x*x],['',x=>x*x+1],['',x=>x*x-1],['',x=>x%2],['',x=>x%3],['',x=>x%4],['',x=>x%5],['',x=>x%7],['',x=>[...String(x)].reduce((s,d)=>s+ +d,0)],['',x=>x*(x+1)/2]);
def('kazu','数の法則','題材系','分析力',[3,4,5],false,(r,lv)=>{let rows,q,name,num;
 if(lv===4){/* 並びの計算 */const S=[['yobi',2],['eto',4],['wakusei',3],['onkai',3],['hougaku',2],['wafu',4]].map(([i])=>SEQ.find(s=>s.id===i));const s=r.pick(S.filter(s=>s.k||s.id==='onkai'));const K=s.k||s.v.map(kata),n=K.length;const mk=()=>{const a=r.int(n),b=2+r.int(n-3);return[K[a],b,K[(a+b)%n],a+b>=n]};const e=[];let g=0;while(e.length<4&&g++<99){const x=mk();if(!e.some(y=>y[0]===x[0]||y[2]===x[2]))e.push(x)}if(e.length<4||!e.slice(0,3).some(x=>x[3]))return null;q=e[3];
  const gsv=e.map((x,i)=>{const y=60+i*86;return t(85,y,x[0],38)+t(145,y,'＋',26)+t(195,y,x[1],36)+t(250,y,'＝',26)+(i===3?Q(315,y,38):t(315,y,x[2],38))}).join('');const rd=s.v[K.indexOf(q[2])];
  return{svg:gsv,ans:rd,disp:q[2],alts:[q[2]],hints:['文字に数字を足している。つまり文字にも順番がある。','答えに出てくる文字を全部書き出そう。何の仲間？ 最後まで行ったら最初に戻る。',`${s.n}の順番に、足した数だけ進む。`],sol:`${s.n}（${K.join('')}）で、${q[0]}から${q[1]}つ進むと「${q[2]}」。`,chk:'3つの例がすべて同じ並びで成り立ち、最後から最初に戻る例を必ず含むことを確認'}}
 const[n,f,dom]=r.pick(UN.filter((_,i)=>lv===3?[0,1,3,4,6].includes(i):[1,2,6,7].includes(i)));const s=r.shuf(dom).slice(0,lv===3?5:5);q=s.pop();s.sort((a,b)=>a-b);if(new Set(s.map(f)).size<3)return null;
 const cand=new Set([...UN,...UGEN].filter(([,g])=>s.every(x=>g(x)===f(x))).map(([,g])=>g(q)));if(cand.size!==1)return null;if(s.some(x=>f(x)===x)&&lv>3)return null;
 const isSeg=n.startsWith('デジタル');const nm=(v,x,y)=>isSeg?segNum(v,x-String(v).length*15,y-21,42):t(x,y,v,38);
 const g=[...s,q].map((x,i)=>{const y=48+i*74;return nm(x,115,y)+ar(170,y,225,y,{s:BLU,sw:4})+(x===q?Q(285,y,38):t(285,y,f(x),38))}).join('');
 return{svg:g,ans:String(f(q)),disp:String(f(q)),num:true,hints:['たし算やかけ算では説明できない。数字を「数」以外のものとして見てみよう。','右の数は何かを「数えた」結果か、「反対側」にあるもの。書き方や読み方を変えてみると？',`注目するのは「${n}」。`],sol:`${n}。${[...s,q].map(x=>`${x}→${f(x)}`).join('、')}。`,chk:`1次式・余り・画数など約${UN.length+UGEN.length}種類の法則を当てはめ、残る答えが1つだけと確認`}},
 '計算で説明できない数は、画数・文字数・輪の数・時計・さいころなど、数えられるものを疑う。');

/* 15 フリック */
const FK={};[['あ','いうえお'],['か','きくけこ'],['さ','しすせそ'],['た','ちつてと'],['な','にぬねの'],['は','ひふへほ'],['ま','みむめも'],['や',' ゆ よ'],['ら','りるれろ'],['わ','をんー ']].forEach(([c,o],i)=>{const k=i===9?0:i+1;FK[c]=[k,''];[...o].forEach((x,j)=>{if(x!==' ')FK[x]=[k,'←↑→↓'[j]]})});
def('flick','フリック入力','題材系','ひらめき力',[3,4,5],true,(r,lv,want)=>{const ok=w=>w.length>=3&&w.length<=5&&[...w].every(c=>FK[base(c)[0]])&&[...w].filter(c=>FK[base(c)[0]][1]).length>=2;const a=chooseAns(r,want,ok);if(!a)return null;
 const tok=(w,x0,y,z)=>{let g='',x=x0;for(const c of w){const[b,m]=base(c),[k,d]=FK[b];g+=rc(x-z/2,y-z/2,z,z,{r:z*.2,f:'#f2f3f7',s:'#a9abb8'})+t(x,y,k,z*.55);if(d){const[dx,dy]=DV[d];g+=ar(x+dx*z*.42,y+dy*z*.42,x+dx*z*.98,y+dy*z*.98,{s:RED,sw:4})}if(m)g+=t(x+z*.72,y+z*.62,m==='小'?'小':m,m==='小'?14:26,{f:BLU});x+=z*1.9}return g};let g;
 if(lv===3){let e=null;for(let i=0;i<40&&!e;i++){const p=r.pick(PIC);if(p.r.length===3&&ok(p.r)&&p.r!==a.r)e=p}if(!e)return null;const z=38;g=tok(e.r,50,95,z)+t(262,95,'＝',26)+ic(e.i,330,95,72);const z2=Math.min(42,330/(a.r.length*1.9));g+=tok(a.r,200-z2*1.9*(a.r.length-1)/2,235,z2)+t(200,340,'＝',26)+Q(240,340,32)}
 else if(lv===4){const z=Math.min(46,350/(a.r.length*1.9));g=tok(a.r,200-z*1.9*(a.r.length-1)/2,185,z)}
 else{if(new Set([...a.r].map(c=>FK[base(c)[0]][0])).size<a.r.length)return null;const z=62,X=k=>k?(k-1)%3:1,Y=k=>k?Math.floor((k-1)/3):3;g='';for(let i=0;i<12;i++)g+=rc(200-93+(i%3)*z+3,34+Math.floor(i/3)*z+3,z-6,z-6,{r:10,f:'#f2f3f7',s:'#b5b7c4'});[...a.r].forEach((c,i)=>{const[b]=base(c),[k,d]=FK[b],cx=107+(X(k)+.5)*z,cy=34+(Y(k)+.5)*z;g+=t(cx,cy,i+1,25,{f:RED});if(d){const[dx,dy]=DV[d];g+=ar(cx+dx*13,cy+dy*13,cx+dx*30,cy+dy*30,{s:BLU,sw:3.6})}});g+=eq(335,a.r.length,{lab:[...a.r].map((c,i)=>(i+1)+(base(c)[1]==='小'?'小':base(c)[1])),s:38})}
 return{svg:g,ans:a.r,disp:a.k,hints:['いま手に持っているものかもしれない。四角と矢印の形に見覚えは？',lv===5?'縦4段、横3列。毎日さわる並び方。':'数字は1から9と0。矢印のない数字もある。','スマホのフリック入力。1＝あ行、2＝か行…。矢印の向きに指をすべらせる。'],sol:`フリック入力。${[...a.r].map((c,i)=>`${lv===5?i+1+'：':''}${FK[base(c)[0]][0]}${FK[base(c)[0]][1]||'（そのまま）'}${base(c)[1]}＝${c}`).join('、')}。`,chk:'キーと向きの対応は1通り。答えが辞書にあることを確認'}},
 '数字と上下左右の矢印が組になっていたらフリック入力。左い、上う、右え、下お。');

/* 16 盤面をたどる */
def('houi','隠れた向きをたどる','図形／イラスト','注意力',[4,5],true,(r,lv,want)=>{const a=chooseAns(r,want,w=>w.length>=4&&w.length<=6);if(!a)return null;const set=lv===4?'UDLR':'NSEW',V={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]},n=5;
 for(let k=0;k<40;k++){let p=[r.int(n),r.int(n)];const path=[p],dirs=[],occ=new Set([p.join()]);for(let i=1;i<a.r.length;i++){const o=r.shuf([...set]).find(d=>{const q=[p[0]+V[d][0],p[1]+V[d][1]];return q.every(v=>v>=0&&v<n)&&!occ.has(q.join())});if(!o)break;p=[p[0]+V[o][0],p[1]+V[o][1]];occ.add(p.join());path.push(p);dirs.push(o)}
  if(path.length<a.r.length||new Set(dirs).size<Math.min(3,dirs.length))continue;const W=[],us=new Set();for(const d of dirs){const w=r.pick(DIRW[d].filter(x=>!us.has(x)));if(!w)break;us.add(w);W.push(w)}if(W.length<dirs.length)continue;
  const grid=range(25).map(()=>r.pick([...'いうかきくしすたつとなにのはまみめもやらりるん']));path.forEach(([x,y],i)=>grid[y*n+x]=a.r[i]);
  const rd=(mx,my)=>{let q=path[0],s=grid[q[1]*n+q[0]];for(const d of dirs){q=[q[0]+V[d][0]*mx,q[1]+V[d][1]*my];if(q.some(v=>v<0||v>=n))return'';s+=grid[q[1]*n+q[0]]}return s};if([[-1,1],[1,-1],[-1,-1]].some(m=>isWord(rd(...m))))continue;
  const s=44;let g='';range(25).forEach(i=>{const x=i%n,y=Math.floor(i/n),st=x===path[0][0]&&y===path[0][1];g+=rc(28+x*s,70+y*s,s,s,{f:st?'#ffe9a8':'#fff'})+t(28+(x+.5)*s,70+(y+.5)*s,grid[i],25)});const h=Math.min(46,250/W.length),y0=180-h*(W.length-1)/2;W.forEach((w,i)=>{g+=t(325,y0+i*h,w,27);if(i<W.length-1)g+=ar(325,y0+i*h+15,325,y0+(i+1)*h-15,{sw:2,s:GRY})});g+=t(200,345,'色のついたマスから始めよ',19,{w:500});
  const nm={U:'上',D:'下',L:'左',R:'右',N:'北',S:'南',E:'東',W:'西'};
  return{svg:g,ans:a.r,disp:a.k,hints:['右の言葉は意味ではなく漢字を見る。どれにも同じ種類の字が入っている。',lv===4?'どの言葉にも、進む向きを表す漢字が1字ある。':'どの言葉にも方角の漢字が1字ある。北が上。',`順に ${dirs.map(d=>nm[d]).join('、')} へ1マスずつ進む。`],sol:`言葉に隠れた向き（${dirs.map(d=>nm[d]).join('→')}）に1マスずつ進み、通った文字を読む。`,chk:'向きを左右・上下に取り違えた読み方では言葉にならないことを確認'}}return null},
 '関係のなさそうな言葉の列は、共通する種類の漢字（方角、上下左右、数字）を探す。');

/* 17 文字数＝個数 */
def('kosuu','文字数＝個数','図形／イラスト','ひらめき力',[3],true,(r,lv,want)=>{const a=chooseAns(r,want,w=>w.length>=3&&w.length<=5);if(!a)return null;const us=new Set(),rows=[];for(const c of a.r){const o=PIC.filter(p=>p.r.includes(c)&&p.r.length>=2&&p.r.length<=5&&!us.has(p.r)&&p.r!==a.r);if(!o.length)return null;const p=r.pick(o);us.add(p.r);rows.push([p,r.pick([...p.r].map((d,i)=>d===c?i:-1).filter(i=>i>=0))])}
 if(new Set(rows.map(x=>x[1])).size<2)return null;const lo=Math.max(...rows.map(x=>x[1])),hi=Math.max(...rows.map(([p,i])=>p.r.length-1-i)),z=Math.min(54,340/(lo+hi+1),265/rows.length),cx=200+(lo-hi)*z/2,y0=lv===4?80:85;let g=ar(cx,18,cx,46,{s:'#1c8f4d',sw:5});
 rows.forEach(([p,i],k)=>{for(let j=0;j<p.r.length;j++)g+=ic(p.i,cx+(j-i)*z,y0+k*z,z*.86)});g+=t(200,y0+rows.length*z+22,`${a.r.length}文字で答えよ`,20,{w:500});
 return{svg:g,ans:a.r,disp:a.k,hints:['同じ絵が何個ずつ並んでいるか数えよう。','絵の名前をひらがなにすると、何かの数とそろう。','絵1個が1文字。矢印の真下にある絵の位置の文字を、上から読む。'],sol:`絵の個数は名前の文字数。矢印の列の文字は ${rows.map(([p,i])=>`${p.r}の${i+1}文字目「${p.r[i]}」`).join('、')}。`,chk:'個数と名前の文字数がすべて一致し、縦に読んだ言葉が辞書にあることを確認'}},
 '同じ絵がいくつも並んでいたら、個数＝名前の文字数。');

/* 18 三角ネットワーズ */
let N3=null;const n3=()=>N3||(N3=[...PIC,...CLUE.filter(w=>w.h.length<=8)].filter(w=>w.r.length===3));
const P3=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const TRI={4:{z:62,nodes:[[200,40],[125,155],[275,155],[50,270],[200,270],[350,270]],tri:[[0,1,2],[1,3,4],[2,4,5]]},
 5:{z:40,nodes:[[200,30],[145,112],[255,112],[90,194],[200,194],[310,194],[35,276],[145,276],[255,276],[365,276]],tri:[[0,1,2],[1,3,4],[2,4,5],[3,6,7],[4,7,8],[5,8,9]]}};
def('nets','三角ネットワーズ','パズル','持久力',[4,5],false,(r,lv)=>{const T=TRI[lv],N=T.nodes.length,C=T.tri.length,L=r.shuf(n3()),node=Array(N).fill(null),pl=[];let steps=0;
 const go=c=>{if(c===C)return true;if(steps++>1500)return false;const ns=T.tri[c];for(const w of L){if(pl.includes(w)||!w.i&&pl.filter(x=>!x.i).length>=(lv===4?1:2))continue;for(const p of P3){if(ns.every((n,i)=>!node[n]||node[n]===w.r[p[i]])){const sv=ns.map(n=>node[n]);ns.forEach((n,i)=>node[n]=w.r[p[i]]);pl.push(w);if(go(c+1))return true;pl.pop();ns.forEach((n,i)=>node[n]=sv[i])}}}return false};if(!go(0))return null;
 const cnt={};node.forEach((c,i)=>(cnt[c]=cnt[c]||[]).push(i));const pool=A.filter(a=>a.r.length>=3&&a.r.length<=5&&!pl.some(p=>p.r===a.r)&&[...new Set(a.r)].every(c=>cnt[c]&&[...a.r].filter(x=>x===c).length<=cnt[c].length));if(!pool.length)return null;const a=r.pick(pool);
 const num={},us=new Set();[...a.r].forEach((c,i)=>{const n=r.pick(cnt[c].filter(x=>!us.has(x)));us.add(n);num[n]=i+1});const at=[...a.r].map((_,i)=>+Object.keys(num).find(k=>num[k]===i+1));
 const sols=new Set(),nd=Array(N).fill(null);const sv=c=>{if(c===C){sols.add(at.map(n=>nd[n]).join(''));return}const ns=T.tri[c],dn=new Set();for(const p of P3){const k=p.map(i=>pl[c].r[i]).join('');if(dn.has(k))continue;dn.add(k);if(ns.every((n,i)=>!nd[n]||nd[n]===k[i])){const s=ns.map(n=>nd[n]);ns.forEach((n,i)=>nd[n]=k[i]);sv(c+1);ns.forEach((n,i)=>nd[n]=s[i])}}};sv(0);const ws=[...sols].filter(isWord);if(ws.length!==1||ws[0]!==a.r)return null;
 let g=T.tri.map(ns=>`<polygon points="${ns.map(n=>T.nodes[n].join()).join(' ')}" fill="none" stroke="${INK}" stroke-width="2"/>`).join('');
 pl.forEach((p,c)=>{const P=T.tri[c].map(n=>T.nodes[n]),X=(P[0][0]+P[1][0]+P[2][0])/3,Y=(P[0][1]+P[1][1]+P[2][1])/3;if(p.i)g+=ic(p.i,X,Y,T.z);else{const h=p.h,m=Math.ceil(h.length/(h.length>8?3:h.length>4?2:1)),li=[];for(let i=0;i<h.length;i+=m)li.push(h.slice(i,i+m));li.forEach((l,i)=>g+=t(X,Y+6+(i-(li.length-1)/2)*(lv===4?19:15),l,lv===4?16:13,{w:600}))}});
 T.nodes.forEach(([X,Y],i)=>g+=`<circle cx="${X}" cy="${Y}" r="17" fill="#fff" stroke="${INK}" stroke-width="2"/>`+(num[i]?t(X,Y,num[i],20,{f:RED}):''));g+=eq(350,a.r.length);
 return{svg:g,ans:a.r,disp:a.k,hints:['丸には1文字ずつ入る。どの三角形も、角の丸は3つ。','三角形の角の3文字を並べかえると、中にあるものの名前になる。角でつながる三角形とは、その1文字が同じ。',`中のものの名前は ${pl.map(p=>p.r).join('、')}。`],sol:`三角形の中は ${pl.map(p=>p.r).join('、')}。つながった角には両方の言葉に共通する文字が入る。番号の丸は「${a.r}」。`,chk:'3文字の置き方を総当たりし、番号の丸を読んだ言葉が1つだけと確認'}},
 'つながった2つの言葉に共通する文字を探し、共有する丸から埋める。');

/* 19 スケルトン */
def('skel','スケルトン','パズル','持久力',[3,4,5],false,(r,lv)=>{const W=lv===3?5:lv===4?6:7,n=lv===3?7:8,L=r.shuf(PIC.filter(p=>p.r.length>=3&&p.r.length<=5));const G={},pl=[];const put=(w,x,y,d)=>{for(let i=0;i<w.length;i++)G[(x+(d?0:i))+','+(y+(d?i:0))]=w[i]};
 const f0=L[0];put(f0.r,Math.floor((n-f0.r.length)/2),Math.floor(n/2)-1,0);pl.push({p:f0,x:Math.floor((n-f0.r.length)/2),y:Math.floor(n/2)-1,d:0});
 for(const p of L.slice(1)){if(pl.length>=W)break;const o=[];for(let d=0;d<2;d++)for(let x=0;x<n;x++)for(let y=0;y<n;y++){let ok=0,bad=0;for(let i=-1;i<=p.r.length&&!bad;i++){const X=x+(d?0:i),Y=y+(d?i:0),c=G[X+','+Y];if(i<0||i===p.r.length){if(c)bad=1;continue}if(X<0||Y<0||X>=n||Y>=n){bad=1;break}if(c){if(c!==p.r[i])bad=1;else ok++}else if(G[(X+(d?1:0))+','+(Y+(d?0:1))]||G[(X-(d?1:0))+','+(Y-(d?0:1))])bad=1}if(!bad&&ok&&ok<p.r.length)o.push([x,y,d,ok])}if(!o.length)continue;const q=r.pick(o);put(p.r,q[0],q[1],q[2]);pl.push({p,x:q[0],y:q[1],d:q[2]})}
 if(pl.length<W)return null;const ks=Object.keys(G),by={};ks.forEach(k=>(by[G[k]]=by[G[k]]||[]).push(k));const pool=A.filter(a=>a.r.length>=3&&a.r.length<=5&&!pl.some(q=>q.p.r===a.r)&&[...new Set(a.r)].every(c=>by[c]&&by[c].length>=[...a.r].filter(x=>x===c).length));if(!pool.length)return null;const a=r.pick(pool),num={},us=new Set();[...a.r].forEach((c,i)=>{const k=r.pick(by[c].filter(k=>!us.has(k)));us.add(k);num[k]=i+1});
 /* 検証: 言葉とマスの組み合わせを総当たり */
 const sols=new Set(),g2={},usd=new Set();let cnt=0;const slots=[...pl].sort((a,b)=>b.p.r.length-a.p.r.length);const sv=i=>{if(cnt>300)return;if(i===slots.length){cnt++;sols.add([...a.r].map((_,j)=>g2[Object.keys(num).find(k=>num[k]===j+1)]).join(''));return}const s=slots[i];for(const q of pl){if(usd.has(q)||q.p.r.length!==s.p.r.length)continue;const add=[];let ok=1;for(let j=0;j<q.p.r.length;j++){const k=(s.x+(s.d?0:j))+','+(s.y+(s.d?j:0));if(g2[k]){if(g2[k]!==q.p.r[j]){ok=0;break}}else{g2[k]=q.p.r[j];add.push(k)}}if(ok){usd.add(q);sv(i+1);usd.delete(q)}add.forEach(k=>delete g2[k])}};sv(0);const ws=[...sols].filter(isWord);if(ws.length!==1||ws[0]!==a.r)return null;
 const xs=ks.map(k=>+k.split(',')[0]),ys=ks.map(k=>+k.split(',')[1]),mx=Math.min(...xs),my=Math.min(...ys),w=Math.max(...xs)-mx+1,h=Math.max(...ys)-my+1,s=Math.min(36,Math.floor(232/h),Math.floor(340/w)),x0=200-w*s/2,y0=16+(236-h*s)/2;let g=ks.map(k=>{const[x,y]=k.split(',').map(Number),X=x0+(x-mx)*s,Y=y0+(y-my)*s;return rc(X,Y,s,s)+(num[k]?t(X+s/2,Y+s/2,num[k],s*.6,{f:RED}):'')}).join('');
 const im=r.shuf(pl),sp=Math.min(56,370/im.length);im.forEach((q,i)=>g+=ic(q.p.i,200+(i-(im.length-1)/2)*sp,293,sp*.8));g+=eq(362,a.r.length);
 return{svg:g,ans:a.r,disp:a.k,hints:['下の絵の名前を、ひらがなで全部マスに入れる。','文字数ごとに分けて、マスの長さが1つしかない言葉から置いていこう。',`名前は ${im.map(q=>q.p.r).join('、')}。`],sol:`入る言葉は ${pl.map(q=>`${q.p.r}（${q.d?'たて':'よこ'}）`).join('、')}。番号を読むと「${a.r}」。`,chk:'言葉とマスの組み合わせを総当たりし、番号の読みが1つだけと確認'}},
 '文字数ごとに分け、1つしかない長さから置く。交わるマスで残りをしぼる。');

/* 20 一筆書き */
def('hitofude','一筆書き','パズル','持久力',[4,5],true,(r,lv,want)=>{const n=lv===5?6:5,N=n*n,nb=i=>{const x=i%n,y=Math.floor(i/n),o=[];if(x)o.push(i-1);if(x<n-1)o.push(i+1);if(y)o.push(i-n);if(y<n-1)o.push(i+n);return o};
 let path=range(N).map(i=>{const y=Math.floor(i/n),x=i%n;return y*n+(y%2?n-1-x:x)});for(let k=0;k<N*14;k++){if(r()<.5)path.reverse();const e=path[0],o=nb(e).filter(x=>x!==path[1]);const q=r.pick(o),i=path.indexOf(q);path=[...path.slice(0,i).reverse(),...path.slice(i)]}
 const S=path[0],E=path[N-1],bd=i=>{const x=i%n,y=Math.floor(i/n);return x===0||y===0||x===n-1||y===n-1};if(!bd(S)||!bd(E))return null;
 const on=new Set();for(let i=1;i<N;i++)on.add([path[i-1],path[i]].sort((a,b)=>a-b).join());const wall=new Set();let bud=0;
 const other=()=>{const vis=new Uint8Array(N);let res=null;bud=0;const cur=[S];vis[S]=1;const go=(p,c,same)=>{if(res||bud++>60000)return;if(c===N){if(p===E&&!same)res=[...cur];return}if(p===E)return;/* 孤立の枝刈り */let dead=0;for(let i=0;i<N;i++)if(!vis[i]&&i!==E){let d=0;for(const q of nb(i))if((!vis[q]||q===p)&&!wall.has(Math.min(i,q)+','+Math.max(i,q)))d++;if(d<2){dead=1;break}}if(dead)return;for(const q of nb(p)){if(vis[q]||wall.has(Math.min(p,q)+','+Math.max(p,q)))continue;vis[q]=1;cur.push(q);go(q,c+1,same&&path[c]===q);cur.pop();vis[q]=0;if(res)return}};go(S,1,true);return bud>60000?'x':res};
 for(let k=0;k<60;k++){const o=other();if(o==='x')return null;if(!o)break;const c=[];for(let i=1;i<N;i++){const e=[o[i-1],o[i]].sort((a,b)=>a-b).join();if(!on.has(e))c.push(e)}wall.add(r.pick(c));if(k===59)return null}
 const turn=[],str=[];for(let i=1;i<N-1;i++)(Math.abs(path[i]-path[i-1])!==Math.abs(path[i+1]-path[i])?turn:str).push(i);
 const a=chooseAns(r,want,w=>w.length>=4&&w.length<=7);if(!a||turn.length<a.r.length+2)return null;const T=r.shuf(turn).slice(0,a.r.length).sort((x,y)=>x-y),ch={};T.forEach((p,i)=>ch[path[p]]=a.r[i]);r.shuf(str).slice(0,Math.max(4,Math.round(a.r.length*.9))).forEach(p=>ch[path[p]]=r.pick([...'いうかきくしたつとなのはまみもらりるん']));
 const s=n===5?54:46,x0=200-n*s/2,y0=26;let g=rc(x0,y0,n*s,n*s,{s:'#d6d6de',sw:1});for(let i=1;i<n;i++)g+=ln(x0+i*s,y0,x0+i*s,y0+n*s,{s:'#dcdce4',sw:1.2})+ln(x0,y0+i*s,x0+n*s,y0+i*s,{s:'#dcdce4',sw:1.2});
 const io=(i,out)=>{const x=i%n,y=Math.floor(i/n),X=x0+(x+.5)*s,Y=y0+(y+.5)*s;let d=x===0?[-1,0]:x===n-1?[1,0]:y===0?[0,-1]:[0,1];const A1=[X+d[0]*s*.98,Y+d[1]*s*.98],B1=[X+d[0]*s*.56,Y+d[1]*s*.56];const gap=d[0]?[X+d[0]*s/2,Y-s*.3,X+d[0]*s/2,Y+s*.3]:[X-s*.3,Y+d[1]*s/2,X+s*.3,Y+d[1]*s/2];return{d,g:ln(...gap,{s:'#fff',sw:6})+(out?ar(...B1,...A1,{s:BLU,sw:4}):ar(...A1,...B1,{s:BLU,sw:4}))}};
 g+=`<rect x="${x0}" y="${y0}" width="${n*s}" height="${n*s}" fill="none" stroke="${INK}" stroke-width="4"/>`;for(const w of wall){const[a1,b1]=w.split(',').map(Number),x=a1%n,y=Math.floor(a1/n);g+=b1===a1+1?ln(x0+(x+1)*s,y0+y*s,x0+(x+1)*s,y0+(y+1)*s,{sw:4.5}):ln(x0+x*s,y0+(y+1)*s,x0+(x+1)*s,y0+(y+1)*s,{sw:4.5})}
 const i1=io(S,0),i2=io(E,1);if(i1.d[1]===1||i2.d[1]===1)return null;g+=i1.g+i2.g;for(const i in ch)g+=t(x0+(i%n+.5)*s,y0+(Math.floor(i/n)+.5)*s,ch[i],24);g+=t(200,y0+n*s+34,'すべての部屋を一度ずつ通り、',18,{w:500})+t(200,y0+n*s+60,'曲がった部屋の文字を順に読め',18,{w:500});
 return{svg:g,ans:a.r,disp:a.k,path:{p:path,n,x0,y0,s},hints:['角や、壁に囲まれた部屋から考える。出入りできる場所が2つしかない部屋は道が決まる。','入口・出口の近くより、行き止まりになりそうな部屋を先に通す。まっすぐ通った部屋の文字は読まない。',`最初に曲がるのは、入口から${turn[0]}マス進んだ部屋。答えは${a.r.length}文字。`],sol:'道は1通りに決まる（図の青い線）。曲がった部屋だけを順に読む。',chk:'全部屋を一度ずつ通る道を総当たりし、1通りだけになるまで壁を足して確認'}},
 '出入口が2つしかない部屋（角や壁ぎわ）は通り方が決まる。そこから線を引く。');

/* 21 ピース（ポリオミノ） */
def('poly','ピースのはめ込み','パズル','推理力',[3,4,5],true,(r,lv,want)=>{const W=lv===3?4:5,H=lv===5?5:4,N=W*H,a=chooseAns(r,want,w=>w.length===W);if(!a)return null;const nb=i=>{const x=i%W,y=Math.floor(i/W),o=[];if(x)o.push(i-1);if(x<W-1)o.push(i+1);if(y)o.push(i-W);if(y<H-1)o.push(i+W);return o};
 const k=lv===3?4:lv===4?5:6;const own=Array(N).fill(-1),P=range(k).map(()=>[]);r.shuf(range(N)).slice(0,k).forEach((c,i)=>{own[c]=i;P[i].push(c)});let left=N-k,g0=0;while(left&&g0++<400){const i=[...range(k)].sort((x,y)=>P[x].length-P[y].length+(r()-.5)*1.5)[0];let f=null;for(const j of [i,...r.shuf(range(k))]){const o=P[j].flatMap(c=>nb(c)).filter(c=>own[c]<0);if(o.length){f=[j,r.pick(o)];break}}if(!f)break;own[f[1]]=f[0];P[f[0]].push(f[1]);left--}if(left||P.some(p=>p.length<3||p.length>6))return null;
 const row=r.int(H),L=range(N).map(i=>Math.floor(i/W)===row?a.r[i%W]:r()<.45?r.pick([...'いうかきくしすたつとなにのはまみめもらりるん']):'');
 const sh=P.map(p=>{const mx=Math.min(...p.map(c=>c%W)),my=Math.min(...p.map(c=>Math.floor(c/W)));return p.map(c=>[c%W-mx,Math.floor(c/W)-my,L[c]])});
 const B=Array(N).fill(null),ud=Array(k).fill(0);let cnt=0;const sols=new Set();const go=()=>{if(cnt>40)return;const e=B.indexOf(null);if(e<0){cnt++;sols.add(range(W).map(x=>B[row*W+x]||'_').join(''));return}for(let i=0;i<k;i++){if(ud[i])continue;for(const o of sh[i]){const dx=e%W-o[0],dy=Math.floor(e/W)-o[1];const cs=sh[i].map(([x,y,l])=>[x+dx,y+dy,l]);if(cs.some(([x,y])=>x<0||y<0||x>=W||y>=H||B[y*W+x]!==null))continue;cs.forEach(([x,y,l])=>B[y*W+x]=l);ud[i]=1;go();ud[i]=0;cs.forEach(([x,y])=>B[y*W+x]=null)}}};go();if(cnt>40||[...sols].filter(w=>!w.includes('_')&&isWord(w)).length!==1)return null;if(cnt>1)return null;
 const s=32,x0=200-W*s/2,y0=14;let g='';for(let y=0;y<H;y++)for(let x=0;x<W;x++)g+=rc(x0+x*s,y0+y*s,s,s,{f:y===row?'#ffd9dc':'#fff'});g+=ar(x0-44,y0+(row+.5)*s,x0-8,y0+(row+.5)*s,{s:RED,sw:4});
 const u=lv===5?24:26,cols=k<=4?4:3,rowsN=Math.ceil(k/cols),yb=y0+H*s+22,sp=370/cols,rh=(388-yb-24)/rowsN;const C=['#dfeefe','#e6f6e3','#fff1cc','#f3e5fb','#fde3da','#e0f5f5'];r.shuf(range(k)).forEach((i,j)=>{const w=Math.max(...sh[i].map(c=>c[0]))+1,h=Math.max(...sh[i].map(c=>c[1]))+1,uu=Math.min(u,(rh-6)/h,(sp-10)/w),X=15+(j%cols+.5)*sp-w*uu/2,Y=yb+(Math.floor(j/cols)+.5)*rh-h*uu/2;sh[i].forEach(([x,y,l])=>g+=rc(X+x*uu,Y+y*uu,uu,uu,{f:C[i]})+(l?t(X+(x+.5)*uu,Y+(y+.5)*uu,l,uu*.66):''))});g+=t(200,385,'ピースは回転も裏返しもしない',14,{w:500,f:'#55555f'});
 return{svg:g,ans:a.r,disp:a.k,hints:['ピースを全部使って、上の枠をすき間なく埋める。文字は最後に読む。','長いピースや、角にしか置けない形から決めよう。枠の四隅に入る候補をしぼる。',`左上の角に入るのは、${L[P[own[0]].slice().sort((x,y)=>x-y)[0]]?`いちばん左上の文字が「${L[0]||'空白'}」の`:''}${P[own[0]].length}マスのピース。`],sol:`置き方は1通り。矢印の行を読むと「${a.r}」。`,board:{W,H,own,L,row},chk:'ピースの置き方を総当たりし、はめ方が1通りだけと確認'}},
 '四隅と長いピースから。回転しない約束なら、置ける場所はかなり少ない。');

/* 22 立方体 */
let W3=null;def('cube','立方体','図形／イラスト','推理力',[3,4],false,(r,lv)=>{W3=W3||[...new Map([...A,...FC].filter(w=>w.r.length===3&&noSmall(w.r)&&new Set(w.r).size===3).map(w=>[w.r,w])).values()];const a=r.pick(W3.filter(w=>AMAP.has(w.r))),b=r.pick(W3);if([...b.r].some(c=>a.r.includes(c)))return null;
 /* さいころを転がして展開図を作る。状態 = [下,上,北,南,西,東] */
 const roll={E:([d,u,n,s,w,e])=>[e,w,n,s,d,u],W:([d,u,n,s,w,e])=>[w,e,n,s,u,d],N:([d,u,n,s,w,e])=>[n,s,u,d,w,e],S:([d,u,n,s,w,e])=>[s,n,d,u,w,e]},V={E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]};
 const cell={'0,0':[0,1,2,3,4,5]},seen=new Set([0]);let gd=0;while(seen.size<6&&gd++<200){const k=r.pick(Object.keys(cell)),d=r.pick([...'EWNS']),[x,y]=k.split(',').map(Number),nk=(x+V[d][0])+','+(y+V[d][1]);if(cell[nk])continue;const st=roll[d](cell[k]);if(seen.has(st[0]))continue;cell[nk]=st;seen.add(st[0])}if(seen.size<6)return null;
 const ks=Object.keys(cell);let ed=0;for(const k of ks){const[x,y]=k.split(',').map(Number);if(cell[(x+1)+','+y])ed++;if(cell[x+','+(y+1)])ed++}if(ed!==5)return null;const line=ks.some(k=>{const[x,y]=k.split(',').map(Number);return[0,1,2,3].every(i=>cell[(x+i)+','+y])||[0,1,2,3].every(i=>cell[x+','+(y+i)])});if((lv===4)===line)return null;
 const face={},opp=[1,0,3,2,5,4],pr=r.shuf([0,2,4]);[...b.r].forEach((c,i)=>{const f=pr[i]+(r()<.5?1:0);face[f]=c;face[opp[f]]=a.r[i]});const xs=ks.map(k=>+k.split(',')[0]),ys=ks.map(k=>+k.split(',')[1]),mx=Math.min(...xs),my=Math.min(...ys),w=Math.max(...xs)-mx+1,h=Math.max(...ys)-my+1,s=Math.min(58,232/h,340/w),x0=200-w*s/2,y0=140-h*s/2;
 let g=ks.map(k=>{const[x,y]=k.split(',').map(Number),X=x0+(x-mx)*s,Y=y0+(y-my)*s;return rc(X,Y,s,s,{f:'#f4f8ff',sw:2})+t(X+s/2,Y+s/2,face[cell[k][0]],s*.58)}).join('');g+=t(200,292,'組み立ててさいころを作ったとき、',18,{w:500})+t(200,324,`「${b.r}」の裏側は？`,23)+t(200,356,'（1文字ずつ順に）',16,{w:500,f:'#55555f'});
 return{svg:g,ans:a.r,disp:a.k,hints:['さいころの「裏側」は、向かい合う面のこと。',line?'展開図でまっすぐ並んだところでは、1つ飛ばした面どうしが向かい合う。':'まっすぐ4つ並ぶ列がない。1つ飛ばしの面を見つけたら、残りは折る順に考える。',`「${b.r[0]}」の裏は「${a.r[0]}」。`],sol:`向かい合う面は ${[...b.r].map((c,i)=>`${c}と${a.r[i]}`).join('、')}。`,chk:'さいころを実際に転がす計算で、6面の向かい合わせを確認'}},
 '一直線に並んだ面は「1つ飛ばし」が向かい合う。残りは1か所だけ折って考える。');

/* 23 しりとり */
def('shiri','しりとりの順番','言葉遊び','持久力',[3,4,5],true,(r,lv,want)=>{const n=lv+1;const a=chooseAns(r,want,w=>want?w.length>=4&&w.length<=7:w.length===n);if(!a)return null;const m=a.r.length,S=PIC.filter(p=>!/[んー]$/.test(p.r)&&!SML[p.r.at(-1)]&&p.r.length>1),lastP=PIC.filter(p=>p.r.length>1);let c=[r.pick(S)];for(let i=1;i<m;i++){const o=(i===m-1?lastP:S).filter(p=>p.r[0]===c.at(-1).r.at(-1)&&!c.includes(p));if(!o.length)return null;c.push(r.pick(o))}
 const sols=new Set();const go=(q)=>{if(q.length===m){sols.add(q.map(p=>a.r[c.indexOf(p)]).join(''));return}for(const p of c)if(!q.includes(p)&&(!q.length||q.at(-1).r.at(-1)===p.r[0]))go([...q,p])};go([]);if(sols.size!==1)return null;
 const R=m<=5?122:130,z=m<=5?74:64,ps=r.shuf(range(m));if(ps.every((x,i)=>x===i))return null;let g='';c.forEach((p,i)=>{const th=ps[i]/m*2*Math.PI-Math.PI/2,X=200+R*Math.cos(th),Y=165+R*.92*Math.sin(th);g+=ic(p.i,X-6,Y,z)+t(X+z*.52,Y-z*.42,a.r[i],25,{f:RED})});g+=t(200,165,'しりとり',22,{f:'#55555f'})+t(200,350,'つなげた順に赤い文字を読め',19,{w:500});
 return{svg:g,ans:a.r,disp:a.k,hints:['絵の名前をひらがなで書き出そう。','どの絵の最後の文字からも始まらない絵が、最初の1つ。',`最初は「${c[0].r}」、最後は「${c.at(-1).r}」。`],sol:c.map(p=>p.r).join(' → ')+`。赤い文字は「${a.r}」。`,chk:'並べ方を総当たりし、全部つながる順番が1通りだけと確認'}},
 '「だれの終わりの文字にもなっていない頭文字」を探すと、始まりが決まる。');

/* 24 番号の穴埋め */
def('bangou','同じ番号には同じ文字','図形／イラスト','持久力',[3,4],true,(r,lv,want)=>{const a=chooseAns(r,want,w=>w.length>=3&&w.length<=(want?7:4+(lv>3?1:0)));if(!a)return null;const src=lv===3?[...PIC,...r.shuf(CLUE).slice(0,60)]:CLUE;const need=new Set(a.r),W=[];for(let g=0;g<30&&need.size;g++){const o=src.filter(w=>w.r!==a.r&&!W.includes(w)&&w.r.length>=2&&w.r.length<=6&&[...w.r].some(c=>need.has(c))&&(!w.h||w.h.length<=20));if(!o.length)return null;const b=r.shuf(o).slice(0,14).sort((x,y)=>new Set([...y.r].filter(c=>need.has(c))).size-new Set([...x.r].filter(c=>need.has(c))).size)[r.int(3)];if(!b)continue;W.push(b);[...b.r].forEach(c=>need.delete(c))}if(need.size||W.length>4||W.length<2)return null;
 const id={};[...new Set(a.r)].forEach((c,i)=>id[c]=i+1);const Wd=r.shuf(W);let k=Object.keys(id).length;/* 共通する文字にも番号をつけて手がかりにする */const cc={};Wd.forEach(w=>new Set(w.r).forEach(c=>cc[c]=(cc[c]||0)+1));Object.keys(cc).forEach(c=>{if(cc[c]>1&&!id[c])id[c]=++k});if(k>9)return null;
 const h=Math.min(78,262/Wd.length),y0=34,s=34;let g='';Wd.forEach((w,i)=>{const y=y0+i*h;if(w.i){const x0=200-(w.r.length*s+70)/2;g+=ic(w.i,x0+26,y+s/2,50)+cells(x0+70,y,w.r.length,s,j=>id[w.r[j]]?t(x0+70+(j+.5)*s,y+s/2,id[w.r[j]],20,{f:id[w.r[j]]<=new Set(a.r).size?RED:'#55555f'}):'')}else{const x0=200-w.r.length*s/2;g+=cells(x0,y,w.r.length,s,j=>id[w.r[j]]?t(x0+(j+.5)*s,y+s/2,id[w.r[j]],20,{f:id[w.r[j]]<=new Set(a.r).size?RED:'#55555f'}):'')+t(200,y+s+15,w.h,Math.min(17,350/w.h.length),{w:500})}});
 g+=eq(350,a.r.length,{lab:[...a.r].map(c=>id[c])});
 return{svg:g,ans:a.r,disp:a.k,hints:['同じ番号には同じ文字が入る。わかる段から埋めよう。','説明が難しい段は後回し。ほかの段で決まった番号の文字を入れてから考える。',`入る言葉のひとつは「${Wd[0].r}」。`],sol:Wd.map(w=>w.r).join('、')+`。番号の順に読むと「${a.r}」。`,chk:'マスの数と番号の対応に矛盾がなく、答えが辞書にあることを確認'}},
 '同じ番号＝同じ文字。解ける段から埋め、決まった文字をほかの段へ移す。');

/* 25 論理 */
let AN=null;const an=()=>{if(AN)return AN;const m=new Map();for(const w of D){if(w.length<4||w.length>5||new Set(w).size<w.length)continue;const k=[...w].sort().join('');m.set(k,(m.get(k)||[]).concat(w))}return AN=m};
def('ronri','順番の推理','パズル','推理力',[4,5],false,(r,lv)=>{const P=FC.filter(w=>(w.r.length===4||w.r.length===5)&&new Set(w.r).size===w.r.length);let a=null;for(let i=0;i<200;i++){const w=r.pick(P);if((an().get([...w.r].sort().join(''))||[]).length>=2){a=w;break}}if(!a)return null;const n=a.r.length,nm=[...'ABCDE'].slice(0,n),pos=r.shuf(range(n));
 const st=[];for(let i=0;i<n;i++){for(let j=0;j<n;j++)if(i!==j){st.push([`${nm[i]}は${nm[j]}より前`,p=>p[i]<p[j],i]);st.push([`${nm[i]}のすぐ後ろは${nm[j]}`,p=>p[j]===p[i]+1,i]);if(i<j){st.push([`${nm[i]}と${nm[j]}はとなりどうし`,p=>Math.abs(p[i]-p[j])===1,i]);st.push([`${nm[i]}と${nm[j]}の間に1人いる`,p=>Math.abs(p[i]-p[j])===2,i])}}st.push([`${nm[i]}は先頭でも最後でもない`,p=>p[i]>0&&p[i]<n-1,i]);st.push([`${nm[i]}は先頭か最後`,p=>p[i]===0||p[i]===n-1,i]);if(n===5)st.push([`${nm[i]}はまん中`,p=>p[i]===2,i])}
 const perms=(l=>{const f=l=>l.length<2?[l]:l.flatMap((x,i)=>f([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p]));return f(l)})(range(n));let S;
 if(lv===4){let cur=perms;S=[];for(const s of r.shuf(st.filter(s=>s[1](pos)))){const nx=cur.filter(s[1]);if(nx.length<cur.length){S.push(s);cur=nx}if(cur.length===1)break}for(const s of[...S]){const T=S.filter(x=>x!==s);if(perms.filter(p=>T.every(x=>x[1](p))).length===1)S=T}if(S.length<3||S.length>5||S.some(s=>/まん中$/.test(s[0])))return null}
 else{S=null;for(let k=0;k<60&&!S;k++){const c=nm.map((_,i)=>r.pick(st.filter(s=>s[2]!==i||1)));const L=r.int(n);const d=c.map((_,i)=>r.pick(st.filter(s=>s[1](pos)===(i!==L))));if(new Set(d.map(x=>x[0])).size<n)continue;if(perms.filter(p=>d.filter(x=>!x[1](p)).length===1).length===1){S=d;S.L=L}}if(!S)return null}
 let g='';const sp=340/n;nm.forEach((c,i)=>{const X=200+(i-(n-1)/2)*sp;g+=rc(X-26,24,52,74,{r:8,f:'#f4f8ff'})+t(X,46,c,19,{f:BLU})+t(X,76,a.r[pos[i]],29)});
 const h=Math.min(36,190/S.length),y0=142;S.forEach((s,i)=>g+=t(lv===5?44:60,y0+i*h,(lv===5?`${nm[i]}「${s[0]}」`:'・'+s[0]),20,{a:'start',w:600}));g+=t(200,346,lv===5?'1人だけうそをついている。':'5人が1列に並ぶ。'.replace('5',n),19,{w:500})+t(200,374,'先頭から順に文字を読め',19,{w:500});
 const ord=range(n).map(i=>nm[pos.indexOf(i)]);return{svg:g,ans:a.r,disp:a.k,hints:[lv===5?'だれがうそつきかを1人ずつ仮定して、残りが全部成り立つか調べる。':'条件の強いもの（すぐ後ろ、間に1人）から場所を決めよう。','文字だけの並べかえでは2通り以上の言葉ができる。条件で決めること。',lv===5?`うそをついているのは${nm[S.L]}。`:`先頭は${ord[0]}。`],sol:`${lv===5?`うそつきは${nm[S.L]}。`:''}並び順は ${ord.join(' → ')}。文字を読むと「${a.r}」。`,chk:`${perms.length}通りの並び順をすべて調べ、条件に合うのが1つだけと確認`}},
 '強い条件から置く。うそつき問題は「この人がうそ」と仮定して矛盾を探す。');

/* 26 まぜて並べかえ */
let AW=null;const aw=()=>{if(AW)return AW;AW=new Map();for(const w of D){if(w.length<3||w.length>7)continue;const k=[...w].sort().join('');AW.set(k,(AW.get(k)||[]).concat(w))}return AW};
const minus=(a,b)=>{const o=[...a];for(const c of b){const i=o.indexOf(c);if(i<0)return null;o.splice(i,1)}return o};
def('awase','まぜて並べかえ','言葉遊び','ひらめき力',[3,4,5],true,(r,lv,want)=>{
 const one=(wn,fil)=>{const a=chooseAns(r,wn,w=>w.length>=4&&w.length<=7&&fil(w));if(!a)return null;const g=(aw().get([...a.r].sort().join(''))||[a.r]).filter(x=>x!==a.r);if(g.some(x=>AMAP.has(x)||FM.has(x)&&FM.get(x).c))return null;
  const o=[];for(const p of PIC){if(p.r.length<3||p.r===a.r||a.r.includes(p.r)||[...p.r].reverse().join('')===a.r)continue;for(const x of uniq([...p.r]).flatMap(x=>lv<5?[[x]]:[[x],...uniq([...p.r]).filter(y=>y>x).map(y=>[x,y])])){if(x.some(c=>a.r.includes(c)))continue;const rest=minus(p.r,x),ex=rest&&rest.length>1&&minus(a.r,rest);if(ex&&(lv<5?ex.length===1:ex.length+x.length===3))o.push([p,x,ex])}}
  if(!o.length)return null;const[p,mi,pl]=r.pick(o);if(p.r.length-mi.length<2)return null;return{a,p,mi,pl:r.shuf(pl),al:g}};
 const q=one(want,()=>true);if(!q)return null;let ex=null;if(lv===3){ex=one(null,w=>w.length===4&&w!==q.a.r);if(!ex||ex.p===q.p||ex.a.r===q.p.r||ex.p.r===q.a.r)return null}
 const rows=[ex,q].filter(Boolean),bx=(c,x,y)=>t(x,y,c,34,{f:BLU});const g=rows.map((e,i)=>{const y=rows.length===2?75+i*180:115,parts=[['i',e.p],...e.mi.flatMap(c=>[['o','－'],['c',c]]),...e.pl.flatMap(c=>[['o','＋'],['c',c]])],wd={i:84,o:34,c:42},tot=parts.reduce((s,x)=>s+wd[x[0]],0);let x=200-tot/2,o='';for(const[k,v]of parts){const cx=x+wd[k]/2;o+=k==='i'?ic(v.i,cx,y,78):k==='o'?t(cx,y,v,26):bx(v,cx,y);x+=wd[k]}const n=e.a.r.length,z=42,Y=y+(rows.length===2?82:140);return o+t(200-n*z/2-22,Y,'＝',26)+cells(200-n*z/2,Y-z/2,n,z,j=>e===q?'':t(200-n*z/2+(j+.5)*z,Y,e.a.r[j],27),{s:e===q?RED:INK})}).join('');
 const f=q.p.r+(q.mi.length?`から「${q.mi.join('、')}」を引いて`:'に')+`「${q.pl.join('、')}」を足す`;
 return{svg:g,ans:q.a.r,disp:q.a.k,alts:q.al,hints:['絵の名前をひらがなにして、マスの数と比べよう。',lv===5?'名前の文字数から、引く数と足す数を計算すると、マスの数とそろう。':'引く文字は、絵の名前の中に必ずある。',`使う文字は「${[...minus(q.p.r,q.mi),...q.pl].join('、')}」。全部まぜて並べかえる。`],sol:`「${f}。並べかえると「${q.a.r}」。`.replace('「'+q.p.r,`「${q.p.r}」`),chk:`同じ文字からできる言葉を辞書で総当たり。${q.al.length?`めったに使わない「${q.al.slice(0,2).join('、')}」も作れるので、それも正解にする`:'1つだけと確認'}`}},
 '足し算の答えが意味で説明できなければ、文字の並べかえ。合計の文字数を数える。');

/* 27 言葉の変換の法則 */
let HP=null;const hp=()=>{if(HP)return HP;HP=OPS.map(([n,f])=>[n,f,FC.filter(w=>w.r.length>=3).map(w=>{const o=f(w.r);const q=o&&o.length>1&&o!==w.r&&FM.get(o);return q&&q.c&&!shareKanji(w.k,q.k)?[w,q]:null}).filter(Boolean)]).filter(x=>x[2].length>=4);return HP};
def('housoku','言葉の変換の法則','言葉遊び','分析力',[3,4],false,(r,lv)=>{const[n,f,P]=r.pick(hp());const s=r.shuf(P).slice(0,3),q=s[2],ex=s.slice(0,2);if(new Set(s.flat().map(w=>w.r)).size<6)return null;if(s.some(p=>p.some(w=>w.k===w.r&&w.r.length<3&&lv>3)))return null;const c=fitOps(ex.map(p=>p.map(w=>w.r)),q[0].r);if(c.size!==1||!c.has(q[1].r))return null;
 const sh=w=>lv===3?w.r:w.k;const g=s.map((p,i)=>{const y=80+i*110,z=x=>Math.min(34,138/x.length);return t(98,y,sh(p[0]),z(sh(p[0])))+ar(180,y,225,y,{s:BLU,sw:5})+(i===2?Q(305,y,40):t(305,y,sh(p[1]),z(sh(p[1]))))}).join('');
 return{svg:g,ans:q[1].r,disp:q[1].k,hints:[lv===3?'左右の文字を1文字ずつ見比べよう。':'意味のつながりはない。全部ひらがなに直してみよう。',`「${ex[0][0].r}」が「${ex[0][1].r}」に、「${ex[1][0].r}」が「${ex[1][1].r}」になる。`,n+'。'],sol:`${n}。「${q[0].r}」→「${q[1].r}」。`,chk:`抜く・足す・逆にする・ずらすなど約${OPS.length+30}種類の法則を2つの例に当てはめ、残る答えが1つだけと確認`}},
 'まずひらがなに直す。文字数が減ったら「抜く」、同じなら「入れかえ・ずらし」、増えたら「足す」。');

/* 28 英語をはさむ */
const ENR=new Map(EN.map(e=>[e.r,e.k]));const EOK=new Set('ぐっど あど ばー らぶ おす はす ます ぱー うん ぼく きって まん ぐん すぐ すん とらんぷ とーる へあ はーと くらす りんく くりーん ばんど べっど ばっと せかい わーど ろっど きー ひっと びん ぶる ぼん ふし うち きっと うんどう まんてん どーむ くっく ぶっく ちゃ すと てん いん ぱぱ いと かーてん くりーむ すーぷ ほっぷ こんど かー おう ぴっと'.split(' '));
let EP=null;const ep=()=>{if(EP)return EP;const O=[...OPS,['そのまま',w=>w]];EP=O.map(([n,f])=>[n,f,EN.map(e=>{const o=f(e.e);if(!o||o.length<2)return null;const w=AMAP.get(o)||FM.get(o);return w&&n!=='そのまま'&&w.r!==e.r&&(AMAP.has(w.r)||ENR.has(w.r)||EOK.has(w.r))?[e,ENR.has(w.r)&&!AMAP.has(w.r)?{...w,k:ENR.get(w.r)}:w]:null}).filter(Boolean)]).filter(x=>x[2].length>=3);return EP};
def('eigo','英語をはさむ変換','言葉遊び','ひらめき力',[4],false,(r,lv)=>{const[n,f,P]=r.pick(ep());const s=r.shuf(P).slice(0,3),q=s[2];if(new Set(s.map(p=>p[1].r)).size<3)return null;const ex=s.slice(0,2),c=fitOps(ex.map(p=>[p[0].e,p[1].r]),q[0].e);if(c.size!==1||!c.has(q[1].r))return null;
 const g=s.map((p,i)=>{const y=80+i*110,z=x=>Math.min(38,138/x.length);return t(98,y,p[0].k,z(p[0].k))+ar(180,y,225,y,{s:BLU,sw:5})+(i===2?Q(305,y,40):t(305,y,p[1].k,z(p[1].k)))}).join('');
 return{svg:g,ans:q[1].r,disp:q[1].k,hints:['左の言葉は、そのまま読んでも右につながらない。別の言い方に変えてみよう。','左の言葉を英語にして、カタカナで書いてみる。',`英語（カタカナ）にしてから、${n}。1段目は「${kata(ex[0][0].e)}」。`],sol:`英語にしてから、${n}。${s.map(p=>`${p[0].k}→${kata(p[0].e)}→${p[1].k}`).join('、')}。`,chk:`英語にした後の変換を約${OPS.length+30}種類当てはめ、残る答えが1つだけと確認`}},
 '身近な名詞ばかりで日本語のつながりが見えなければ、英語をはさむ。');

/* 29 あみだくじ */
def('amida','あみだくじ','パズル','注意力',[3,4],true,(r,lv,want)=>{const a=chooseAns(r,want,w=>w.length>=4&&w.length<=6&&new Set(w).size===w.length);if(!a)return null;const n=a.r.length,R=lv===3?8:9,sp=Math.min(68,320/(n-1)),x0=200-sp*(n-1)/2,y0=74,y1=262,rh=(y1-y0)/(R+1);
 const rungs=[];let last=-1;for(let i=0;i<R;i++){const c=r.pick(range(n-1).filter(x=>x!==last));last=c;rungs.push([i,c])}if(new Set(rungs.map(x=>x[1])).size<n-1)return null;
 const run=(L,s)=>{let p=s;for(const[,c]of[...L].sort((x,y)=>x[0]-y[0])){if(c===p)p++;else if(c===p-1)p--}return p};
 let base=rungs,cand=[],k=-1;if(lv===4){const cut=1+r.int(R-2);const hole=rungs[cut];base=rungs.filter(x=>x!==hole);const pos=[];for(let i=0;i<R;i++)for(let c=0;c<n-1;c++)if(!base.some(b=>Math.abs(b[0]-i)<1&&Math.abs(b[1]-c)<=1))pos.push([i,c]);const o=r.shuf(pos.filter(p=>p[0]!==hole[0])).slice(0,2);if(o.length<2)return null;cand=r.shuf([hole,...o]);k=cand.indexOf(hole)}
 const top=Array(n);range(n).forEach(i=>top[i]=a.r[run(rungs,i)]);if(top.join('')===a.r)return null;
 if(lv===4){const rd=cand.map(c=>{const o=Array(n);range(n).forEach(i=>o[run([...base,c],i)]=top[i]);return o.join('')});if(rd.filter(isWord).length!==1||new Set(rd).size<3)return null;const o=Array(n);range(n).forEach(i=>o[run(base,i)]=top[i]);if(isWord(o.join('')))return null}
 let g=range(n).map(i=>ln(x0+i*sp,y0,x0+i*sp,y1,{sw:3})+t(x0+i*sp,y0-26,top[i],29)+t(x0+i*sp,y1+22,i+1,21,{f:RED})).join('')+base.map(([i,c])=>ln(x0+c*sp,y0+(i+1)*rh,x0+(c+1)*sp,y0+(i+1)*rh,{sw:3})).join('')+cand.map(([i,c],j)=>{const y=y0+(i+1)*rh,x=x0+(c+.5)*sp;return ln(x0+c*sp,y,x0+(c+1)*sp,y,{sw:3,s:BLU,d:'3 7'})+`<circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="${BLU}" stroke-width="1.6"/>`+t(x,y,'ABC'[j],14,{f:BLU})}).join('');
 g+=lv===4?t(200,322,'A、B、C のうち1本だけを足して',18,{w:500})+t(200,350,'できる言葉を答えよ',18,{w:500}):eq(345,n);
 return{svg:g,ans:a.r,disp:a.k,hints:['上の文字から線をたどり、横線に出会ったら必ず曲がる。',lv===4?'3本を順に試すより、まず横線がない状態の並びを出そう。1本足すと、となりの2文字が入れかわるだけ。':'番号の側から上へさかのぼっても、同じ結果になる。',lv===4?`足すのは${'ABC'[k]}。`:`1に着くのは「${a.r[0]}」。`],sol:(lv===4?`${'ABC'[k]}を足す。`:'')+`下に着いた文字を番号順に読むと「${a.r}」。`,chk:lv===4?'3通りを全部たどり、言葉になるのが1つだけと確認':'全部の線をたどって確認'}},
 '下から逆にたどってもよい。横線1本は「となりどうしの入れかえ1回」と考える。');

/* 30 塗ると見える文字 */
const PIX={};'ト ..#.. ..#.. ..##. ..#.# ..#..|ニ ..... .###. ..... ..... #####|エ ##### ..#.. ..#.. ..#.. #####|ロ ##### #...# #...# #...# #####|コ ##### ....# ....# ....# #####|ヨ ##### ....# ##### ....# #####|ハ ..... .#.#. .#.#. #...# #...#|ル #.#.. #.#.. #.#.. #.#.# #.##.|リ #..#. #..#. #..#. ...#. ..#..|イ ....# ..##. ###.. ..#.. ..#..|ナ ..#.. ##### ..#.. ..#.. .#...|カ .#... ##### .#..# .#..# #..##|キ ..#.. ##### ..#.. ##### ..#..|ワ ##### #...# ....# ...#. .##..|フ ##### ....# ....# ...#. .##..|ラ ##### ..... ##### ....# .###.|テ ####. ..... ##### ..#.. .#...|モ ####. .#... ##### .#... .####|サ .#.#. ##### .#.#. ...#. ..#..|ヒ #.... #...# ####. #.... #####|ウ ..#.. ##### #...# ...#. .##..|ク .#### .#..# #...# ...#. .##..|ス ##### ...#. ..#.. .#.#. #...#|マ ##### ....# .#.#. ..#.. ...#.'.split('|').forEach(l=>{const[k,...v]=l.split(' ');PIX[hira(k)]=v});
const pr=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const NUL=[['3の倍数',n=>n%3===0],['4の倍数',n=>n%4===0],['素数',pr],['7の倍数',n=>n%7===0],['一の位が3か8の数',n=>n%10===3||n%10===8]];
const KUL=[['1週間','日月火水木金土','山川石田花人星空'],['十二支','子丑寅卯辰巳午未申酉戌亥','牛虎鳥犬馬羊猿竜'],['体の一部','目耳口手足首頭肩','日音石田花山車木'],['きょうだい','兄弟姉妹','児第姫味父母女男']];
def('nuru','塗ると見える文字','図形／イラスト','注意力',[3,4],false,(r,lv)=>{const P=A.filter(w=>w.r.length>=(lv===3?2:3)&&w.r.length<=(lv===3?3:4)&&[...w.r].every(c=>PIX[c]));if(P.length<4)return null;const a=r.pick(P),n=a.r.length;let nm,yes,no;if(lv===3){const[q,f]=r.pick(NUL);nm=q;yes=range(98).map(i=>i+2).filter(f);no=range(98).map(i=>i+2).filter(x=>!f(x))}else{const[q,y,z]=r.pick(KUL);nm=q;yes=[...y];no=[...z]}
 const s=30,two=n>2,ps=n===2?[[34,95],[216,95]]:n===3?[[34,18],[216,18],[125,184]]:[[34,18],[216,18],[34,184],[216,184]];let g='';[...a.r].forEach((c,k)=>{const[x0,y0]=ps[k];PIX[c].forEach((row,y)=>[...row].forEach((v,x)=>{g+=rc(x0+x*s,y0+y*s,s,s,{sw:1.1,s:'#9a9aa5'})+t(x0+(x+.5)*s,y0+(y+.5)*s,r.pick(v==='#'?yes:no),lv===3?16:19,{w:500})}));g+=t(x0-14,y0+10,k+1,16,{f:RED})});
 g+=t(200,n===2?320:366,`${nm}を塗り、カタカナで読め`,19,{w:600});
 return{svg:g,ans:a.r,disp:a.k,hints:[`「${nm}」にあたるマスだけを、頭の中で塗りつぶす。`,'1マスずつ読むより、横1列ごとに塗る形を見ると速い。',`1つ目のかたまりは「${kata(a.r[0])}」。`],sol:`「${nm}」のマスを塗ると、${[...kata(a.r)].map((c,i)=>`${i+1}＝${c}`).join('、')}。`,chk:'塗るマスと塗らないマスに、条件をまたぐ文字がないことを確認',pix:{ps,s,rows:[...a.r].map(c=>PIX[c])}}},
 '塗る条件を先に全部書き出してから、行ごとに一気に塗る。');

/* ---------- 公開する関数 ---------- */
const byId=Object.fromEntries(FAM.map(f=>[f.id,f]));
/* 種（seed）と型と難しさが同じなら、必ず同じ謎になる */
const generate=(id,seed,lv,want)=>{const f=byId[id];if(!f)return null;let hs=seed>>>0;for(const c of id+lv)hs=Math.imul(hs^c.charCodeAt(0),16777619)>>>0;const r=rngOf(hs);for(let i=0;i<400;i++){let p=null;p=f.make(r,lv,want);if(p&&p.ans&&(!want||p.ans===want))return{...p,fam:id,seed,lv,disp:p.disp||dispOf(p.ans),tries:i+1}}return null};
/* 模試の最後の問題：前の答えを使う */
const matome=(list,seed)=>{const r=rngOf(seed);const L=list.map((p,i)=>({p,i})).filter(x=>!x.p.num&&x.p.ans.length>=2);for(let g=0;g<800;g++){const a=r.pick(A);const n=a.r.length;if((L.length<20?n<4||n>5:n<5||n>7)||L.some(x=>x.p.ans===a.r))continue;const us=new Set(),rows=[];for(const c of a.r){const o=L.filter(x=>!us.has(x.i)&&x.p.ans.includes(c));if(!o.length)break;const x=r.pick(o);us.add(x.i);rows.push({x,c,j:x.p.ans.indexOf(c)})}if(rows.length<n)continue;
 /* 並び順は「答えの五十音順」で決める。使う答えに番号は書かない */
 const S=[...rows].map((w,k)=>({...w,k})).sort((a,b)=>a.x.i-b.x.i);const h=Math.min(42,280/n),s=Math.min(28,h-6),mx=Math.max(...rows.map(w=>w.x.p.ans.length)),x0=200-(mx*s+90)/2;let g2='';S.forEach((w,i)=>{const y=26+i*h;g2+=t(x0+40,y+s/2,`第${w.x.i+1}問`,18,{w:600})+cells(x0+90,y,w.x.p.ans.length,s,j=>j===w.j?t(x0+90+(j+.5)*s,y+s/2,w.k+1,s*.65,{f:RED}):'')});g2+=eq(358,n);
 return{fam:'matome',seed,lv:5,svg:g2,ans:a.r,disp:a.k,hints:['これまでの答えを使う。まず、マスの数と自分の答えの文字数が合うか確かめよう。','文字数が合わない問題は、答えが間違っているかもしれない。逆に、ここから前の答えを直せる。',`答えは「${a.r[0]}」から始まる${n}文字。`],sol:S.map(w=>`第${w.x.i+1}問「${w.x.p.ans}」→${w.k+1}＝${w.c}`).join('、')+`。「${a.r}」。`,chk:'前の答えの文字数とマスの数が一致することを確認'}}return null};
const norm=s=>hira(String(s).normalize('NFKC').trim().replace(/[\s　・、。]/g,'')).replace(/[-‐−–—―]/g,'ー').toLowerCase();
const judge=(p,s)=>{const x=norm(s);if(!x)return false;const ok=[p.ans,p.disp,...(p.alts||[])].map(norm);if(ok.includes(x))return true;const w=FM.get(p.ans);return!!(w&&norm(w.k)===x)};
return{FAM,byId,generate,matome,judge,norm,hira,kata,A,isWord,stats:{dict:D.size,juk:JSET.size,pic:PIC.length,clue:CLUE.length,fam:FAM.length},rngOf,_:{hp,ep,yp,ky,aw,hw,kw,n3,fitOps}};
})();
if(typeof module!=='undefined')module.exports=NAZO;
