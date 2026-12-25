// Run: node tests/clean-url.test.mjs
import assert from 'node:assert';
import { cleanUrl } from '../extension/popup/clean-url.js';
assert.equal(cleanUrl('https://a.b/x?utm_source=fb&id=5&fbclid=z&utm_medium=m#top'), 'https://a.b/x?id=5#top');
assert.equal(cleanUrl('https://a.b/x?fbclid=z'), 'https://a.b/x');
assert.equal(cleanUrl('https://a.b/x?q=a%20b&page=2'), 'https://a.b/x?q=a%20b&page=2');
console.log('ok');
