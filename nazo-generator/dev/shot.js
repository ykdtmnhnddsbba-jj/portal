const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),http=require('http'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'..',q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);try{r.setHeader('content-type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':'text/html;charset=utf-8');r.end(fs.readFileSync(f))}catch(e){r.statusCode=404;r.end()}}).listen(0);
(async()=>{const u='http://localhost:'+srv.address().port+'/';const b=await chromium.launch();const errs=[];
const mk=async(w,h,dark)=>{const c=await b.newContext({viewport:{width:w,height:h},colorScheme:dark?'dark':'light'});await c.route(/googleapis|gstatic/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+e.stack.split('\n')[1]));return p};
const p=await mk(1100,800);await p.goto(u);await p.waitForSelector('.paper');
await p.screenshot({path:'/tmp/s1.png'});
// 練習: 正解・不正解・ヒント
for(let i=0;i<12;i++){const ch=await p.$('[data-c]');if(ch){await p.click('#hint');await p.click('[data-c]');if(!await p.$('#next'))await p.click('#give')}else{await p.fill('#ans','ちがう');await p.click('#ansf button');const m=await p.textContent('#msg');if(!m.includes('では'))errs.push('msg '+m);await p.click('#hint');await p.click('#hint');await p.click('#give')}if(i===11)await p.screenshot({path:'/tmp/s2.png'});await p.click('[data-flag=good]');await p.click('#next')}
await p.click('a[href="#score"]');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/s3.png',fullPage:true});
await p.click('a[href="#exam"]');await p.waitForSelector('#mini');await p.screenshot({path:'/tmp/s4.png'});
for(const k of ['mini','full']){const t=Date.now();await p.click('#'+k);await p.waitForSelector('#fin');console.log(k,'gen',Date.now()-t);const N=await p.$$eval('[data-i]',x=>x.length);
 // 保存された種から答えを再計算して全問解く
 const an=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nazo-exam-v1'));const ps=s.q.map(([f,l,d])=>NAZO.generate(f,d,l));ps.push(NAZO.matome(ps,s.ms));return ps.map(p=>p.ans)});
 for(let i=0;i<N;i++){await p.click(`[data-i="${i}"]`);if(i===N-1)await p.screenshot({path:'/tmp/s5'+k+'.png'});if(await p.$('[data-c]'))await p.click(`[data-c="${an[i]}"]`);else{await p.fill('#exa',an[i]);if(i===3&&k==='mini'){await p.fill('#exa','あ')}}}
 if(k==='mini'){await p.reload();await p.waitForSelector('#fin')}
 await p.click('#fin');await p.click('#fin');await p.waitForSelector('#again');console.log(k,N,await p.textContent('.big'));await p.click('.rev summary');await p.screenshot({path:'/tmp/s6'+k+'.png',fullPage:false});await p.click('#again');await p.waitForSelector('#mini')}
await p.click('a[href="#make"]');await p.fill('#mw','なごやじょう');await p.click('#mf button');await p.waitForTimeout(300);console.log(await p.textContent('.msg'));await p.fill('#mw','ナゾトキ');await p.click('#mf button');await p.waitForTimeout(300);console.log(await p.textContent('.msg'));await p.screenshot({path:'/tmp/s7.png',fullPage:true});await p.click('[data-o]');await p.click('[data-n]');
await p.click('a[href="#book"]');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/s8.png'});
const m=await mk(360,740,true);for(const h of ['train','exam','make','book','score']){await m.goto(u+'#'+h);await m.waitForTimeout(500);const o=await m.evaluate(()=>document.documentElement.scrollWidth);if(o>360)errs.push('overflow '+h+o);await m.screenshot({path:'/tmp/m-'+h+'.png'})}
console.log('ERR',errs);await b.close();srv.close()})();
