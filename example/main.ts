import { suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('みたか', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし');

// Aliases are keyed by the ID from the current snapshot.
import { createSuggester, stations } from 'jp-station-autocomplete';
const mitaka = stations().find(s => s.name === '三鷹' && s.prefecture === '東京都');
if (mitaka) {
  const aliases = { [mitaka.id]: ['集合場所'] };
  const suggest = createSuggester({ aliases });
  console.log(suggest('集合場所', { prefecture: '東京都' }));
}
