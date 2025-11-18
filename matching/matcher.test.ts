import { describe, it, expect } from 'vitest';
import { calculateMatch, calculateAllMatches } from './matcher';
import type { Grant, ProjectProfile } from '@prisma/client';

describe('Matcher', () => {
  const mockGrant: Grant = {
    id: 'grant-1',
    title: '地域再生可能エネルギー導入支援事業',
    issuer: '環境省',
    region: '全国',
    category: '環境・エネルギー',
    deadline: new Date('2025-03-31'),
    url: 'https://example.go.jp/grant/1',
    rawText:
      '地方自治体や地域団体が行う再生可能エネルギー設備導入を支援します。太陽光、風力、バイオマスなど幅広い分野が対象です。',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockProject: ProjectProfile = {
    id: 'project-1',
    name: '太陽光発電システム導入',
    description: '公共施設への太陽光発電システム導入プロジェクト',
    targetRegion: '全国',
    budgetRange: '1億円〜3億円',
    tags: ['環境', '再生可能エネルギー', '太陽光'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('calculateMatch', () => {
    it('should return a score between 0 and 100', () => {
      const result = calculateMatch(mockGrant, mockProject);
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    it('should return higher score for matching region', () => {
      const result = calculateMatch(mockGrant, mockProject);
      expect(result.score).toBeGreaterThan(0);
      expect(result.reasons.some((r) => r.factor === '地域')).toBe(true);
    });

    it('should return higher score for matching category and tags', () => {
      const result = calculateMatch(mockGrant, mockProject);
      const categoryReason = result.reasons.find((r) => r.factor === 'カテゴリ');
      expect(categoryReason).toBeDefined();
      expect(categoryReason!.score).toBeGreaterThan(0);
    });

    it('should include deadline urgency in scoring', () => {
      const result = calculateMatch(mockGrant, mockProject);
      const deadlineReason = result.reasons.find((r) => r.factor === '締切');
      expect(deadlineReason).toBeDefined();
      expect(deadlineReason!.score).toBeGreaterThan(0);
    });

    it('should return lower score for non-matching regions', () => {
      const differentProject = {
        ...mockProject,
        targetRegion: '北海道',
      };
      const differentGrant = {
        ...mockGrant,
        region: '沖縄県',
      };
      const result = calculateMatch(differentGrant, differentProject);
      const regionReason = result.reasons.find((r) => r.factor === '地域');
      expect(regionReason).toBeUndefined();
    });

    it('should score expired grants as 0 for deadline', () => {
      const expiredGrant = {
        ...mockGrant,
        deadline: new Date('2020-01-01'),
      };
      const result = calculateMatch(expiredGrant, mockProject);
      const deadlineReason = result.reasons.find((r) => r.factor === '締切');
      expect(deadlineReason).toBeUndefined();
    });
  });

  describe('calculateAllMatches', () => {
    it('should return matches for all grant-project combinations', async () => {
      const grants = [mockGrant];
      const projects = [mockProject];
      const matches = await calculateAllMatches(grants, projects);
      expect(matches.length).toBeGreaterThan(0);
    });

    it('should filter out low-score matches', async () => {
      const lowScoreProject = {
        ...mockProject,
        tags: ['completely', 'unrelated', 'tags'],
        targetRegion: '北海道',
      };
      const lowScoreGrant = {
        ...mockGrant,
        region: '沖縄県',
        category: 'unrelated',
        rawText: 'nothing matches here',
        deadline: new Date('2020-01-01'), // expired
      };

      const matches = await calculateAllMatches([lowScoreGrant], [lowScoreProject]);
      // Should filter out matches with score < 10
      expect(matches.every((m) => m.score >= 10)).toBe(true);
    });

    it('should include all required fields in match results', async () => {
      const matches = await calculateAllMatches([mockGrant], [mockProject]);
      expect(matches.length).toBeGreaterThan(0);
      const match = matches[0];
      expect(match).toHaveProperty('grantId');
      expect(match).toHaveProperty('projectId');
      expect(match).toHaveProperty('score');
      expect(match).toHaveProperty('reasons');
      expect(Array.isArray(match.reasons)).toBe(true);
    });
  });
});
