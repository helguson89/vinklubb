/**
 * Tests for restoreForms().
 *
 * On page load this function repopulates every form element from localStorage
 * so that users don't lose their notes on refresh.  It handles three element
 * types: <textarea>, <input type="range"> (with an associated display span),
 * and <select>, plus a separate pass for radio buttons.
 */

const { restoreForms, saveAll } = require('../app');

// ─── DOM factory helpers ─────────────────────────────────────────────────────

function addTextarea(id) {
  const el = document.createElement('textarea');
  el.id = id;
  document.body.appendChild(el);
  return el;
}

function addRange(id, defaultValue = '5') {
  const el = document.createElement('input');
  el.type = 'range';
  el.id = id;
  el.min = '1';
  el.max = '10';
  el.value = defaultValue;
  document.body.appendChild(el);

  const display = document.createElement('span');
  display.id = id + '-val';
  display.textContent = defaultValue;
  document.body.appendChild(display);

  return { el, display };
}

function addSelect(id, options = ['A','B','C']) {
  const el = document.createElement('select');
  el.id = id;
  options.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    el.appendChild(opt);
  });
  document.body.appendChild(el);
  return el;
}

function addRadioGroup(name, values) {
  values.forEach(v => {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = v;
    document.body.appendChild(input);
  });
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

// ─── Textarea restoration ────────────────────────────────────────────────────

describe('restoreForms() — textarea fields', () => {
  test('restores value of a nose textarea', () => {
    const el = addTextarea('1a-nose');
    saveAll({ '1a-nose': 'sitrus og eple' });
    restoreForms();
    expect(el.value).toBe('sitrus og eple');
  });

  test('restores value of a taste textarea', () => {
    const el = addTextarea('2b-taste');
    saveAll({ '2b-taste': 'rik og rund' });
    restoreForms();
    expect(el.value).toBe('rik og rund');
  });

  test('leaves textarea empty when no value is stored', () => {
    const el = addTextarea('1b-nose');
    restoreForms();
    expect(el.value).toBe('');
  });

  test('restores all five wine nose fields', () => {
    const wineKeys = ['1a','1b','2a','2b','2c'];
    wineKeys.forEach(k => addTextarea(k + '-nose'));
    const stored = Object.fromEntries(wineKeys.map(k => [k + '-nose', 'notat for ' + k]));
    saveAll(stored);
    restoreForms();
    wineKeys.forEach(k => {
      expect(document.getElementById(k + '-nose').value).toBe('notat for ' + k);
    });
  });
});

// ─── Range (score slider) restoration ───────────────────────────────────────

describe('restoreForms() — range (score) fields', () => {
  test('restores the slider value', () => {
    const { el } = addRange('1a-score');
    saveAll({ '1a-score': '8' });
    restoreForms();
    expect(el.value).toBe('8');
  });

  test('updates the accompanying display element', () => {
    const { display } = addRange('1a-score');
    saveAll({ '1a-score': '9' });
    restoreForms();
    expect(display.textContent).toBe('9');
  });

  test('does not crash when display element is absent', () => {
    const el = document.createElement('input');
    el.type = 'range';
    el.id = '2c-score';
    document.body.appendChild(el);
    // No display span added
    saveAll({ '2c-score': '7' });
    expect(() => restoreForms()).not.toThrow();
    expect(el.value).toBe('7');
  });

  test('restores all five score sliders', () => {
    const wineKeys = ['1a','1b','2a','2b','2c'];
    wineKeys.forEach(k => addRange(k + '-score'));
    const stored = Object.fromEntries(wineKeys.map((k, i) => [k + '-score', String(i + 5)]));
    saveAll(stored);
    restoreForms();
    wineKeys.forEach((k, i) => {
      expect(document.getElementById(k + '-score').value).toBe(String(i + 5));
    });
  });
});

// ─── Select restoration ──────────────────────────────────────────────────────

describe('restoreForms() — select fields', () => {
  test('restores selected option', () => {
    const el = addSelect('rank-1', ['A','B','C']);
    saveAll({ 'rank-1': 'B' });
    restoreForms();
    expect(el.value).toBe('B');
  });

  test('restores all three ranking selects', () => {
    const rank1 = addSelect('rank-1', ['A','B','C']);
    const rank2 = addSelect('rank-2', ['A','B','C']);
    const rank3 = addSelect('rank-3', ['A','B','C']);
    saveAll({ 'rank-1': 'C', 'rank-2': 'A', 'rank-3': 'B' });
    restoreForms();
    expect(rank1.value).toBe('C');
    expect(rank2.value).toBe('A');
    expect(rank3.value).toBe('B');
  });
});

// ─── Radio button restoration ────────────────────────────────────────────────

describe('restoreForms() — radio buttons', () => {
  test('checks the correct radio for guess-1a', () => {
    addRadioGroup('guess-1a', ['gammel', 'ny']);
    saveAll({ 'guess-1a': 'ny' });
    restoreForms();
    const checked = document.querySelector('input[name="guess-1a"]:checked');
    expect(checked).not.toBeNull();
    expect(checked.value).toBe('ny');
  });

  test('checks the correct radio for guess-2c', () => {
    addRadioGroup('guess-2c', ['gammel', 'ny']);
    saveAll({ 'guess-2c': 'gammel' });
    restoreForms();
    expect(document.querySelector('input[name="guess-2c"]:checked').value).toBe('gammel');
  });

  test('leaves radios unchecked when no value is stored', () => {
    addRadioGroup('guess-1b', ['gammel', 'ny']);
    restoreForms();
    expect(document.querySelector('input[name="guess-1b"]:checked')).toBeNull();
  });

  test('restores all five guess radio groups', () => {
    const guesses = { 'guess-1a': 'gammel', 'guess-1b': 'ny', 'guess-2a': 'gammel', 'guess-2b': 'ny', 'guess-2c': 'ny' };
    Object.keys(guesses).forEach(name => addRadioGroup(name, ['gammel', 'ny']));
    saveAll(guesses);
    restoreForms();
    Object.entries(guesses).forEach(([name, expected]) => {
      expect(document.querySelector(`input[name="${name}"]:checked`).value).toBe(expected);
    });
  });
});

// ─── Missing DOM elements ────────────────────────────────────────────────────

describe('restoreForms() — graceful handling of absent elements', () => {
  test('does not crash when form elements are missing from the DOM', () => {
    // Store data but provide no corresponding DOM elements
    saveAll({
      '1a-nose': 'notat',
      '1a-score': '7',
      'rank-1': 'A',
      'guess-1a': 'ny',
    });
    expect(() => restoreForms()).not.toThrow();
  });
});
