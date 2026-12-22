# portal/lib

## techo-google.js（version 2）
全部の手帖（アニメ・ゲーム・映画ドラマ・本・ハムスター・謎解き・ライブ・おでかけ・P5X・やりたい・図書館）と月下図書室で共通の Google ログインと Drive 同期。

- `TechoGoogle.create({site, clientId})` → `{redirect, token, ensure, boot, note, failState, silentOk, message, fetch, find, read, write, syncFile}`
- トークンは localStorage `techo_gauth_tok`（{t,e,scope}）に1つだけ保存し、全手帖で共有する。
- **ログインの自動更新**: トークンは1時間で切れる決まり。残り10分を切ったら、見えない枠（iframe・`prompt=none`）で取り直す。画面は動かない。枠の中に戻ってきたページは、このファイルの先頭が結果を親に渡してすぐ止まる（手帖の本体は動かない）。
  - `ensure(force)`: 使えるトークンを用意する（だめなら false）。`force` は人が押したとき
  - `boot(linked, sync)`: 起動時に1回呼ぶ。同期し、開いている間（1分ごと・画面に戻ったとき・通信が戻ったとき）に見回って、残っている変更を送る
  - `note(状態)`: `setSync` の先頭で呼ぶ（off / need / ok / dirty / busy / bad）
  - `failState(e)`: 失敗時の表示。通信のせいなら `dirty`（あとで自動で送る）、それ以外は `need`
  - つないだアカウントは `techo_gauth_hint` に、この端末の中だけに置く（アカウントが2つ以上ある端末で必要）
  - 枠で取り直せないブラウザでは、開いた直後に画面ごとの無言ログインを試す（失敗したら半日は試さない）
- 続く条件: OAuth の公開ステータスが「本番環境」（2026-12-22 に変更ずみ。「テスト中」は許可が7日で切れる）、端末のブラウザが Google にログインしたまま、許可を取り消していないこと。
- 各手帖の state は `<site>_gauth_state`、サイレント認証の多重防止は `<site>_gauth_silent`。
- `read` は失敗すると例外を投げる（404 なら `e.forget=true`）。`syncFile` は読み込み失敗時に書き込まない。`fetch` は 401 のとき取り直して1回だけやり直す。
- このファイルを変えると全手帖に影響するので、変更後は全手帖で同期を確認すること。関数を足して手帖側も直すときは、読み込みの `?v=` を上げる。
