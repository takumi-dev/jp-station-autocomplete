# jp-station-autocomplete

駅名を途中まで入力すると候補を返します。漢字、かな、英字に対応し、検索フォームで選んだ駅のIDや座標を受け取れます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.en.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## こんな使い方ができます

- **乗換検索の入力を補う**　「たち」と入力した時点で立川などの候補を表示し、選んだ駅のIDを検索に使えます。
- **物件検索で駅の候補を絞る**　路線や都道府県を指定し、その条件に合う駅だけを入力候補に表示できます。
- **社内の呼び名で探す**　「本社最寄り」などの別名を登録して、目的の駅を候補に出せます。

## 使用例　乗換検索で「たち」から立川駅を選ぶ

「たち」に「かわ」を加えると候補が絞られます。「タチカワ」や「Tachikawa」でも検索できます。上下キーで候補を選び、Enterで確定します。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

入力途中の候補を、路線や読みと合わせて見比べます。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="駅名の入力候補 · jp-station-autocomplete">

## 使い方

[docs/index.html](docs/index.html) はブラウザで開くだけで試せます。アプリに導入すると、共通データ `@takumi_dev/jp-station-data` も自動でインストールされます。

```sh
npm install jp-station-autocomplete
```

npm未公開の間は[GitHub Releases](https://github.com/takumi-dev/jp-station-autocomplete/releases/tag/v0.1.0)の配布物を使用できます。共通データv0.2.0も同じコマンドで指定します。

```sh
npm install https://github.com/takumi-dev/jp-station-data/releases/download/v0.2.0/takumi_dev-jp-station-data-0.2.0.tgz https://github.com/takumi-dev/jp-station-autocomplete/releases/download/v0.1.0/jp-station-autocomplete-0.1.0.tgz
```

出発駅の入力欄に表示する候補を作ります。駅名が同じでも区別できるよう、表示用の名前と送信用の駅IDを分けます。

```ts
import { suggestStations } from 'jp-station-autocomplete';

const suggestions = suggestStations('たちかわ', { prefecture: '東京都', limit: 5 });
const choices = suggestions.map(s => ({ value: s.id, label: s.name + '（' + s.prefecture + '）' }));
console.log(choices[0]?.label ?? '該当なし'); // => 立川（東京都）
```

## 結果のデータ構造

`suggestStations()` と `createSuggester()` で作った関数は、候補を優先順に並べた `Station[]` を返します。空入力や該当なしでは `[]` です。上の例では、先頭候補の駅IDが `suggestions[0]?.id` です。表示用の `label` と `value` はアプリ側で作っています。

駅1件は `Station` です。`id`（駅ID）、`name`（駅名）、`prefecture`（推定都道府県）は文字列、`lat`（緯度）と `lng`（経度）は度単位の数値です。`lines` は `{ operator: string, name: string }` の配列で、各要素に事業者名と路線名が入ります。`kana` と `roman` は未収録なら `undefined` です。`prefectureMethod` は区域内判定なら `'polygon'`、最も近い境界からの推定なら `'nearest'` です。

上の例の先頭候補だけを残した `suggestions.slice(0, 1)` です。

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

### 入力欄で候補を選ぶ

`mountAutocomplete()` は入力欄 `input` と、候補を閉じる `close()`、部品を取り外す `destroy()` を返します。`onSelect` には選択した `Station` が渡されます。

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

`includesStation(駅, 条件)` は駅全体、`matchesLine(路線, 条件)` は1路線を判定します。`operator` と `line` を両方指定すると、同じ路線で両方が一致する駅が対象です。

`normalizeName` は全角英数字を半角に、英字を小文字に、カタカナをひらがなにそろえます。下の例では立川駅を「最寄り」でも検索できます。`limit` の既定値は10件です。ブラウザでは `widget.input` で入力欄を参照でき、`widget.close()` で候補だけを閉じられます。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { createSuggester, suggestStations } from 'jp-station-autocomplete';

const [station] = suggestStations('立川', { prefecture: '東京都', limit: 1 });
if (!station) throw new Error('立川');
const suggest = createSuggester({ aliases: { [station.id]: ['最寄り'] } });
console.log(suggest('最寄り')[0]?.name); // => 立川
```

## 設定

漢字・かな・英字で検索します。boost で順位調整、contains で部分一致を追加できます。createSuggester は駅IDごとに別名を追加できます。mountAutocomplete は日本語変換中の選択を抑制します。

`Tokyo Station` や `JR立川駅` でも検索できます。標準の並び順では「広島駅」のように「駅」までが正式名の場合、完全一致を「広島」より上に表示します。通常の候補がないときは事業者名や路線名を含む駅名も照合します。

`suggestStations` は完全一致と前方一致を優先し、`limit`、`prefecture`、`line`、`operator`、`where` を指定できます。`createSuggester({ source, aliases })` で索引を再利用します。画面では `onSelect`、`format`、`label` を指定でき、矢印・Enter・Escapeに対応します。画面を外す際は `destroy()` を呼びます。文字種や全半角を正規化しますが、ローマ字や読みの表記には揺れがあります。

## データと精度

全国の駅一覧を直接取得するには、[jp-station-data の使い方（`stations()`）](https://github.com/takumi-dev/jp-station-data#使い方)をご覧ください。この関数は `@takumi_dev/jp-station-data` からインポートします。

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

すべての読みやローマ字表記を網羅していません。画面の破棄時は destroy() を呼んでください。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。

## ブラウザ組み込み例（CDN）

[予約フォームの最寄り駅入力](https://takumi-dev.github.io/jp-station-autocomplete/embed.html) のサンプルは、選択した駅名・駅ID・路線を実際のフォームに反映します。ES Modules対応ブラウザでバージョン固定のCDNから直接読み込めます。npmやバンドラーは不要です。公開前のローカル確認では、docsをHTTPサーバーで配信し、embed.html?local=1 を開きます。

```html
<script type="module">
  import { mountAutocomplete } from "https://cdn.jsdelivr.net/gh/takumi-dev/jp-station-autocomplete@v0.1.0/docs/browser.mjs";
  // See docs/embed.html for the complete form integration.
</script>
```
