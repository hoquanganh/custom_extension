import { showMedia } from './media.js';
import { currentTab } from './page.js';
import './screenshot.js';
import './tools.js';

const power = document.getElementById('power');
const tabs = [...document.querySelectorAll('nav button')];

function show(view) {
  for (const section of document.querySelectorAll('main > section')) section.hidden = section.id !== `view-${view}`;
  for (const tab of tabs) tab.ariaCurrent = tab.dataset.view === view ? 'page' : null;
}

function applyPower() {
  document.getElementById('power-label').textContent = power.checked ? 'ON' : 'OFF';
  for (const tab of tabs) tab.disabled = !power.checked;
  show(power.checked ? 'media' : 'off');
  if (power.checked) showMedia();
}

for (const tab of tabs) tab.onclick = () => show(tab.dataset.view);
power.onchange = async () => {
  await chrome.storage.local.set({ off: !power.checked });
  applyPower();
};
document.getElementById('power-on').onclick = () => power.click();

const url = (await currentTab())?.url;
document.getElementById('site').textContent = url?.startsWith('http') ? new URL(url).hostname : '';
power.checked = !(await chrome.storage.local.get('off')).off;
applyPower();
