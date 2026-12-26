// 4枚謎の画面を通しで動かす
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),http=require('http'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);try{r.setHeader('content-type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':'text/html;charset=utf-8');r.end(fs.readFileSync(f))}catch(e){r.statusCode=404;r.end()}}).listen(0);
(async()=>{const u='http://localhost:'+srv.address().port+'/';const b=await chromium.launch();const errs=[];
const mk=async(w,h,dark)=>{const c=await b.newContext({viewport:{width:w,height:h},colorScheme:dark?'dark':'light'});await c.route(/googleapis|gstatic/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+e.stack.split('\n')[1]));return p};
const p=await mk(1100,860);await p.goto(u+'#four');await p.waitForSelector('.four');
const seen=new Set();for(let n=0;n<30&&seen.size<7;n++){const s=await p.evaluate(()=>JSON.parse(localStorage.getItem('nazo-four-v1')));const z=await p.evaluate(sd=>{const z=NAZO.four.make(sd);return{m:z.mech,a:z.p.map(x=>x.ans)}},s.seed);
 if(seen.has(z.m)){await p.click('#fskip');await p.click('#fskip');continue}seen.add(z.m);
 for(let k=0;k<4;k++){if(await p.getAttribute(`[data-k="${k}"]`,'aria-pressed')!=='true')errs.push('sel '+k);await p.fill('#ans','ちがう');await p.click('#ansf button');if(!(await p.textContent('#msg')).includes('では'))errs.push('msg');if(k===1)await p.click('#hint');if(k===2&&seen.size===2){await p.click('#give');await p.click('#give')}else{await p.fill('#ans',z.a[k]);await p.keyboard.press('Enter')}
  if(!await p.$('.result'))errs.push('noresult '+z.m+k);if(k===1&&seen.size===1){await p.reload();await p.waitForSelector('.result')}if(k<3)await p.click('#fnext');if(k===2)await p.screenshot({path:`/tmp/q-${z.m}.png`})}
 await p.screenshot({path:`/tmp/r-${z.m}.png`});await p.click('#fnew')}
console.log([...seen]);await p.fill('#fnum','12345');await p.click('#fno button');console.log(await p.textContent('.meta'));await p.fill('#fnum','abc');await p.click('#fno button');console.log(await p.textContent('#fmsg'));
await p.click('a[href="#score"]');await p.waitForTimeout(200);console.log(await p.$$eval('.nums div',x=>x.map(e=>e.textContent)));
await p.click('a[href="#train"]');await p.check('[value=hard]',{force:true});for(let i=0;i<25;i++){const m=await p.textContent('.meta');if(!/難しさ [56]/.test(m))errs.push(m);await p.click('#skip')}
await p.selectOption('#fam','gojuon');await p.waitForTimeout(100);
const m=await mk(360,740,true);await m.goto(u+'#four');await m.waitForSelector('.four');await m.screenshot({path:'/tmp/m-four.png',fullPage:true});if(await m.evaluate(()=>document.documentElement.scrollWidth)>360)errs.push('overflow');
console.log('ERR',errs);await b.close();srv.close()})();
