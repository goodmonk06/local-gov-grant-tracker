import { describe, it, expect } from 'vitest';
import {
  createProjectSchema,
  updateProjectSchema,
  createGrantSchema,
  grantFilterSchema,
} from './validations';

describe('Validations', () => {
  describe('createProjectSchema', () => {
    it('should validate a valid project', () => {
      const validProject = {
        name: 'Test Project',
        description: 'Test Description',
        targetRegion: '東京都',
        budgetRange: '1000万円〜3000万円',
        tags: ['tag1', 'tag2'],
      };

      const result = createProjectSchema.safeParse(validProject);
      expect(result.success).toBe(true);
    });

    it('should reject project with empty name', () => {
      const invalidProject = {
        name: '',
        description: 'Test Description',
        targetRegion: '東京都',
        budgetRange: '1000万円',
        tags: ['tag1'],
      };

      const result = createProjectSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });

    it('should reject project with empty tags array', () => {
      const invalidProject = {
        name: 'Test',
        description: 'Test Description',
        targetRegion: '東京都',
        budgetRange: '1000万円',
        tags: [],
      };

      const result = createProjectSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });

    it('should reject project with missing required fields', () => {
      const invalidProject = {
        name: 'Test',
      };

      const result = createProjectSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });
  });

  describe('updateProjectSchema', () => {
    it('should allow partial updates', () => {
      const partialUpdate = {
        name: 'Updated Name',
      };

      const result = updateProjectSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });

    it('should allow empty object', () => {
      const result = updateProjectSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should validate fields when provided', () => {
      const invalidUpdate = {
        name: '', // empty string should fail
      };

      const result = updateProjectSchema.safeParse(invalidUpdate);
      expect(result.success).toBe(false);
    });
  });

  describe('createGrantSchema', () => {
    it('should validate a valid grant', () => {
      const validGrant = {
        title: 'Test Grant',
        issuer: 'Test Ministry',
        region: '全国',
        deadline: new Date('2025-12-31').toISOString(),
        url: 'https://example.com/grant',
        category: 'Test Category',
        rawText: 'Test raw text content',
      };

      const result = createGrantSchema.safeParse(validGrant);
      expect(result.success).toBe(true);
    });

    it('should reject invalid URL', () => {
      const invalidGrant = {
        title: 'Test Grant',
        issuer: 'Test Ministry',
        region: '全国',
        deadline: new Date().toISOString(),
        url: 'not-a-valid-url',
        category: 'Test',
        rawText: 'Test',
      };

      const result = createGrantSchema.safeParse(invalidGrant);
      expect(result.success).toBe(false);
    });

    it('should accept Date object for deadline', () => {
      const validGrant = {
        title: 'Test Grant',
        issuer: 'Test Ministry',
        region: '全国',
        deadline: new Date('2025-12-31'),
        url: 'https://example.com/grant',
        category: 'Test Category',
        rawText: 'Test raw text content',
      };

      const result = createGrantSchema.safeParse(validGrant);
      expect(result.success).toBe(true);
    });
  });

  describe('grantFilterSchema', () => {
    it('should validate filter with all parameters', () => {
      const filter = {
        region: '東京都',
        category: '環境',
        limit: '10',
        offset: '0',
      };

      const result = grantFilterSchema.safeParse(filter);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(typeof result.data.limit).toBe('number');
        expect(typeof result.data.offset).toBe('number');
      }
    });

    it('should coerce string numbers to numbers', () => {
      const filter = {
        limit: '50',
        offset: '10',
      };

      const result = grantFilterSchema.safeParse(filter);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.limit).toBe(50);
        expect(result.data.offset).toBe(10);
      }
    });

    it('should reject limit over 100', () => {
      const filter = {
        limit: '101',
      };

      const result = grantFilterSchema.safeParse(filter);
      expect(result.success).toBe(false);
    });

    it('should reject negative offset', () => {
      const filter = {
        offset: '-1',
      };

      const result = grantFilterSchema.safeParse(filter);
      expect(result.success).toBe(false);
    });

    it('should allow empty filter', () => {
      const result = grantFilterSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});
