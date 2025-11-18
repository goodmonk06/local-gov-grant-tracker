# local-gov-grant-tracker

補助金・助成金の公募情報を集約し、自社プロジェクトとのマッチ度を可視化するトラッカー。

## 📋 Overview

このツールは、地方自治体や省庁が公募する補助金・助成金情報を収集し、自社のプロジェクトプロフィールと照合して、マッチ度をスコアリング・可視化します。

**現在の実装レベル**: Phase 3 - Deep Domain & Extension-Ready Architecture
- ✅ 完全な垂直スライス実装（ProjectProfile CRUD、Application lifecycle）
- ✅ 拡張されたドメインモデル（8+ entities、マルチテナント対応）
- ✅ プラグイン可能なアダプターインターフェース（通知、スクレイパー、ストレージ）
- ✅ ドメインイベントシステム（pub/sub）
- ✅ 構造化ロギング & メトリクス収集
- ✅ テストファクトリとビルダーパターン
- ✅ Docker環境完備
- ✅ 充実したSeedデータによる即座のデモ体験

## 🛠️ Tech Stack

- **Backend**: Node.js + TypeScript
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Database**: Prisma + PostgreSQL
- **Validation**: Zod
- **Testing**: Vitest
- **Container**: Docker + Docker Compose
- **Scraper**: Cheerio

## 🏛️ Architecture

Phase 3では、拡張性と保守性を重視した設計パターンを採用しています。

### Adapter Pattern（アダプターパターン）

外部サービスとの統合を抽象化するため、以下のアダプターインターフェースを実装しています:

**INotificationAdapter** (`lib/adapters/notification.adapter.ts`)
- メール、Slack、Webhookなどの通知チャネルを抽象化
- `send()`, `sendBulk()`, `test()` メソッド
- 実装例: InMemoryNotificationAdapter, ConsoleNotificationAdapter
- グローバルレジストリで実行時に切り替え可能

**IScraperAdapter** (`lib/adapters/scraper.adapter.ts`)
- 複数の補助金データソースを統一的に扱う
- `scrape()`, `test()` メソッド
- BaseScraperAdapterで共通機能を提供
- ScraperRegistryで複数スクレイパーを管理

**IStorageAdapter** (`lib/adapters/storage.adapter.ts`)
- ファイル/ドキュメントストレージを抽象化
- `upload()`, `download()`, `delete()`, `getSignedUrl()` メソッド
- S3、GCS、ローカルストレージなど実装を切り替え可能

### Domain Events（ドメインイベント）

`lib/events/domain-events.ts` で Pub/Sub 型のイベントシステムを実装:

```typescript
// イベントの購読
eventBus.on(EventTypes.APPLICATION_CREATED, async (event) => {
  // 通知を送信、ログを記録、など
});

// イベントの発行
await eventBus.emit(EventTypes.APPLICATION_SUBMITTED, {
  applicationId: app.id,
  organizationId: app.organizationId
});
```

**主要イベント**:
- `PROJECT_CREATED`, `PROJECT_UPDATED`
- `GRANT_CREATED`, `GRANT_DEADLINE_APPROACHING`
- `APPLICATION_CREATED`, `APPLICATION_SUBMITTED`, `APPLICATION_STATUS_CHANGED`
- `MATCH_CREATED`, `HIGH_SCORE_MATCH_FOUND`
- `ALERT_TRIGGERED`, `ALERT_DELIVERED`

### Observability（可観測性）

**Structured Logging** (`lib/logger.ts`)
```typescript
logger.info('Application created', {
  applicationId: app.id,
  organizationId: app.organizationId
});

// コンテキスト付き子ロガー
const requestLogger = logger.child({ requestId: '...' });
```

**Metrics Collection** (`lib/metrics.ts`)
```typescript
// カウンター
metrics.incrementCounter(MetricNames.APPLICATIONS_CREATED);

// ゲージ
metrics.setGauge('db.pool_size', 10);

// ヒストグラム
metrics.recordHistogram(MetricNames.HTTP_DURATION, 123);

// 関数の実行時間測定
await metrics.time('db.query', async () => {...});
```

## 📊 Domain Model

Phase 3では、マルチテナント対応と補助金申請のライフサイクル管理を含む、包括的なドメインモデルを実装しています。

### Core Entities

**Organization（組織）**
- マルチテナント対応の基本単位
- 組織名、スラッグ、設定（JSON）
- メンバー管理（ADMIN、MEMBER、VIEWER）

**Grant（補助金情報）**
- 補助金タイトル、発行機関、対象地域
- ステータス（DRAFT、PUBLISHED、CLOSED、CANCELLED）
- 締切日、詳細URL、カテゴリ
- 補助金額範囲（minAmount、maxAmount）
- 資格要件、必要書類、タグ

**ProjectProfile（プロジェクトプロフィール）**
- 組織に紐づくプロジェクト
- プロジェクト名、説明、対象地域
- ステータス（PLANNING、ACTIVE、COMPLETED、ARCHIVED）
- 予算規模、開始日・終了日
- チームメンバー、目的・目標、タグ

**MatchScore（マッチングスコア）**
- 補助金とプロジェクトの組み合わせ
- 0-100点のスコア
- マッチング理由の詳細（地域・カテゴリ・予算・締切）
- 閲覧追跡、フィードバック機能

**GrantApplication（補助金申請）**
- 補助金への申請記録
- ステータス（DRAFT、SUBMITTED、UNDER_REVIEW、APPROVED、REJECTED）
- 申請タイトル、申請金額、承認金額
- 提出日、決定日
- 変更履歴（ApplicationHistory）

**Alert（アラート）**
- 組織ごとのカスタマイズ可能な通知設定
- タイプ（NEW_GRANT_MATCH、DEADLINE_REMINDER、HIGH_SCORE_MATCH、APPLICATION_STATUS_CHANGED、WEEKLY_DIGEST）
- フィルター条件、最小マッチスコア
- 配信チャネル、配信履歴

**SavedSearch（保存済み検索）**
- ユーザーが保存したフィルター条件
- 再利用可能な検索クエリ

**ActivityLog（活動ログ）**
- すべての重要アクションの監査証跡
- 組織、アクション、エンティティ種別、詳細

### Relationships

```
Organization 1 ────── ∞ OrganizationMember
     │
     ├──── ∞ ProjectProfile 1 ────── ∞ MatchScore ∞ ────── 1 Grant
     │                │
     │                └──── ∞ GrantApplication 1 ──── ∞ ApplicationHistory
     │                              │
     ├────────────────────────────────┘
     │
     ├──── ∞ Alert 1 ──── ∞ AlertDelivery
     │
     ├──── ∞ SavedSearch
     │
     └──── ∞ ActivityLog
```

### Key Enums

- **MemberRole**: ADMIN, MEMBER, VIEWER
- **GrantStatus**: DRAFT, PUBLISHED, CLOSED, CANCELLED
- **ProjectStatus**: PLANNING, ACTIVE, COMPLETED, ARCHIVED
- **ApplicationStatus**: DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED
- **AlertType**: NEW_GRANT_MATCH, DEADLINE_REMINDER, HIGH_SCORE_MATCH, APPLICATION_STATUS_CHANGED, WEEKLY_DIGEST
- **DeliveryStatus**: PENDING, SENT, FAILED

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

## 🎯 Example Flows（実装済み垂直スライス）

Phase 3では、2つの完全な垂直スライスを実装しています。

## Flow 1: ProjectProfile Management

**ProjectProfile（プロジェクトプロフィール）**のエンドツーエンドフローが完全に実装されています。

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

## Flow 2: Grant Application Lifecycle

**GrantApplication（補助金申請）**のライフサイクル管理フローが完全に実装されています。

### 1. 申請一覧の取得

**API**: `GET /api/applications`
```typescript
// クエリパラメータでフィルタリング
GET /api/applications?organizationId=xxx&status=SUBMITTED&limit=20

// レスポンス
{
  "applications": [...],
  "pagination": {
    "total": 45,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

### 2. 新規申請の作成

**API**: `POST /api/applications`
```typescript
// リクエストボディ
{
  "organizationId": "org_123",
  "projectId": "proj_456",
  "grantId": "grant_789",
  "proposalTitle": "太陽光発電システム導入計画書",
  "requestedAmount": 50000000
}

// 自動実行される処理:
// 1. データベースに申請を保存
// 2. ActivityLogに記録
// 3. APPLICATION_CREATEDイベントを発行
// 4. メトリクスをインクリメント
```

### 3. 申請詳細の取得

**API**: `GET /api/applications/[id]`
- 申請の詳細情報
- 関連する補助金、プロジェクト情報を含む
- 変更履歴（ApplicationHistory）

### 4. 申請ステータスの更新

**API**: `PUT /api/applications/[id]`
```typescript
// ステータス変更
{
  "status": "SUBMITTED",
  "submittedAt": "2024-01-15T10:00:00Z"
}

// 自動実行される処理:
// 1. ApplicationHistoryに変更を記録
// 2. APPLICATION_STATUS_CHANGEDイベントを発行
// 3. 承認時はAPPLICATION_APPROVEDイベントも発行
// 4. ActivityLogに記録
```

**申請ステータスフロー**:
```
DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED
                                  → REJECTED
```

### 5. 申請の削除

**API**: `DELETE /api/applications/[id]`
- カスケード削除でApplicationHistoryも削除
- ActivityLogに記録

## 🧪 Test Factories

テストデータの生成を簡単にするファクトリ関数を提供しています（`lib/test-factories.ts`）:

```typescript
import { buildOrganization, buildGrant, buildApplication, application } from '@/lib/test-factories';

// シンプルなファクトリ関数
const org = buildOrganization({ name: 'テスト組織' });
const grant = buildGrant({ title: 'テスト補助金' });

// ビルダーパターン（流暢なAPI）
const app = application()
  .forOrganization('org_123')
  .forProject('proj_456')
  .forGrant('grant_789')
  .submitted()
  .approved(30000000)
  .build();
```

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

## 🌱 Demo Data（Phase 3）

`npm run db:seed` を実行すると、以下の充実したデモデータが投入されます:

**組織（Organization）**: 3件
- グリーンエナジー株式会社（環境・エネルギー分野）
- デジタルソリューションズ株式会社（IT・DX支援）
- 地域創生コンサルティング株式会社（地域活性化）

各組織に複数のメンバー（ADMIN、MEMBER、VIEWER）が登録されます。

**補助金（Grant）**: 6件
- 地域再生可能エネルギー導入支援事業（環境省）- 補助額: 50M〜200M円
- 中小企業デジタル化促進補助金（経済産業省）- 補助額: 1M〜10M円
- 観光地域づくり推進事業（観光庁）- 補助額: 10M〜50M円
- 地域創生スタートアップ支援事業（内閣府）- 補助額: 5M〜30M円
- 農業ICT導入支援補助金（農林水産省）- 補助額: 3M〜15M円
- 地域公共交通活性化事業（国土交通省）- 補助額: 20M〜100M円

各補助金には、ステータス、資格要件、必要書類、タグが設定されています。

**プロジェクト（ProjectProfile）**: 3件
- 太陽光発電システム導入プロジェクト（組織1）
- 中小企業向けクラウドERP導入（組織2）
- 地域活性化コンサルティングプラットフォーム（組織3）

各プロジェクトには、ステータス、チームメンバー、目的・目標、開始日・終了日が設定されています。

**申請（GrantApplication）**: 3件
- 下書き状態（DRAFT）の申請
- 提出済み（SUBMITTED）の申請
- 承認済み（APPROVED）の申請（承認金額付き）

各申請には変更履歴（ApplicationHistory）も記録されます。

**アラート（Alert）**: 3件
- 新規マッチング通知（NEW_GRANT_MATCH）
- 締切リマインダー（DEADLINE_REMINDER）
- 高スコアマッチ通知（HIGH_SCORE_MATCH）

**その他**:
- 保存済み検索（SavedSearch）: 2件
- 活動ログ（ActivityLog）: すべてのアクションが記録
- マッチングスコア: 自動計算され、各プロジェクトに最適な補助金が紐付け

## 🏗️ Project Structure（Phase 3）

```
local-gov-grant-tracker/
├── app/                           # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── projects/             # ProjectProfile CRUD API
│   │   │   ├── route.ts         # GET (list), POST (create)
│   │   │   └── [id]/route.ts    # GET, PUT, DELETE
│   │   └── applications/         # GrantApplication CRUD API
│   │       ├── route.ts         # GET (list), POST (create)
│   │       └── [id]/route.ts    # GET, PUT, DELETE
│   ├── grants/                   # 補助金一覧ページ
│   ├── projects/                 # プロジェクト管理ページ
│   ├── matches/                  # マッチング結果ページ
│   └── layout.tsx                # ルートレイアウト
├── lib/
│   ├── prisma.ts                 # Prismaクライアント
│   ├── validations.ts            # Zodバリデーションスキーマ（拡張済み）
│   ├── api-utils.ts              # API共通ユーティリティ
│   ├── logger.ts                 # 構造化ロギング
│   ├── metrics.ts                # メトリクス収集
│   ├── test-factories.ts         # テストデータファクトリ
│   ├── adapters/                 # アダプターインターフェース
│   │   ├── notification.adapter.ts  # 通知アダプター
│   │   ├── scraper.adapter.ts      # スクレイパーアダプター
│   │   └── storage.adapter.ts      # ストレージアダプター
│   └── events/
│       └── domain-events.ts      # ドメインイベントシステム
├── matching/
│   ├── matcher.ts                # マッチングアルゴリズム
│   └── matcher.test.ts           # マッチングテスト
├── prisma/
│   ├── schema.prisma             # データベーススキーマ（Phase 3拡張）
│   ├── seed.ts                   # Phase 2 Seedスクリプト
│   └── seed-phase3.ts            # Phase 3 Seedスクリプト（使用中）
├── scripts/
│   ├── scrape-example.ts         # スクレイパーサンプル
│   └── run-matcher.ts            # マッチャー実行スクリプト
├── docs/
│   └── PHASE3_OVERVIEW.md        # Phase 3実装概要
├── Dockerfile                    # Docker設定
├── docker-compose.yml            # 本番用Compose設定
├── docker-compose.dev.yml        # 開発用Compose設定
└── vitest.config.ts              # Vitest設定
```

## 🔌 Extension & Integration

Phase 3のアダプターインターフェースを使って、外部サービスと簡単に統合できます。

### 通知アダプターの実装例

```typescript
import { INotificationAdapter, NotificationPayload } from '@/lib/adapters/notification.adapter';

class SendGridAdapter implements INotificationAdapter {
  async send(recipient: string, payload: NotificationPayload): Promise<void> {
    // SendGrid API呼び出し
    await sendgrid.send({
      to: recipient,
      subject: payload.subject,
      html: payload.body
    });
  }

  async sendBulk(recipients: string[], payload: NotificationPayload): Promise<void> {
    // バルク送信
  }

  async test(): Promise<boolean> {
    // 接続テスト
    return true;
  }
}

// アダプターを登録
import { setNotificationAdapter } from '@/lib/adapters/notification.adapter';
setNotificationAdapter(new SendGridAdapter());
```

### スクレイパーアダプターの実装例

```typescript
import { BaseScraperAdapter, ScrapedGrant } from '@/lib/adapters/scraper.adapter';

class EGovScraperAdapter extends BaseScraperAdapter {
  id = 'egov-scraper';
  name = 'e-Gov 補助金情報スクレイパー';

  async scrape(): Promise<ScrapedGrant[]> {
    const html = await this.fetchHtml('https://www.e-gov.go.jp/...');
    const $ = this.parseHtml(html);

    const grants: ScrapedGrant[] = [];
    $('.grant-item').each((i, el) => {
      grants.push({
        title: $(el).find('.title').text(),
        issuer: $(el).find('.issuer').text(),
        deadline: new Date($(el).find('.deadline').text()),
        detailUrl: $(el).find('a').attr('href')!,
        // ...
      });
    });

    return grants;
  }
}

// スクレイパーを登録
import { scraperRegistry } from '@/lib/adapters/scraper.adapter';
scraperRegistry.register(new EGovScraperAdapter());
```

### ドメインイベントハンドラーの追加例

```typescript
import { eventBus, EventTypes } from '@/lib/events/domain-events';

// 高スコアマッチが見つかったら通知を送信
eventBus.on(EventTypes.HIGH_SCORE_MATCH_FOUND, async (event) => {
  const { matchId, projectId, grantId, score } = event.data;

  // 通知を送信
  await notificationAdapter.send('admin@example.com', {
    subject: `高スコアマッチを発見！（スコア: ${score}）`,
    body: `プロジェクト ${projectId} に対して、スコア ${score} の補助金マッチングが見つかりました。`
  });
});

// 申請が承認されたらSlack通知
eventBus.on(EventTypes.APPLICATION_APPROVED, async (event) => {
  const { applicationId, organizationId, approvedAmount } = event.data;

  await slackNotify({
    channel: '#grants',
    text: `🎉 申請が承認されました！承認額: ¥${approvedAmount.toLocaleString()}`
  });
});
```

### ストレージアダプターの実装例

```typescript
import { IStorageAdapter, StorageFile } from '@/lib/adapters/storage.adapter';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

class S3StorageAdapter implements IStorageAdapter {
  private s3: S3Client;
  private bucket: string;

  async upload(key: string, data: Buffer | string, options?: any): Promise<StorageFile> {
    await this.s3.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: data,
      ContentType: options?.contentType
    }));

    return {
      key,
      url: `https://${this.bucket}.s3.amazonaws.com/${key}`,
      size: Buffer.byteLength(data),
      contentType: options?.contentType || 'application/octet-stream',
      uploadedAt: new Date()
    };
  }

  // download, delete, getSignedUrl の実装...
}
```

## 🚀 Future Extensions

Phase 3で多くの基盤が整いました。以下は今後の拡張案です。

### 1. スクレイパーの実装

**現状**: アダプターインターフェースは実装済み。`scripts/scrape-example.ts` はダミーデータを生成。

**次のステップ**:
- ✅ IScraperAdapterインターフェース（実装済み）
- ⏳ 実際の公募情報サイト（e-Govポータル、J-Grants）からのスクレイピング実装
- ⏳ Puppeteerによる動的コンテンツ対応
- ⏳ GitHub Actions / cronによる定期実行
- ⏳ 差分検知と新規補助金の通知（イベント連携済み）

### 2. 通知機能の実装

**現状**: 通知アダプターとアラートモデルは実装済み。

**次のステップ**:
- ✅ INotificationAdapterインターフェース（実装済み）
- ✅ Alertモデル、AlertDeliveryモデル（実装済み）
- ⏳ SendGrid / SES実装
- ⏳ Slack Webhook実装
- ⏳ アラート配信スケジューラー
- ⏳ ユーザー設定UIの実装

### 3. マッチングアルゴリズムの改善

**現状**: シンプルなキーワードマッチングとスコアリング。フィードバック機能はモデルに組み込み済み。

**次のステップ**:
- ✅ MatchScoreにフィードバック機能追加（実装済み）
- ⏳ OpenAI Embeddingsによる意味的類似度計算
- ⏳ ユーザーフィードバック学習アルゴリズム
- ⏳ A/Bテストによるアルゴリズム最適化
- ⏳ カスタム重み付け設定UI

### 4. 認証・マルチテナントUI

**現状**: マルチテナント対応のドメインモデルは完成。

**次のステップ**:
- ✅ Organizationモデル、OrganizationMemberモデル（実装済み）
- ✅ 権限管理（ADMIN/MEMBER/VIEWER）（実装済み）
- ⏳ NextAuth.jsによる認証実装
- ⏳ 組織切り替えUI
- ⏳ メンバー招待フロー

### 5. ダッシュボード・可視化

**現状**: メトリクス収集基盤は実装済み。

**次のステップ**:
- ✅ メトリクス収集システム（実装済み）
- ⏳ グラフ・チャート表示（Recharts / Chart.js）
- ⏳ 申請状況トラッキングダッシュボード
- ⏳ 採択率の可視化
- ⏳ 組織ごとのKPIダッシュボード

### 6. ストレージ統合

**現状**: ストレージアダプターインターフェースは実装済み。

**次のステップ**:
- ✅ IStorageAdapterインターフェース（実装済み）
- ⏳ S3 / GCS実装
- ⏳ ファイルアップロードUI
- ⏳ 申請書類の添付機能
- ⏳ 署名付きURL生成

### 7. API公開・統合

**次のステップ**:
- ⏳ GraphQLエンドポイント（Apollo Server）
- ⏳ APIキー管理
- ⏳ レート制限（Redis）
- ⏳ Webhook配信機能（イベント連携活用）

## 📄 License

MIT

---

**Note**: このツールは補助金情報の収集を補助するものであり、申請の成否を保証するものではありません。実際の申請前には必ず公式情報を確認してください。
