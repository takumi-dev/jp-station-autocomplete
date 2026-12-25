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
