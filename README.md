# ダークパターン・クエスト (Dark Pattern Quest)

架空の Web サービスを舞台に、ダークパターン（欺瞞的な UI）を見破ってクエストをクリアする体験アプリです。

教育目的のパロディです。実在の企業・サービスを模倣しません。決済や個人情報の送信はありません。

## 遊び方

ホームからクエストを選び、偽物の画面の中でゴールを達成します。クリアすると、次の結果画面が出ます。

- どこで引っかかったか
- そのパターンの名前（日本語と英語）
- 見抜き方の短い解説
- 所要時間と、引っかかった回数

結果は「X で共有」から、X の投稿画面（`https://x.com/intent/tweet`）を新しいタブで開いて渡せます。投稿文は、クエスト名・結果・所要時間・引っかかった回数・アプリの URL だけで、アプリから投稿 API は呼びません。進行状況はブラウザ内にだけ保存します。

## クエスト

いずれも架空のサービスです。実在のサービス名やロゴは使いません。パターンの定義・実例・見抜き方は [docs/patterns.md](docs/patterns.md)（40 項目）にあります。必須は「退会せよ」「リストのものだけ買い物をしろ」「メルマガに登録せずに会員登録しろ」の 3 つ、追加は「Cookie 同意で全部拒否せよ」「無料トライアルを自動更新なしで終えよ」の 2 つです。

### 必須

1. **退会せよ**（ヨナギ見放題）  
   動画の見放題プランを解約する。引き止め、確認羞恥、小さな解約リンクなど。
2. **リストのものだけ買い物をしろ**（ポッケ市場）  
   渡された買い物リストの商品だけを買う。勝手にカートへ入る商品、セット割・おすすめの誘導、事前にチェックされたオプション、隠れた手数料をかわす。決済はダミーで、送信しない。
3. **メルマガに登録せずに会員登録しろ**（アオバ手帳）  
   会員登録はするが、メルマガには登録しない。事前チェック、二重否定の同意文、外したチェックが戻る、目立たないオプトアウトを見抜く。入力欄はダミーで、送信しない。

### 追加（初期リリース）

4. **Cookie 同意で全部拒否せよ**（カエデ新聞）  
   同意バナーと詳細設定ですべて拒否する。事前チェックやひっかけ文など。
5. **無料トライアルを自動更新なしで終えよ**（スプラウトノート）  
   体験期間を、自動更新がかかる前に終える。隠れサブスクや解約しにくさなど。カード番号の入力欄は作らない。

## 技術と制約

- Next.js（App Router）と TypeScript。ホスティングは Vercel。
- データベースもログインもない。状態はクライアント側（必要なら `localStorage`）。
- [Vercel Analytics](https://vercel.com/docs/analytics) を入れてある（ルートレイアウトの `<Analytics />`。本番ビルドでだけ動き、独自のイベントは送らない）。
- 日本語のみ。文面は辞書（`src/i18n/`）に分けてあり、英語は同じ形の辞書を足せば対応できる（まだ未対応）。
- 決済情報・個人情報の入力欄は設けない。フォームはダミーで、サーバーに送信しない。
- 新規の有料サービスや API は使わない。

## 開発状況

共通の結果画面、X への共有（intent URL）、5 つのクエスト（必須 3・追加 2）、タイトル・説明・OGP・ファビコン、GitHub Actions の CI（`.github/workflows/ci.yml`）まで実装済みです。マージと本番公開は実装担当の範囲外です。

## 開発手順

パッケージマネージャは **pnpm** です（Node.js 20 以上。CI は Node.js 24 と、`package.json` の `packageManager` に書いた pnpm で動かしています）。

```bash
pnpm install
pnpm dev          # http://localhost:3000 で開発サーバーを起動
pnpm lint         # ESLint
pnpm typecheck    # 型チェック
pnpm test         # vitest（クエストの進行・結果データ・画面の通し）
pnpm build        # 本番ビルド
pnpm start        # ビルドしたものを起動
```

共有の投稿文と OGP に使うアプリの URL は、既定で本番の `https://dark-pattern-quest.vercel.app` です。別の URL にするときは、環境変数 `NEXT_PUBLIC_APP_URL` を設定します（秘密の値ではありません。コードの変更は不要です）。

CI（pull request と main への push）は、`pnpm install --frozen-lockfile`、lint、typecheck、test、build を実行します。秘密情報の設定やデプロイの手順は含みません。

### 構成

- `src/app/` ルート（ホーム `/`、クエスト `/quests/[slug]`）、アイコンと OGP 画像
- `src/lib/` クエストの定義（`quests.ts`）、共有の URL（`share.ts`）とアプリの URL（`site.ts`）、パターン一覧（`patterns.ts`）、進行（`run.ts`）、結果データ（`result.ts`）、クリア状況の保存（`progress.ts`）
- `src/components/` クエスト共通の枠（`QuestPlayer`）と結果画面（`ResultView`）
- `src/quests/<id>/` クエストごとの画面（`flow.ts` に画面とパターンの対応、`messages.ja.ts` に文言）
- `src/i18n/` 文言の辞書（いまは日本語のみ。英語は同じ形で足す）

### クエストを足すには

1. `src/quests/<id>/flow.ts` に、画面ごとに出会うパターン（`docs/patterns.md` の番号）を書く。
2. `src/quests/<id>/messages.ja.ts` と `src/i18n/ja.ts` に文言を足す。新しいパターンは `src/lib/patterns.ts` と `messages.patterns` にも足す。
3. 画面コンポーネントを作り、`src/quests/views.ts` に登録し、`src/lib/quests.ts` の `flow` を設定する。画面では `hit(パターン番号)` で引っかかりを数え、`finish(true | false)` で結果画面へ進む。任意の操作など「引っかからなかっただけでは見抜いたと言えない」パターンは、`flow.ts` の `explicit` に書き、見抜いた行動のときに `spot(パターン番号)` を呼ぶ（呼ばなければ結果は「出会った（判定なし）」）。会計のように終了の操作で引っかかる場合は、`finish` の第 2 引数で渡す。

クリア状況とベスト記録は、このブラウザの `localStorage`（キー `dpq:progress:v1`）にだけ保存します。

## 参考

パターンの呼び方と実例は [docs/patterns.md](docs/patterns.md) にまとめました。分類は [deceptive.design](https://www.deceptive.design/types) を軸に、OECD、FTC、EU、Mathur et al.（2019）、消費者庁・国民生活センターなどの資料を使っています。英語圏には退会や購読解除を題材にした体験ゲームがあり、日本語では体験型の「ダークパターン博物館」などがあります。本アプリはクエスト形式・スコア・共有に絞った最小構成です。既存作品の文面や画面は使いません。

## License

MIT License. Copyright (c) 2026 Uzu83.
