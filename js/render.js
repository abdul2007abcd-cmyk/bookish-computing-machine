// ─── Iqra Render Engine ───────────────────────────────────────────────────────

function render() {
  const wrap = document.getElementById('screen-wrap');
  const nav  = document.getElementById('bottom-nav');
  nav.style.display = state.screen === 'lesson' ? 'none' : 'flex';

  const screens = {
    home:      renderHome,
    lesson:    renderLesson,
    alphabet:  renderAlphabet,
    harakat:   renderHarakat,
    progress:  renderProgress,
    sentences: renderSentences,
  };
  wrap.innerHTML = `<div class="screen">${(screens[state.screen] || renderHome)()}</div>`;
  updateNavTabs();
  updateClock();
}

function updateNavTabs() {
  document.querySelectorAll('.nav-tab').forEach(t =>
    t.classList.toggle('active', t.dataset.nav === state.screen)
  );
}

function updateClock() {
  const el = document.getElementById('status-clock');
  if (el) {
    const now = new Date();
    el.textContent = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
  }
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function renderHome() {
  const lesson = LESSONS[state.completedDays.length] || LESSONS[LESSONS.length-1];
  const pct = Math.round(state.masteredLetters.length / 28 * 100);
  const dash = 2 * Math.PI * 36;
  const offset = dash * (1 - pct/100);
  return `
    <div class="home-header">
      <div>
        <div class="greeting-ar">مرحباً بك</div>
        <div class="greeting-en">Welcome back</div>
      </div>
      <div class="day-badge">Day ${state.completedDays.length + 1}</div>
    </div>
    <div class="progress-card">
      <div class="ring-wrap">
        <svg width="88" height="88" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r="36" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="7"/>
          <circle cx="44" cy="44" r="36" fill="none" stroke="#C9972B" stroke-width="7"
            stroke-dasharray="${dash.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            stroke-linecap="round" transform="rotate(-90 44 44)"
            style="transition:stroke-dashoffset 1s ease"/>
          <text x="44" y="50" text-anchor="middle" fill="#F0C060" font-size="18" font-family="Lora,serif" font-weight="700">${state.masteredLetters.length}</text>
        </svg>
        <div class="ring-label">of 28<br>letters</div>
      </div>
      <div class="prog-info">
        <div class="prog-title">Letter Mastery</div>
        <div class="prog-bar-wrap"><div class="prog-bar-fill" style="width:${pct}%"></div></div>
        <div class="prog-stat">${state.completedDays.length} days completed</div>
        <div class="prog-stat">Level ${Math.min(Math.floor(state.completedDays.length/7)+1,4)} of 4</div>
      </div>
    </div>
    <div class="section-label">Today's Lesson</div>
    <div class="lesson-card" onclick="startLesson(${lesson.day})">
      <div class="lesson-card-left">
        <div class="lesson-day">Day ${lesson.day} · Level ${lesson.level}</div>
        <div class="lesson-title">${lesson.title}</div>
        <div class="lesson-obj">${lesson.objective}</div>
      </div>
      <div class="lesson-card-right">
        <div class="play-btn">▶</div>
        <div class="lesson-meta">~25 min</div>
      </div>
    </div>
    <div class="section-label">Quick Access</div>
    <div class="quick-grid">
      <div class="quick-card navy" onclick="navigate('alphabet')">
        <div class="quick-icon" style="font-family:'Noto Naskh Arabic',serif">أ</div>
        <div class="quick-label">Alphabet</div>
      </div>
      <div class="quick-card teal" onclick="navigate('harakat')">
        <div class="quick-icon">◌َ</div>
        <div class="quick-label">Vowels</div>
      </div>
      <div class="quick-card gold" onclick="navigate('sentences')">
        <div class="quick-icon" style="font-family:'Noto Naskh Arabic',serif;font-size:18px">جملة</div>
        <div class="quick-label">Sentences</div>
      </div>
      <div class="quick-card sub" onclick="navigate('progress')">
        <div class="quick-icon">◉</div>
        <div class="quick-label">Progress</div>
      </div>
    </div>`;
}

// ─── LESSON ───────────────────────────────────────────────────────────────────
function renderLesson() {
  const lesson = LESSONS.find(l => l.day === state.currentDay) || LESSONS[0];
  const phases = ['objective','cards','drill','quiz'];
  const curIdx = phases.indexOf(state.phase);
  const dots = phases.map((p,i) => {
    const cls = i < curIdx ? 'done' : i === curIdx ? 'active' : 'todo';
    return `<div class="phase-dot ${cls}"></div>`;
  }).join('');
  let content = '';
  if (state.phase === 'objective') content = renderObjective(lesson);
  else if (state.phase === 'cards')   content = renderCards(lesson);
  else if (state.phase === 'drill')   content = renderDrill(lesson);
  else if (state.phase === 'quiz')    content = renderQuiz(lesson);
  else if (state.phase === 'result')  content = renderResult(lesson);
  return `
    <div class="lesson-top-bar">
      <button class="back-btn" onclick="exitLesson()">←</button>
      <div class="lesson-top-title">Day ${lesson.day} · ${lesson.title}</div>
      <div class="level-badge">L${lesson.level}</div>
    </div>
    <div class="phase-dots">${dots}</div>
    ${content}`;
}

function renderObjective(lesson) {
  return `<div class="phase-wrap">
    <div class="phase-tag">Learning Objective</div>
    <div class="objective-arabic">${lesson.hero}</div>
    ${makeSpeakBtn(lesson.hero, 'Hear the letters', true)}
    <div class="objective-text">${lesson.objective}</div>
    <button class="btn-primary" onclick="setPhase('cards')">Begin Lesson →</button>
  </div>`;
}

function renderCards(lesson) {
  const card = lesson.cards[state.cardIdx];
  let cardHtml = '';
  if (card.type === 'letter') {
    const L = LETTERS.find(l => l.id === card.lid);
    if (state.letterCardFlipped) {
      cardHtml = `<div class="letter-card" onclick="flipCard()">
        <div class="forms-title">All Forms of ${L.name}</div>
        <div class="forms-grid">
          <div class="form-cell">
            <div class="form-arabic">${L.iso}</div>
            <div class="form-label">Isolated</div>
            ${makeSpeakBtn(L.ar, L.name)}
          </div>
          <div class="form-cell"><div class="form-arabic">${L.ini}</div><div class="form-label">Initial</div></div>
          <div class="form-cell"><div class="form-arabic">${L.med}</div><div class="form-label">Medial</div></div>
          <div class="form-cell"><div class="form-arabic">${L.fin}</div><div class="form-label">Final</div></div>
        </div>
        <div class="makhraj-tag">🗣 ${L.makhraj}</div>
      </div>`;
    } else {
      cardHtml = `<div class="letter-card">
        <div class="letter-main">${L.ar}</div>
        <div class="letter-name">${L.name}</div>
        <div class="letter-sound">/${L.sound}/</div>
        ${makeSpeakBtn(L.ar, 'Hear · ' + L.name, true)}
        <div class="letter-hint" style="margin-top:4px;cursor:pointer" onclick="flipCard()">Tap here to see all 4 forms →</div>
      </div>`;
    }
  } else {
    cardHtml = `<div class="concept-card">
      <div class="concept-icon">${card.icon}</div>
      <div class="concept-title">${card.title}</div>
      ${card.visual ? `<div class="concept-visual" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center">
        <span>${card.visual}</span>${makeSpeakBtn(card.visual,'Hear')}
      </div>` : ''}
      <div class="concept-body">${card.body}</div>
    </div>`;
  }
  const isLast = state.cardIdx >= lesson.cards.length - 1;
  return `<div class="phase-wrap">
    <div class="phase-tag" style="align-self:flex-start">Micro-Lesson</div>
    <div class="card-counter">${state.cardIdx+1} / ${lesson.cards.length}</div>
    ${cardHtml}
    <button class="btn-primary" onclick="nextCard()">${isLast ? 'Practice Words →' : 'Next →'}</button>
  </div>`;
}

function renderDrill(lesson) {
  const words = lesson.words.map((w,i) => {
    const rev = state.drillRevealed[i];
    return `<div class="drill-word">
      <div class="word-speak-row">
        <div class="drill-word-ar">${w.ar}</div>
        ${makeSpeakBtn(w.ar, w.roman)}
      </div>
      ${rev
        ? `<div class="drill-word-reveal"><span class="drill-roman">${w.roman}</span><span class="drill-meaning">"${w.mean}"</span></div>`
        : `<div class="drill-tap" onclick="revealDrillWord(${i})">tap to reveal meaning</div>`}
    </div>`;
  }).join('');
  return `<div class="phase-wrap">
    <div class="phase-tag">Reading Drill</div>
    <div class="drill-instruct">Press 🔊 to hear each word, then try to read it:</div>
    <div class="drill-words">${words}</div>
    <button class="btn-primary" onclick="setPhase('quiz')">Take Quiz →</button>
  </div>`;
}

function renderQuiz(lesson) {
  const q = lesson.quiz[state.quizIdx];
  const opts = q.opts.map((o,i) => {
    let cls = '';
    if (state.selectedAnswer !== null) {
      if (i === q.ans) cls = 'correct';
      else if (i === state.selectedAnswer) cls = 'wrong';
    }
    const icon = state.selectedAnswer !== null
      ? (i === q.ans ? '<span class="check-icon">✓</span>'
         : i === state.selectedAnswer ? '<span class="check-icon" style="color:#C0392B">✗</span>' : '')
      : '';
    const style = q.isAr[i] ? 'font-family:"Noto Naskh Arabic",serif;font-size:22px;direction:rtl' : 'font-size:14px';
    return `<button class="quiz-opt ${cls}" onclick="answerQuiz(${i})">
      <span style="${style}">${o}</span>${icon}
    </button>`;
  }).join('');
  return `<div class="phase-wrap">
    <div class="phase-tag">Daily Assessment</div>
    <div class="quiz-counter">${state.quizIdx+1} / ${lesson.quiz.length}</div>
    <div class="quiz-q">${q.q}</div>
    <div class="quiz-opts">${opts}</div>
  </div>`;
}

function renderResult(lesson) {
  const score = state.quizAnswers.filter(Boolean).length;
  const total = lesson.quiz.length;
  const emoji = score === total ? '🌟' : score >= total*0.6 ? '✅' : '📖';
  const label = score === total ? 'Perfect!' : score >= total*0.6 ? 'Well done!' : 'Keep going!';
  const msg   = score < total ? 'Missed items added to your Review queue.' : 'All correct — great reading work!';
  const nextDay = LESSONS.find(l => l.day === state.currentDay + 1);
  return `<div class="phase-wrap">
    <div class="result-emoji">${emoji}</div>
    <div class="result-score">${score}/${total}</div>
    <div class="result-label">${label}</div>
    <div class="result-msg">${msg}</div>
    <button class="btn-gold" onclick="openEOD()">📖 Read Today's Sentences →</button>
    <button class="btn-secondary" onclick="exitLesson()">Back to Home</button>
    ${nextDay ? `<button class="btn-secondary" onclick="startLesson(${state.currentDay+1})">Next Day →</button>` : ''}
  </div>`;
}

// ─── ALPHABET ─────────────────────────────────────────────────────────────────
function renderAlphabet() {
  if (state.selectedLetter) {
    const L = state.selectedLetter;
    const mastered = state.masteredLetters.includes(L.id);
    return `
      <div class="screen-header">
        <button class="back-btn" onclick="navigate('home')">←</button>
        <div class="screen-title">Alphabet · الأحرف</div>
      </div>
      <div class="letter-detail">
        <button class="close-btn" onclick="state.selectedLetter=null;render()">✕ Back to grid</button>
        <div class="detail-main">${L.ar}</div>
        <div class="detail-name">${L.name} · /${L.sound}/</div>
        ${makeSpeakBtn(L.ar, 'Hear · ' + L.name, true)}
        <div class="detail-forms-grid">
          <div class="detail-form-cell">
            <div class="detail-form-ar">${L.iso}</div>
            <div class="detail-form-label">Isolated</div>
            ${makeSpeakBtn(L.ar,'Hear')}
          </div>
          <div class="detail-form-cell"><div class="detail-form-ar">${L.ini}</div><div class="detail-form-label">Initial</div></div>
          <div class="detail-form-cell"><div class="detail-form-ar">${L.med}</div><div class="detail-form-label">Medial</div></div>
          <div class="detail-form-cell"><div class="detail-form-ar">${L.fin}</div><div class="detail-form-label">Final</div></div>
        </div>
        <div class="detail-makhraj">🗣 Articulation: ${L.makhraj}</div>
        <div class="mastered-badge">${mastered ? '✅ Mastered' : '⏳ In progress'}</div>
      </div>`;
  }
  const cells = LETTERS.map(L => {
    const m = state.masteredLetters.includes(L.id);
    return `<div class="alpha-cell ${m?'mastered':''}" onclick="selectLetter(${L.id})">
      <div class="alpha-letter">${L.ar}</div>
      <div class="alpha-name">${L.name}</div>
      ${m ? '<div class="alpha-check">✓</div>' : ''}
    </div>`;
  }).join('');
  const locked = Array.from({length:28-LETTERS.length},()=>
    `<div class="alpha-cell locked"><div style="font-size:14px;color:#ccc">🔒</div></div>`
  ).join('');
  return `
    <div class="screen-header">
      <button class="back-btn" onclick="navigate('home')">←</button>
      <div class="screen-title">Alphabet · الأحرف</div>
    </div>
    <div class="sub-caption">Tap any letter to study its 4 forms and hear it spoken</div>
    <div class="alpha-grid">${cells}${locked}</div>`;
}

// ─── HARAKAT ──────────────────────────────────────────────────────────────────
function renderHarakat() {
  const items = HARAKAT.map(h => {
    const open = state.harakatOpen === h.id;
    return `<div class="harakat-card" style="border-color:${open?h.color:'var(--border)'}" onclick="toggleHarakat(${h.id})">
      <div class="harakat-symbol-box" style="background:${h.bg};border-color:${h.border}">
        <span class="harakat-example" style="color:${h.color}">${h.ex}</span>
      </div>
      <div class="harakat-info">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <div class="harakat-name" style="color:${h.color}">${h.name}</div>
          ${makeSpeakBtn(h.ex, h.roman)}
        </div>
        <div class="harakat-desc">${h.desc}</div>
        ${open ? `<div class="harakat-expanded">
          <div class="harakat-row"><span class="h-row-label">Symbol</span><span class="h-row-ar" style="color:${h.color}">${h.sym}</span></div>
          <div class="harakat-row"><span class="h-row-label">Sound</span><span class="h-row-val">/${h.sound}/</span></div>
          <div class="harakat-row">
            <span class="h-row-label">Example</span>
            <span class="h-row-ar" style="color:${h.color}">${h.ex}</span>
            <span class="h-row-roman">${h.roman}</span>
            ${makeSpeakBtn(h.ex,'Slow','false')}
          </div>
        </div>` : ''}
      </div>
    </div>`;
  }).join('');
  return `
    <div class="screen-header">
      <button class="back-btn" onclick="navigate('home')">←</button>
      <div class="screen-title">Vowels · الحركات</div>
    </div>
    <div class="sub-caption">Tap 🔊 to hear each vowel. Tap the card to expand.</div>
    <div class="harakat-list">${items}</div>`;
}

// ─── PROGRESS ─────────────────────────────────────────────────────────────────
function renderProgress() {
  const done = state.completedDays.length;
  const pct  = Math.round(done/30*100);
  const levels = [
    { name:"Letters & Sounds",     days:7, done:Math.min(done,7),               color:"#1B3A5C" },
    { name:"Vowels & Words",        days:7, done:Math.max(0,Math.min(done-7,7)), color:"#2A7D6F" },
    { name:"Pattern Recognition",  days:7, done:Math.max(0,Math.min(done-14,7)),color:"#C07C1E" },
    { name:"Sentence Fluency",     days:9, done:Math.max(0,Math.min(done-21,9)),color:"#7B3FA0" },
  ];
  const levelRows = levels.map((lv,i) => `
    <div class="level-row">
      <div class="level-row-hdr">
        <div class="level-row-name">Level ${i+1}: ${lv.name}</div>
        <div class="level-row-count">${lv.done}/${lv.days}</div>
      </div>
      <div class="level-bar-track">
        <div class="level-bar-fill" style="width:${(lv.done/lv.days*100).toFixed(0)}%;background:${lv.color}"></div>
      </div>
    </div>`).join('');
  const miniCells = LETTERS.map(L => {
    const m = state.masteredLetters.includes(L.id);
    return `<div class="mini-cell ${m?'done':'todo'}"><span class="mini-letter">${L.ar}</span></div>`;
  }).join('') + Array.from({length:28-LETTERS.length},()=>
    `<div class="mini-cell todo"><span style="font-size:9px;color:#ccc">?</span></div>`
  ).join('');
  return `
    <div class="screen-header">
      <button class="back-btn" onclick="navigate('home')">←</button>
      <div class="screen-title">Progress · التقدم</div>
    </div>
    <div class="stats-row">
      <div class="stat-box"><div class="stat-val">${done}</div><div class="stat-label">Days Done</div></div>
      <div class="stat-box"><div class="stat-val">${state.masteredLetters.length}</div><div class="stat-label">Letters</div></div>
      <div class="stat-box"><div class="stat-val">${pct}%</div><div class="stat-label">Complete</div></div>
    </div>
    <div class="section-label">Levels</div>
    ${levelRows}
    <div class="section-label">Letter Mastery Grid</div>
    <div class="mini-grid">${miniCells}</div>
    <div class="mini-legend">
      <span><span class="legend-dot" style="background:#2A7D6F"></span>Mastered</span>
      <span><span class="legend-dot" style="background:#E8EDF4"></span>Upcoming</span>
    </div>`;
}

// ─── SENTENCES ────────────────────────────────────────────────────────────────
function renderSentences() {
  const items = SENTENCES.map((s,i) => {
    const rev = state.sentenceRevealed[i];
    return `<div class="sentence-card">
      <div class="sentence-speak-row">
        <div class="sentence-ar">${s.ar}</div>
        ${makeSpeakBtn(s.ar,'Read aloud')}
      </div>
      ${rev
        ? `<div class="sentence-meaning">"${s.mean}"</div>`
        : `<div class="sentence-tap" onclick="revealSentence(${i})">tap to reveal meaning</div>`}
    </div>`;
  }).join('');
  return `
    <div class="screen-header">
      <button class="back-btn" onclick="navigate('home')">←</button>
      <div class="screen-title">Sentences · الجمل</div>
    </div>
    <div class="sub-caption">Press 🔊 to hear each sentence read aloud in Arabic</div>
    ${items}
    <div class="sentence-note">📖 All text is fully vowelized with harakat. Built from Level 3–4 vocabulary.</div>`;
}
