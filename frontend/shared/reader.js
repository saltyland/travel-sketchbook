import {demoPeople} from '../../domain/trip.js';
export const reader = (() => {
  const demo=true;
  const ids=demoPeople.map(p=>p.id);
  const names=demoPeople.map(p=>p.name);
  const ledgerKey='sketch-demo-ledger';
  let chosen=false;
  try{chosen ||= localStorage.getItem('album-choice')==='sample'}catch{}
  const trigger=document.createElement('button');
  trigger.className='who';
  document.querySelector('.header-date').after(trigger);
  const dialog=document.createElement('dialog');
  dialog.id='traveler';
  dialog.setAttribute('aria-labelledby','traveler-title');
  dialog.innerHTML=`
    <div class="tag-cover"><span>臺灣紀行</span><small>TRAVEL SKETCHBOOK</small></div>
    <div class="tag-sheet">
      <h2 id="traveler-title">旅のしおりを開く</h2>
      <p class="sub">水彩の旅程をたどり、台湾の言葉を聞いてみませんか。架空の旅で、予約や割り勘も試せます。</p>
      <button class="as-visitor">ゲストとして体験する</button>
      <div class="entry-options"></div>
      <button class="tag-cancel">戻る</button>
    </div>`;
  document.body.append(dialog);
  const cancel=dialog.querySelector('.tag-cancel');
  const options=dialog.querySelector('.entry-options');

  options.innerHTML='<a class="sample-start" href="./phrases.html#find">料理の指さし帳から試す</a>';
  function people(entries){
    return ids.map((id,i)=>{
      const name=entries?.find(person=>person.id===id)?.name;
      return {id,name:name&&!['自分','同行者1','同行者2'].includes(name)?name:names[i]};
    });
  }
  function title(entries){
    const name='デモ';
    trigger.textContent=name;
    trigger.setAttribute('aria-label',name+'・しおりを選ぶ');
    document.body.dataset.traveler='sample';
  }
  function show(){
    cancel.hidden=!chosen;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  dialog.oncancel=e=>{if(!chosen)e.preventDefault()};
  cancel.onclick=()=>dialog.close();
  dialog.querySelector('.as-visitor').onclick=()=>{
    chosen=true;
    try{localStorage.setItem('album-choice','sample')}catch{}

    dialog.close();
  };
  trigger.onclick=show;
  options.querySelector('a')?.addEventListener('click',()=>{try{localStorage.setItem('album-choice','sample')}catch{}});
  const state={demo,ledgerKey,id:'me',people,title,show,get chosen(){return chosen}};
  title();
  if(demo){
    document.body.classList.add('sample');
    const heading=document.querySelector('.page-heading');
    if(heading&&!document.querySelector('.hero')){
      const message=document.createElement('p');
      message.className='sample-note';
      message.textContent=({bookings:'サンプル予約です。便名・宿名・金額は架空です。',settlement:'デモ用のお財布です。'+names[0]+'の立場で支出を追加できます。',phrases:'日本語で探して、写真や言葉を押すと発音を聞けます。'})[document.body.dataset.chapter];
      heading.after(message);
    }
  }
  return state;
})();
