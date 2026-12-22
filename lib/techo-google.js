/* 手帖共通: Google ログインと Drive 同期の部品（techo-google.js）
 *
 * 手帖はすべて同じドメイン（ykdtmnhnddsbba-jj.github.io）・同じ OAuth クライアントID なので、
 * ログインのトークンを localStorage の共通キーに置けば、どれか1つの手帖でログインすれば他の手帖もそのまま同期できる。
 * 各手帖は <script src="../portal/lib/techo-google.js"></script> で読み込み、TechoGoogle.create() を使う。
 * 関数を足したときは、読み込む側の ?v= も上げる（古いキャッシュの部品と組み合わさらないように）。
 *
 * トークンは1時間で切れる決まりなので、切れる前・開いたとき・画面に戻ったときに、見えない枠（iframe・prompt=none）で取り直す。画面は動かない（renew）。
 * 続く条件: 端末のブラウザが Google にログインしたまま、許可を取り消していないこと。
 *
 * ここを直すと全部の手帖に効く。変えたら各手帖で「同期できる・読み込み失敗なら保存しない」を確認すること。
 */
(function(){
  'use strict';
  var DRIVE='https://www.googleapis.com/auth/drive.file';
  var TOK='techo_gauth_tok';            // 共通のトークン置き場 {t, e, scope}
  var HINT='techo_gauth_hint';          // つないだアカウント。この端末の中だけに置く（アカウントが2つ以上ある端末で、どれを使うかの目印）
  var STALE='techo_gauth_hint_old';     // 押してログインし直した印（別のアカウントかもしれないので HINT を取り直す）
  var FRAMEOK='techo_gauth_frame';      // この端末で、見えない枠での取り直しが成功したことがある
  var TOPTRY='techo_gauth_top';         // 画面ごとの無言ログインを最後に試した時刻
  var FRAME='techoframe_';
  var QUIET=/login_required|interaction_required|consent_required|account_selection_required/;

  /* 見えない枠の中: 結果を親の画面に渡して、手帖の本体は動かさずに止まる */
  try{
    if(window!==window.top&&/[#&](access_token|error)=/.test(location.hash)&&(new URLSearchParams(location.hash.slice(1)).get('state')||'').indexOf(FRAME)===0){
      window.parent.postMessage({type:'techo-gauth',hash:location.hash},location.origin);
      window.stop();return;
    }
  }catch(e){}

  /* スマホのブラウザは sessionStorage が消えることがあるので localStorage を優先し、両方に書く */
  var st={
    get:function(k){try{var v=localStorage.getItem(k);if(v!=null)return v}catch(e){}try{return sessionStorage.getItem(k)}catch(e){return null}},
    set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}try{sessionStorage.setItem(k,v)}catch(e){}},
    del:function(k){try{localStorage.removeItem(k)}catch(e){}try{sessionStorage.removeItem(k)}catch(e){}}
  };
  function readTok(){try{var s=JSON.parse(st.get(TOK)||'null');return s&&s.t&&s.e>Date.now()?s:null}catch(e){return null}}
  function hasScope(s,scope){return !!s&&(' '+(s.scope||DRIVE)+' ').indexOf(' '+scope+' ')>=0}

  function saveTok(p){st.set(TOK,JSON.stringify({t:p.get('access_token'),e:Date.now()+(+p.get('expires_in')||3600)*1000,scope:p.get('scope')||DRIVE}))}
  function rnd(){try{return Array.from(crypto.getRandomValues(new Uint8Array(16)),function(b){return ('0'+b.toString(16)).slice(-2)}).join('')}catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36)}}

  function create(opt){
    var site=opt.site;                                   // 'anime' など。state のキーを手帖ごとに分ける
    var clientId=opt.clientId;                           // () => クライアントID
    var REDIR=location.origin+location.pathname.replace(/index\.html$/,'');
    var STATE=site+'_gauth_state',SILENT=site+'_gauth_silent',MODE=site+'_gauth_mode';
    var msg='';

    /* Google からの戻り（#access_token=...）。自分が出した state のときだけ受け取る（他の機能の戻りは触らない） */
    try{
      if(/access_token=|error=/.test(location.hash)){
        var p=new URLSearchParams(location.hash.slice(1)),saved=st.get(STATE);
        if(saved&&p.get('state')===saved){
          if(p.get('access_token')){
            saveTok(p);st.del(TOPTRY);
            if(st.get(MODE)!=='none'){st.set(STALE,'1');st.del(FRAMEOK)}
          }else if(p.get('error')&&!QUIET.test(p.get('error'))){
            msg='Google認証が完了しませんでした ('+p.get('error')+')';
          }
          st.del(STATE);
          history.replaceState(null,'',location.pathname+location.search);
        }else if(saved&&p.get('state')){
          msg='Google認証の戻り情報を確認できませんでした。もう一度「☁ 要再接続」を押してください';
        }
      }
    }catch(e){}

    function token(scope){var s=readTok();return s&&hasScope(s,scope||DRIVE)?s:null}
    function authUrl(cid,state,prompt,scope){
      var q=new URLSearchParams({client_id:cid,redirect_uri:REDIR,response_type:'token',scope:scope||DRIVE,state:state,include_granted_scopes:'true'});
      if(prompt)q.set('prompt',prompt);
      var h=prompt==='none'&&st.get(HINT);if(h)q.set('login_hint',h);
      return 'https://accounts.google.com/o/oauth2/v2/auth?'+q.toString();
    }
    function redirect(prompt,scope){
      var cid=String(clientId()||'').trim();
      if(!cid)throw new Error('Google クライアントIDが未設定です（設定タブ）');
      var state=rnd();
      st.set(STATE,state);st.set(MODE,prompt||'ask');
      location.href=authUrl(cid,state,prompt,scope);
      return new Promise(function(){});                  // 遷移するので戻らない
    }
    /* 起動時の無言の再認証は5分に1回まで（ループ防止） */
    function silentOk(){
      var last=0;try{last=+sessionStorage.getItem(SILENT)||0}catch(e){}
      if(Date.now()-last<300000)return false;
      try{sessionStorage.setItem(SILENT,String(Date.now()))}catch(e){}
      return true;
    }
    /* ---- 画面を動かさない取り直し ---- */
    var renewing=null,retryAt=0,fail='',timeouts=0;
    function renew(force){
      if(renewing)return renewing;
      var cid=String(clientId()||'').trim();
      if(!cid)return Promise.resolve(false);
      if(navigator.onLine===false){fail='offline';return Promise.resolve(false)}
      if(!force&&Date.now()<retryAt)return Promise.resolve(false);
      renewing=new Promise(function(done){
        var state=FRAME+rnd(),f=document.createElement('iframe'),timer;
        function finish(ok,why){
          clearTimeout(timer);removeEventListener('message',onMsg);f.remove();renewing=null;
          fail=ok?'':why;timeouts=why==='timeout'?timeouts+1:0;
          retryAt=ok?0:Date.now()+(why==='timeout'?60000:600000);
          if(ok)st.set(FRAMEOK,'1');
          done(ok);
        }
        function onMsg(e){
          if(e.origin!==location.origin||e.source!==f.contentWindow||!e.data||e.data.type!=='techo-gauth')return;
          var p=new URLSearchParams(String(e.data.hash).slice(1));
          if(p.get('state')!==state)return;
          if(!p.get('access_token'))return finish(false,p.get('error')||'error');
          saveTok(p);finish(true);
        }
        addEventListener('message',onMsg);
        timer=setTimeout(function(){finish(false,'timeout')},10000);
        f.style.display='none';f.title='Google ログインの更新';f.src=authUrl(cid,state,'none');
        document.body.appendChild(f);
      });
      return renewing;
    }
    /* 使えるトークンを用意する。残り10分を切っていたら早めに取り直す。force は人が押したとき */
    async function ensure(force){
      var t=token();
      if(t&&t.e-Date.now()>600000)return true;
      if(await renew(force))return true;
      t=token();return !!(t&&t.e-Date.now()>60000);
    }
    /* 同期に失敗したときの表示: 通信のせいなら 'dirty'（あとで自動で送る）、それ以外は 'need'（要再接続） */
    function failState(e){
      if(e&&e.status)return e.status>=500||e.status===429||e.forget?'dirty':'need';
      if(e instanceof TypeError&&/fetch|network|load failed/i.test(e.message))return 'dirty';
      return fail==='offline'||(fail==='timeout'&&timeouts<3)?'dirty':'need';
    }
    /* 起動: つないである端末なら同期し、開いているあいだ見回る。
       linked() はこの端末でつないであるか、sync() は無言の同期（成功で true）。状態は note() で知らせておく */
    var state='',booted=false;
    function note(s){state=s}
    function boot(linked,sync){
      if(booted)return;booted=true;
      async function tick(all){
        if(!linked()||document.hidden||state==='busy')return;
        var had=!!token();
        if(!(await ensure())||state==='busy')return;
        if(state==='dirty'||(state!=='ok'&&(all||!had)))sync();
      }
      setInterval(tick,60000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
      addEventListener('online',function(){retryAt=0;tick(true)});
      if(!token()&&!linked())return;
      var t0=Date.now();
      Promise.resolve(sync()).then(function(ok){
        // 枠では取り直せないブラウザ（サードパーティ Cookie を止めているなど）だけ、開いた直後に画面ごと無言で試す。だめなら半日は試さない
        if(ok||token()||!linked()||st.get(FRAMEOK)||!fail||fail==='offline'||fail==='timeout'||document.hidden||Date.now()-t0>5000)return;
        if(Date.now()-(+st.get(TOPTRY)||0)<43200000||!silentOk())return;
        st.set(TOPTRY,String(Date.now()));redirect('none');
      });
    }
    async function learnHint(){
      if(st.get(HINT)&&!st.get(STALE))return;
      try{
        var r=await gfetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)');
        var j=r.ok&&await r.json();
        if(j&&j.user&&j.user.emailAddress){st.set(HINT,j.user.emailAddress);st.del(STALE)}
      }catch(e){}
    }
    function message(){var m=msg;msg='';return m}
    /* 401（期限の前に無効になった）なら、トークンを取り直して1回だけやり直す */
    async function gfetch(url,o){
      var s=readTok(),r=await gfetch1(url,o,s);
      if(r.status!==401||!s)return r;
      var now=readTok();
      if(now&&now.t===s.t)st.del(TOK);
      return (readTok()||await renew())?gfetch1(url,o,readTok()):r;
    }
    function gfetch1(url,o,s){
      o=o||{};var h={};for(var k in (o.headers||{}))h[k]=o.headers[k];
      h.Authorization='Bearer '+(s?s.t:'');
      var r={};for(var k2 in o)r[k2]=o[k2];r.headers=h;
      return fetch(url,r);
    }
    function err(text,status){var e=new Error(text+' ('+status+')');e.status=status;return e}

    /* ---- Drive（drive.file: このクライアントで作ったファイルだけ見える） ---- */
    async function find(name){
      var q=encodeURIComponent("name='"+String(name).replace(/'/g,"\\'")+"' and trashed=false");
      var r=await gfetch('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)&orderBy='+encodeURIComponent('modifiedTime desc')+'&pageSize=1');
      if(!r.ok)throw err('Drive検索に失敗。Drive APIが有効か確認してください',r.status);
      var j=await r.json();return (j.files&&j.files[0]&&j.files[0].id)||null;
    }
    /* 読み込めないときは必ず例外にする。呼び出し側はそのまま保存を中止すること（他の端末の変更を消さないため） */
    async function read(id){
      var r=await gfetch('https://www.googleapis.com/drive/v3/files/'+id+'?alt=media');
      if(!r.ok)throw err('Driveの読み込みに失敗。保存は中止しました',r.status);
      return await r.json();
    }
    async function write(name,id,obj){
      var body=typeof obj==='string'?obj:JSON.stringify(obj,null,1);
      if(id){
        var r=await gfetch('https://www.googleapis.com/upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:body});
        if(!r.ok)throw err('Drive保存に失敗',r.status);
        return id;
      }
      var b='techo'+Date.now();
      var meta=JSON.stringify({name:name,mimeType:'application/json'});
      var mp='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+body+'\r\n--'+b+'--';
      var r2=await gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:mp});
      if(!r2.ok)throw err('Drive作成に失敗',r2.status);
      return (await r2.json()).id;
    }
    /* 1つのファイルを「読む→混ぜる→書く」。onRemote(remote) で手元に混ぜる。戻り値はファイルID */
    async function syncFile(name,id,onRemote,getBody){
      if(!id)id=await find(name);
      if(id){
        var remote;
        try{remote=await read(id)}catch(e){if(e.status===404)e.forget=true;throw e}
        await onRemote(remote||{});
      }
      id=await write(name,id,getBody());
      learnHint();
      return id;
    }
    return {DRIVE:DRIVE,redirect:redirect,token:token,silentOk:silentOk,message:message,ensure:ensure,failState:failState,note:note,boot:boot,fetch:gfetch,find:find,read:read,write:write,syncFile:syncFile};
  }
  window.TechoGoogle={create:create,DRIVE:DRIVE,version:2};
})();
