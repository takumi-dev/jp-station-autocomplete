# jp-station-autocomplete

駅名を途中まで入力すると候補を返します。漢字、かな、英字に対応し、検索フォームで選んだ駅のIDや座標を受け取れます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## 使用例　乗換検索で「みた」から三鷹駅を選ぶ

「みた」に「か」を加えると候補が絞られます。「ミタカ」や「Mitaka」でも検索できます。上下キーで候補を選び、Enterで確定します。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

入力途中の候補を、路線や読みと合わせて見比べます。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="駅名の入力候補 · jp-station-autocomplete">

## 使い方

[docs/index.html](docs/index.html) は単体で動きます。共通データ同梱のローカル検証版を使う場合は、本体の tgz だけで導入できます。通常版の配布ファイルを使う場合は次の2つを指定します。npm公開後は本体を指定すると共通データ `@takumi_dev/jp-station-data` も自動で入ります。

```sh
npm install /path/to/jp-station-autocomplete-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
```

出発駅の入力欄に表示する候補を作ります。駅名が同じでも区別できるよう、表示用の名前と送信用の駅IDを分けます。

```ts
import { suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('みたか', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし'); // => 三鷹（東京都）
```

ブラウザでは、選択した駅のIDをフォームの `stationId` に入れて送信できます。ページの読み込み後に実行してください。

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
// 画面を外すときに widget.destroy(); を呼びます。
```

## 駅に別名を付けて検索する

`stations()` は共通の駅一覧を返します。各駅には `id`、`name`、緯度・経度（`lat`、`lng`）、路線一覧（`lines`）があります。`kana` と `roman` は未収録の駅もあります。`prefectureMethod` は都道府県を区域内の位置から判定した場合が `polygon`、最寄りの区域から推定した場合が `nearest` です。

`includesStation(駅, 条件)` は駅全体、`matchesLine(路線, 条件)` は1路線を判定します。`operator` と `line` を両方指定すると、同じ路線で両方が一致する駅が対象です。

`normalizeName` は全角英数字を半角に、英字を小文字に、カタカナをひらがなにそろえます。下の例では三鷹駅を「最寄り」でも検索できます。`limit` の既定値は10件です。ブラウザでは `widget.input` で入力欄を参照でき、`widget.close()` で候補だけを閉じられます。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { createSuggester, stations } from 'jp-station-autocomplete';

const station = stations().find(s => s.name === '三鷹');
if (!station) throw new Error('三鷹');
const suggest = createSuggester({ aliases: { [station.id]: ['最寄り'] } });
console.log(suggest('最寄り')[0]?.name); // => 三鷹
```

## 設定

漢字・かな・英字で検索します。boost で順位調整、contains で部分一致を追加できます。createSuggester は駅IDごとに別名を追加できます。mountAutocomplete は日本語変換中の選択を抑制します。

`Tokyo Station` や `JR三鷹駅` でも検索できます。標準の並び順では「広島駅」のように「駅」までが正式名の場合、完全一致を「広島」より上に表示します。通常の候補がないときは事業者名や路線名を含む駅名も照合します。

`suggestStations` は完全一致と前方一致を優先し、`limit`、`prefecture`、`line`、`operator`、`where` を指定できます。`createSuggester({ source, aliases })` で索引を再利用します。画面では `onSelect`、`format`、`label` を指定でき、矢印・Enter・Escapeに対応します。画面を外す際は `destroy()` を呼びます。文字種や全半角を正規化しますが、ローマ字や読みの表記には揺れがあります。

## データと精度

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

すべての読みやローマ字表記を網羅していません。画面の破棄時は destroy() を呼んでください。

## 開発

初回公開前にソースからビルドする場合は、共通データのリポジトリで `npm pack` を実行し、生成したファイルを `npm cache add /path/to/takumi_dev-jp-station-data-0.1.0.tgz` で登録してから実行します。

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
