# jp-station-autocomplete

Suggest Japanese stations from kanji, kana or Latin input and use the selected station ID or coordinates in a search form. Works offline in TypeScript without an API key.

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## Example · Pick Mitaka as the starting station

Type みた and then みたか. Use the arrow keys and Enter to choose 三鷹.

Compare suggestions by line and reading as you type. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="駅名の入力候補 · jp-station-autocomplete">

## Quick start

The standalone HTML demo works offline. A standalone preview archive includes the data. For a regular local build, pass both tarballs as shown below. After publication npm resolves `@takumi_dev/jp-station-data` automatically.

```sh
npm install /path/to/jp-station-autocomplete-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
```

Prepare suggestions for the departure field. Keep the station ID as the submitted value and show a readable label.

```ts
import { suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('みたか', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし'); // => 三鷹（東京都）
```

After the browser page loads, create a form that submits the selected ID as `stationId`.

```ts
import { mountAutocomplete } from 'jp-station-autocomplete';
const form = document.createElement('form');
const selected = document.createElement('input');
selected.type = 'hidden';
selected.name = 'stationId';
form.append(selected);
document.body.append(form);
const widget = mountAutocomplete(form, {
  label: '出発駅',
  onSelect: station => { selected.value = station.id; },
});
widget.input.addEventListener('input', () => { selected.value = ''; });
// On unmount: widget.destroy();
```

## Add a station alias

`stations()` returns the bundled stations. Each has an `id`, `name`, `lat`, `lng` and `lines`. `kana` and `roman` are optional. `prefectureMethod` distinguishes polygon containment (`polygon`) from nearest-area assignment (`nearest`).

Use `includesStation(station, filter)` for a station and `matchesLine(line, filter)` for a single line. When both `operator` and `line` are specified, the same line must match both.

`normalizeName` normalizes full-width alphanumerics, lowercases Latin letters and converts katakana to hiragana. This example adds 最寄り as an alias for 三鷹. `limit` defaults to ten. In a browser use `widget.input` for the field and `widget.close()` to dismiss suggestions.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { createSuggester, stations } from 'jp-station-autocomplete';

const station = stations().find(s => s.name === '三鷹');
if (!station) throw new Error('三鷹');
const suggest = createSuggester({ aliases: { [station.id]: ['最寄り'] } });
console.log(suggest('最寄り')[0]?.name); // => 三鷹
```

## Options

`suggestStations(text, { limit, contains, prefecture, line, operator, where, boost })` ranks exact and prefix matches. `createSuggester({ source, aliases })` reuses an index. `mountAutocomplete(host, { onSelect, format, label })` handles IME, arrows, Enter and Escape. Call `destroy()` on unmount.

Try `Tokyo Station` or `JR三鷹駅`. If a name includes 駅, the literal match ranks above its shorter form by default. If ordinary matching finds nothing, the suggester also checks a full name qualified by operator or line.

## Scope and accuracy

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Search uses recorded spellings. Script and width are normalized. Romanization systems vary and some readings are missing. You can add local spellings by station ID.

## Development

Before the initial release, run `npm pack` in the data repository and seed the npm cache with `npm cache add /path/to/takumi_dev-jp-station-data-0.1.0.tgz` before running the following commands.

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
