const {chromium}=require('/opt/node22/lib/node_modules/playwright');const K='#16161a',B='#1f6fd0',R='#d3202f';
const t=(x,y,s,z,o={})=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${o.w||700}" fill="${o.f||K}" text-anchor="${o.a||'middle'}" dominant-baseline="central">${s}</text>`;
const l=(p,w=5,c=K)=>`<polyline points="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="square"/>`;
// 1 水面
const ko=x=>l(`${x},95 ${x+58},95 ${x+58},160`,13),ni=x=>l(`${x},95 ${x+58},95`,13);
let w='M20 166';for(let i=0;i<18;i++)w+=` q5 -7 10 0 t10 0`;
const p1=ni(38)+ko(126)+ni(214)+ko(302)+`<path d="${w}" fill="none" stroke="${B}" stroke-width="5"/><rect x="20" y="169" width="360" height="110" fill="#dcebfb"/>`+t(200,330,'水面をのぞいたら、どんな顔？',23);
// 2 正の字
const S=(n,x,y,s)=>[[[0,0],[1,0]],[[.5,0],[.5,1]],[[.5,.45],[.92,.45]],[[.14,.45],[.14,1]],[[-.04,1],[1.04,1]]].slice(0,n).map(q=>l(q.map(([a,b])=>`${x+a*s},${y+b*s}`).join(' '),4.6)).join('');
const D=(n,y,ans)=>{let x=18,g='';const num=()=>{for(let k=n;k>0;k-=5){g+=S(Math.min(5,k),x,y-14,28);x+=36}};num();g+=t(x+12,y,'月',34);x+=35;num();g+=t(x+12,y,'日',34);return g+t(256,y,'＝',24)+(ans==='？'?t(328,y,'？',48,{f:R}):t(328,y,ans,21))};
const p2=D(5,85,'こどもの日')+D(7,195,'七夕')+D(3,305,'？');
// 3 犬
const NE=['...#...','.#####.','.....#.','....#..','..###..','##.#.##','...#...'],CO=['.......','######.','.....#.','.....#.','.....#.','.....#.','######.'];
let p3='';for(let y=0;y<9;y++)for(let x=0;x<16;x++){const a=y>0&&y<8&&(x>=1&&x<8?NE[y-1][x-1]:x>=9?CO[y-1][x-9]:'.');p3+=t(200+(x-7.5)*23,40+y*28,a==='#'?'犬':'大',21,{w:500})}
p3+=t(200,340,'犬のふりをしているのは？',24);
// 4
const p4=[['1','2','色'],['4','13','庭'],['7','9','鳥'],['3','8','？']].map(([a,b,c],i)=>{const y=70+i*88;return[a,b].map((n,j)=>`<rect x="${70+j*66}" y="${y-28}" width="56" height="56" rx="6" fill="#f4f8ff" stroke="${K}" stroke-width="2"/>`+t(98+j*66,y,n,28)).join('')+t(232,y,'＝',28)+t(300,y,c,c==='？'?46:40,c==='？'?{f:R}:{})}).join('');
// 5
const L=['おばあさんが川へ行った','わたしの傘はどこですか','りんごが好き、赤いから','よく見て考えてみれば','めの前にいるのは、ねこ'];
const p5=L.map((s,i)=>t(68,52+i*50,s,24,{a:'start'})).join('')+t(200,338,'かくれているものは？',24,{f:R});
// 6
const T='この文のなかで使われているひらがなは□文字';
const p6=`<rect x="22" y="62" width="356" height="170" fill="none" stroke="${K}" stroke-width="2.4"/>`+t(200,108,'この文のなかで使われている',25)+t(44,178,'ひらがなは',25,{a:'start'})+`<rect x="180" y="154" width="122" height="48" fill="#fff" stroke="${R}" stroke-width="3"/>`+t(241,178,'？',30,{f:R})+t(334,178,'文字',25)+t(200,284,'？には、数をひらがなで入れる',19,{w:500})+t(200,314,'「ゃ」などの小さい字も1文字と数える',19,{w:500})+t(200,350,'正しい文を完成させよ',22);
// 確かめ
const cnt=s=>[...s].filter(c=>/[ぁ-ゖ]/.test(c)).length,U=[[''],['いち'],['に'],['さん'],['よん','し'],['ご'],['ろく'],['なな','しち'],['はち'],['きゅう','く']];const rd=n=>{const a=Math.floor(n/10),b=n%10,ts=a?(a===1?['']:U[a]).map(x=>x+'じゅう'):[''];return ts.flatMap(x=>U[b].map(y=>x+y))};
const ok=[];for(let n=1;n<100;n++)for(const r of rd(n))if(cnt(T)+cnt(r)===n)ok.push(n+r);console.log('6:',ok,'| 5:',L.map(s=>s[0]).join(''),L.map(s=>s.at(-1)).join(''));const I='いろはにほへとちりぬるをわか';console.log('4:',[[1,2],[4,13],[7,9],[3,8]].map(a=>a.map(n=>I[n-1]).join('')));
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:460,height:512},deviceScaleFactor:2});const P=[p1,p2,p3,p4,p5,p6];const H=(p,i)=>`<div style="background:#ffd43a;padding:14px 16px;width:460px;height:512px;box-sizing:border-box;font:700 20px sans-serif"><div style="margin-bottom:10px">ひねり 第${i+1}問</div><svg viewBox="0 0 400 400" width="428" height="428" style="display:block;background:#fff" font-family="sans-serif">${p}</svg></div>`;
for(let i=0;i<6;i++){await pg.setContent('<body style="margin:0">'+H(P[i],i));await pg.screenshot({path:`/mnt/project-files/nazo/challenge-1226-3/ひねり_第${i+1}問.png`})}
await pg.setViewportSize({width:1380,height:1024});await pg.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+P.map(H).join(''));await pg.screenshot({path:'/tmp/h.png'});await b.close()})()
