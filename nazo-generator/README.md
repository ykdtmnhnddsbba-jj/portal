# 謎検の練習帳

謎を自動で作る練習用ページ。公開先は claude.ai の Artifact（自分用）: https://claude.ai/artifact/BTFYThbDRxHQ9idnEsA1gG
このフォルダはソースの控え。直したら Artifact に同じファイルを出し直す。

| ファイル | 中身 |
|---|---|
| data.js | 絵の名前、文のヒント、曜日などの並び、漢字の部品表、練習問題207問の分類 |
| dict.js | 言葉の辞書（JMdict と wordfreq から作成） |
| icons.js | イラスト（Fluent Emoji） |
| engine.js | 出題エンジン。36の型と4枚謎（仕掛け7種）。作る、解いて確かめる、答えが1つでなければ作り直す |
| genre.js | 謎検の公開ジャンル7回分と型の対応、出典 |
| links.js | 2026〜2027年の年末年始に公開された謎へのリンク77件。ほかのサイトでも使える形 |
| store.js | 記録の保存（claude.ai のデータベース。使えないときは端末） |
| app.js / style.css | 画面 |
| dev/t1.js | 全部の型を30問ずつ作る確認（`node dev/t1.js`、型の指定は `node dev/t1.js yaji,poly`） |
| dev/shot.js、dev/shot4.js、dev/dbt.js | 画面の動作確認（Playwright）。shot4 は4枚謎、dbt は保存 |
| dev/f4.js、dev/one.js、dev/sheet.js | 問題を並べて画像にする（目で確かめる用） |
| dev/card.js | 挑戦問題の画像を作る |

同じ型・難しさ・seed なら必ず同じ謎になる。4枚謎は番号（1〜99999）が同じなら同じ問題。engine.js を変えると、同じ番号でも中身が変わることがある。成績画面の「おかしい」報告は seed つきで保存される。

## ライセンス
- 辞書: JMdict (EDRDG) と wordfreq。CC BY-SA 4.0。dict.js も同じ条件。
- イラスト: Fluent Emoji (Microsoft)、MIT License。
- 謎検、SCRAP とは関係のない非公式のツール。
