(() => {
  if (window.__rgbMouseV14) return;
  window.__rgbMouseV14 = true;

  const root = document.documentElement;
  if (!root) return;

  root.style.setProperty('--rgb-cursor-default', `url("${chrome.runtime.getURL("cursors/arrow-default.png")}") 2 2, auto`);
  root.style.setProperty('--rgb-cursor-red', `url("${chrome.runtime.getURL("cursors/arrow-red.png")}") 2 2, auto`);
  root.style.setProperty('--rgb-cursor-blue', `url("${chrome.runtime.getURL("cursors/arrow-blue.png")}") 2 2, auto`);

  let mouseX = 0;
  let mouseY = 0;
  let hasMousePosition = false;
  let activeButton = null;
  let releaseTimer = null;
  let clickFeedback = null;
  let clickFeedbackTimer = null;

  const loader = document.createElement('div');
  loader.id = 'rgb-loading-spinner';
  loader.setAttribute('aria-hidden', 'true');

  const mount = () => {
    if (document.documentElement && !loader.isConnected) {
      document.documentElement.appendChild(loader);
      return true;
    }
    return false;
  };

  if (!mount()) {
    const observer = new MutationObserver(() => {
      if (mount()) observer.disconnect();
    });
    observer.observe(document, { childList: true, subtree: true });
  }

  const startedLoading = document.readyState !== 'complete';
  if (!startedLoading) loader.classList.add('rgb-loading-hidden');

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    hasMousePosition = true;
    loader.style.left = `${mouseX}px`;
    loader.style.top = `${mouseY}px`;

    if (startedLoading && !loader.classList.contains('rgb-loading-hidden')) {
      loader.classList.add('rgb-has-position');
    }
  }, true);

  window.addEventListener('load', () => {
    loader.classList.add('rgb-loading-hidden');
  }, { once: true });

  // 클릭할 때마다 무지개 테두리 원 하나만 표시합니다.
  function showClickFeedback(x, y) {
    if (!document.documentElement) return;

    // 빠르게 여러 번 클릭해도 원이 겹치지 않도록 이전 원을 지웁니다.
    if (clickFeedbackTimer) {
      window.clearTimeout(clickFeedbackTimer);
      clickFeedbackTimer = null;
    }
    if (clickFeedback && clickFeedback.isConnected) {
      clickFeedback.remove();
    }

    const mark = document.createElement('div');
    mark.className = 'rgb-click-feedback';
    mark.setAttribute('aria-hidden', 'true');
    mark.style.left = `${x}px`;
    mark.style.top = `${y}px`;
    document.documentElement.appendChild(mark);
    clickFeedback = mark;

    clickFeedbackTimer = window.setTimeout(() => {
      if (clickFeedback === mark) {
        mark.remove();
        clickFeedback = null;
        clickFeedbackTimer = null;
      }
    }, 380);
  }

  function clearPressedCursor() {
    root.classList.remove('rgb-left-pressed', 'rgb-right-pressed');
    activeButton = null;
  }

  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0 && e.button !== 2) return;

    if (releaseTimer) {
      clearTimeout(releaseTimer);
      releaseTimer = null;
    }

    clearPressedCursor();
    activeButton = e.button;

    const left = e.button === 0;
    root.classList.add(left ? 'rgb-left-pressed' : 'rgb-right-pressed');
    showClickFeedback(e.clientX, e.clientY);
  }, true);

  document.addEventListener('mouseup', (e) => {
    if (activeButton !== e.button) return;

    releaseTimer = window.setTimeout(() => {
      clearPressedCursor();
      releaseTimer = null;
    }, 800);
  }, true);

  window.addEventListener('blur', () => {
    if (releaseTimer) clearTimeout(releaseTimer);
    releaseTimer = null;
    clearPressedCursor();
  });
})();
