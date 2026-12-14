(() => {
  const recovery=document.querySelector('#recover');
  const keep=document.querySelector('.masthead .keep');
  const panel=recovery||document.createElement('dialog');
  if(!recovery){
    panel.className='save-panel';
    panel.innerHTML=`<h2>しおりの保存と更新</h2>
    <p class="edition"></p>
    <p>保存すると、旅程や写真、中国語の音声をオフラインでも使えます。地図を開くには通信が必要です。</p>
    <div class="pack-controls"><button class="keep">まとめて保存</button>
    <button class="action update">更新を確認</button></div>
    <p role="status"></p>
    <button class="action apply" hidden>最新版を開く</button>
    <p class="sub">通信できるときに更新を確認します。精算の記録や持ち物のチェックはそのまま残ります。</p>
    <a href="./taiwan.html" download="台湾のしおり.html">文字版をダウンロード</a>
    <p class="sub">文字版は保存した時点の内容です。更新後はもう一度ダウンロードしてください。</p>
    <button class="action dismiss">閉じる</button>`;
    if(window.tripReader?.album){
      panel.querySelector('a').href=URL.createObjectURL(new Blob([tripReader.album.text],{type:'text/html;charset=utf-8'}));
      const note=document.createElement('p');
      note.className='sub';
      note.textContent='メンバー限定の旅程や予約に変更があったときは、名前のボタンからもう一度ログインしてください。';
      panel.querySelector('a').before(note);
    }
    document.body.append(panel);
    panel.querySelector('.dismiss').onclick=()=>panel.close();
    keep.onclick=()=>{
      document.querySelector('.listening:not([hidden]) button:last-child')?.click();
      panel.showModal();
    };
  }
  const notice=panel.querySelector('[role=status]'), version=panel.querySelector('.edition');
  const download=panel.querySelector('.keep'), check=panel.querySelector('.update'),apply=panel.querySelector('.apply');
  const sw=navigator.serviceWorker;
  const original=sw?.controller;
  let reg,working=false,stored=false,changed=false,last=0;
  function timed(p,ms){
    let timer;
    return Promise.race([p,new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('timeout')),ms))]).finally(()=>clearTimeout(timer));
  }
  function setBusy(busy){
    working=busy;
    if(download)download.disabled=busy;
    check.disabled=busy;
  }
  function status(worker){
    const channel=new MessageChannel();
    const response=new Promise(resolve=>{channel.port1.onmessage=e=>resolve(e.data)});
    worker.postMessage('status',[channel.port2]);
    return timed(response,5000).finally(()=>channel.port1.close());
  }
  function show(info){
    stored=info.saved;
    version.textContent=(stored?'端末に保存済み':'未保存')+'　·　版 '+info.edition.slice(0,6);
    if(download)download.textContent=stored?'保存し直す':'まとめて保存';
    if(keep)keep.textContent=changed?'更新あり':stored?'保存済み':'端末に保存';
  }
  function available(){
    changed=true;apply.hidden=false;
    notice.textContent='新しいしおりの準備ができました。入力中の内容を保存してから開いてください。';
    if(keep)keep.textContent='更新あり';
  }
  apply.onclick=()=>{
    if(recovery)location.replace('./guide.html?updated='+Date.now()+'#top');
    else location.reload();
  };
  async function active(){
    const next=reg.installing||reg.waiting;
    if(next){
      await timed(new Promise((resolve,reject)=>{
        const inspect=()=>{
          if(next.state==='activated')resolve();
          else if(next.state==='redundant')reject(Error('install failed'));
        };
        next.addEventListener('statechange',inspect);inspect();
      }),120000);
    }
    const ready=await timed(sw.ready,15000);
    return ready.active;
  }
  async function refresh(manual=false){
    if(working)return;
    setBusy(true);last=Date.now();
    if(manual)notice.textContent='更新を確認しています。画面を開いたままお待ちください。';
    try{
      if(!sw)throw Error('unsupported');
      if(!reg)reg=await timed(sw.register('./winter-sw.js',{scope:'./',updateViaCache:'none'}),20000);
      if(manual||(!reg.installing&&reg.active&&original)) {
        if(!navigator.onLine)throw Error('offline');
        if(!reg.installing)await timed(reg.update(),30000);
      }
      const worker=await active();
      const info=await status(worker);
      show(info);
      if(recovery){
        notice.textContent=stored?'保存したしおりを最新版に更新しました。':'最新版を開けます。オフラインでも使うには、開いたあとに「端末に保存」を押してください。';
        apply.hidden=false;
      }else if(changed||original&&original!==worker)available();
      else if(manual)notice.textContent='最新版を使っています。';
    }catch{
      try{
        const live=sw?.controller;
        if(live)show(await status(live));
      }catch{}
      if(!sw){
        notice.textContent='このブラウザーでは一括保存が使えません。通常のブラウザーで開いてください。';
        if(download)download.hidden=true;
      }else if(!navigator.onLine)notice.textContent='オフラインです。通信できる場所で更新を確認してください。';
      else notice.textContent='更新を確認できませんでした。保存済みの内容は残っています。通信と空き容量を確認して、もう一度お試しください。';
    }finally{setBusy(false)}
  }
  sw?.addEventListener('controllerchange',()=>{
    if(!recovery&&original&&original!==sw.controller)available();
  });
  check.onclick=()=>refresh(true);
  if(download)download.onclick=async()=>{
    if(working)return;
    setBusy(true);notice.textContent='保存の準備中…';
    const channel=new MessageChannel();
    try{
      if(!reg)throw Error();
      const worker=await active();
      await timed(new Promise((resolve,reject)=>{
        channel.port1.onmessage=({data})=>{
          if(data.error)reject(Error('save'));
          else if(data.done)resolve();
          else notice.textContent='保存中　'+data.count+' / '+data.total;
        };
        worker.postMessage('save',[channel.port2]);
      }),180000);
      show(await status(worker));
      notice.textContent='保存しました。オフラインでもこのブラウザーで開けます。';
    }catch{notice.textContent='保存できませんでした。通信と空き容量を確認して、もう一度お試しください。'}
    finally{channel.port1.close();setBusy(false)}
  };
  window.addEventListener('online',()=>refresh());
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&navigator.onLine&&Date.now()-last>300000)refresh();
  });
  refresh(!!recovery);
})();
