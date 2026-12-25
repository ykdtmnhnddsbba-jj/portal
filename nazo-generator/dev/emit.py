import json,re,collections
W=json.load(open('../build/words.json'));J=json.load(open('../build/juk.json'))
# 同じ表記に複数の読みがあるときは、読みの優先: juk の読みを使う
bydisp=collections.defaultdict(list)
for r,(z,p,d) in W.items(): bydisp[d[0]].append((p,z,r))
NG=set('えろ せっくす れいぷ おっぱい ちんこ まんこ うんこ しね さつじん じさつ れいぷ ぽるの へんたい ちかん ぺにす せいこう せいき えいず がん しがい しにん ころし ばか あほ きちがい なち ひとらー しぼう いたい'.split())
D=[r for r,(z,p,d) in W.items() if 2<=len(r)<=7 and (z>=2.7 or (p and z>=2.0))]
F=[]
for r,(z,p,d) in W.items():
    if r in NG or not p or z<3.55 or not 2<=len(r)<=6: continue
    k=d[0]
    best=max(bydisp[k],key=lambda x:(x[0],x[1]))
    if k in J and J[k][0]!=r and J[k][0] in W: continue
    if len(bydisp[k])>1 and best[2]!=r and best[1]>=z: continue
    if not k: k=r
    F.append((r,k,z))
F.sort(key=lambda x:-x[2])
j=[k for k,(r,z,p) in J.items() if z>=2.6 or p]
jr=[(k,r,z) for k,(r,z,p) in J.items() if z>=3.9 and p]
print(len(D),len(F),len(j),len(jr))
h=lambda s:''.join(chr(ord(x)-96) if 'ァ'<=x<='ヶ' else x for x in s)
s="'use strict';\n/* 日本語の見出し語。JMdict (EDRDG, CC BY-SA 4.0) と wordfreq (CC BY-SA 4.0) から作成 */\nconst DICT={\nd:"+json.dumps(' '.join(sorted(D)),ensure_ascii=False)+",\nf:"+json.dumps(' '.join(r+(','+k if h(k)!=r else (',*' if k!=r else ''))+('' if z>=4.1 else ';') for r,k,z in F),ensure_ascii=False)+",\nj:"+json.dumps(''.join(j),ensure_ascii=False)+",\nr:"+json.dumps(' '.join(k+r+('' if z>=4.3 else ';') for k,r,z in jr),ensure_ascii=False)+"};\nif(typeof module!=='undefined')module.exports=DICT;\n"
open('dict.js','w').write(s);print(len(s.encode()))
