/**
 * Tests for buildFasit().
 *
 * buildFasit() assembles the final results page by reading every stored note,
 * score, guess and ranking from localStorage and injecting them into the
 * pre-rendered #sec-fasit DOM nodes.  It is the most complex function in the
 * app and has the most paths to cover.
 */

const { buildFasit, saveAll } = require('../app');

// ─── DOM factory ─────────────────────────────────────────────────────────────

function buildFasitDom() {
  document.body.innerHTML = '';
  const wineKeys = ['1a','1b','2a','2b','2c'];
  wineKeys.forEach(k => {
    ['nose','taste','score'].forEach(field => {
      const el = document.createElement('div');
      el.id = `fasit-${k}-${field}`;
      document.body.appendChild(el);
    });
    const guess = document.createElement('div');
    guess.id = `fasit-${k}-guess`;
    document.body.appendChild(guess);
  });
  const ranking = document.createElement('div');
  ranking.id = 'fasit-ranking';
  document.body.appendChild(ranking);
}

beforeEach(() => {
  localStorage.clear();
  buildFasitDom();
});

// ─── Wine notes ──────────────────────────────────────────────────────────────

describe('buildFasit() — wine notes and scores', () => {
  test('fills in stored nose notes for each wine', () => {
    saveAll({ '1a-nose': 'sitrus' });
    buildFasit();
    expect(document.getElementById('fasit-1a-nose').innerHTML).toBe('sitrus');
  });

  test('fills in stored taste notes for each wine', () => {
    saveAll({ '2c-taste': 'myk tannin' });
    buildFasit();
    expect(document.getElementById('fasit-2c-taste').innerHTML).toBe('myk tannin');
  });

  test('shows "Ingen notat" placeholder when nose is missing', () => {
    buildFasit();
    expect(document.getElementById('fasit-1b-nose').innerHTML).toContain('Ingen notat');
  });

  test('shows "Ingen notat" placeholder when taste is missing', () => {
    buildFasit();
    expect(document.getElementById('fasit-2a-taste').innerHTML).toContain('Ingen notat');
  });

  test('formats score as "X / 10" when a score is stored', () => {
    saveAll({ '1a-score': '8' });
    buildFasit();
    expect(document.getElementById('fasit-1a-score').textContent).toBe('8 / 10');
  });

  test('shows "—" when no score is stored', () => {
    buildFasit();
    expect(document.getElementById('fasit-1a-score').textContent).toBe('—');
  });

  test('fills all five wine note sections', () => {
    const data = {};
    ['1a','1b','2a','2b','2c'].forEach(k => {
      data[k + '-nose']  = 'nose ' + k;
      data[k + '-taste'] = 'taste ' + k;
      data[k + '-score'] = '7';
    });
    saveAll(data);
    buildFasit();
    ['1a','1b','2a','2b','2c'].forEach(k => {
      expect(document.getElementById(`fasit-${k}-nose`).innerHTML).toBe('nose ' + k);
      expect(document.getElementById(`fasit-${k}-taste`).innerHTML).toBe('taste ' + k);
      expect(document.getElementById(`fasit-${k}-score`).textContent).toBe('7 / 10');
    });
  });
});

// ─── Guess results ───────────────────────────────────────────────────────────

describe('buildFasit() — guess results', () => {
  test('shows ✅ and "correct" class when guess matches answer for 1a (gammel)', () => {
    saveAll({ 'guess-1a': 'gammel' });
    buildFasit();
    const html = document.getElementById('fasit-1a-guess').innerHTML;
    expect(html).toContain('✅');
    expect(html).toContain('correct');
  });

  test('shows ❌ and "incorrect" class when guess is wrong for 1a', () => {
    saveAll({ 'guess-1a': 'ny' });
    buildFasit();
    const html = document.getElementById('fasit-1a-guess').innerHTML;
    expect(html).toContain('❌');
    expect(html).toContain('incorrect');
  });

  test('shows ✅ for 1b with correct guess "ny"', () => {
    saveAll({ 'guess-1b': 'ny' });
    buildFasit();
    expect(document.getElementById('fasit-1b-guess').innerHTML).toContain('✅');
  });

  test('shows ❌ for 1b with wrong guess "gammel"', () => {
    saveAll({ 'guess-1b': 'gammel' });
    buildFasit();
    expect(document.getElementById('fasit-1b-guess').innerHTML).toContain('❌');
  });

  test('shows ✅ for 2a with correct guess "gammel"', () => {
    saveAll({ 'guess-2a': 'gammel' });
    buildFasit();
    expect(document.getElementById('fasit-2a-guess').innerHTML).toContain('✅');
  });

  test('shows ✅ for 2b with correct guess "ny"', () => {
    saveAll({ 'guess-2b': 'ny' });
    buildFasit();
    expect(document.getElementById('fasit-2b-guess').innerHTML).toContain('✅');
  });

  test('shows ✅ for 2c with correct guess "ny"', () => {
    saveAll({ 'guess-2c': 'ny' });
    buildFasit();
    expect(document.getElementById('fasit-2c-guess').innerHTML).toContain('✅');
  });

  test('displays user guess label "Gammel verden" in result text', () => {
    saveAll({ 'guess-1a': 'gammel' });
    buildFasit();
    expect(document.getElementById('fasit-1a-guess').innerHTML).toContain('Gammel verden');
  });

  test('displays user guess label "Ny verden" in result text', () => {
    saveAll({ 'guess-1b': 'ny' });
    buildFasit();
    expect(document.getElementById('fasit-1b-guess').innerHTML).toContain('Ny verden');
  });

  test('shows "Ingen gjetning registrert" when no guess is stored', () => {
    buildFasit();
    expect(document.getElementById('fasit-2c-guess').innerHTML).toContain('Ingen gjetning registrert');
  });

  test('shows correct answer text alongside user guess', () => {
    saveAll({ 'guess-2a': 'ny' }); // wrong guess for 2a (correct is gammel)
    buildFasit();
    const html = document.getElementById('fasit-2a-guess').innerHTML;
    expect(html).toContain('Gammel verden'); // the fasit answer for 2a
    expect(html).toContain('Ny verden');      // what the user guessed
  });
});

// ─── Ranking ─────────────────────────────────────────────────────────────────

describe('buildFasit() — wine ranking', () => {
  test('shows "Ingen rangering registrert" when no ranking is stored', () => {
    buildFasit();
    expect(document.getElementById('fasit-ranking').innerHTML)
      .toContain('Ingen rangering registrert');
  });

  test('renders all three podium rows when ranking is fully set', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    buildFasit();
    const html = document.getElementById('fasit-ranking').innerHTML;
    expect(html).toContain('🥇');
    expect(html).toContain('🥈');
    expect(html).toContain('🥉');
  });

  test('includes wine name for rank-1 wine A', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    buildFasit();
    expect(document.getElementById('fasit-ranking').innerHTML).toContain('Louis Latour Bourgogne');
  });

  test('includes wine name for rank-2 wine B', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    buildFasit();
    expect(document.getElementById('fasit-ranking').innerHTML).toContain('Sanford Sta. Rita Hills');
  });

  test('includes wine name for rank-3 wine C', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    buildFasit();
    expect(document.getElementById('fasit-ranking').innerHTML).toContain('Spy Valley 2022');
  });

  test('includes stored score next to each ranked wine', () => {
    saveAll({ 'rank-1': 'B', 'rank-2': 'A', 'rank-3': 'C', '2b-score': '9', '2a-score': '7', '2c-score': '6' });
    buildFasit();
    const html = document.getElementById('fasit-ranking').innerHTML;
    expect(html).toContain('9/10');
    expect(html).toContain('7/10');
    expect(html).toContain('6/10');
  });

  test('shows "?" as score when no score is stored for a ranked wine', () => {
    saveAll({ 'rank-1': 'A', 'rank-2': 'B', 'rank-3': 'C' });
    buildFasit();
    expect(document.getElementById('fasit-ranking').innerHTML).toContain('?/10');
  });

  test('handles partial ranking (only rank-1 set)', () => {
    saveAll({ 'rank-1': 'C' });
    buildFasit();
    const html = document.getElementById('fasit-ranking').innerHTML;
    expect(html).toContain('🥇');
    expect(html).not.toContain('🥈');
  });

  test('handles unknown wine letter gracefully', () => {
    saveAll({ 'rank-1': 'X', 'rank-2': 'B', 'rank-3': 'C' });
    expect(() => buildFasit()).not.toThrow();
    expect(document.getElementById('fasit-ranking').innerHTML).toContain('Vin X');
  });
});

// ─── Edge cases ──────────────────────────────────────────────────────────────

describe('buildFasit() — edge cases', () => {
  test('does not throw when fasit-*-guess container is absent', () => {
    // Remove one guess container to simulate missing DOM
    document.getElementById('fasit-1a-guess').remove();
    saveAll({ 'guess-1a': 'gammel' });
    expect(() => buildFasit()).not.toThrow();
  });

  test('does not throw when called with completely empty localStorage', () => {
    expect(() => buildFasit()).not.toThrow();
  });
});
