import { mediaName } from './file-name.js';
import { runInPage } from './page.js';

// Runs inside the page, so it must not use anything defined outside it.
function findMedia() {
  const meta = navigator.mediaSession?.metadata;
  const title = meta?.title ? [meta.title, meta.artist].filter(Boolean).join(' - ') : document.title;
  const art = meta?.artwork?.at(-1)?.src;
  const found = [...document.querySelectorAll('audio, video')]
    .map(el => ({ url: el.currentSrc, video: el.tagName === 'VIDEO', playing: !el.paused, rate: el.playbackRate, title, art }));
  if (!found.some(m => m.url.startsWith('http'))) {
    // Players using `new Audio()` are not in the DOM, but their requests are listed here.
    // shortcut: the browser keeps only ~250 entries per page, use webRequest if songs go missing
    for (const r of performance.getEntriesByType('resource')) {
      const ext = new URL(r.name).pathname.match(/\.(mp3|m4a|mp4|webm|ogg|wav|flac)$/i)?.[1];
      if (ext || r.initiatorType === 'audio' || r.initiatorType === 'video')
        found.push({ url: r.name, video: r.initiatorType === 'video' || /mp4|webm/i.test(ext), title, art });
    }
  }
  return found;
}

// Runs inside the page. Players reset the speed for each new song, so it is applied again on load.
function setRate(rate) {
  if (!globalThis.mediaRate)
    document.addEventListener('loadeddata', e => { e.target.playbackRate = globalThis.mediaRate; }, true);
  globalThis.mediaRate = rate;
  for (const el of document.querySelectorAll('audio, video')) el.playbackRate = rate;
}

const $ = id => document.getElementById(`media-${id}`);
const speeds = [...document.querySelectorAll('#media-speed button')];

function markSpeed(rate) {
  for (const b of speeds) b.ariaPressed = String(Number(b.value) === rate);
}

for (const b of speeds) {
  b.onclick = async () => {
    try {
      await runInPage(setRate, { args: [Number(b.value)], allFrames: true });
      markSpeed(Number(b.value));
    } catch (err) {
      $('status').textContent = `Không đổi được tốc độ: ${err.message}`;
    }
  };
}

function setDownload(link, media) {
  const filename = mediaName(media);
  link.href = media.url;
  link.textContent = `Tải ${filename.split('.').pop().toUpperCase()}`;
  link.onclick = async e => {
    e.preventDefault();
    try {
      await chrome.downloads.download({ url: media.url, filename });
      $('status').textContent = 'Đang tải…';
    } catch (err) {
      $('status').textContent = `Lỗi tải: ${err.message}`;
    }
  };
  return filename;
}

function showEmpty(title, text) {
  $('title').textContent = title;
  $('text').textContent = text;
}

export async function showMedia() {
  let all;
  try {
    all = (await runInPage(findMedia, { allFrames: true })).flatMap(r => r ?? []);
  } catch {
    showEmpty('Không đọc được trang này', 'Trình duyệt không cho extension chạy ở đây.');
    return;
  }
  const media = [...new Map(all.filter(m => m.url.startsWith('http')).map(m => [m.url, m])).values()]
    .sort((a, b) => !!b.playing - !!a.playing);

  // Speed also works for streams that cannot be downloaded.
  const player = all.find(m => m.playing && m.url) ?? all.find(m => m.rate && m.url);
  $('speed').hidden = !player?.rate;
  markSpeed(player?.rate);

  const [first, ...rest] = media;
  $('download').hidden = !first;
  $('list').replaceChildren();
  if (!first) {
    if (all.some(m => m.url.startsWith('blob:')))
      showEmpty('Không có file để tải', 'Trang này phát dạng stream chia nhỏ.');
    else showEmpty('Chưa thấy nhạc', 'Hãy phát một bài hát hoặc video rồi mở lại.');
    return;
  }
  $('title').textContent = first.title || 'Không có tên';
  $('text').textContent = first.playing ? 'Đang phát trên trang này' : 'Có trên trang này';
  $('art').hidden = true;
  $('art').onload = () => { $('art').hidden = false; };
  if (first.art?.startsWith('https:')) $('art').src = first.art;
  setDownload($('download'), first);

  for (const m of rest) {
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('span');
    const link = document.createElement('a');
    name.textContent = setDownload(link, m);
    row.append(name, link);
    $('list').append(row);
  }
}
