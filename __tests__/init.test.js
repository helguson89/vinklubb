/**
 * Tests for app initialisation on DOMContentLoaded.
 *
 * When the page first loads the app calls restoreForms() and updateProgress()
 * inside a DOMContentLoaded listener.  This test fires the event manually to
 * verify the init sequence runs without errors.
 */

beforeEach(() => {
  localStorage.clear();

  // Minimal DOM needed by restoreForms() and updateProgress('sec-welcome')
  document.body.innerHTML = `
    <div id="progress-bar"></div>
    <div id="progress-fill" style=""></div>
    <div id="progress-label"></div>
  `;
});

test('DOMContentLoaded runs restoreForms and updateProgress without errors', () => {
  // Re-require app so the DOMContentLoaded listener is registered fresh.
  // Jest module cache must be cleared first.
  jest.resetModules();
  expect(() => {
    require('../app');
    document.dispatchEvent(new Event('DOMContentLoaded'));
  }).not.toThrow();
});

test('progress bar is hidden after init (starts on sec-welcome)', () => {
  jest.resetModules();
  require('../app');
  document.dispatchEvent(new Event('DOMContentLoaded'));
  // sec-welcome hides the progress bar
  expect(document.getElementById('progress-bar').classList.contains('visible')).toBe(false);
});
