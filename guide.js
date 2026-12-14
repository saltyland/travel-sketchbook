const dayJump = document.querySelector('.day-jump');
if (dayJump) {
  const dayLinks = [...dayJump.querySelectorAll('a')];
  const daySections = dayLinks.map(link => document.querySelector(link.hash));
  const bookLinks = [...document.querySelectorAll('.book-nav a[href^="#"]')];
  const bookSections = bookLinks.map(link => document.querySelector(link.hash));

  function highlightDay() {
    const marker = parseFloat(getComputedStyle(dayJump).top) + dayJump.offsetHeight + 30;
    let current = -1;
    for (let index = daySections.length - 1; index >= 0; index--) {
      if (daySections[index].getBoundingClientRect().top <= marker) {
        current = index;
        break;
      }
    }
    if (current < 0 && document.querySelector('#schedule').getBoundingClientRect().top <= marker) current = 0;
    if (current >= 0 && daySections[current].getBoundingClientRect().bottom < marker) current = -1;
    dayLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    let sectionIndex = 0;
    bookSections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= marker) sectionIndex = index;
    });
    bookLinks.forEach((link, index) => {
      if (index === sectionIndex) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  let pendingHighlight = false;
  window.addEventListener('scroll', () => {
    if (pendingHighlight) return;
    pendingHighlight = true;
    requestAnimationFrame(() => {
      pendingHighlight = false;
      highlightDay();
    });
  }, { passive: true });
  window.addEventListener('hashchange', highlightDay);
  window.addEventListener('resize', highlightDay);
  highlightDay();
}

const status = document.querySelector('#speech-status');
let playback;
let statusTimer;
function announce(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => status.textContent = '',4200);
}

// Keep one media element unlocked by the original tap throughout a playlist.
const voice = new Audio();
const player = document.createElement('div');
player.className = 'listening';
player.hidden = true;
player.innerHTML = '<span aria-live="polite" lang="zh-TW"></span><button>次へ</button><button>停止</button>';
document.body.append(player);
function stopPlayback(){
  voice.pause();
  voice.onended = voice.onerror = null;
  playback?.button.setAttribute('aria-pressed','false');
  playback = null;
  player.hidden = true;
}
function listen(button, tracks){
  const toggle = playback?.button === button;
  stopPlayback();
  if(toggle) return;
  announce('');
  let i = 0;
  playback = { button };
  button.setAttribute('aria-pressed','true');
  const failed = () => {
    if(playback?.button !== button) return;
    stopPlayback();
    announce('音声を再生できません。画面の中国語をお見せください。');
  };
  function next(){
    if(i === tracks.length) return stopPlayback();
    const track = tracks[i++].dataset;
    player.hidden = tracks.length === 1;
    player.firstChild.textContent = i+' / '+tracks.length+'　'+track.pronounce;
    voice.src = track.audio;
    voice.onended = next;
    voice.onerror = failed;
    voice.play().catch(e => { if(e.name !== 'AbortError') failed(); });
  }
  player.children[1].onclick = next;
  player.lastChild.onclick = stopPlayback;
  next();
}
const tracksIn = el => [...el.querySelectorAll('button[data-pronounce]')];
for(const button of tracksIn(document)){
  button.hidden = false;
  button.onclick = () => listen(button,[button]);
}
function makePlayer(tracks, label, cls){
  const button = document.createElement('button');
  button.className = cls;
  button.setAttribute('aria-pressed','false');
  button.innerHTML = '<span class="phrase-sound" aria-hidden="true"></span><span></span>';
  button.lastChild.textContent = label;
  button.onclick = () => listen(button,tracks);
  return button;
}
for(const section of document.querySelectorAll('.phrase-section:not(.photo-credits)')){
  const tracks = tracksIn(section);
  if(!tracks.length) continue;
  const heading = section.querySelector('h2');
  heading.after(makePlayer(tracks,'続けて聞く','listen-all'));
}
for(const row of document.querySelectorAll('.event')){
  const tracks = tracksIn(row);
  const strip = document.createElement('div');
  strip.className = 'quick';
  for(const track of tracks){
    const b = makePlayer([track],track.dataset.pronounce.replace(/。$/,''),'quick-play');
    b.lastChild.lang = 'zh-TW';
    const translation = track.querySelector('.phrase-label span:last-child');
    if(translation){
      const jp = document.createElement('small');
      jp.textContent = translation.textContent;
      b.append(jp);
      b.classList.add('bilingual');
    }
    strip.append(b);
  }
  row.append(strip);
}

const eventPage = document.querySelector('#event-page');
if (eventPage && typeof eventPage.showModal === 'function') {
  const pageBody = eventPage.querySelector('.folio-page');
  const pageSpread = eventPage.querySelector('.folio-spread');
  const pageImage = eventPage.querySelector('.folio-large-art');
  const closePage = eventPage.querySelector('.folio-close');
  let activeSummary;
  let activeDetail;

  for (const card of document.querySelectorAll('.event-card')) {
    const summary = card.querySelector('summary');
    summary.setAttribute('role', 'button');
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.addEventListener('click', event => {
      event.preventDefault();
      stopPlayback();
      activeSummary = summary;
      activeDetail = card.querySelector('.folio-detail');
      activeDetail.querySelector('h4').id = 'event-page-title';
      pageImage.src = summary.querySelector('img').src;
      pageBody.append(activeDetail);
      eventPage.append(status);
      eventPage.showModal();
      pageSpread.scrollTop = 0;
    });
  }

  closePage.addEventListener('click', () => eventPage.close());
  eventPage.addEventListener('click', event => {
    if (event.target === eventPage) eventPage.close();
  });
  eventPage.addEventListener('close', () => {
    if (playback && activeDetail.contains(playback.button)) stopPlayback(playback);
    activeDetail.querySelector('h4').removeAttribute('id');
    activeSummary.parentElement.append(activeDetail);
    document.body.append(status);
    activeSummary.focus({ preventScroll: true });
  });
}

window.addEventListener('pagehide', () => {

  if (playback) stopPlayback(playback);
});


// Small, inked travel stickers. A single symbol sheet keeps the offline edition light.
if(dayJump){

  const svg=(cls,box,body)=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true" focusable="false">'+body+'</svg>';
  document.querySelectorAll('.event').forEach((row,i)=>{
    const existing=row.querySelector('a[href*="google.com/maps"]');
    const map=document.createElement('a');
    map.className='map-shortcut';
    const nearby=false;
    map.href=existing.href;
    map.target='_blank';
    map.rel='noopener noreferrer';
    map.setAttribute('aria-label',existing?.getAttribute('aria-label') || (nearby?'Google Mapsで近くの飲食店を探す':'Google Mapsで'+row.dataset.spot+'を開く'));
    map.innerHTML=svg('pinpoint','0 0 24 24','<path d="M12 22S4 13 4 9A8 8 0 1 1 20 9Q20 13 12 22Z"/><circle cx="12" cy="9" r="3"/>')+(nearby?'周辺地図':'地図');
    row.append(map);
    const sticker=row.dataset.stamp || ['peak','case','soup','rail','tea','lantern','rail','bath','tea'][i];
    row.querySelector('.event-card').insertAdjacentHTML('afterend',svg('pin','0 0 96 32','<use href="#sk-pin"/>'));
    if(sticker!=='-')row.insertAdjacentHTML('beforeend',svg('souvenir','-5 -5 110 110','<use filter="url(#sk-edge)" href="#sk-'+sticker+'"/>'));
    if(row.nextElementSibling){
      const curve=i%3===0?'M4 8C47 -14 91 22 69 42S37 27 59 31C93 39 100 63 84 99':'M3 7C92 -9 107 43 79 64Q63 78 80 99';
      row.insertAdjacentHTML('beforeend',svg('ink-way','0 0 100 100','<path d="'+curve+'"/><path class="nib" d="M66 93l'+(i%3===0?'18 6 8-9':'14 6 11-8')+'"/>').replace('<svg ','<svg preserveAspectRatio="none" '));
    }
  });
}