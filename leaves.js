const pen = [
'M3 4q6-2 9 1 3-3 9-1v16q-6-2-9 0-3-2-9 0zM12 5v15',
'M3 19l6-12 5 9 3-5 5 8zM16 5a2 2 0 1 0 .01 0',
'M2 12l8-3 1-6q1-2 2 0l1 6 8 3v2l-8-1-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 1z',
'M3 7h18v13H3zM3 7l14-4v4M21 12h-6v4h6M17 14h.2',
'M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 12h6',
'M3 8h18v12H3zM9 8V4h6v4M7 8v12M17 8v12'
];
document.querySelectorAll('.book-nav a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+pen[i]+'"/></svg>'));
const scenes = document.querySelectorAll('.hero-art,.day-header,.page-heading,.opening');
for(const scene of scenes){
  const sky=document.createElement('div');
  sky.className='sky';
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<svg class="clouds" viewBox="0 0 260 80" fill="none" stroke="currentColor"><path d="M0 68h155q10 0 10-6t-10-6H91q-12 0-12-8t12-8h119q12 0 12-8t-12-8h-30q-7 0-7-6t7-6h80M26 60h43q12 0 12 8M60 48h135M125 32h80M112 56q-13 0-13 12M151 32h-35q-22 0-22 8"/><path d="M178 24h-19q-10 0-10 8M123 48q-8 0-8 8"/></svg>';
  for(let i=0;i<(scene.matches('.hero-art,.opening')?26:8);i++){
    const mote=document.createElement('i');
    mote.style.cssText='left:'+((i*47+5)%99)+'%;top:'+((i*37+6)%103)+'%;animation-delay:-'+(i*.73)+'s;animation-duration:'+(6+i%6)+'s';
    sky.append(mote);
  }
  scene.prepend(sky);
}
const lamp = '<svg class="lamp" viewBox="0 0 80 240" aria-hidden="true"><path stroke="#372b24" stroke-width="3" d="M40 0v74"/><rect x="25" y="65" width="30" height="100" rx="4" fill="#4b3328" stroke="#f6bf68"/><ellipse cx="40" cy="115" rx="38" ry="43" fill="url(#silk)" stroke="#ffd686"/><g stroke="#762517" fill="none"><ellipse cx="40" cy="115" rx="26" ry="43"/><ellipse cx="40" cy="115" rx="10" ry="43"/><path d="M10 89q30-15 60 0M10 141q30 15 60 0"/></g><path stroke="#edb86a" d="M40 164v20"/><circle cx="40" cy="181" r="5" fill="#b33e24" stroke="#edb86a"/><path d="M38 187h4l4 41-12 4z" fill="#c34725"/><path d="M37 194h6" stroke="#ffc56c"/></svg>';
document.querySelector('.hero-art')?.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true"><defs><radialGradient id="silk"><stop stop-color="#ffe497"/><stop offset=".6" stop-color="#f78537"/><stop offset="1" stop-color="#ac301e"/></radialGradient></defs></svg>'+lamp+lamp.replace('class="lamp"','class="lamp small"'));
const toolsBar=document.querySelector('.masthead .wrap');
toolsBar.insertAdjacentHTML('beforeend','<button class="motion" aria-label="背景の動きを止める">Ⅱ</button><button class="keep">端末に保存</button>');
const motion=toolsBar.querySelector('.motion');
function setMotion(paused){
  document.body.classList.toggle('still',paused);
  motion.textContent=paused?'▷':'Ⅱ';
  motion.setAttribute('aria-label',paused?'背景を動かす':'背景の動きを止める');
}
try{setMotion(localStorage.getItem('winter-still')==='1')}catch{}
motion.onclick=()=>{
  setMotion(!document.body.classList.contains('still'));
  try{localStorage.setItem('winter-still',document.body.classList.contains('still')?'1':'0')}catch{}
};
{
  const drawings={
    plane:'<path fill="#fff3d4" d="M11 52l2-25 7-3 11 17 16-8-17-20 8-4 30 15Q92 14 94 24T67 44L52 81l-10 5 4-34-22 7z"/><path fill="#d45637" d="M11 52l2-25 7-3 11 17zM43 72l13-5-4 14-10 5zM75 21l9-3 5 4-9 5z"/><path d="M6 69l19-7M15 76l12-4M50 46l17-7"/><path stroke-dasharray="1 6" stroke-width="4" d="M36 44l36-15"/>',
    case:'<path fill="none" stroke-width="7" d="M37 29V16q14-6 26 0v13"/><rect x="9" y="25" width="82" height="55" rx="9" fill="#e5a54d"/><path fill="#b55237" d="M22 25h8v55h-8zM71 25h7v55h-7z"/><path d="M9 42h82M14 80v5m72-5v5" /><rect x="43" y="37" width="14" height="12" rx="3" fill="#ffe798"/><circle cx="49" cy="63" r="11" fill="#28796e"/><path d="M40 66l7-8 4 5 3-3 4 6" stroke="#ffedbd" stroke-width="2"/>',
    lantern:'<path d="M50 5v10m0 60v16"/><rect fill="#f3bf57" x="35" y="13" width="30" height="64" rx="5"/><path fill="#d94a2d" d="M50 19C6 16 6 73 50 71C94 73 94 16 50 19Z"/><path d="M50 19C25 21 26 68 50 71C74 68 75 20 50 19ZM50 19v52M25 30q26-10 50 0M25 60q26 10 50 0" fill="none" stroke="#8f3425" stroke-width="2"/><path d="M27 38l-1 8m16-13-1 6" stroke="#ffdf88" stroke-width="4"/><path fill="#df5428" d="M47 81h6l3 13H44z"/>',
    tea:'<path fill="#3d8377" d="M52 38L67 5l8 3-15 32z"/><path fill="#f6c077" d="M23 31h55L68 88Q52 95 32 88Z"/><path d="M22 29Q50 1 78 29Z" fill="#fff4db"/><path d="M25 42q14 8 27 0t23 0l2-12H23z" fill="#fce5af"/><rect x="18" y="25" width="64" height="8" rx="3" fill="#df633f"/><path d="M33 48l3 15" stroke="#fff7dc" stroke-width="4"/><g fill="#452f25">'+[[40,81],[51,82],[62,79],[45,70],[57,68],[65,56],[49,53]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3"/>').join('')+'</g>',
    rail:'<path d="M36 70L18 92m46-22 18 22M27 83h46M21 90h57" stroke-width="4"/><rect x="19" y="10" width="62" height="65" rx="12" fill="#d95334"/><path fill="#f9df9f" d="M19 51h62v9H19z"/><rect x="26" y="24" width="48" height="22" rx="3" fill="#a3d4cc"/><path d="M50 24v21M41 17h18"/><g fill="#fff4cc"><circle cx="32" cy="61" r="5"/><circle cx="68" cy="61" r="5"/></g><path stroke="#fff" d="M32 38l6-8m18 7 5-7"/>',
    soup:'<path d="M42 24Q31 17 40 8m16 17Q45 16 53 9M56 41L86 9M64 42L94 18" fill="none"/><ellipse cx="49" cy="46" rx="40" ry="15" fill="#e99044"/><path d="M20 47q8-19 17-2t17-2 18 0M24 52q10-17 17-3t17-2" stroke="#fff2c6" fill="none" stroke-width="4"/><path fill="#fbebc5" d="M36 73h28v10H36z"/><path fill="#31847d" d="M9 46q38 22 80 0C83 90 17 90 9 46Z"/><path d="M16 58q35 18 66 0" stroke="#ffedc8" fill="none" stroke-dasharray="5 5"/>',
    bath:'<path d="M33 46C9 27 43 23 30 10M54 43C29 30 63 17 49 6M73 44C54 28 83 23 70 11" fill="none" stroke="#be5137" stroke-width="7"/><ellipse cx="50" cy="65" rx="42" ry="20" fill="#f2c477"/><ellipse cx="50" cy="62" rx="34" ry="13" fill="#6bb7a6"/><path d="M23 62q7-6 14 0t14 0 14 0 12 0" fill="none" stroke="#fff3c7"/>',
    peak:'<circle cx="66" cy="31" r="20" fill="#e45a35"/><path fill="#78a288" d="M6 77L37 20l35 57z"/><path fill="#276f65" d="M35 77l29-37 30 37z"/><path fill="#fff0cb" d="M24 44l13-24 16 26-13-6-6 7-4-7z"/><path d="M14 84h65M38 90h28"/>'
  };
  const symbols=Object.entries(drawings).map(([key,d])=>'<g id="sk-'+key+'" fill="none" stroke="#3f372e" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">'+d+'</g>').join('');
  document.body.insertAdjacentHTML('beforeend','<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>'+symbols+
    '<filter id="sk-edge" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="edge"/><feFlood flood-color="#fffdf2"/><feComposite in2="edge" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
    '<linearGradient id="sk-metal" x2="0" y2="1"><stop stop-color="#674631"/><stop offset=".28" stop-color="#ffe699"/><stop offset=".5" stop-color="#ac722d"/><stop offset=".8" stop-color="#fff0b0"/><stop offset="1" stop-color="#815125"/></linearGradient>'+
    '<g id="sk-pin"><circle cx="34" cy="23" r="3" fill="#503c2a"/><circle cx="59" cy="23" r="3" fill="#503c2a"/><path d="M34 23H14a9 9 0 1 1 9-9c0 8-12 8-12 1s8-7 14-7L79 10q9 0 9 7t-9 6H59" fill="none" stroke="#68421d" stroke-width="4.3"/><path d="M34 23H14a9 9 0 1 1 9-9c0 8-12 8-12 1s8-7 14-7L79 10q9 0 9 7t-9 6H59" fill="none" stroke="#f8d28a" stroke-width="2.3"/><path d="M67 8Q92 5 91 18Q91 28 76 26L69 19l12-3-14-3Z" stroke="#674525" stroke-width="1.4" fill="url(#sk-metal)"/></g></defs></svg>');
const decal=type=>'<svg class="decal" aria-hidden="true" viewBox="-6 -6 112 112"><use filter="url(#sk-edge)" href="#sk-'+type+'"/></svg>';
const chapter=document.body.dataset.chapter;
const coin='<svg class="decal" viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#sk-edge)" stroke="#563522" stroke-width="3" stroke-linejoin="round"><path fill="#db8838" d="M11 45v22a28 10 0 0 0 56 0V45Z"/><path d="M11 52a28 10 0 0 0 56 0M11 60a28 10 0 0 0 56 0" fill="none"/><ellipse cx="39" cy="45" rx="28" ry="10" fill="#f9cd63"/><circle cx="62" cy="52" r="28" fill="#f5bf4a"/><circle cx="62" cy="52" r="21" fill="#ffe49a"/><path d="M68 43c-15-8-21 8-6 9s10 16-6 10m6-24v28" stroke-width="4" stroke-linecap="round" fill="none"/></g></svg>';
for(const header of document.querySelectorAll('.page-heading')){
  header.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="binding-tape"></span>'+(chapter==='settlement'?coin:decal(({guide:'case',bookings:'plane',phrases:'tea'})[chapter])));
}

const flightTrail='<svg class="flight-trail" aria-hidden="true" viewBox="0 0 250 85" fill="none"><path d="M5 65C55 8 118 99 118 45S43 48 96 63 202 50 238 10" stroke="#fce8aa" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 8"/><circle cx="6" cy="65" r="4" fill="#ffd16b"/></svg>';
const spine='<span class="hard-spine" aria-hidden="true"><svg class="thread" viewBox="0 0 74 84" fill="none"><g fill="#151913" stroke="#be9151" stroke-width="4"><circle cx="57" cy="14" r="9"/><circle cx="57" cy="70" r="9"/></g><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#805d31" stroke-width="7" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#ffe1a0" stroke-width="4.5" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#bf8753" stroke-width="3.4" stroke-dasharray="1 3"/></svg><svg class="thread" viewBox="0 0 74 84" fill="none"><g fill="#151913" stroke="#be9151" stroke-width="4"><circle cx="57" cy="14" r="9"/><circle cx="57" cy="70" r="9"/></g><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#805d31" stroke-width="7" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#ffe1a0" stroke-width="4.5" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#bf8753" stroke-width="3.4" stroke-dasharray="1 3"/></svg><svg class="thread" viewBox="0 0 74 84" fill="none"><g fill="#151913" stroke="#be9151" stroke-width="4"><circle cx="57" cy="14" r="9"/><circle cx="57" cy="70" r="9"/></g><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#805d31" stroke-width="7" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#ffe1a0" stroke-width="4.5" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#bf8753" stroke-width="3.4" stroke-dasharray="1 3"/></svg><svg class="thread" viewBox="0 0 74 84" fill="none"><g fill="#151913" stroke="#be9151" stroke-width="4"><circle cx="57" cy="14" r="9"/><circle cx="57" cy="70" r="9"/></g><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#805d31" stroke-width="7" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#ffe1a0" stroke-width="4.5" stroke-linejoin="round"/><path d="M7 19Q-3 13 12 11L57 14 9 68Q-1 73 9 77L57 70 7 17" stroke="#bf8753" stroke-width="3.4" stroke-dasharray="1 3"/></svg></span><i class="corner top-cap" aria-hidden="true"></i><i class="corner bottom-cap" aria-hidden="true"></i>';
const titleInk='<span class="letter">臺</span><span class="letter">灣</span><span class="letter">紀</span><span class="letter">行</span>';
const front=document.querySelector('.opening-front');
front.querySelector('.opening-title').innerHTML=titleInk;
front.insertAdjacentHTML('beforeend',spine+decal('plane')+decal('tea')+flightTrail+'<span class="food-snap" aria-hidden="true"></span>');
const hero=document.querySelector('.hero-spread');
if(hero){
  const title=hero.querySelector('h1');
  title.setAttribute('aria-label','臺灣紀行');
  title.innerHTML=titleInk;
  hero.querySelector('.inscription')?.remove();
  const art=hero.querySelector('.hero-art img');
  art.src='./poetry-art/cover.webp';
  art.alt='九份の山並みと夕暮れの提灯を描いた水彩画';
  hero.querySelectorAll('.lamp,.hero-art>.sky').forEach(el=>el.remove());
  hero.insertAdjacentHTML('beforeend',spine+decal('plane')+decal('tea')+flightTrail+'<div class="food-snap" aria-hidden="true"></div><svg class="cover-clip" aria-hidden="true" viewBox="0 0 96 32"><use href="#sk-pin"/></svg><span class="ribbon" aria-hidden="true"></span>');
}
document.querySelector('.booking-note')?.insertAdjacentHTML('afterbegin',decal('case'));
document.querySelector('.settlement-top')?.insertAdjacentHTML('afterend','<div class="receipt-line" aria-hidden="true">臺灣紀行<span>'+'SAMPLE'+'</span></div>');
document.querySelectorAll('.phrase-section:not(.photo-credits)').forEach((s,i)=>{
  const label=s.querySelector('h2');
  label.insertAdjacentHTML('afterbegin',decal(['soup','tea','case','rail','lantern'][i]));
});
document.querySelectorAll('#prepare article li,#meeting li').forEach((li,i)=>{
  const label=document.createElement('label');
  const box=document.createElement('input');
  box.type='checkbox';
  const checkKey=()=> 'demo-pack-'+(tripReader.id==='me'?'':tripReader.id+'-')+i;
  function loadCheck(){try{box.checked=localStorage.getItem(checkKey())==='1'}catch{box.checked=false}}
  loadCheck();
  window.addEventListener('travelerchange',loadCheck);
  box.onchange=()=>{try{localStorage.setItem(checkKey(),box.checked?'1':'0')}catch{}};
  const text=document.createElement('span');
  text.append(...li.childNodes);
  label.append(box,text);li.append(label);
});
document.querySelector('#prepare article:nth-child(2) h3')?.insertAdjacentHTML('beforeend',decal('rail'));
}
