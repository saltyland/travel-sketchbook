// All four entry points use the same book, including direct links to inner tabs.
(() => {
  const reader=window.tripReader;
  const book=document.querySelector('#opening');
  const audio=document.querySelector('#opening-sound');
  const replay=document.querySelector('#replay-opening');
  const skip=book.querySelector('.opening-skip');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const sounds=document.querySelectorAll('[data-opening-sound]');
  let sound=false,timer,started=0;
  try{sound=localStorage.getItem('taiwan-guide-paper-sound')==='on'}catch{}
  // Each successive turn starts earlier relative to the preceding sheet.
  const story = [
    ['出発','plane','portrait','02'],['桃園','case','pair','03','04'],
    ['台北','rail','ticket','09','07'],['昼食','soup','portrait','06'],
    ['かき氷','tea','portrait','08'],['夜市','lantern','pair','10','taipei'],
    ['朝ごはん','soup','portrait','11'],['瑞芳','rail','portrait','13'],
    ['十分','peak','ticket','shifen','12'],['九份','lantern','portrait','14'],
    ['肉圓','tea','portrait','15'],['小籠包','soup','portrait','16'],
    ['朝の九份','peak','portrait','18'],['車窓','rail','portrait','19'],
    ['淡水','case','pair','tamsui','21'],['阿給','soup','portrait','20'],
    ['ひと休み','tea','portrait','22'],['新北投','rail','portrait','23'],
    ['地熱谷','peak','portrait','24'],['温泉','bath','portrait','25'],
    ['牛肉麵','soup','portrait','27'],['台鉄','rail','portrait','28'],
    ['桃園夜市','lantern','ticket','taoyuan','29'],['空港へ','case','portrait','30'],
    ['搭乗口','rail','portrait','01'],['帰路','plane','portrait','31']
  ];
  const leaves = [...book.querySelectorAll('.opening-leaf')];
  const turns = [1780,2310,2750,3120,3430,3690,3910,4090,4240,4370,4480,4570];
  while(leaves.length<turns.length){
    const leaf=leaves[0].cloneNode(true);
    leaves.at(-1).after(leaf);
    leaves.push(leaf);
  }
  leaves.forEach((leaf,i)=>{
    const interval=(turns[i+1] ?? 4650)-turns[i];
    leaf.style.setProperty('--leaf',i);
    leaf.style.setProperty('--turn-delay',turns[i]+'ms');
    leaf.style.setProperty('--turn-length',(interval+112)+'ms');
  });

  const faces = [book.querySelector('.opening-back'),
    ...leaves.flatMap(leaf => [...leaf.children]), book.querySelector('.opening-paper')];
  faces.forEach((face,i)=>{
    const [place,stamp,style,...images]=story[i];
    const page=face.querySelector('.opening-montage');
    page.dataset.layout=style;
    page.querySelectorAll('.opening-print').forEach((photo,n)=>{
      const image=images[n];
      if(!image){photo.remove();return}
      const path=/^\d/.test(image)?'scene-art/scene-'+image:'poetry-art/'+image;
      photo.style.backgroundImage='url(./'+path+'.webp)';
    });

    page.insertAdjacentHTML('beforeend','<svg class="page-stamp" viewBox="-6 -6 112 112"><use filter="url(#sk-edge)" href="#sk-'+stamp+'"/></svg><svg class="page-pin" viewBox="0 0 96 32"><use href="#sk-pin"/></svg><span class="page-city">'+place+'</span><svg class="scribble" viewBox="0 0 120 30"><path d="M2 21Q36 7 43 15T60 9Q60 3 54 7T68 21 105 8" stroke-dasharray="3 4"/><path d="M108 11l8-6m-7 10 8 1m-13-9 1-5"/></svg>');
  });
  function labels(){
    sounds.forEach(b=>{
      b.hidden=false;b.setAttribute('aria-pressed',String(sound));
      b.textContent=sound?'紙の音 オン':'紙の音 オフ';
    });
  }
  function play(){
    if(!sound||reduce.matches)return;
    audio.currentTime=(performance.now()-started)/1000;
    audio.play().catch(()=>{});
  }
  labels();
  sounds.forEach(b=>b.onclick=()=>{
    sound=!sound;
    try{localStorage.setItem('taiwan-guide-paper-sound',sound?'on':'off')}catch{}
    labels();if(!sound)audio.pause();else if(book.open)play();
  });
  let destination=false;
  function end(){
    if(!book.open)return;
    clearTimeout(timer);audio.pause();book.close();
    if(!reader.chosen)reader.show();
    if(destination){destination=false;location.hash='schedule';document.querySelector('#schedule').scrollIntoView();}
  }
  function start(){
    if(reduce.matches){if(!reader.chosen)reader.show();return}
    document.querySelector('.listening:not([hidden]) button:last-child')?.click();
    started=performance.now();
    skip.firstChild.textContent=reader.chosen?'しおりを見る':'スキップ';
    book.showModal();play();
    timer=setTimeout(end,5100);
  }
  skip.onclick=end;
  book.oncancel=e=>{e.preventDefault();end()};
  book.addEventListener('animationend',e=>{
    if(e.target===book&&!e.pseudoElement&&e.animationName==='opening-fade')end();
  });
  if(replay){replay.hidden=reduce.matches;replay.onclick=start}
  document.querySelector('.hero-jump')?.addEventListener('click',e=>{
    if(reduce.matches)return;
    e.preventDefault();destination=true;start();
  });
  if(!reader.chosen)start();
  window.addEventListener('pagehide',()=>audio.pause());
})();