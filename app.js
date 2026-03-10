// ─── Data ───────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'vinklubb_2025';

const CORRECT = {
  '1a': 'gammel',
  '1b': 'ny',
  '2a': 'ny',
  '2b': 'gammel',
  '2c': 'ny',
};

// Section order for progress
const SECTIONS = [
  'sec-welcome',
  'sec-round1-intro',
  'sec-wine-1a',
  'sec-wine-1b',
  'sec-guess-chardonnay',
  'sec-round2-intro',
  'sec-wine-2a',
  'sec-wine-2b',
  'sec-wine-2c',
  'sec-guess-pinot',
  'sec-fasit',
];

const SECTION_LABELS = {
  'sec-welcome':          'Introduksjon',
  'sec-round1-intro':     'Runde 1 — Chardonnay',
  'sec-wine-1a':          'Vin 1A — Notater',
  'sec-wine-1b':          'Vin 1B — Notater',
  'sec-guess-chardonnay': 'Chardonnay — Gjett opprinnelse',
  'sec-round2-intro':     'Runde 2 — Pinot Noir',
  'sec-wine-2a':          'Vin 2A — Notater',
  'sec-wine-2b':          'Vin 2B — Notater',
  'sec-wine-2c':          'Vin 2C — Notater',
  'sec-guess-pinot':      'Pinot Noir — Gjett & Ranger',
  'sec-fasit':            'Fasit & Resultater',
};

let currentSection = 'sec-welcome';

// ─── localStorage ─────────────────────────────────────────────────────────
function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { return {}; }
}
function saveAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function save(key, value) {
  const data = loadAll();
  data[key] = value;
  saveAll(data);
}
function get(key, fallback = '') {
  return loadAll()[key] ?? fallback;
}

// ─── Navigation ───────────────────────────────────────────────────────────
function goTo(sectionId) {
  if (sectionId === 'sec-fasit') buildFasit();

  document.getElementById(currentSection).classList.remove('active');
  currentSection = sectionId;
  const next = document.getElementById(sectionId);
  next.classList.add('active');

  updateProgress(sectionId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgress(sectionId) {
  const bar = document.getElementById('progress-bar');
  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');

  if (sectionId === 'sec-welcome') {
    bar.classList.remove('visible');
    return;
  }
  bar.classList.add('visible');
  const idx = SECTIONS.indexOf(sectionId);
  const pct = ((idx) / (SECTIONS.length - 1)) * 100;
  fill.style.width = pct + '%';
  label.textContent = SECTION_LABELS[sectionId] || '';
}

// ─── Restore form values from localStorage ──────────────────────────────
function restoreForms() {
  const fields = [
    '1a-nose','1a-taste','1a-score',
    '1b-nose','1b-taste','1b-score',
    '2a-nose','2a-taste','2a-score',
    '2b-nose','2b-taste','2b-score',
    '2c-nose','2c-taste','2c-score',
    'guess-1a','guess-1b',
    'guess-2a','guess-2b','guess-2c',
    'rank-1','rank-2','rank-3',
  ];

  fields.forEach(key => {
    const val = get(key);
    if (!val) return;
    const el = document.getElementById(key);
    if (!el) return;

    if (el.type === 'range') {
      el.value = val;
      // Update display value
      const displayId = key + '-val';
      const display = document.getElementById(displayId);
      if (display) display.textContent = val;
    } else if (el.tagName === 'SELECT') {
      el.value = val;
    } else if (el.tagName === 'TEXTAREA') {
      el.value = val;
    }
  });

  // Restore radio buttons
  ['guess-1a','guess-1b','guess-2a','guess-2b','guess-2c'].forEach(name => {
    const val = get(name);
    if (!val) return;
    const radio = document.querySelector(`input[name="${name}"][value="${val}"]`);
    if (radio) radio.checked = true;
  });
}

// ─── Build fasit page ──────────────────────────────────────────────────
function buildFasit() {
  // Fill in user notes
  const noteFields = [
    ['1a','1a'],['1b','1b'],
    ['2a','2a'],['2b','2b'],['2c','2c']
  ];
  noteFields.forEach(([wineKey, fasitKey]) => {
    const nose  = get(wineKey + '-nose')  || '<em style="color:var(--muted)">Ingen notat</em>';
    const taste = get(wineKey + '-taste') || '<em style="color:var(--muted)">Ingen notat</em>';
    const score = get(wineKey + '-score') || '—';
    document.getElementById('fasit-' + fasitKey + '-nose').innerHTML  = nose;
    document.getElementById('fasit-' + fasitKey + '-taste').innerHTML = taste;
    document.getElementById('fasit-' + fasitKey + '-score').textContent = score !== '—' ? score + ' / 10' : '—';
  });

  // Guess results
  const guessMap = {
    '1a': { label: 'Vin A (Chardonnay)', correct: 'gammel', text: 'Gammel verden' },
    '1b': { label: 'Vin B (Chardonnay)', correct: 'ny',     text: 'Ny verden' },
    '2a': { label: 'Vin A (Pinot Noir)', correct: 'gammel', text: 'Gammel verden' },
    '2b': { label: 'Vin B (Pinot Noir)', correct: 'ny',     text: 'Ny verden' },
    '2c': { label: 'Vin C (Pinot Noir)', correct: 'ny',     text: 'Ny verden' },
  };

  Object.entries(guessMap).forEach(([key, info]) => {
    const guessKey = 'guess-' + key.replace('2', '').length === 2 ? key : key;
    // key is like '1a', so guess key is 'guess-1a'
    const userGuess = get('guess-' + key);
    const container = document.getElementById('fasit-' + key + '-guess');
    if (!container) return;

    if (!userGuess) {
      container.innerHTML = `<div class="guess-result" style="background:rgba(255,255,255,0.05);color:var(--muted)">
        <span class="icon">❔</span> Ingen gjetning registrert
      </div>`;
      return;
    }

    const isCorrect = userGuess === info.correct;
    const guessLabel = userGuess === 'gammel' ? 'Gammel verden' : 'Ny verden';
    container.innerHTML = `
      <div class="guess-result ${isCorrect ? 'correct' : 'incorrect'}">
        <span class="icon">${isCorrect ? '✅' : '❌'}</span>
        Du gjettet: <strong>${guessLabel}</strong> — Fasit: <strong>${info.text}</strong>
      </div>`;
  });

  // Ranking result
  const r1 = get('rank-1');
  const r2 = get('rank-2');
  const r3 = get('rank-3');
  const rankContainer = document.getElementById('fasit-ranking');

  if (!r1 && !r2 && !r3) {
    rankContainer.innerHTML = '<p style="color:var(--muted); font-size:0.9rem;">Ingen rangering registrert</p>';
  } else {
    const wines = {
      'A': { name: 'Sanford Sta. Rita Hills', sub: 'USA, California',   score: get('2a-score') || '?' },
      'B': { name: 'Louis Latour Bourgogne', sub: 'Frankrike, Burgund', score: get('2b-score') || '?' },
      'C': { name: 'Spy Valley 2022',         sub: 'New Zealand',      score: get('2c-score') || '?' },
    };
    const medals = ['🥇','🥈','🥉'];
    const ranks  = [r1, r2, r3];
    rankContainer.innerHTML = ranks.map((letter, i) => {
      if (!letter) return '';
      const wine = wines[letter] || { name: 'Vin ' + letter, sub: '', score: '?' };
      return `<div class="podium-row">
        <span class="podium-place">${medals[i]}</span>
        <div class="podium-info">
          <div class="podium-wine">Vin ${letter} — ${wine.name}</div>
          <div class="podium-score">${wine.sub} · Poengsum: ${wine.score}/10</div>
        </div>
      </div>`;
    }).join('');
  }
}

// ─── Init ──────────────────────────────────────────────────────────────────
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    restoreForms();
    updateProgress(currentSection);
  });
}

// ─── Exports (Node.js / test environment) ─────────────────────────────────
if (typeof module !== 'undefined') {
  module.exports = {
    loadAll, saveAll, save, get,
    goTo, updateProgress,
    restoreForms, buildFasit,
    SECTIONS, SECTION_LABELS, CORRECT,
    getCurrentSection: () => currentSection,
    resetCurrentSection: () => { currentSection = 'sec-welcome'; },
  };
}
