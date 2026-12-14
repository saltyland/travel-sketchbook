# しおりの設計

旅行ごとに画面やデータを交換できるよう、各機能を独立したモジュールに分けています。Node.js サーバーは1プロセスで動きます。静的配信にも対応し、旅行中の操作にサーバーへの常時接続は必要ありません。

```mermaid
flowchart TD
  Pages["各ページの HTML"] --> UI["frontend の機能別モジュール"]
  UI --> Shared["shared / 表紙・音声・読者選択"]
  UI --> Cache["offline / 保存と更新"]
  UI --> Wallet["settlement / 精算画面"]
  Wallet --> Local["storage.js / 端末の記録"]
  Wallet --> Domain["domain / 金額計算・検証"]
  Wallet --> Sample["sample.js / サンプル取得"]
  Sample --> JSON["GET /api/v1/settlement/sample.json"]
  JSON --> Static["静的配信時は生成済み JSON"]
  JSON --> API["Node.js で配信時は backend/settlement"]
  Preview["POST /api/v1/settlement/preview"] --> API
  API --> Domain
```

機能を追加する手順は [番外編の実装例](ai-guide.md) で確認できます。

## 変更する場所

| 目的 | 編集するファイル | 変更時に守ること |
| --- | --- | --- |
| 旅程を差し替える | `guide.html` と `frontend/itinerary/` | 日ごとのリンク、予定の詳細、地図の対応を保つ。持ち物は `frontend/packing/` に分離。 |
| 予約の券面を変える | `bookings.html` と `frontend/bookings/` | 他のタブを読み込まず、予約だけで開けること。 |
| 検索や読み上げを変える | `frontend/phrases/` と `frontend/shared/speech.js` | 検索結果のカードも元の音声を再生できること。 |
| 人数や時差を変える | `domain/trip.js` | メンバー ID と支出の支払者が一致すること。日付の表示と画面の人数も確認。 |
| 通貨や端数処理を変える | `domain/settlement.js` | 金額は通貨の最小単位の整数。日本円の1200は1,200円、台湾ドルの1200は12台湾ドル。 |
| 保存先を変える | `frontend/settlement/storage.js` | 読み込み、書き込み、別タブからの更新通知を実装。非同期の保存先に変える場合は画面側の待機処理や競合解決も必要。 |
| デモの支出を変える | `backend/settlement/sample.js` | 架空データだけを使い、`node prepare.mjs` で静的版を再生成。 |

## API を使う

`npm start` で起動し、別のターミナルから次のコマンドを実行すると、デモの精算案を確認できます。

```sh
curl -H "Content-Type: application/json" --data-binary "@api/v1/settlement/sample.json" http://127.0.0.1:8080/api/v1/settlement/preview
```

サーバーはリクエストごとに通貨別の合計と精算案を返し、受け取った記録は保存しません。画面で入力した支出はブラウザー内で計算します。外部に公開する場合は、静的ファイルの配信範囲を確認してください。アカウント管理や共有データベースは含みません。

## 変更を検証する

- `npm run check` は地図、日別リンク、音声ファイルなどを確認し、再生成したファイルに未反映の変更があると失敗します。
- `npm test` は精算、API、モジュール間の依存関係を確認します。計算部分には画面やサーバーの実装を読み込ませません。
- `npm run e2e` はローカルの専用サーバーを起動します。表紙、地図、持ち物、発音、精算、オフライン保存を Chromium と WebKit で確認します。デモの行き先や金額を変えたらテストの期待値も合わせてください。
- GitHub Actions では push とプルリクエストで実行し、失敗したブラウザーのレポートを7日間保存します。手動でも Actions の CI から実行できます。
