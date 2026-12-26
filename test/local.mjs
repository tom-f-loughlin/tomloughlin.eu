// Run: node test/local.mjs   Checks the sub page languages: nothing missing, no number or arrow lost in translation.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('../public/local.js', import.meta.url), 'utf8'), home = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const S = JSON.parse(src.match(/const S = (\{.*?\}), HI = /s)[1]), HI = JSON.parse(src.match(/HI = (\{.*?\}), HELLO/s)[1]);
const block = home.slice(home.indexOf('const L={en:[')), main = [...block.slice(0, block.indexOf(']};')).matchAll(/(?:\{|\n )(\w\w):\['([^']+)'/g)];
assert.deepEqual(Object.fromEntries(main.map(m => [m[1], m[2]])), HI, 'sub pages offer the same languages and greetings as the main page');
assert.deepEqual([...Object.keys(S), 'cs'].sort(), Object.keys(HI).sort(), 'every language has its texts (Czech lives in the old site)');
const digits = t => (t.replace(/(\d)[.,\u00a0\u202f ](\d{3})/g, '$1$2').match(/\d{2,}/g) || []).sort().join(); // figures of two digits or more: Japanese writes "one" as 1
for (const l in S) {
  assert.equal(S[l].length, S.en.length, l);
  S.en.forEach((en, i) => {
    const to = S[l][i]; assert.ok(to && to.trim() === to, `${l} ${i} is empty`);
    assert.equal(digits(to), digits(en), `${l} ${i}: a number changed: ${to}`);
    for (const mark of ['←', '↗']) assert.equal(to.includes(mark), en.includes(mark), `${l} ${i}: ${mark}`);
    if (l !== 'en' && en.length > 45) assert.notEqual(to, en, `${l} ${i} is still English`);
  });
}
assert.equal(new Set(S.en).size, S.en.length, 'no English text appears twice');
console.log(`All language checks pass: ${Object.keys(HI).length} languages, ${S.en.length} texts each`);
