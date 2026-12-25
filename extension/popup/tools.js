import { cleanUrl } from './clean-url.js';
import { currentTab, runInPage } from './page.js';

function unlockCopy() {
  if (globalThis.copyUnlocked) return;
  globalThis.copyUnlocked = true;
  const style = document.createElement('style');
  style.textContent = '* { user-select: text !important; -webkit-user-select: text !important; }';
  document.documentElement.append(style);
  // Stops the page's own blocking handlers before they run; the browser's default action still happens.
  const stop = e => e.stopImmediatePropagation();
  for (const type of ['contextmenu', 'copy', 'cut', 'selectstart']) window.addEventListener(type, stop, true);
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'x'].includes(e.key.toLowerCase())) stop(e);
  }, true);
}

function togglePageColors() {
  const id = 'custom-extension-colors';
  const old = document.getElementById(id);
  if (old) return old.remove();
  const style = document.createElement('style');
  style.id = id;
  // Media is inverted twice so photos and videos look close to normal.
  style.textContent = `
    html { background: #fff !important; }
    html, img, video, canvas, iframe { filter: invert(1) hue-rotate(180deg) !important; }`;
  document.documentElement.append(style);
}

const status = document.getElementById('tools-status');

function onClick(id, action, doneText) {
  document.getElementById(id).onclick = async () => {
    try {
      await action();
      status.textContent = doneText;
    } catch {
      status.textContent = 'Không dùng được trên trang này.';
    }
  };
}

onClick('tool-unlock', () => runInPage(unlockCopy, { allFrames: true }), 'Đã mở khoá. Tải lại trang để trở về như cũ.');
onClick('tool-link', async () => navigator.clipboard.writeText(cleanUrl((await currentTab()).url)), 'Đã sao chép link.');
onClick('tool-colors', () => runInPage(togglePageColors), 'Đã đổi màu trang. Bấm lại để trở về như cũ.');
