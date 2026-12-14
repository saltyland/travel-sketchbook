# 番外編｜別のAIにしおりの改修を引き継ぐ

このページは、初めてこのリポジトリを開く人とAIのための作業ガイドです。ファイルのパスはすべてリポジトリのルートを基準にしています。

| したいこと | 最初に読む資料 |
| --- | --- |
| 旅行先や日程を変える | [質問の進め方](../AGENTS.md) → [旅行内容の編集ガイド](customize.md) |
| 機能を追加する、別の実装に差し替える | このページの「変更先の早見表」と「実例」 |
| データの流れや API の仕様を知る | [設計図と API](architecture.md) |

## 別のAIに渡す依頼文

リポジトリを開けるAIに、次の文と変更したい内容を渡してください。角括弧の中は書き換えて使えます。

> このリポジトリの AGENTS.md と docs/ai-guide.md を読み、現在のコードを確認してください。依頼は「[出発準備に、チェック済みの持ち物の数を表示したい]」です。[既存のチェック状態とオフライン保存] は維持してください。未確定の点だけを質問してください。変更するファイルと理由を短く説明してから実装し、関連するテストを追加・実行してください。最後に、変更点、テスト結果、未確認の点を教えてください。

## 変更先の早見表

まず、表示を変えるのか、計算規則を変えるのか、保存先を変えるのかを切り分けます。たとえば「精算のボタンを大きくする」なら CSS を、「端数を誰に割り当てるか」なら計算処理を確認します。

| 依頼 | 最初に開くファイル | 一緒に確認する箇所 |
| --- | --- | --- |
| 表紙やページめくりを変える | [design.js](../frontend/shared/design.js) と [intro.js](../frontend/shared/intro.js) | 表題は `titleInk`、見開きは `story`、めくる時刻は `turns`。外観は `leaves.css` |
| 予定を増やす、地図の開き方を変える | [guide.html](../guide.html) と [itinerary/index.js](../frontend/itinerary/index.js) | `.event` 内の元の地図リンクから、一覧の `.map-shortcut` が作られる。文字版は `taiwan.html` |
| 持ち物の動作を変える | [packing/index.js](../frontend/packing/index.js) | 旅程と準備は同じページ。項目は `guide.html` の `#prepare` |
| 航空券や宿の表示を変える | [bookings.html](../bookings.html) と [bookings/index.js](../frontend/bookings/index.js) | 券面の装飾は `leaves.css`。日付をまたぐときは到着日も確認 |
| 料理や検索候補を増やす | [phrases.html](../phrases.html) と [phrases/index.js](../frontend/phrases/index.js) | 検索語や関連候補はカードの並び順に依存。先頭36件を料理として扱う判定も確認。再生は [speech.js](../frontend/shared/speech.js) |
| 支出や精算の入力画面を変える | [settlement.html](../settlement.html) と [settlement/index.js](../frontend/settlement/index.js) | `settlement.css` と `leaves.css` の両方を確認。端末への保存は [storage.js](../frontend/settlement/storage.js) |
| 通貨、割り勘、入力の検証を変える | [domain/settlement.js](../domain/settlement.js) | 画面と API が共用する。人数・表示名・時差は [domain/trip.js](../domain/trip.js) |
| API を増やす | [backend/server.js](../backend/server.js) | [精算ルート](../backend/settlement/routes.js) を参考に `backend/<機能名>/routes.js` を作り、サーバーに登録 |
| 端末への一括保存や更新を変える | [shelf.js](../frontend/offline/shelf.js) と [winter-sw.js](../winter-sw.js) | 保存対象は [backend/assets.js](../backend/assets.js)。更新専用画面は `refresh.html` |

## ファイルを追加するときの判断

- **その画面だけで使う処理**は `frontend/<機能名>/` に置き、同じ機能の `index.js` から読み込みます。複数の画面で同じ処理を使う場合は `frontend/shared/` を検討します。
- **画面や通信から独立した計算・検証**は `domain/` に置きます。ここからは同じ `domain/` のコードだけを読み込みます。
- **サーバーで動く処理**は `backend/` に置きます。静的配信では POST API は動きません。通信が切れたときにも必要な情報は、取得方法と端末での読み込み方を決めてください。
- **新しい画面**は既存の HTML を参考に、ルートの HTML から `<script type="module" src="./frontend/機能名/index.js"></script>` で読み込みます。共通の表紙を使う場合は `frontend/shared/book.js` が参照するヘッダーやダイアログも残します。下部タブを増やすときは各ページの `.book-nav`、`guide.css` の6列指定、`design.js` のアイコン配列を一緒に見直します。
- **新しい素材**は水彩画なら `poetry-art/`、予定の絵なら `scene-art/`、音声なら `guide-audio/` に置きます。HTML・CSS・画像・音声は `backend/assets.js` の配信一覧に登録します。新しいファイル形式を使う場合は `backend/server.js` の MIME タイプも確認します。

`frontend/` と `domain/` 配下の JavaScript は自動で配信・保存の対象になります。個人情報、秘密鍵、サーバー専用の設定は置かないでください。機能間の読み込み規則は [tests/modules.test.js](../tests/modules.test.js) で確認できます。旅程から準備を読み込む関係は、同じページで動くため明示的に許可されています。

## 編集元と生成先

[prepare.mjs](../prepare.mjs) を実行すると次のファイルが更新されます。生成先を直接編集すると、次の生成で変更が消えます。

| 編集元 | 生成先 |
| --- | --- |
| `guide.html` | `index.html` |
| [backend/settlement/sample.js](../backend/settlement/sample.js) と `domain/trip.js` | `api/v1/settlement/sample.json` |
| `backend/assets.js` の配信対象と [offline-index.mjs](../offline-index.mjs) | `winter-sw.js` の先頭にある版番号とファイル一覧 |

`winter-sw.js` は一部だけが自動生成されます。キャッシュの動作を直す場合は `// end of generated index` より下を編集し、再生成します。

## 実例｜出発準備にチェック済みの数を表示する

以下は追加例です。現在のテンプレートには組み込んでいません。

**1. 表示場所を作る**

`guide.html` の `#prepare` 内で、見出しを囲む `</header>` の直後に置きます。

```html
<p id="packing-progress" role="status"></p>
```

**2. 準備画面で数える**

`frontend/packing/index.js` の末尾に追加します。既存の処理が端末からチェック状態を復元したあとに数えるので、進捗用の保存データは不要です。

```js
const section = document.querySelector('#prepare');
const progress = section?.querySelector('#packing-progress');
if (progress) {
  const updateProgress = () => {
    const boxes = [...section.querySelectorAll('article li input[type="checkbox"]')];
    const done = boxes.filter(box => box.checked).length;
    progress.textContent = `準備済み ${done} / ${boxes.length}`;
  };
  section.addEventListener('change', updateProgress);
  window.addEventListener('travelerchange', updateProgress);
  updateProgress();
}
```

**3. 再読み込み後も確認する**

[tests/trip.spec.js](../tests/trip.spec.js) の末尾に追加します。既存の `enter` を使い、新しいブラウザー環境でチェックを1つ入れます。

```js
test('packing progress survives reload', async ({page}) => {
  await enter(page);
  const boxes = page.locator('#prepare article li input[type="checkbox"]');
  const total = await boxes.count();
  const progress = page.locator('#packing-progress');
  await expect(progress).toHaveText(`準備済み 0 / ${total}`);
  await boxes.first().check();
  await expect(progress).toHaveText(`準備済み 1 / ${total}`);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(progress).toHaveText(`準備済み 1 / ${total}`);
});
```

## 検証と引き継ぎ

初回は Node.js 22 以降で `npm ci` と `npx playwright install chromium webkit` を実行します。

```sh
git status --short
node prepare.mjs
npm test
npm run e2e
```

上の例だけを先に試す場合は `npm run e2e -- --grep "packing progress"` を使えます。新しい単体テストを別ファイルに分けた場合は [package.json](../package.json) の `scripts.test` に追加します。

最後に生成物の差分を確認し、今回の変更分をコミットに含めます。`npm run check` は再生成後に作業ツリーとステージを比較するため、生成物に未ステージの変更があると失敗します。差分を消すために既存の作業を上書きしないでください。

次の担当者には、変更したファイル、保存データへの影響、オンライン・オフラインで確認したこと、未確認の点を残してください。
