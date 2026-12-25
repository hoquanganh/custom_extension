import { safeName } from './file-name.js';
import { currentTab } from './page.js';

const MAX_SHOTS = 60; // stops on endless feeds
const MAX_SIDE = 32767, MAX_AREA = 16384 * 16384; // canvas limits of Firefox and Chrome

// start() and scrollStep() run inside the page, so they must not use anything defined outside them.
// They share state through globalThis.fullShot, which only this extension's scripts can see.
function start() {
  const root = document.scrollingElement ?? document.documentElement;
  const overflow = el => el.scrollHeight - el.clientHeight;
  // Many web apps scroll an inner element instead of the document.
  const scroller = [...document.querySelectorAll('body *')]
    .filter(el => overflow(el) > 1 && el.clientWidth * el.clientHeight > innerWidth * innerHeight / 2
      && /auto|scroll/.test(getComputedStyle(el).overflowY))
    .reduce((best, el) => overflow(el) > overflow(best) ? el : best, root);

  const style = document.createElement('style');
  style.textContent = `
    * { scrollbar-width: none !important; scroll-behavior: auto !important; transition: none !important; }
    [data-full-shot=sticky] { position: relative !important; inset: auto !important; }
    [data-full-shot=hidden], [data-full-shot=hidden] * { visibility: hidden !important; }`;
  document.documentElement.append(style);

  const top = scroller.scrollTop;
  globalThis.fullShot = { scroller, isRoot: scroller === root };
  // The port also closes when the popup is closed midway, so the page is always restored.
  chrome.runtime.connect().onDisconnect.addListener(() => {
    style.remove();
    document.querySelectorAll('[data-full-shot]').forEach(el => el.removeAttribute('data-full-shot'));
    scroller.scrollTop = top;
  });
}

async function scrollStep(y) {
  const { scroller, isRoot } = globalThis.fullShot;
  scroller.scrollTop = y;
  // Lets lazy images load, and stays under Chrome's limit of 2 captures per second.
  await new Promise(r => setTimeout(r, 600));
  // Fixed bars would repeat in every shot: keep the top ones in the first shot only.
  for (const el of document.querySelectorAll('body *')) {
    const position = getComputedStyle(el).position;
    if (position === 'sticky') el.dataset.fullShot = 'sticky';
    else if (position === 'fixed' && !el.contains(scroller) && (y > 0 || el.getBoundingClientRect().top > innerHeight / 2))
      el.dataset.fullShot = 'hidden';
  }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const box = scroller.getBoundingClientRect();
  const x = isRoot ? 0 : Math.max(0, box.left + scroller.clientLeft);
  const top = isRoot ? 0 : Math.max(0, box.top + scroller.clientTop);
  return {
    x, y: top,
    width: Math.min(scroller.clientWidth, innerWidth - x),
    height: Math.min(scroller.clientHeight, innerHeight - top),
    scrollTop: scroller.scrollTop, scrollHeight: scroller.scrollHeight, viewWidth: innerWidth,
  };
}

async function stitch(shots) {
  const last = shots.at(-1);
  const width = last.width, height = last.scrollTop + last.height;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let scale;
  for (const shot of shots) {
    const img = new Image();
    img.src = shot.image;
    await img.decode();
    const px = img.naturalWidth / shot.viewWidth;
    if (!scale) {
      scale = Math.min(px, MAX_SIDE / height, Math.sqrt(MAX_AREA / (width * height)));
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
    }
    const from = Math.round(shot.scrollTop * scale), to = Math.round((shot.scrollTop + shot.height) * scale);
    ctx.drawImage(img, shot.x * px, shot.y * px, shot.width * px, shot.height * px, 0, from, canvas.width, to - from);
  }
  const blob = await new Promise(r => canvas.toBlob(r));
  if (!blob) throw new Error('trang quá lớn để ghép ảnh');
  return blob;
}

async function save(blob, tab) {
  await chrome.downloads.download({ url: URL.createObjectURL(blob), filename: `${safeName(tab.title) || 'screenshot'}.png` });
}

const button = document.getElementById('screenshot-button');
const visibleButton = document.getElementById('screenshot-visible');
const status = document.getElementById('screenshot-status');

visibleButton.onclick = async () => {
  try {
    const tab = await currentTab();
    const image = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
    await save(await (await fetch(image)).blob(), tab); // Firefox does not download data: URLs
    status.textContent = 'Đã lưu ảnh.';
  } catch (err) {
    status.textContent = `Không chụp được trang này: ${err.message}`;
  }
};

button.onclick = async () => {
  button.disabled = visibleButton.disabled = true;
  let port;
  const onConnect = p => { port = p; };
  chrome.runtime.onConnect.addListener(onConnect);
  try {
    const tab = await currentTab();
    const run = async (func, ...args) =>
      (await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args }))[0].result;
    await run(start);
    const shots = [];
    let next = 0, done = false;
    while (!done && shots.length < MAX_SHOTS) {
      const shot = await run(scrollStep, next);
      if (shots.length && shot.scrollTop <= shots.at(-1).scrollTop) break;
      shot.image = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
      shots.push(shot);
      next = shot.scrollTop + shot.height;
      done = next >= shot.scrollHeight - 1;
      status.textContent = `Đang chụp ${Math.min(100, Math.round(next / shot.scrollHeight * 100))}%. Đừng đóng popup này.`;
    }
    status.textContent = 'Đang ghép ảnh…';
    await save(await stitch(shots), tab);
    status.textContent = done ? 'Đã lưu ảnh.' : 'Đã lưu ảnh, nhưng không chụp được hết trang.';
  } catch (err) {
    status.textContent = `Không chụp được trang này: ${err.message}`;
  } finally {
    port?.disconnect();
    chrome.runtime.onConnect.removeListener(onConnect);
    button.disabled = visibleButton.disabled = false;
  }
};
