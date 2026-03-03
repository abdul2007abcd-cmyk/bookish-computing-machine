// ─── End-of-Day Reading Engine ────────────────────────────────────────────────

let eodState = {
  open: false,
  sentenceIdx: 0,
  revealedMeanings: {},
  revealedBreakdowns: {},
  completedSentences: [],
  highlightWord: -1,
  allDone: false,
};

function openEOD() {
  eodState = {
    open: true, sentenceIdx: 0,
    revealedMeanings: {}, revealedBreakdowns: {},
    completedSentences: [], highlightWord: -1, allDone: false,
  };
  renderEOD();
}

function closeEOD() {
  const overlay = document.getElementById('eod-overlay');
  if (overlay) overlay.remove();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function renderEOD() {
  let overlay = document.getElementById('eod-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'eod-overlay';
    overlay.className = 'eod-overlay';
    document.body.appendChild(overlay);
  }

  const sents = EOD_SENTENCES[state.currentDay] || EOD_SENTENCES[1];

  // Starfield
  const stars = Array.from({ length: 45 }, () => {
    const x = (Math.random() * 100).toFixed(1);
    const y = (Math.random() * 100).toFixed(1);
    const d = (Math.random() * 3).toFixed(1);
    const s = Math.random() > 0.7 ? 3 : 2;
    return `<div class="eod-star" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${d}s"></div>`;
  }).join('');

  let bodyHtml = '';

  if (eodState.allDone) {
    const totalWords = sents.reduce((a, s) => a + s.words.length, 0);
    bodyHtml = `
      <div class="eod-complete">
        <div class="eod-complete-star">🌟</div>
        <div class="eod-complete-title">Day ${state.currentDay} Complete!</div>
        <div class="eod-complete-sub">You just read ${sents.length} full Arabic sentences. That's real progress — keep going tomorrow.</div>
        <div class="eod-complete-stats">
          <div class="eod-stat"><div class="eod-stat-val">${sents.length}</div><div class="eod-stat-label">Sentences</div></div>
          <div class="eod-stat"><div class="eod-stat-val">${totalWords}</div><div class="eod-stat-label">Words Read</div></div>
          <div class="eod-stat"><div class="eod-stat-val">Day ${state.currentDay}</div><div class="eod-stat-label">Done ✓</div></div>
        </div>
        <button class="eod-btn-done" onclick="closeEOD();exitLesson()">Return to Home ✓</button>
      </div>`;
  } else {
    const sentCards = sents.map((s, i) => renderEODCard(s, i, sents.length)).join('');
    bodyHtml = `
      <div class="eod-intro-card">
        <div class="eod-intro-icon">📖</div>
        <div class="eod-intro-head">Today's Reading Challenge</div>
        <div class="eod-intro-text">Read each sentence aloud. Press 🔊 to hear it. Tap any word to hear it alone. Mark done when you've read it.</div>
      </div>
      ${sentCards}`;
  }

  overlay.innerHTML = `
    <div class="eod-stars">${stars}</div>
    <div class="eod-header">
      <button class="eod-close" onclick="closeEOD()">←</button>
      <div class="eod-title-block">
        <div class="eod-title">End of Day Reading</div>
        <div class="eod-subtitle">${eodState.allDone ? 'Completed! 🎉' : `${eodState.completedSentences.length} / ${sents.length} sentences`}</div>
      </div>
      <div class="eod-day-tag">Day ${state.currentDay}</div>
    </div>
    <div class="eod-body" id="eod-body">${bodyHtml}</div>`;
}

function renderEODCard(s, idx, total) {
  const isActive  = idx === eodState.sentenceIdx;
  const isDone    = eodState.completedSentences.includes(idx);
  const showMean  = eodState.revealedMeanings[idx];
  const showBreak = eodState.revealedBreakdowns[idx];

  const wordSpans = s.words.map((wd, wi) => {
    const isHL    = isActive && eodState.highlightWord === wi;
    const isDoneW = isActive && eodState.highlightWord > wi;
    const safe    = wd.w.replace(/'/g, "\\'");
    return `<span class="eod-word ${isHL ? 'highlight' : ''} ${isDoneW ? 'done-word' : ''}"
      onclick="eodWordTap(${idx},${wi},'${safe}')">${wd.w}</span>`;
  }).join(' ');

  const listenId = `eod-listen-${idx}`;
  const slowId   = `eod-slow-${idx}`;
  const safeSent = s.ar.replace(/'/g, "\\'");

  return `
    <div class="eod-sentence-card ${isActive ? 'active-card' : ''} ${isDone ? 'completed-card' : ''}" id="eod-card-${idx}">
      ${isDone ? '<div class="eod-done-badge">✓ Done</div>' : ''}
      <div class="eod-sent-num">Sentence ${idx + 1} of ${total}</div>
      <div class="eod-sent-arabic" dir="rtl">${wordSpans}</div>
      <div class="eod-sent-controls">
        <button id="${listenId}" class="eod-btn-listen" data-label="Listen"
          onclick="eodSpeak('${safeSent}','${listenId}',0.85,${idx})">
          <span class="speak-icon">🔊</span>
          <span class="speak-label">Listen</span>
        </button>
        <button id="${slowId}" class="eod-btn-slow"
          onclick="eodSpeak('${safeSent}','${slowId}',0.5,${idx})">
          🐢 Slow
        </button>
        <button class="eod-meaning-toggle" onclick="eodToggleMeaning(${idx})">
          ${showMean ? 'Hide' : 'Meaning'}
        </button>
      </div>
      ${showMean ? `<div class="eod-meaning-text">"${s.mean}"</div>` : ''}
      ${isActive && !isDone ? `
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="eod-btn-slow" onclick="eodToggleBreakdown(${idx})"
            style="color:rgba(255,255,255,0.65);border-color:rgba(255,255,255,0.18)">
            ${showBreak ? '▲ Hide breakdown' : '▼ Word breakdown'}
          </button>
          <button class="eod-btn-listen" style="margin-left:auto;background:rgba(46,140,122,0.45);border-color:rgba(46,140,122,0.6)"
            onclick="eodMarkDone(${idx})">✓ I read it</button>
        </div>` : ''}
      ${showBreak ? `
        <div class="eod-word-breakdown">
          <div class="eod-breakdown-title">Word by word</div>
          ${s.words.map(wd => `
            <div class="eod-breakdown-row">
              <span class="eod-bk-arabic">${wd.w}</span>
              <span class="eod-bk-roman">${wd.roman}</span>
              <span class="eod-bk-mean">${wd.mean}</span>
            </div>`).join('')}
        </div>` : ''}
    </div>`;
}

function eodSpeak(text, btnId, rate, sentIdx) {
  if (!('speechSynthesis' in window)) {
    showToast('Speech not supported. Try Chrome or Edge.');
    return;
  }
  window.speechSynthesis.cancel();

  // Update button UI
  document.querySelectorAll('.eod-btn-listen').forEach(b => {
    b.classList.remove('playing');
    const lbl = b.querySelector('.speak-label');
    if (lbl) lbl.textContent = b.dataset.label || 'Listen';
    const ico = b.querySelector('.speak-icon');
    if (ico) ico.textContent = '🔊';
  });

  const btn = document.getElementById(btnId);
  if (btn) {
    btn.classList.add('playing');
    const lbl = btn.querySelector('.speak-label');
    if (lbl) lbl.textContent = 'Playing…';
    const ico = btn.querySelector('.speak-icon');
    if (ico) ico.innerHTML = `<span class="wave-bars"><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span></span>`;
  }

  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ar-SA';
  utt.rate = rate;
  utt.pitch = 1.0;
  utt.volume = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const arVoice = voices.find(v => v.lang === 'ar-SA') ||
                  voices.find(v => v.lang === 'ar-EG') ||
                  voices.find(v => v.lang.startsWith('ar'));
  if (arVoice) utt.voice = arVoice;

  // Word-by-word highlight timing (normal speed only)
  if (rate >= 0.7 && sentIdx !== undefined) {
    const sents = EOD_SENTENCES[state.currentDay] || EOD_SENTENCES[1];
    const sent  = sents[sentIdx];
    if (sent) {
      const charCount  = text.length;
      const totalMs    = (charCount * 75) / rate;
      const perWord    = totalMs / sent.words.length;
      sent.words.forEach((_, wi) => {
        setTimeout(() => {
          eodState.highlightWord = wi;
          const body = document.getElementById('eod-body');
          if (body) {
            const card = document.getElementById(`eod-card-${sentIdx}`);
            if (card) {
              const spans = card.querySelectorAll('.eod-word');
              spans.forEach((sp, si) => {
                sp.className = 'eod-word' +
                  (si === wi ? ' highlight' : si < wi ? ' done-word' : '');
              });
            }
          }
        }, wi * perWord + 80);
      });
      setTimeout(() => {
        eodState.highlightWord = -1;
        const card = document.getElementById(`eod-card-${sentIdx}`);
        if (card) card.querySelectorAll('.eod-word').forEach(sp => sp.className = 'eod-word');
      }, totalMs + 200);
    }
  }

  utt.onend = () => {
    if (btn) {
      btn.classList.remove('playing');
      const lbl = btn.querySelector('.speak-label');
      if (lbl) lbl.textContent = btn.dataset.label || 'Listen';
      const ico = btn.querySelector('.speak-icon');
      if (ico) ico.textContent = '🔊';
    }
  };
  utt.onerror = utt.onend;
  window.speechSynthesis.speak(utt);
}

function eodWordTap(sentIdx, wordIdx, word) {
  const sents = EOD_SENTENCES[state.currentDay] || EOD_SENTENCES[1];
  const sent  = sents[sentIdx];
  if (sent && sent.words[wordIdx]) {
    const btnId = `eod-listen-${sentIdx}`;
    eodSpeak(sent.words[wordIdx].w, btnId, 0.7, undefined);
  }
}

function eodToggleMeaning(idx) {
  eodState.revealedMeanings[idx] = !eodState.revealedMeanings[idx];
  renderEOD();
}

function eodToggleBreakdown(idx) {
  eodState.revealedBreakdowns[idx] = !eodState.revealedBreakdowns[idx];
  renderEOD();
}

function eodMarkDone(idx) {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (!eodState.completedSentences.includes(idx)) eodState.completedSentences.push(idx);
  const sents = EOD_SENTENCES[state.currentDay] || EOD_SENTENCES[1];
  if (eodState.completedSentences.length >= sents.length) {
    eodState.allDone = true;
  } else {
    eodState.sentenceIdx   = idx + 1;
    eodState.highlightWord = -1;
  }
  renderEOD();
  setTimeout(() => {
    const next = document.getElementById(`eod-card-${idx + 1}`);
    if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else {
      const body = document.getElementById('eod-body');
      if (body) body.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, 120);
}
