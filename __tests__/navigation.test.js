/**
 * Tests for navigation and progress bar: goTo(), updateProgress().
 *
 * goTo() is the sole mechanism for moving between the 11 sections of the app.
 * updateProgress() drives the visible progress bar shown in every non-welcome section.
 */

const {
  goTo, updateProgress,
  SECTIONS, SECTION_LABELS,
  resetCurrentSection, getCurrentSection,
} = require('../app');

// ─── Minimal DOM helpers ─────────────────────────────────────────────────────

function buildProgressDom() {
  document.body.innerHTML = '';
  const bar = document.createElement('div');
  bar.id = 'progress-bar';
  const fill = document.createElement('div');
  fill.id = 'progress-fill';
  const label = document.createElement('div');
  label.id = 'progress-label';
  document.body.append(bar, fill, label);
  return { bar, fill, label };
}

function buildSectionDom(...ids) {
  ids.forEach(id => {
    const el = document.createElement('section');
    el.id = id;
    document.body.appendChild(el);
  });
}

function buildFullDom() {
  document.body.innerHTML = '';
  buildProgressDom();
  SECTIONS.forEach(id => buildSectionDom(id));
}

beforeEach(() => {
  resetCurrentSection();
  document.body.innerHTML = '';
  window.scrollTo = jest.fn();
});

// ─── updateProgress ──────────────────────────────────────────────────────────

describe('updateProgress(sectionId)', () => {
  beforeEach(() => buildProgressDom());

  test('hides progress bar for sec-welcome', () => {
    const { bar } = { bar: document.getElementById('progress-bar') };
    bar.classList.add('visible'); // pre-add so we can confirm removal
    updateProgress('sec-welcome');
    expect(document.getElementById('progress-bar').classList.contains('visible')).toBe(false);
  });

  test('shows progress bar for every section except sec-welcome', () => {
    SECTIONS.filter(s => s !== 'sec-welcome').forEach(sectionId => {
      document.getElementById('progress-bar').classList.remove('visible');
      updateProgress(sectionId);
      expect(document.getElementById('progress-bar').classList.contains('visible')).toBe(true);
    });
  });

  test('sets fill width to 0% for first non-welcome section (sec-round1-intro)', () => {
    updateProgress('sec-round1-intro');
    // idx = 1, SECTIONS.length = 11, pct = 1/10*100 = 10%
    expect(document.getElementById('progress-fill').style.width).toBe('10%');
  });

  test('sets fill width to 100% for the last section (sec-fasit)', () => {
    updateProgress('sec-fasit');
    expect(document.getElementById('progress-fill').style.width).toBe('100%');
  });

  test('calculates correct percentage for each section', () => {
    const total = SECTIONS.length - 1; // 10
    SECTIONS.forEach((sectionId, idx) => {
      if (sectionId === 'sec-welcome') return;
      updateProgress(sectionId);
      const expected = (idx / total) * 100 + '%';
      expect(document.getElementById('progress-fill').style.width).toBe(expected);
    });
  });

  test('sets label text to the section label', () => {
    SECTIONS.filter(s => s !== 'sec-welcome').forEach(sectionId => {
      updateProgress(sectionId);
      expect(document.getElementById('progress-label').textContent).toBe(SECTION_LABELS[sectionId]);
    });
  });

  test('sets empty label text for an unknown section id', () => {
    updateProgress('sec-unknown');
    expect(document.getElementById('progress-label').textContent).toBe('');
  });
});

// ─── goTo ────────────────────────────────────────────────────────────────────

describe('goTo(sectionId)', () => {
  beforeEach(() => {
    buildFullDom();
    // Give the starting section the 'active' class so goTo can remove it
    document.getElementById('sec-welcome').classList.add('active');
  });

  test('removes active class from the current section', () => {
    goTo('sec-round1-intro');
    expect(document.getElementById('sec-welcome').classList.contains('active')).toBe(false);
  });

  test('adds active class to the target section', () => {
    goTo('sec-round1-intro');
    expect(document.getElementById('sec-round1-intro').classList.contains('active')).toBe(true);
  });

  test('updates currentSection', () => {
    goTo('sec-wine-1a');
    expect(getCurrentSection()).toBe('sec-wine-1a');
  });

  test('calls window.scrollTo with top:0', () => {
    goTo('sec-round1-intro');
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  test('can navigate through all sections in order', () => {
    for (let i = 1; i < SECTIONS.length - 1; i++) {
      // Skip sec-fasit in this pass (it calls buildFasit which needs more DOM)
      const target = SECTIONS[i];
      if (target === 'sec-fasit') continue;
      goTo(target);
      expect(getCurrentSection()).toBe(target);
      expect(document.getElementById(target).classList.contains('active')).toBe(true);
    }
  });

  test('calls buildFasit when navigating to sec-fasit', () => {
    // Set up the DOM nodes buildFasit needs
    const fasitNodes = [
      'fasit-1a-nose','fasit-1a-taste','fasit-1a-score',
      'fasit-1b-nose','fasit-1b-taste','fasit-1b-score',
      'fasit-2a-nose','fasit-2a-taste','fasit-2a-score',
      'fasit-2b-nose','fasit-2b-taste','fasit-2b-score',
      'fasit-2c-nose','fasit-2c-taste','fasit-2c-score',
      'fasit-1a-guess','fasit-1b-guess',
      'fasit-2a-guess','fasit-2b-guess','fasit-2c-guess',
      'fasit-ranking',
    ];
    fasitNodes.forEach(id => {
      const el = document.createElement('div');
      el.id = id;
      document.body.appendChild(el);
    });

    // Should not throw
    expect(() => goTo('sec-fasit')).not.toThrow();
    expect(getCurrentSection()).toBe('sec-fasit');
  });

  test('does NOT call buildFasit when navigating to a non-fasit section', () => {
    // Verify by confirming fasit DOM is never written to
    const spy = jest.spyOn(document, 'getElementById');
    goTo('sec-wine-1a');
    const fasitCalls = spy.mock.calls.filter(([id]) => id.startsWith('fasit-'));
    expect(fasitCalls.length).toBe(0);
    spy.mockRestore();
  });
});
