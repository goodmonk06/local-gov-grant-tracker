/**
 * Grant と ProjectProfile のマッチング度を計算するロジック
 */

import { Grant, ProjectProfile } from '@prisma/client';

export interface MatchReason {
  factor: string;
  detail: string;
  score: number;
}

export interface MatchResult {
  score: number;
  reasons: MatchReason[];
}

/**
 * 補助金とプロジェクトのマッチング度を計算
 *
 * @param grant 補助金情報
 * @param project プロジェクトプロフィール
 * @returns マッチングスコア（0-100）と理由
 */
export function calculateMatch(
  grant: Grant,
  project: ProjectProfile
): MatchResult {
  const reasons: MatchReason[] = [];
  let totalScore = 0;

  // 1. 地域マッチング (25点満点)
  const regionScore = matchRegion(grant.region, project.targetRegion);
  if (regionScore > 0) {
    reasons.push({
      factor: '地域',
      detail: `対象地域が一致: ${grant.region}`,
      score: regionScore,
    });
    totalScore += regionScore;
  }

  // 2. カテゴリ・タグマッチング (40点満点)
  const categoryScore = matchCategoryAndTags(
    grant.category,
    grant.rawText,
    project.tags as string[]
  );
  if (categoryScore > 0) {
    reasons.push({
      factor: 'カテゴリ',
      detail: `事業内容が一致: ${grant.category}`,
      score: categoryScore,
    });
    totalScore += categoryScore;
  }

  // 3. 予算規模マッチング (20点満点)
  const budgetScore = matchBudget(grant.rawText, project.budgetRange);
  if (budgetScore > 0) {
    reasons.push({
      factor: '予算',
      detail: `予算規模が適合: ${project.budgetRange}`,
      score: budgetScore,
    });
    totalScore += budgetScore;
  }

  // 4. 締切日の近さ (15点満点)
  const deadlineScore = scoreDeadlineUrgency(grant.deadline);
  if (deadlineScore > 0) {
    reasons.push({
      factor: '締切',
      detail: `申請期限: ${grant.deadline.toLocaleDateString('ja-JP')}`,
      score: deadlineScore,
    });
    totalScore += deadlineScore;
  }

  return {
    score: Math.min(100, totalScore),
    reasons,
  };
}

/**
 * 地域のマッチング度を評価
 */
function matchRegion(grantRegion: string, projectRegion: string): number {
  if (grantRegion === '全国' || projectRegion === '全国') {
    return 15; // 全国対象は部分点
  }

  if (grantRegion === projectRegion) {
    return 25; // 完全一致
  }

  // 都道府県レベルで一致判定（簡易実装）
  const grantPrefecture = grantRegion.slice(0, 3);
  const projectPrefecture = projectRegion.slice(0, 3);

  if (grantPrefecture === projectPrefecture) {
    return 20; // 都道府県一致
  }

  return 0;
}

/**
 * カテゴリとタグのマッチング度を評価
 */
function matchCategoryAndTags(
  grantCategory: string,
  grantRawText: string,
  projectTags: string[]
): number {
  let score = 0;

  // プロジェクトタグと補助金カテゴリの照合
  for (const tag of projectTags) {
    if (grantCategory.includes(tag) || tag.includes(grantCategory)) {
      score += 15;
    }
    // rawText内でのキーワードマッチ
    if (grantRawText.includes(tag)) {
      score += 10;
    }
  }

  return Math.min(40, score);
}

/**
 * 予算規模のマッチング度を評価
 */
function matchBudget(grantRawText: string, projectBudgetRange: string): number {
  // 簡易実装：プロジェクトの予算規模に応じてスコアリング
  const budgetKeywords = ['補助率', '上限', '最大', '万円', '億円'];
  const matchCount = budgetKeywords.filter((kw) =>
    grantRawText.includes(kw)
  ).length;

  // 実運用では補助金の金額レンジを抽出してマッチング判定
  if (matchCount >= 3) return 20;
  if (matchCount >= 2) return 15;
  if (matchCount >= 1) return 10;

  return 0;
}

/**
 * 締切日の緊急度をスコアリング
 */
function scoreDeadlineUrgency(deadline: Date): number {
  const now = new Date();
  const daysUntilDeadline = Math.floor(
    (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysUntilDeadline < 0) {
    return 0; // 締切過ぎ
  }

  if (daysUntilDeadline <= 30) {
    return 15; // 1ヶ月以内
  }

  if (daysUntilDeadline <= 60) {
    return 12; // 2ヶ月以内
  }

  if (daysUntilDeadline <= 90) {
    return 8; // 3ヶ月以内
  }

  return 5; // それ以上先
}

/**
 * 全てのプロジェクトに対して全ての補助金のマッチングを計算
 */
export async function calculateAllMatches(
  grants: Grant[],
  projects: ProjectProfile[]
): Promise<
  Array<{
    grantId: string;
    projectId: string;
    score: number;
    reasons: MatchReason[];
  }>
> {
  const matches: Array<{
    grantId: string;
    projectId: string;
    score: number;
    reasons: MatchReason[];
  }> = [];

  for (const grant of grants) {
    for (const project of projects) {
      const result = calculateMatch(grant, project);

      // スコアが一定以上のもののみ保存
      if (result.score >= 10) {
        matches.push({
          grantId: grant.id,
          projectId: project.id,
          score: result.score,
          reasons: result.reasons,
        });
      }
    }
  }

  return matches;
}
