export async function currentTab() {
  return (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
}

// `func` runs inside the page, so it must not use anything defined outside it.
export async function runInPage(func, { args = [], allFrames = false } = {}) {
  const tab = await currentTab();
  const results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames }, func, args });
  return results.map(r => r.result);
}
