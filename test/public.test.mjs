import assert from 'node:assert/strict';
import test from 'node:test';
import * as a from '../dist/index.js';
test('kana, latin and full width', () => {
  for (const q of ['みたか', 'ミタカ', 'ﾐﾀｶ', 'MITAKA', '三鷹駅'])
    assert.equal(a.suggestStations(q)[0].name, '三鷹');
  assert.equal(a.suggestStations('Tōkyō')[0].name, '東京');
});
test('ranking and filters', () => {
  assert.equal(a.suggestStations('府中', { limit: 2 }).length, 2);
  assert.equal(
    a.suggestStations('府中', { prefecture: '徳島県' })[0].kana,
    'こう',
  );
  assert.deepEqual(a.suggestStations('   '), []);
  assert.throws(() => a.suggestStations('A', { limit: 0 }));
});
test('alias injection', () => {
  const s = a.stations()[0];
  const fn = a.createSuggester({
    source: [s],
    aliases: { [s.id]: ['custom'] },
  });
  assert.equal(fn('cus')[0].id, s.id);
});

test('custom scoring', () => {
  const q = a.suggestStations('府中', {
    boost: (s) => (s.prefecture === '広島県' ? 1000 : 0),
  });
  assert.equal(q[0].prefecture, '広島県');
  assert.ok(
    a
      .suggestStations('鷹', { contains: true, limit: 100 })
      .some((s) => s.name === '三鷹'),
  );
});

test('qualified station names respect filters and limits', () => {
  assert.equal(a.suggestStations('Ｔｏｋｙｏ Station ')[0].name, '東京');
  assert.equal(a.suggestStations('JR三鷹駅')[0].name, '三鷹');
  const matches = a.suggestStations('京王線 府中駅', { limit: 1 });
  assert.equal(matches.length, 1);
  assert.equal(matches[0].prefecture, '東京都');
  assert.deepEqual(a.suggestStations('JR三鷹駅', { prefecture: '大阪府' }), []);
});

test('literal station names take priority without hiding the shorter name', () => {
  const names = a.suggestStations('広島駅').map((s) => s.name);
  assert.equal(names[0], '広島駅');
  assert.ok(names.includes('広島'));
  assert.equal(a.suggestStations('ＪＲ難波')[0].name, 'JR難波');
  assert.deepEqual(a.suggestStations('駅'), []);
});

test('alias collisions respect region filters and normalized kana', () => {
  const source = a.stations().filter(s=>s.name==='府中');
  const aliases = Object.fromEntries(source.map(s=>[s.id,['まちの玄関']]));
  const suggest = a.createSuggester({source,aliases});
  assert.equal(suggest('ﾏﾁﾉ').length,4);
  assert.equal(suggest('まちの玄関駅',{prefecture:'東京都'})[0].prefecture,'東京都');
  assert.deepEqual(suggest('ﾏﾁﾉ',{prefecture:'大阪府'}),[]);
  const s = {...source[0],id:'toString'};
  assert.equal(a.createSuggester({source:[s]})(s.name)[0].id,s.id);
});
