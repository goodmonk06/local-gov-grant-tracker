/**
 * Phase 3 Seed Script - Rich demo data with organizations, applications, alerts
 * Run with: npx tsx prisma/seed-phase3.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Phase 3 database seed...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.alertDelivery.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.savedSearch.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.applicationHistory.deleteMany();
  await prisma.grantApplication.deleteMany();
  await prisma.matchScore.deleteMany();
  await prisma.grant.deleteMany();
  await prisma.projectProfile.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();

  // Create Organizations
  console.log('🏢 Creating organizations...');
  const organizations = await Promise.all([
    prisma.organization.create({
      data: {
        name: 'グリーンエナジー株式会社',
        slug: 'green-energy-corp',
        description: '再生可能エネルギー事業を展開する企業',
        settings: { notifications: true },
        members: {
          create: [
            {
              userId: 'user1',
              email: 'yamada@green-energy.jp',
              role: 'ADMIN',
              permissions: [],
            },
            {
              userId: 'user2',
              email: 'tanaka@green-energy.jp',
              role: 'MEMBER',
              permissions: [],
            },
          ],
        },
      },
    }),
    prisma.organization.create({
      data: {
        name: 'テクノロジーソリューションズ合同会社',
        slug: 'tech-solutions-llc',
        description: '中小企業のDX支援を行うIT企業',
        settings: {},
        members: {
          create: [
            {
              userId: 'user3',
              email: 'sato@tech-solutions.jp',
              role: 'ADMIN',
              permissions: [],
            },
          ],
        },
      },
    }),
    prisma.organization.create({
      data: {
        name: '京都観光開発協会',
        slug: 'kyoto-tourism-dev',
        description: '京都の観光資源開発と地域活性化',
        settings: {},
        members: {
          create: [
            {
              userId: 'user4',
              email: 'suzuki@kyoto-tourism.jp',
              role: 'ADMIN',
              permissions: [],
            },
            {
              userId: 'user5',
              email: 'kobayashi@kyoto-tourism.jp',
              role: 'MEMBER',
              permissions: [],
            },
            {
              userId: 'user6',
              email: 'watanabe@kyoto-tourism.jp',
              role: 'VIEWER',
              permissions: [],
            },
          ],
        },
      },
    }),
  ]);

  console.log(`✅ Created ${organizations.length} organizations`);

  // Create enhanced grants with Phase 3 fields
  console.log('📋 Creating enhanced grants...');
  const grants = await Promise.all([
    prisma.grant.create({
      data: {
        title: '令和6年度 地域再生可能エネルギー導入支援事業',
        issuer: '環境省',
        region: '全国',
        category: '環境・エネルギー',
        deadline: new Date('2025-03-31'),
        url: 'https://example.go.jp/grant/renewable-energy-2024',
        rawText: '地方自治体や地域団体が行う再生可能エネルギー設備導入を支援します。',
        status: 'ACTIVE',
        fundingAmountMin: 10000000,
        fundingAmountMax: 300000000,
        eligibilityCriteria: '地方自治体、民間企業、NPO法人が対象。CO2削減効果が明確な事業。',
        requiredDocuments: ['事業計画書', '決算書', '環境影響評価書', 'CO2削減計画'],
        tags: ['環境', '再生可能エネルギー', '脱炭素', '太陽光', '風力'],
        contactInfo: { email: 'energy@env.go.jp', phone: '03-1234-5678' },
      },
    }),
    prisma.grant.create({
      data: {
        title: '中小企業デジタル化促進補助金',
        issuer: '経済産業省',
        region: '東京都',
        category: 'IT・DX',
        deadline: new Date('2025-06-30'),
        url: 'https://example.go.jp/grant/sme-digital-2024',
        rawText: '中小企業のDX推進、業務効率化のためのITツール導入費用を補助します。',
        status: 'ACTIVE',
        fundingAmountMin: 500000,
        fundingAmountMax: 4500000,
        eligibilityCriteria: '従業員50人以下の中小企業。IT投資計画が明確であること。',
        requiredDocuments: ['DX推進計画', '見積書', '決算書'],
        tags: ['IT', 'DX', 'クラウド', 'AI', '業務効率化'],
        contactInfo: { email: 'dx@meti.go.jp' },
      },
    }),
    prisma.grant.create({
      data: {
        title: '観光地域づくり推進事業',
        issuer: '観光庁',
        region: '京都府',
        category: '観光・地域活性化',
        deadline: new Date('2025-05-15'),
        url: 'https://example.go.jp/grant/tourism-kyoto-2024',
        rawText: '観光資源の発掘・磨き上げ、受入環境整備を支援します。',
        status: 'ACTIVE',
        fundingAmountMin: 5000000,
        fundingAmountMax: 50000000,
        eligibilityCriteria: '地域DMO、観光協会、地方自治体が対象。',
        requiredDocuments: ['観光振興計画', '事業収支計画', '地域連携体制図'],
        tags: ['観光', 'インバウンド', '多言語対応', 'バリアフリー'],
      },
    }),
    prisma.grant.create({
      data: {
        title: '農業ICT導入支援補助金',
        issuer: '農林水産省',
        region: '全国',
        category: '農業・IT',
        deadline: new Date('2025-07-31'),
        url: 'https://example.go.jp/grant/agri-ict-2024',
        rawText: 'スマート農業の推進を目的とし、IoTセンサー、ドローン等の導入を支援します。',
        status: 'ACTIVE',
        fundingAmountMin: 3000000,
        fundingAmountMax: 30000000,
        tags: ['農業', 'IoT', 'スマート農業', 'ドローン'],
      },
    }),
    prisma.grant.create({
      data: {
        title: '地域創生スタートアップ支援事業',
        issuer: '内閣府',
        region: '大阪府',
        category: 'スタートアップ・起業',
        deadline: new Date('2025-04-30'),
        url: 'https://example.go.jp/grant/startup-2024',
        rawText: '地域課題解決型のスタートアップ企業を支援します。',
        status: 'ACTIVE',
        fundingAmountMin: 5000000,
        fundingAmountMax: 10000000,
        tags: ['スタートアップ', '地域創生', 'イノベーション'],
      },
    }),
    prisma.grant.create({
      data: {
        title: '過去の補助金（終了）',
        issuer: '経済産業省',
        region: '全国',
        category: 'その他',
        deadline: new Date('2024-12-31'),
        url: 'https://example.go.jp/grant/closed-2024',
        rawText: 'すでに締切となった補助金',
        status: 'CLOSED',
        tags: ['終了'],
      },
    }),
  ]);

  console.log(`✅ Created ${grants.length} grants`);

  // Create Projects linked to organizations
  console.log('🎯 Creating projects...');
  const projects = await Promise.all([
    prisma.projectProfile.create({
      data: {
        organizationId: organizations[0].id,
        name: '太陽光発電システム導入プロジェクト',
        description: '公共施設への太陽光発電システム導入により、地域のCO2削減を実現',
        targetRegion: '全国',
        budgetRange: '1億円〜3億円',
        tags: ['環境', '再生可能エネルギー', '太陽光', '脱炭素'],
        status: 'ACTIVE',
        estimatedBudget: 150000000,
        startDate: new Date('2025-04-01'),
        endDate: new Date('2026-03-31'),
        teamMembers: [
          { name: '山田太郎', role: 'プロジェクトマネージャー', email: 'yamada@green-energy.jp' },
          { name: '田中花子', role: 'エンジニア', email: 'tanaka@green-energy.jp' },
        ],
        objectives: 'CO2排出量を年間50トン削減し、電気代を30%削減する',
        expectedOutcomes: '環境負荷低減と運営コスト削減の両立',
      },
    }),
    prisma.projectProfile.create({
      data: {
        organizationId: organizations[1].id,
        name: '中小企業向けクラウドERP導入',
        description: '製造業の中小企業を対象に、クラウドベースのERPシステムを導入',
        targetRegion: '東京都',
        budgetRange: '300万円〜500万円',
        tags: ['IT', 'DX', 'クラウド', 'ERP', '業務効率化'],
        status: 'PLANNING',
        estimatedBudget: 4000000,
        objectives: '業務プロセスの可視化と30%の効率化',
      },
    }),
    prisma.projectProfile.create({
      data: {
        organizationId: organizations[2].id,
        name: '京都観光デジタルガイドシステム',
        description: 'AR技術を活用したデジタル観光ガイドアプリを開発',
        targetRegion: '京都府',
        budgetRange: '3000万円〜5000万円',
        tags: ['観光', 'インバウンド', 'AR', '多言語', 'アプリ開発'],
        status: 'ACTIVE',
        estimatedBudget: 40000000,
        teamMembers: [
          { name: '鈴木一郎', role: 'ディレクター', email: 'suzuki@kyoto-tourism.jp' },
          { name: '小林美咲', role: 'デザイナー', email: 'kobayashi@kyoto-tourism.jp' },
        ],
      },
    }),
  ]);

  console.log(`✅ Created ${projects.length} projects`);

  // Run matching
  console.log('🎯 Running matching algorithm...');
  const { calculateAllMatches } = await import('../matching/matcher');
  const matches = await calculateAllMatches(grants, projects);

  for (const match of matches) {
    await prisma.matchScore.create({
      data: match,
    });
  }

  console.log(`✅ Created ${matches.length} match scores`);

  // Create Applications in various states
  console.log('📄 Creating grant applications...');
  const applications = await Promise.all([
    prisma.grantApplication.create({
      data: {
        organizationId: organizations[0].id,
        projectId: projects[0].id,
        grantId: grants[0].id,
        status: 'SUBMITTED',
        submittedAt: new Date('2025-01-15'),
        proposalTitle: '太陽光発電システム導入による脱炭素化推進',
        requestedAmount: 150000000,
        notes: '地域のCO2削減目標達成に貢献する重要プロジェクト',
      },
    }),
    prisma.grantApplication.create({
      data: {
        organizationId: organizations[1].id,
        projectId: projects[1].id,
        grantId: grants[1].id,
        status: 'DRAFT',
        proposalTitle: 'クラウドERPによる業務効率化',
        requestedAmount: 4000000,
      },
    }),
    prisma.grantApplication.create({
      data: {
        organizationId: organizations[2].id,
        projectId: projects[2].id,
        grantId: grants[2].id,
        status: 'APPROVED',
        submittedAt: new Date('2024-12-01'),
        decidedAt: new Date('2025-01-20'),
        proposalTitle: 'AR技術を活用した観光DX',
        requestedAmount: 40000000,
        approvedAmount: 35000000,
        conditions: '中間報告を6ヶ月後に提出すること',
      },
    }),
  ]);

  console.log(`✅ Created ${applications.length} applications`);

  // Create Alerts
  console.log('🔔 Creating alerts...');
  const alerts = await Promise.all([
    prisma.alert.create({
      data: {
        organizationId: organizations[0].id,
        name: '環境関連補助金の新規公募通知',
        description: '環境・エネルギー分野の新しい補助金が公募されたら通知',
        type: 'NEW_GRANT_MATCH',
        active: true,
        filters: { category: ['環境・エネルギー'], region: '全国' },
        minMatchScore: 70,
        channels: ['email'],
        recipients: ['yamada@green-energy.jp'],
      },
    }),
    prisma.alert.create({
      data: {
        organizationId: organizations[1].id,
        name: 'IT補助金締切リマインダー',
        description: 'IT関連補助金の締切7日前に通知',
        type: 'DEADLINE_REMINDER',
        active: true,
        filters: { category: ['IT・DX'] },
        daysBefore: 7,
        channels: ['email'],
        recipients: ['sato@tech-solutions.jp'],
      },
    }),
    prisma.alert.create({
      data: {
        organizationId: organizations[2].id,
        name: '高スコアマッチ通知',
        description: 'マッチ度85点以上の補助金を通知',
        type: 'HIGH_SCORE_MATCH',
        active: true,
        filters: {},
        minMatchScore: 85,
        channels: ['email'],
        recipients: ['suzuki@kyoto-tourism.jp', 'kobayashi@kyoto-tourism.jp'],
      },
    }),
  ]);

  console.log(`✅ Created ${alerts.length} alerts`);

  // Create SavedSearches
  console.log('💾 Creating saved searches...');
  await Promise.all([
    prisma.savedSearch.create({
      data: {
        organizationId: organizations[0].id,
        name: '環境・エネルギー補助金（全国）',
        description: '全国対象の環境・エネルギー分野補助金',
        filters: { category: '環境・エネルギー', region: '全国' },
        alertEnabled: true,
        createdBy: 'yamada@green-energy.jp',
      },
    }),
    prisma.savedSearch.create({
      data: {
        organizationId: organizations[1].id,
        name: '東京都内のDX補助金',
        description: '東京都が対象のDX推進補助金',
        filters: { category: 'IT・DX', region: '東京都' },
        alertEnabled: false,
        createdBy: 'sato@tech-solutions.jp',
      },
    }),
  ]);

  console.log(`✅ Created saved searches`);

  // Create Activity Logs
  console.log('📊 Creating activity logs...');
  await Promise.all([
    prisma.activityLog.create({
      data: {
        organizationId: organizations[0].id,
        action: 'project.created',
        entityType: 'Project',
        entityId: projects[0].id,
        actor: 'yamada@green-energy.jp',
        details: { projectName: projects[0].name },
      },
    }),
    prisma.activityLog.create({
      data: {
        organizationId: organizations[0].id,
        action: 'application.submitted',
        entityType: 'Application',
        entityId: applications[0].id,
        actor: 'yamada@green-energy.jp',
        applicationId: applications[0].id,
        details: { grantTitle: grants[0].title },
      },
    }),
  ]);

  console.log(`✅ Created activity logs`);

  // Summary
  console.log('\n📊 Seed Summary:');
  console.log(`   Organizations: ${organizations.length}`);
  console.log(`   Organization Members: ${organizations.reduce((sum, org) => sum + (org.members?.length || 0), 0)}`);
  console.log(`   Grants: ${grants.length}`);
  console.log(`   Projects: ${projects.length}`);
  console.log(`   Match Scores: ${matches.length}`);
  console.log(`   Applications: ${applications.length}`);
  console.log(`   Alerts: ${alerts.length}`);
  console.log('\n✨ Phase 3 seed completed successfully!');
  console.log('\n🔗 Demo Organizations:');
  organizations.forEach(org => {
    console.log(`   - ${org.name} (${org.slug})`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
