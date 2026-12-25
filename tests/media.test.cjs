// Run: node tests/media.test.cjs
const assert = require('assert');
const src = require('fs').readFileSync(__dirname + '/../extension/popup/media.js', 'utf8').replace(/main\(\);\s*$/, '');
const fileName = new Function(src + '; return fileName;')();
const name = (title, url, video = false) => fileName({ title, url, video });
assert.equal(name('Bài hát - Ca sĩ', 'https://a.b/63940f?authen=x.mp4'), 'Bài hát - Ca sĩ.mp3');
assert.equal(name('AC/DC: "Live"?', 'https://a.b/x.M4A?t=1'), 'AC DC Live.m4a');
assert.equal(name('clip', 'https://a.b/x', true), 'clip.mp4');
assert.equal(name('../..', 'https://a.b/x'), 'media.mp3');
console.log('ok');
