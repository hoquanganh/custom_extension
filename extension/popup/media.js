// Runs inside the page, so it must not use anything defined outside it.
function findMedia() {
  const meta = navigator.mediaSession?.metadata;
  const title = meta?.title ? [meta.title, meta.artist].filter(Boolean).join(' - ') : document.title;
  const found = [...document.querySelectorAll('audio, video')]
    .map(el => ({ url: el.currentSrc, video: el.tagName === 'VIDEO', playing: !el.paused, title }));
  if (!found.some(m => m.url.startsWith('http'))) {
    // Players using `new Audio()` are not in the DOM, but their requests are listed here.
    // shortcut: the browser keeps only ~250 entries per page, use webRequest if songs go missing
    for (const r of performance.getEntriesByType('resource')) {
      const ext = new URL(r.name).pathname.match(/\.(mp3|m4a|mp4|webm|ogg|wav|flac)$/i)?.[1];
      if (ext || r.initiatorType === 'audio' || r.initiatorType === 'video')
        found.push({ url: r.name, video: r.initiatorType === 'video' || /mp4|webm/i.test(ext), title });
    }
  }
  return found;
}

function fileName({ title, url, video }) {
  // shortcut: links without an extension are assumed mp3/mp4, read Content-Type if a site serves others
  const ext = new URL(url).pathname.match(/\.(mp3|m4a|mp4|webm|ogg|wav|flac)$/i)?.[1].toLowerCase() ?? (video ? 'mp4' : 'mp3');
  const base = title.replace(/[\\/:*?"<>|~\s\x00-\x1f]+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 150);
  return `${base || 'media'}.${ext}`;
}

async function main() {
  const status = document.getElementById('media-status');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let results;
  try {
    results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: findMedia });
  } catch {
    status.textContent = 'Không đọc được trang này.';
    return;
  }
  const all = results.flatMap(r => r.result ?? []);
  const media = [...new Map(all.filter(m => m.url.startsWith('http')).map(m => [m.url, m])).values()]
    .sort((a, b) => !!b.playing - !!a.playing);

  if (!media.length) {
    status.textContent = all.some(m => m.url.startsWith('blob:'))
      ? 'Trang này phát dạng stream chia nhỏ, không có file để tải.'
      : 'Chưa thấy nhạc. Hãy bấm phát bài hát rồi mở lại.';
  }
  for (const m of media) {
    const filename = fileName(m);
    const item = document.createElement('div');
    item.className = 'item';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = filename;
    const link = document.createElement('a');
    link.href = m.url;
    link.textContent = `Tải ${filename.split('.').pop().toUpperCase()}`;
    link.onclick = async e => {
      e.preventDefault();
      try {
        await chrome.downloads.download({ url: m.url, filename });
        status.textContent = 'Đang tải…';
      } catch (err) {
        status.textContent = `Lỗi tải: ${err.message}`;
      }
    };
    item.append(name, link);
    document.getElementById('media-list').append(item);
  }
}

main();
