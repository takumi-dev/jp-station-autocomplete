# jp-station-autocomplete

[English](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

駅名の入力補完のための TypeScript ライブラリです。オフライン対応、実行時の外部依存・APIキー不要です。

## 使い方

docs/index.html をブラウザで開くとそのまま試せます。ソースから使う場合は、このリポジトリで npm ci と npm pack を実行し、アプリ側で生成物をインストールしてください。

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

## 設定

漢字・かな・英字で検索します。boost で順位調整、contains で部分一致を追加できます。createSuggester は駅IDごとに別名を追加できます。mountAutocomplete は日本語変換中の選択を抑制します。

`Tokyo Station` や `JR三鷹駅` でも検索できます。標準の並び順では「広島駅」のように「駅」までが正式名の場合、完全一致を「広島」より上に表示します。通常の候補がないときは事業者名や路線名を含む駅名も照合します。

## データと精度

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

すべての読みやローマ字表記を網羅していません。画面の破棄時は destroy() を呼んでください。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
