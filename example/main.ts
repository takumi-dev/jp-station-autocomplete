import { createSuggester, suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('たちかわ', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし');

// 検索候補から立川駅のIDを取得して別名を登録する。
const tachikawa = suggestions.find(s => s.name === '立川');
if (tachikawa) {
  const aliases = { [tachikawa.id]: ['集合場所'] };
  const suggest = createSuggester({ aliases });
  console.log(suggest('集合場所', { prefecture: '東京都' }));
}
