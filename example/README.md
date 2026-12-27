# jp-station-autocomplete

駅名を途中まで入力すると候補を返します。漢字、かな、英字に対応し、検索フォームで選んだ駅のIDや座標を受け取れます。

乗換検索で「たちかわ」と入力したときの候補を作り、最初の駅名と都道府県を表示します。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。

```sh
npm init -y
npm pkg set type=module
npm install jp-station-autocomplete
node main.ts
```

## English

Suggest Japanese stations from kanji, kana or Latin input and use the selected station ID or coordinates in a search form.

Build suggestions for たちかわ in a journey planner and print the first station and its prefecture.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24.
