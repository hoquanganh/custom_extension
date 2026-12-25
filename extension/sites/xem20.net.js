// Removes xem20.net's "ad blocker detected" dialog and unlocks the page behind it.
function unlock() {
  document.getElementById('cd-access-gate')?.remove();
  document.documentElement.classList.remove('cd-access-locked');
}

chrome.storage.local.get('off').then(({ off }) => {
  if (off) return;
  unlock();
  // The site can lock again later. Waiting a frame avoids an endless loop if it re-locks immediately.
  new MutationObserver(() => requestAnimationFrame(unlock))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});
