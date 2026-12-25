import fs from 'fs';import {createRequire} from 'module';const r=createRequire(import.meta.url);
const d=r('./data.js'),ic=r('/root/nazo/dl/ic/x/package/icons.json');
const extra=['raccoon','bug'];const o={};
for(const n of [...d.PIC_SRC.split(',').map(x=>x.split(':')[1]),...extra]){let b=ic.icons[n].body;b=b.replace(/id="/g,`id="${n}-`).replace(/url\(#/g,`url(#${n}-`).replace(/href="#/g,`href="#${n}-`);o[n]=b}
fs.writeFileSync('icons.js',"'use strict';\n/* Fluent Emoji Flat (Microsoft, MIT License) 32x32 */\nconst ICONS={\n"+Object.entries(o).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+"\n};\nif(typeof module!=='undefined')module.exports=ICONS;\n");
