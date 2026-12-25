// Run: node tests/file-name.test.mjs
import assert from 'node:assert';
import { mediaName } from '../extension/popup/file-name.js';
const name = (title, url, video = false) => mediaName({ title, url, video });
assert.equal(name('Bài hát - Ca sĩ', 'https://a.b/63940f?authen=x.mp4'), 'Bài hát - Ca sĩ.mp3');
assert.equal(name('AC/DC: "Live"?', 'https://a.b/x.M4A?t=1'), 'AC DC Live.m4a');
assert.equal(name('clip', 'https://a.b/x', true), 'clip.mp4');
assert.equal(name('../..', 'https://a.b/x'), 'media.mp3');
console.log('ok');
