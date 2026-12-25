# jp-station-autocomplete

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

Suggest Japanese stations by name, kana or Latin spelling. TypeScript, offline, no runtime dependencies or API keys.

## Quick start

Open docs/index.html directly in a browser. For a local install, run npm ci and npm pack in the repository, then install the archive from your application.

```sh
npm install /path/to/jp-station-autocomplete-0.1.0.tgz
```

```ts
import { suggestStations } from 'jp-station-autocomplete';

console.log(suggestStations('ミタ', { prefecture: '東京都', limit: 5 }));

import { mountAutocomplete } from 'jp-station-autocomplete';
const widget = mountAutocomplete(document.body, { onSelect: console.log });
// On unmount: widget.destroy();
```

## Options

`suggestStations(text, { limit, contains, prefecture, line, operator, where, boost })` ranks exact and prefix matches. `createSuggester({ source, aliases })` reuses an index. `mountAutocomplete(host, { onSelect, format, label })` handles IME, arrows, Enter and Escape. Call `destroy()` on unmount.

Try `Tokyo Station` or `JR三鷹駅`. If a name includes 駅, the literal match ranks above its shorter form by default. If ordinary matching finds nothing, the suggester also checks a full name qualified by operator or line.

## Scope and accuracy

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Search uses recorded spellings. Script and width are normalized. Romanization systems vary and some readings are missing. You can add local spellings by station ID.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
