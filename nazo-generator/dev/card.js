// 挑戦問題の画像  node card.js 出力先 名前=fam:lv:seed ... / 名前=four:番号
const N=require('./engine.js');const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const[,,out,...L]=process.argv,b=await chromium.launch();const pg=await b.newPage({deviceScaleFactor:2});
const S=(p,w)=>`<svg viewBox="0 0 400 400" width="${w}" height="${w}" style="display:block;background:#fff" font-family="sans-serif">${p.svg}</svg>`;
for(const a of L){const[n,q]=a.split('='),k=q.split(':'),four=k[0]==='four';const set=q.includes('+'),z=four?N.four.make(+k[1]).p:q.split('+').map(x=>{const[f,l,d,no]=x.split(':');return{...N.generate(f,+d,+l),no}});console.log(n,z.map(p=>p.ans).join(' '));
await pg.setViewportSize({width:four||set?850:460,height:four||set?930:510});
await pg.setContent(`<body style="margin:0;background:#ffd43a;padding:14px 16px;box-sizing:border-box;font:700 20px sans-serif"><div style="margin-bottom:10px">${four?'4枚謎 No.'+k[1]:set?'ちょい難　第'+z[0].no+'問〜第'+z.at(-1).no+'問':n.replace(/_.*/,'')+'　難しさ '+k[1]}</div><div style="display:grid;grid-template-columns:${four||set?'1fr 1fr':'1fr'};gap:12px">${z.map((p,i)=>`<div>${four||set?`<div style="font-size:16px;margin-bottom:4px">${set?'第'+p.no+'問　難しさ '+p.lv:i<3?i+1+'枚目':'最終問題'}</div>`:''}${S(p,four||set?403:428)}</div>`).join('')}</div>`);await pg.screenshot({path:`${out}/${n}.png`})}await b.close()})()
