# local-gov-grant-tracker

補助金・助成金の公募情報を集約し、自社プロジェクトとのマッチ度を可視化するトラッカー。

## 📋 Overview

このツールは、地方自治体や省庁が公募する補助金・助成金情報を収集し、自社のプロジェクトプロフィールと照合して、マッチ度をスコアリング・可視化します。

**現在の実装レベル**: Phase 2 - Production-Ready Prototype
- ✅ 完全な垂直スライス実装（ProjectProfile CRUD）
- ✅ エンドツーエンドで動作するデモフロー
- ✅ Docker環境完備
- ✅ テストスイート実装
- ✅ Seed データによる即座のデモ体験

## 🛠️ Tech Stack

- **Backend**: Node.js + TypeScript
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Database**: Prisma + PostgreSQL
- **Validation**: Zod
- **Testing**: Vitest
- **Container**: Docker + Docker Compose
- **Scraper**: Cheerio

## 📊 Domain Model

### Core Entities

**Grant（補助金情報）**
- 補助金タイトル、発行機関、対象地域
- 締切日、詳細URL、カテゴリ
- スクレイプした生データ

**ProjectProfile（プロジェクトプロフィール）**
- プロジェクト名、説明、対象地域
- 予算規模、タグ（技術・分野キーワード）

**MatchScore（マッチングスコア）**
- 補助金とプロジェクトの組み合わせ
- 0-100点のスコア
- マッチング理由の詳細（地域・カテゴリ・予算・締切）

### Relationships

```
Grant 1 ──── ∞ MatchScore ∞ ──── 1 ProjectProfile
```

## 🚀 Getting Started

### Requirements

- Node.js 20+
- Docker & Docker Compose（推奨）
- PostgreSQL 16+（ローカル環境の場合）

### Option 1: Docker Compose（推奨）

最も簡単なセットアップ方法です。

```bash
# 1. リポジトリをクローン
git clone https://github.com/your-org/local-gov-grant-tracker.git
cd local-gov-grant-tracker

# 2. 環境変数を設定
cp .env.example .env

# 3. Docker Composeで起動（DB + App）
docker compose up -d

# 4. データベースのマイグレーション
docker compose exec app npx prisma migrate deploy

# 5. Seedデータを投入
docker compose exec app npm run db:seed

# 6. ブラウザで http://localhost:3000 を開く
```

### Option 2: ローカル開発環境

```bash
# 1. リポジトリをクローン
git clone https://github.com/your-org/local-gov-grant-tracker.git
cd local-gov-grant-tracker

# 2. 依存関係をインストール
npm install

# 3. PostgreSQLを起動（Docker Compose利用）
docker compose -f docker-compose.dev.yml up -d

# 4. 環境変数を設定
cp .env.example .env
# .env ファイルを編集:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/grant_tracker?schema=public"

# 5. Prismaクライアントを生成
npx prisma generate

# 6. データベースをマイグレーション
npm run db:migrate

# 7. Seedデータを投入
npm run db:seed

# 8. 開発サーバーを起動
npm run dev

# 9. ブラウザで http://localhost:3000 を開く
```

## 🎯 Example Flow（実装済み垂直スライス）

このプロジェクトでは、**ProjectProfile（プロジェクトプロフィール）**のエンドツーエンドフローが完全に実装されています。

### 1. プロジェクト一覧の表示

`/projects` にアクセスすると、登録済みプロジェクトの一覧が表示されます。

**API**: `GET /api/projects`
- すべてのプロジェクトを取得
- マッチング件数も含む
- バリデーション済み、型安全

### 2. 新規プロジェクトの作成

`/projects/new` から新しいプロジェクトを作成できます。

**API**: `POST /api/projects`
- Zodでリクエストバリデーション
- 必須フィールドチェック
- タグの正規化

**入力例**:
```json
{
  "name": "太陽光発電システム導入",
  "description": "公共施設への太陽光発電システム導入プロジェクト",
  "targetRegion": "全国",
  "budgetRange": "1億円〜3億円",
  "tags": ["環境", "再生可能エネルギー", "太陽光"]
}
```

### 3. プロジェクト詳細の取得

`/api/projects/[id]` でプロジェクトの詳細とマッチング結果を取得できます。

**API**: `GET /api/projects/[id]`
- プロジェクト詳細
- 上位10件のマッチング補助金
- エラーハンドリング（404など）

### 4. プロジェクトの編集

`/projects/[id]/edit` でプロジェクトを編集できます。

**API**: `PUT /api/projects/[id]`
- 部分更新に対応
- バリデーション実行
- Prismaエラーハンドリング

### 5. プロジェクトの削除

編集ページから削除も可能です。

**API**: `DELETE /api/projects/[id]`
- カスケード削除（MatchScoreも削除）
- 確認ダイアログ付き

### 6. マッチング結果の確認

`/matches` でプロジェクトごとのおすすめ補助金を確認できます。

マッチングアルゴリズム:
- **地域マッチング**（25点）: 対象地域の一致度
- **カテゴリ・タグマッチング**（40点）: キーワードの重複
- **予算規模マッチング**（20点）: 補助金額の適合性
- **締切日の緊急度**（15点）: 締切までの日数

## 📝 Available Scripts

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバー起動 (http://localhost:3000) |
| `npm run build` | プロダクションビルド |
| `npm run start` | プロダクションサーバー起動 |
| `npm run lint` | ESLint実行 |
| `npm test` | Vitestでテスト実行 |
| `npm run test:ui` | テストUIを表示 |
| `npm run db:migrate` | Prismaマイグレーション実行 |
| `npm run db:push` | スキーマをDBに直接反映（開発用） |
| `npm run db:seed` | Seedデータ投入 |
| `npm run db:studio` | Prisma Studio起動（DB管理GUI） |
| `npm run scrape` | サンプル補助金データ投入 |
| `npm run match` | マッチング処理実行 |

## 🧪 Testing

```bash
# すべてのテストを実行
npm test

# テストUIでインタラクティブに確認
npm run test:ui

# 特定のテストファイルを実行
npm test matcher.test.ts
```

**テストカバレッジ**:
- ✅ マッチングアルゴリズム（matcher.ts）
- ✅ バリデーションスキーマ（validations.ts）
- ⏳ APIルート（今後追加予定）

## 🌱 Demo Data

`npm run db:seed` を実行すると、以下のデモデータが投入されます:

**補助金**: 6件
- 地域再生可能エネルギー導入支援事業（環境省）
- 中小企業デジタル化促進補助金（経済産業省）
- 観光地域づくり推進事業（観光庁）
- 地域創生スタートアップ支援事業（内閣府）
- 農業ICT導入支援補助金（農林水産省）
- 地域公共交通活性化事業（国土交通省）

**プロジェクト**: 5件
- 太陽光発電システム導入プロジェクト
- 中小企業向けクラウドERP導入
- 京都観光デジタルガイドシステム
- 地域課題解決AIプラットフォーム
- スマート農業実証プロジェクト

**マッチングスコア**: 自動計算され、各プロジェクトに最適な補助金が紐付けられます。

## 🏗️ Project Structure

```
local-gov-grant-tracker/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   └── projects/      # ProjectProfile CRUD API
│   ├── grants/            # 補助金一覧ページ
│   ├── projects/          # プロジェクト管理ページ
│   │   ├── new/          # 新規作成
│   │   └── [id]/edit/    # 編集
│   ├── matches/           # マッチング結果ページ
│   └── layout.tsx         # ルートレイアウト
├── lib/
│   ├── prisma.ts          # Prismaクライアント
│   ├── validations.ts     # Zodバリデーションスキーマ
│   └── api-utils.ts       # API共通ユーティリティ
├── matching/
│   ├── matcher.ts         # マッチングアルゴリズム
│   └── matcher.test.ts    # マッチングテスト
├── prisma/
│   ├── schema.prisma      # データベーススキーマ
│   └── seed.ts            # Seedスクリプト
├── scripts/
│   ├── scrape-example.ts  # スクレイパーサンプル
│   └── run-matcher.ts     # マッチャー実行スクリプト
├── Dockerfile             # Docker設定
├── docker-compose.yml     # 本番用Compose設定
├── docker-compose.dev.yml # 開発用Compose設定
└── vitest.config.ts       # Vitest設定
```

## 🚀 Future Extensions

### 1. スクレイパーの実装

**現状**: `scripts/scrape-example.ts` はダミーHTMLから補助金データを生成。

**拡張案**:
- 実際の公募情報サイト（e-Govポータル、J-Grants、各自治体サイトなど）からスクレイピング
- Puppeteerによる動的コンテンツ対応
- GitHub Actions / cronによる定期実行
- 差分検知と新規補助金の通知

### 2. マッチングアルゴリズムの改善

**現状**: シンプルなキーワードマッチングとスコアリング

**拡張案**:
- OpenAI Embeddingsによる意味的類似度計算
- ユーザーフィードバック学習
- A/Bテストによるアルゴリズム最適化
- カスタム重み付け設定

### 3. 通知機能

- 新規マッチング補助金のメール/Slack通知
- 締切リマインダー
- Webhook連携

### 4. 認証・マルチテナント

- NextAuth.jsによる認証
- 組織単位でのプロジェクト管理
- 権限管理（閲覧者/編集者/管理者）

### 5. ダッシュボード強化

- グラフ・チャート表示
- 申請状況トラッキング
- 採択率の可視化

### 6. API公開

- REST API / GraphQLエンドポイント
- APIキー管理
- レート制限

## 📄 License

MIT

---

**Note**: このツールは補助金情報の収集を補助するものであり、申請の成否を保証するものではありません。実際の申請前には必ず公式情報を確認してください。
