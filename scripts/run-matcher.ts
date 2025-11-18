/**
 * マッチャーを実行して MatchScore を生成するスクリプト
 */

import { prisma } from '../lib/prisma';
import { calculateAllMatches } from '../matching/matcher';

async function main() {
  console.log('🎯 マッチング処理を開始します...');

  // 全ての補助金とプロジェクトを取得
  const grants = await prisma.grant.findMany();
  const projects = await prisma.projectProfile.findMany();

  console.log(`📊 補助金: ${grants.length}件`);
  console.log(`📊 プロジェクト: ${projects.length}件`);

  if (grants.length === 0 || projects.length === 0) {
    console.log('⚠️  データがありません。先にスクレイパーとプロジェクトを登録してください。');
    return;
  }

  // マッチング計算
  const matches = await calculateAllMatches(grants, projects);
  console.log(`🔍 ${matches.length}件のマッチングを計算しました`);

  // 既存のマッチスコアを削除して新規作成
  await prisma.matchScore.deleteMany({});

  // データベースに保存
  for (const match of matches) {
    try {
      await prisma.matchScore.create({
        data: {
          grantId: match.grantId,
          projectId: match.projectId,
          score: match.score,
          reasons: match.reasons,
        },
      });
      console.log(`✅ スコア保存完了: ${match.score.toFixed(1)}点`);
    } catch (error) {
      console.error('❌ エラー:', error);
    }
  }

  console.log('✨ マッチング処理完了');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
