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
window.addEventListener('pagehide', () => {

  if (playback) stopPlayback(playback);
});



export const speech = {listen,stopPlayback,tracksIn,makePlayer,status,
  stopInside: element => { if (playback && element.contains(playback.button)) stopPlayback(); }
};
