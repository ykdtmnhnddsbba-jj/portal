import sqlite3,gzip,msgpack,json,re,collections,sys
c=sqlite3.connect('dl/jm/x/jamdict_data-1.5/j.db')
raw=msgpack.load(gzip.open('dl/wf/x/wordfreq/data/large_ja.msgpack.gz'),raw=False)
Z={}
for i,b in enumerate(raw[1:]):
    for w in b: Z[w]=round(9-i/100,2)
print(len(Z),list(Z.items())[:5])
q=lambda s:c.execute(s)
kana=collections.defaultdict(list);kanji=collections.defaultdict(list)
prK=collections.defaultdict(set);prJ=collections.defaultdict(set)
for k,t in q("select kid,text from KNP"):prK[k].add(t)
for k,t in q("select kid,text from KJP"):prJ[k].add(t)
bad=set(k for k,t in q("select kid,text from KJI"))
for i,s,t in q("select ID,idseq,text from Kana"):kana[s].append((t,prK[i]))
for i,s,t in q("select ID,idseq,text from Kanji"):
    if i not in bad:kanji[s].append((t,prJ[i]))
pos=collections.defaultdict(set);uk=set();rude=set();first={}
for s,sid in q("select idseq,ID from Sense order by ID"):first.setdefault(s,sid)
sid2=dict((sid,s) for s,sid in q("select idseq,ID from Sense"))
for sid,t in q("select sid,text from pos"):
    if first[sid2[sid]]==sid: pos[sid2[sid]].add(t)
for sid,t in q("select sid,text from misc"):
    s=sid2[sid]
    if 'usually written using kana' in t:uk.add(s)
    if first[s]==sid and re.search('vulgar|derog|rude|archa|obsol|slang|obscure|children|X-rated',t):rude.add(s)
h=lambda s:''.join(chr(ord(x)-96) if 'ァ'<=x<='ヶ' else x for x in s)
out={}
juk={}
for s in kana:
    ps=pos[s]
    if not any(p.startswith('noun') or p=='n' or 'pronoun' in p for p in ps):continue
    if any('suffix' in p or 'prefix' in p for p in ps) and not any('common' in p for p in ps):continue
    kj=kanji[s]
    for kt,pr in kj:
        if re.fullmatch('[一-龥]{2}',kt):
            z=Z.get(kt,0)
            if pr or z>=2.2: 
                r=h(kana[s][0][0]); 
                if z>juk.get(kt,(0,-1))[1]: juk[kt]=(r,z,1 if pr else 0)
    for j,(k,pr) in enumerate(kana[s]):
        r=h(k)
        if not re.fullmatch('[ぁ-んー]{2,8}',r):continue
        best=max([(Z.get(t,0),bool(p),t) for t,p in kj[:3]],default=(0,False,''))
        zk=Z.get(k,0); iskata=k!=r
        disp=k if(iskata or not kj or (s in uk)) else best[2]
        z=max(best[0],zk) if (iskata or s in uk or not kj) else best[0]
        if j>0: z-=0.8
        p=bool(pr) or best[1]
        if not p and z<2.3: continue
        if s in rude: z=min(z,2.0)
        o=out.get(r)
        e=(z,int(p),disp)
        if not o: out[r]=[e]
        else:o.append(e)
W={}
for r,v in out.items():
    v.sort(reverse=True); W[r]=[v[0][0],v[0][1],list(dict.fromkeys(x[2] for x in v))[:4]]
print(len(W),sum(1 for v in W.values() if v[0]>=3.5 and v[1]),len(juk))
json.dump(W,open('build/words.json','w'),ensure_ascii=False)
json.dump(juk,open('build/juk.json','w'),ensure_ascii=False)
