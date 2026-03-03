// ─── Iqra App — State, Navigation & Actions ───────────────────────────────────

// ── State ────────────────────────────────────────────────────────────────────
let state = {
  screen:           'home',
  currentDay:       1,
  phase:            'objective', // objective | cards | drill | quiz | result
  cardIdx:          0,
  quizIdx:          0,
  quizAnswers:      [],
  selectedAnswer:   null,
  answeredCorrect:  null,
  completedDays:    [],
  masteredLetters:  [1, 2, 3],
  selectedLetter:   null,
  harakatOpen:      null,
  drillRevealed:    {},
  sentenceRevealed: {},
  letterCardFlipped:false,
};

// ── Persistence (localStorage) ───────────────────────────────────────────────
function saveState() {
  try {
    const save = {
      completedDays:   state.completedDays,
      masteredLetters: state.masteredLetters,
    };
    localStorage.setItem('iqra-progress', JSON.stringify(save));
  } catch(e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem('iqra-progress');
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.completedDays)   state.completedDays   = saved.completedDays;
      if (saved.masteredLetters) state.masteredLetters = saved.masteredLetters;
    }
  } catch(e) {}
}

// ── Navigation ───────────────────────────────────────────────────────────────
function navigate(scr) {
  if (scr === state.screen) return;
  const wrap = document.getElementById('screen-wrap');
  wrap.classList.add('fade-out');
  setTimeout(() => {
    state.screen       = scr;
    state.selectedLetter = null;
    render();
    wrap.classList.remove('fade-out');
  }, 180);
}

function exitLesson() {
  document.getElementById('bottom-nav').style.display = 'flex';
  navigate('home');
}

function startLesson(day) {
  state.currentDay       = day;
  state.phase            = 'objective';
  state.cardIdx          = 0;
  state.quizIdx          = 0;
  state.quizAnswers      = [];
  state.selectedAnswer   = null;
  state.answeredCorrect  = null;
  state.drillRevealed    = {};
  state.letterCardFlipped= false;
  document.getElementById('bottom-nav').style.display = 'none';
  navigate('lesson');
}

// ── Lesson Actions ────────────────────────────────────────────────────────────
function setPhase(p) {
  state.phase            = p;
  state.letterCardFlipped= false;
  render();
}

function flipCard() {
  state.letterCardFlipped = !state.letterCardFlipped;
  render();
}

function nextCard() {
  const lesson = LESSONS.find(l => l.day === state.currentDay);
  if (state.cardIdx < lesson.cards.length - 1) {
    state.cardIdx++;
    state.letterCardFlipped = false;
    render();
  } else {
    setPhase('drill');
  }
}

function revealDrillWord(i) {
  state.drillRevealed[i] = !state.drillRevealed[i];
  render();
}

function answerQuiz(idx) {
  if (state.selectedAnswer !== null) return;
  const lesson  = LESSONS.find(l => l.day === state.currentDay);
  const correct = idx === lesson.quiz[state.quizIdx].ans;
  state.selectedAnswer  = idx;
  state.answeredCorrect = correct;
  state.quizAnswers.push(correct);
  render();

  setTimeout(() => {
    if (state.quizIdx < lesson.quiz.length - 1) {
      state.quizIdx++;
      state.selectedAnswer  = null;
      state.answeredCorrect = null;
      render();
    } else {
      // Lesson complete — save progress
      if (!state.completedDays.includes(state.currentDay)) {
        state.completedDays.push(state.currentDay);
        const newLetters = lesson.cards
          .filter(c => c.type === 'letter')
          .map(c => c.lid);
        newLetters.forEach(id => {
          if (!state.masteredLetters.includes(id)) state.masteredLetters.push(id);
        });
        saveState();
      }
      state.phase          = 'result';
      state.selectedAnswer = null;
      render();
    }
  }, 900);
}

function selectLetter(id) {
  state.selectedLetter = LETTERS.find(l => l.id === id);
  render();
}

function toggleHarakat(id) {
  state.harakatOpen = state.harakatOpen === id ? null : id;
  render();
}

function revealSentence(i) {
  state.sentenceRevealed[i] = !state.sentenceRevealed[i];
  render();
}

// ── PWA Setup ─────────────────────────────────────────────────────────────────
let _pwaPrompt = null;

function setupPWA() {
  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('SW registered:', reg.scope))
        .catch(err => console.warn('SW failed:', err));
    });
  }

  // Capture install prompt
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    _pwaPrompt = e;
    // Show banner after 4 seconds if not already installed
    setTimeout(() => {
      if (!window.matchMedia('(display-mode: standalone)').matches) {
        showPWABanner();
      }
    }, 4000);
  });

  // Hide banner when installed
  window.addEventListener('appinstalled', () => {
    const banner = document.getElementById('pwa-banner');
    if (banner) banner.remove();
    _pwaPrompt = null;
  });

  // Online/offline toasts
  window.addEventListener('offline', () => showToast('📡 You\'re offline — app still works!'));
  window.addEventListener('online',  () => showToast('✅ Back online'));

  // Deep-link on startup
  const params = new URLSearchParams(window.location.search);
  const start  = params.get('start');
  if (start === 'lesson')   setTimeout(() => startLesson(state.currentDay), 300);
  if (start === 'alphabet') setTimeout(() => navigate('alphabet'), 300);
}

function showPWABanner() {
  if (document.getElementById('pwa-banner')) return;
  const banner = document.createElement('div');
  banner.id        = 'pwa-banner';
  banner.className = 'pwa-banner';
  banner.innerHTML = `
    <div class="pwa-icon">📱</div>
    <div class="pwa-text">
      <div class="pwa-text-head">Install Iqra on your phone</div>
      <div class="pwa-text-sub">Learn offline · Works like a native app</div>
    </div>
    <button class="pwa-install-btn" onclick="installPWA()">Install</button>
    <button class="pwa-dismiss" onclick="document.getElementById('pwa-banner').remove()">✕</button>`;
  document.body.appendChild(banner);
}

async function installPWA() {
  const banner = document.getElementById('pwa-banner');
  if (banner) banner.remove();
  if (_pwaPrompt) {
    _pwaPrompt.prompt();
    await _pwaPrompt.userChoice;
    _pwaPrompt = null;
  }
}

// ── Clock ─────────────────────────────────────────────────────────────────────
function startClock() {
  updateClock();
  setInterval(updateClock, 10000);
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  setupPWA();
  render();
  startClock();
});
