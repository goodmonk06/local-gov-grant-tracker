/**
 * Seed script for development and demo purposes
 * Run with: npm run db:seed
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.matchScore.deleteMany();
  await prisma.grant.deleteMany();
  await prisma.projectProfile.deleteMany();

  // Seed Grants
  console.log('📋 Seeding grants...');
  const grants = await Promise.all([
    prisma.grant.create({
      data: {
        title: '令和6年度 地域再生可能エネルギー導入支援事業',
        issuer: '環境省',
        region: '全国',
        category: '環境・エネルギー',
        deadline: new Date('2025-03-31'),
        url: 'https://example.go.jp/grant/renewable-energy-2024',
        rawText:
          '地方自治体や地域団体が行う再生可能エネルギー設備導入を支援します。太陽光、風力、バイオマス、地熱など幅広い分野が対象です。補助率は事業費の1/2以内、上限3億円です。',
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
        rawText:
          '中小企業のDX推進、業務効率化のためのITツール導入費用を補助します。クラウドサービス、AIツール、業務システムなどが対象となります。補助率2/3、上限450万円です。',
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
        rawText:
          '観光資源の発掘・磨き上げ、受入環境整備を支援します。インバウンド対応、多言語化、バリアフリー化、デジタルコンテンツ作成などが対象です。補助率1/2、上限5000万円です。',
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
        rawText:
          '地域課題解決型のスタートアップ企業を支援します。製品開発、実証実験、人材育成などの経費を補助します。補助率2/3、上限1000万円です。',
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
        rawText:
          'スマート農業の推進を目的とし、IoTセンサー、ドローン、自動運転トラクターなどの導入を支援します。補助率1/2、上限3000万円です。',
      },
    }),
    prisma.grant.create({
      data: {
        title: '地域公共交通活性化事業',
        issuer: '国土交通省',
        region: '福岡県',
        category: '交通・地域活性化',
        deadline: new Date('2025-08-31'),
        url: 'https://example.go.jp/grant/transportation-2024',
        rawText:
          '地域公共交通の維持・活性化を図るため、バス・鉄道などの運行支援、MaaS導入、デマンド交通の実証実験などを支援します。補助率1/2、上限2億円です。',
      },
    }),
  ]);

  console.log(`✅ Created ${grants.length} grants`);

  // Seed Project Profiles
  console.log('🎯 Seeding project profiles...');
  const projects = await Promise.all([
    prisma.projectProfile.create({
      data: {
        name: '太陽光発電システム導入プロジェクト',
        description:
          '公共施設への太陽光発電システム導入により、地域のCO2削減と電気代削減を実現します。蓄電池も併せて導入し、災害時の電源確保も目指します。',
        targetRegion: '全国',
        budgetRange: '1億円〜3億円',
        tags: ['環境', '再生可能エネルギー', '太陽光', '脱炭素'],
      },
    }),
    prisma.projectProfile.create({
      data: {
        name: '中小企業向けクラウドERP導入',
        description:
          '製造業の中小企業を対象に、クラウドベースのERPシステムを導入し、業務効率化とデータドリブン経営を実現します。',
        targetRegion: '東京都',
        budgetRange: '300万円〜500万円',
        tags: ['IT', 'DX', 'クラウド', 'ERP', '業務効率化'],
      },
    }),
    prisma.projectProfile.create({
      data: {
        name: '京都観光デジタルガイドシステム',
        description:
          '外国人観光客向けに、AR技術を活用したデジタル観光ガイドアプリを開発します。多言語対応、音声ガイド、バリアフリー情報提供機能を実装します。',
        targetRegion: '京都府',
        budgetRange: '3000万円〜5000万円',
        tags: ['観光', 'インバウンド', 'AR', '多言語', 'アプリ開発'],
      },
    }),
    prisma.projectProfile.create({
      data: {
        name: '地域課題解決AIプラットフォーム',
        description:
          '地域の社会課題をAI技術で解決するプラットフォームを開発します。交通、医療、防災など多分野での活用を想定しています。',
        targetRegion: '大阪府',
        budgetRange: '800万円〜1200万円',
        tags: ['AI', 'スタートアップ', '地域課題', 'プラットフォーム'],
      },
    }),
    prisma.projectProfile.create({
      data: {
        name: 'スマート農業実証プロジェクト',
        description:
          'IoTセンサーとAIを活用した農業管理システムを導入し、収穫量向上と労働時間削減を実現します。温度、湿度、土壌データを自動収集・分析します。',
        targetRegion: '全国',
        budgetRange: '2000万円〜3000万円',
        tags: ['農業', 'IoT', 'AI', 'スマート農業', 'データ分析'],
      },
    }),
  ]);

  console.log(`✅ Created ${projects.length} project profiles`);

  // Run matching
  console.log('🎯 Running matching algorithm...');
  const { calculateAllMatches } = await import('../matching/matcher');
  const allGrants = await prisma.grant.findMany();
  const allProjects = await prisma.projectProfile.findMany();
  const matches = await calculateAllMatches(allGrants, allProjects);

  // Save match scores
  for (const match of matches) {
    await prisma.matchScore.create({
      data: match,
    });
  }

  console.log(`✅ Created ${matches.length} match scores`);

  // Print summary
  console.log('\n📊 Seed Summary:');
  console.log(`   Grants: ${grants.length}`);
  console.log(`   Projects: ${projects.length}`);
  console.log(`   Matches: ${matches.length}`);
  console.log('\n✨ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
