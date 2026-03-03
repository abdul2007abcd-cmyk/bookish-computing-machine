// ─── Iqra Audio Engine ────────────────────────────────────────────────────────

let _speakingId = null;
let _speakBtnCounter = 0;

// Pre-load voices on page ready
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

function getBestArabicVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find(v => v.lang === 'ar-SA') ||
         voices.find(v => v.lang === 'ar-EG') ||
         voices.find(v => v.lang.startsWith('ar')) ||
         voices.find(v => v.name.toLowerCase().includes('arabic')) ||
         null;
}

function speakArabic(text, btnId, rate = 0.82) {
  if (!('speechSynthesis' in window)) {
    showToast('Speech not supported. Try Chrome or Edge.');
    return;
  }
  window.speechSynthesis.cancel();

  // Reset previous button
  if (_speakingId && _speakingId !== btnId) {
    const old = document.getElementById(_speakingId);
    if (old) setSpeakBtnIdle(old);
  }
  const btn = document.getElementById(btnId);
  if (!btn) return;

  // Toggle off if already playing
  if (_speakingId === btnId) {
    _speakingId = null;
    setSpeakBtnIdle(btn);
    return;
  }

  _speakingId = btnId;
  setSpeakBtnActive(btn);

  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ar-SA';
  utt.rate = rate;
  utt.pitch = 1.0;
  utt.volume = 1.0;
  const voice = getBestArabicVoice();
  if (voice) utt.voice = voice;

  utt.onend = () => {
    _speakingId = null;
    const b = document.getElementById(btnId);
    if (b) setSpeakBtnIdle(b);
  };
  utt.onerror = () => {
    _speakingId = null;
    const b = document.getElementById(btnId);
    if (b) setSpeakBtnIdle(b);
  };
  window.speechSynthesis.speak(utt);
}

function setSpeakBtnActive(btn) {
  btn.classList.add('speaking');
  const lbl = btn.querySelector('.speak-label');
  if (lbl) lbl.textContent = 'Playing…';
  const ico = btn.querySelector('.speak-icon');
  if (ico) ico.innerHTML = getWaveBars();
}

function setSpeakBtnIdle(btn) {
  btn.classList.remove('speaking');
  const lbl = btn.querySelector('.speak-label');
  if (lbl) lbl.textContent = btn.dataset.label || 'Listen';
  const ico = btn.querySelector('.speak-icon');
  if (ico) ico.innerHTML = '🔊';
}

function getWaveBars() {
  return `<span class="wave-bars"><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span></span>`;
}

function makeSpeakBtn(text, label = 'Listen', large = false) {
  const id = 'sbtn-' + (++_speakBtnCounter);
  const cls = large ? 'speak-btn-large' : 'speak-btn';
  const safe = text.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  return `<button id="${id}" class="${cls}" data-label="${label}"
    onclick="event.stopPropagation();speakArabic('${safe}','${id}')">
    <span class="speak-icon">🔊</span>
    <span class="speak-label">${label}</span>
  </button>`;
}

function showToast(msg) {
  let toast = document.getElementById('offline-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'offline-toast';
    toast.className = 'offline-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
