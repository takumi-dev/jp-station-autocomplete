# jp-station-autocomplete

駅名を途中まで入力すると候補を返します。漢字、かな、英字に対応し、検索フォームで選んだ駅のIDや座標を受け取れます。

乗換検索で「みたか」と入力したときの候補を作り、最初の駅名と都道府県を表示します。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。`/path/to/` は [日本語ガイド](../README.ja.md) の手順で作ったtgzファイルの保存先に置き換えてください。

```sh
npm init -y
npm pkg set type=module
npm install /path/to/jp-station-autocomplete-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
node main.ts
```

## English

Suggest Japanese stations from kanji, kana or Latin input and use the selected station ID or coordinates in a search form.

Build suggestions for みたか in a journey planner and print the first station and its prefecture.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24. Replace `/path/to/` with the directory containing the package built in the [installation guide](../README.md).
