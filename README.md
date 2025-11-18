# local-gov-grant-tracker

補助金・助成金の公募情報をクローリングし、自社案件とのマッチ度を可視化するトラッカー。

## 📋 概要

このツールは、地方自治体や省庁が公募する補助金・助成金情報を集約し、自社のプロジェクトプロフィールと照合して、マッチ度をスコアリング・可視化します。

**現在はダミーデータベースとして動作します。** 実運用に向けて、実際の公募情報サイトへの対応やマッチングアルゴリズムの改善が必要です。

## 🛠️ Tech Stack

- **Backend**: Node.js + TypeScript
- **Frontend**: Next.js 14 (App Router)
- **Database**: Prisma + PostgreSQL
- **Scraper**: Cheerio（HTML解析）

## 📦 セットアップ手順

### 1. 依存関係のインストール

```bash
npm install
```

### 2. データベースの設定

`.env` ファイルを作成し、PostgreSQL接続情報を設定します。

```bash
cp .env.example .env
```

`.env` の内容:

```
DATABASE_URL="postgresql://user:password@localhost:5432/grant_tracker?schema=public"
```

開発用にSQLiteを使う場合:

```
DATABASE_URL="file:./prisma/dev.db"
```

### 3. Prismaのセットアップとデータベース初期化

```bash
npx prisma generate
npx prisma db push
```

### 4. サンプル補助金データの投入

ダミーHTMLから補助金データを生成します。

```bash
npm run scrape
```

### 5. プロジェクトプロフィールの登録

開発サーバーを起動します。

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開き、以下の手順で進めます：

1. `/projects` ページでプロジェクトプロフィールを登録
2. 自社の事業内容、対象地域、予算規模、タグなどを入力

### 6. マッチング処理の実行

```bash
npm run match
```

### 7. マッチング結果の確認

`/matches` ページで、各プロジェクトにおすすめの補助金がランキング形式で表示されます。

## 🗂️ プロジェクト構造

```
local-gov-grant-tracker/
├── app/                    # Next.js App Router
│   ├── grants/            # 補助金一覧ページ
│   ├── projects/          # プロジェクト管理ページ
│   ├── matches/           # マッチング結果ページ
│   └── api/               # API Routes
├── prisma/
│   └── schema.prisma      # データベーススキーマ
├── scripts/
│   ├── scrape-example.ts  # スクレイパーサンプル
│   └── run-matcher.ts     # マッチャー実行スクリプト
├── matching/
│   └── matcher.ts         # マッチングロジック
└── lib/
    └── prisma.ts          # Prismaクライアント
```

## 📊 データモデル

### Grant（補助金情報）

- `title`: 補助金タイトル
- `issuer`: 発行機関（省庁・自治体名）
- `region`: 対象地域
- `deadline`: 締切日
- `url`: 詳細URL
- `category`: カテゴリ（環境、IT、地域活性化など）
- `rawText`: スクレイプした生データ

### ProjectProfile（プロジェクトプロフィール）

- `name`: プロジェクト名
- `description`: 説明
- `targetRegion`: 対象地域
- `budgetRange`: 予算規模
- `tags`: タグ（JSON配列）

### MatchScore（マッチングスコア）

- `grantId`: 補助金ID
- `projectId`: プロジェクトID
- `score`: マッチ度（0-100）
- `reasons`: マッチング理由（JSON配列）

## 🚀 実運用に向けた拡張ポイント

### 1. スクレイパーの実装

**現状**: `scripts/scrape-example.ts` はダミーHTMLから補助金データを生成。

**拡張方法**:
- 実際の公募情報サイト（e-Govポータル、J-Grants、各自治体サイトなど）からHTMLを取得
- Cheerioやpuppeteerを使ってリアルタイムでスクレイピング
- 定期実行（cron）で最新情報を自動更新

### 2. マッチングアルゴリズムの改善

**現状**: `matching/matcher.ts` はシンプルなキーワードマッチング。

**拡張方法**:
- 自然言語処理（NLP）を活用した意味的類似度の計算
- 機械学習モデルによるスコアリング
- ユーザーフィードバックを学習に反映

### 3. 通知機能の追加

- 新規補助金が登録されたら、マッチ度の高いプロジェクトにメール/Slack通知
- 締切が近づいた補助金のリマインダー

### 4. データ可視化の強化

- グラフやチャートによるマッチング傾向の可視化
- ダッシュボードでKPI表示（申請数、採択率など）

### 5. 認証・権限管理

- NextAuth.jsなどで認証機能を実装
- 組織内で複数ユーザーがプロジェクトを管理できるように

### 6. クローリング対象の拡充

- 省庁系: e-Gov、J-Grants、各省庁の公募ページ
- 自治体系: 東京都、大阪府、京都府など主要自治体
- 民間: 財団法人、企業の助成金プログラム

## 📝 スクリプトコマンド

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | プロダクションビルド |
| `npm run start` | プロダクションサーバー起動 |
| `npm run scrape` | サンプル補助金データ投入 |
| `npm run match` | マッチング処理実行 |
| `npm run db:push` | Prismaスキーマをデータベースに反映 |
| `npm run db:studio` | Prisma Studio起動（DB管理GUI） |

## 📄 ライセンス

MIT

---

**Note**: このツールは補助金情報の収集を補助するものであり、申請の成否を保証するものではありません。実際の申請前には必ず公式情報を確認してください。
