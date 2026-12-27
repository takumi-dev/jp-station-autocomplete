# jp-station-autocomplete

Suggest Japanese stations from kanji, kana or Latin input and use the selected station ID or coordinates in a search form. Works offline in TypeScript without an API key.

[日本語](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## What you can build

- **Suggest departure stations.** Show candidates such as Tachikawa as soon as the user types たち, then submit the selected station ID.
- **Narrow a property search.** Limit station suggestions to the selected prefecture or railway line.
- **Support local aliases.** Map a familiar label such as “head office” to the station used by staff.

## Example · Pick Tachikawa as the starting station

Type たち and then たちかわ. Use the arrow keys and Enter to choose 立川.

Compare suggestions by line and reading as you type. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="駅名の入力候補 · jp-station-autocomplete">

## Quick start

Open [the demo](docs/index.html) in a browser to try it offline. npm installs `@takumi_dev/jp-station-data` automatically with this package.

```sh
npm install jp-station-autocomplete
```

Until npm publication, install the exact GitHub release archives together:

```sh
npm install https://github.com/takumi-dev/jp-station-data/releases/download/v0.2.0/takumi_dev-jp-station-data-0.2.0.tgz https://github.com/takumi-dev/jp-station-autocomplete/releases/download/v0.1.0/jp-station-autocomplete-0.1.0.tgz
```

Prepare suggestions for the departure field. Keep the station ID as the submitted value and show a readable label.

```ts
import { suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('たちかわ', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし'); // => 立川（東京都）
```

## Result structure

`suggestStations()` and the function returned by `createSuggester()` return a ranked `Station[]`. Blank input or no matches yield `[]`. Read the first ID with `suggestions[0]?.id`. The example builds `label` and `value` in application code.

Each `Station` has string fields `id`, `name` and `prefecture`, numeric latitude `lat` and longitude `lng` in degrees, and a `lines` array of `{ operator: string, name: string }` pairs. Missing `kana` and `roman` readings are `undefined`. The optional `prefectureMethod` is `'polygon'` for containment or `'nearest'` for a nearest-boundary estimate.

Here is the first suggestion as `suggestions.slice(0, 1)`.

```json
[
  {
    "id": "g:N02:003634:立川",
    "name": "立川",
    "lat": 35.697535,
    "lng": 139.414305,
    "lines": [
      {"operator": "東日本旅客鉄道", "name": "中央線"},
      {"operator": "東日本旅客鉄道", "name": "南武線"},
      {"operator": "東日本旅客鉄道", "name": "青梅線"}
    ],
    "prefecture": "東京都",
    "kana": "たちかわ",
    "roman": "Tachikawa",
    "prefectureMethod": "polygon"
  }
]
```

### Select a suggestion in the browser

`mountAutocomplete()` returns the `input` element, `close()` to hide suggestions and `destroy()` to remove the widget. The `onSelect` callback receives the chosen `Station`.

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

Use `includesStation(station, filter)` for a station and `matchesLine(line, filter)` for a single line. When both `operator` and `line` are specified, the same line must match both.

`normalizeName` normalizes full-width alphanumerics, lowercases Latin letters and converts katakana to hiragana. This example adds 最寄り as an alias for 立川. `limit` defaults to ten. In a browser use `widget.input` for the field and `widget.close()` to dismiss suggestions.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { createSuggester, suggestStations } from 'jp-station-autocomplete';

const [station] = suggestStations('立川', { prefecture: '東京都', limit: 1 });
if (!station) throw new Error('立川');
const suggest = createSuggester({ aliases: { [station.id]: ['最寄り'] } });
console.log(suggest('最寄り')[0]?.name); // => 立川
```

## Options

`suggestStations(text, { limit, contains, prefecture, line, operator, where, boost })` ranks exact and prefix matches. `createSuggester({ source, aliases })` reuses an index. `mountAutocomplete(host, { onSelect, format, label })` handles IME, arrows, Enter and Escape. Call `destroy()` on unmount.

Try `Tokyo Station` or `JR立川駅`. If a name includes 駅, the literal match ranks above its shorter form by default. If ordinary matching finds nothing, the suggester also checks a full name qualified by operator or line.

## Scope and accuracy

For the full station list, import `stations()` from `@takumi_dev/jp-station-data`. See the [jp-station-data usage example](https://github.com/takumi-dev/jp-station-data/blob/main/README.en.md#usage).

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Search uses recorded spellings. Script and width are normalized. Romanization systems vary and some readings are missing. You can add local spellings by station ID.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.

## Browser integration (CDN)

[Browser form example](https://takumi-dev.github.io/jp-station-autocomplete/embed.html): Type part of a station name and select a suggestion to populate a booking form. The fixed-version CDN ES module requires no npm install, API key or bundler. For local development, serve docs over HTTP and open embed.html?local=1.

```html
<script type="module">
  import { mountAutocomplete } from "https://cdn.jsdelivr.net/gh/takumi-dev/jp-station-autocomplete@v0.1.0/docs/browser.mjs";
  // See docs/embed.html for the complete form integration.
</script>
```
