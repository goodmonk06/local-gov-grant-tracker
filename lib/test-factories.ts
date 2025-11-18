/**
 * Test Data Factories
 * Provides easy way to generate test data for all entities
 */

import type {
  Grant,
  ProjectProfile,
  Organization,
  GrantApplication,
  Alert,
} from '@prisma/client';

let counter = 0;
function nextId() {
  return `test_${Date.now()}_${counter++}`;
}

/**
 * Organization factory
 */
export function buildOrganization(overrides: Partial<Organization> = {}): Omit<Organization, 'createdAt' | 'updatedAt'> {
  const id = overrides.id || nextId();
  const slug = overrides.slug || `org-${id.slice(-6)}`;

  return {
    id,
    name: `Test Organization ${id.slice(-6)}`,
    slug,
    description: 'A test organization',
    settings: {},
    ...overrides,
  };
}

/**
 * Grant factory
 */
export function buildGrant(overrides: Partial<Grant> = {}): Omit<Grant, 'createdAt' | 'updatedAt'> {
  const id = overrides.id || nextId();

  return {
    id,
    title: `Test Grant ${id.slice(-6)}`,
    issuer: '環境省',
    region: '全国',
    deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
    url: `https://example.go.jp/grant/${id}`,
    category: '環境・エネルギー',
    rawText: 'Test grant description with details about funding and requirements.',
    status: 'ACTIVE',
    fundingAmountMin: 1000000,
    fundingAmountMax: 50000000,
    eligibilityCriteria: null,
    requiredDocuments: ['事業計画書', '決算書'],
    applicationProcess: null,
    contactInfo: null,
    tags: ['環境', '補助金'],
    metadata: {},
    sourceUrl: null,
    lastScrapedAt: null,
    ...overrides,
  };
}

/**
 * ProjectProfile factory
 */
export function buildProject(overrides: Partial<ProjectProfile> = {}): Omit<ProjectProfile, 'createdAt' | 'updatedAt'> {
  const id = overrides.id || nextId();

  return {
    id,
    organizationId: null,
    name: `Test Project ${id.slice(-6)}`,
    description: 'A test project description',
    targetRegion: '全国',
    budgetRange: '1000万円〜3000万円',
    tags: ['環境', '再生可能エネルギー'],
    status: 'ACTIVE',
    estimatedBudget: null,
    startDate: null,
    endDate: null,
    teamMembers: [],
    objectives: null,
    expectedOutcomes: null,
    metadata: {},
    ...overrides,
  };
}

/**
 * GrantApplication factory
 */
export function buildApplication(overrides: Partial<GrantApplication> = {}): Omit<GrantApplication, 'createdAt' | 'updatedAt'> {
  const id = overrides.id || nextId();

  return {
    id,
    organizationId: overrides.organizationId || nextId(),
    projectId: overrides.projectId || nextId(),
    grantId: overrides.grantId || nextId(),
    status: 'DRAFT',
    submittedAt: null,
    decidedAt: null,
    proposalTitle: null,
    requestedAmount: null,
    documents: [],
    notes: null,
    internalNotes: null,
    approvedAmount: null,
    rejectionReason: null,
    conditions: null,
    metadata: {},
    ...overrides,
  };
}

/**
 * Alert factory
 */
export function buildAlert(overrides: Partial<Alert> = {}): Omit<Alert, 'createdAt' | 'updatedAt'> {
  const id = overrides.id || nextId();

  return {
    id,
    organizationId: overrides.organizationId || nextId(),
    name: `Test Alert ${id.slice(-6)}`,
    description: 'Test alert for monitoring grants',
    type: 'NEW_GRANT_MATCH',
    active: true,
    filters: { category: ['環境'] },
    minMatchScore: 70,
    daysBefore: null,
    channels: ['email'],
    recipients: ['test@example.com'],
    webhookUrl: null,
    grantId: null,
    lastTriggeredAt: null,
    ...overrides,
  };
}

/**
 * MatchScore factory
 */
export function buildMatchScore(overrides: any = {}) {
  const id = overrides.id || nextId();

  return {
    id,
    grantId: overrides.grantId || nextId(),
    projectId: overrides.projectId || nextId(),
    score: overrides.score ?? 75.5,
    reasons: overrides.reasons || [
      { factor: '地域', detail: '対象地域が一致', score: 25 },
      { factor: 'カテゴリ', detail: '事業内容が一致', score: 30 },
    ],
    viewedAt: null,
    dismissedAt: null,
    userFeedback: null,
    ...overrides,
  };
}

/**
 * Builder pattern helpers
 */
export class OrganizationBuilder {
  private data: Partial<Organization> = {};

  withName(name: string) {
    this.data.name = name;
    return this;
  }

  withSlug(slug: string) {
    this.data.slug = slug;
    return this;
  }

  withDescription(description: string) {
    this.data.description = description;
    return this;
  }

  build() {
    return buildOrganization(this.data);
  }
}

export class GrantBuilder {
  private data: Partial<Grant> = {};

  withTitle(title: string) {
    this.data.title = title;
    return this;
  }

  withRegion(region: string) {
    this.data.region = region;
    return this;
  }

  withCategory(category: string) {
    this.data.category = category;
    return this;
  }

  withFunding(min: number, max: number) {
    this.data.fundingAmountMin = min;
    this.data.fundingAmountMax = max;
    return this;
  }

  withDeadline(deadline: Date) {
    this.data.deadline = deadline;
    return this;
  }

  withStatus(status: 'ACTIVE' | 'CLOSED' | 'DRAFT' | 'ARCHIVED') {
    this.data.status = status;
    return this;
  }

  build() {
    return buildGrant(this.data);
  }
}

export class ProjectBuilder {
  private data: Partial<ProjectProfile> = {};

  withName(name: string) {
    this.data.name = name;
    return this;
  }

  withOrganization(organizationId: string) {
    this.data.organizationId = organizationId;
    return this;
  }

  withRegion(region: string) {
    this.data.targetRegion = region;
    return this;
  }

  withTags(tags: string[]) {
    this.data.tags = tags;
    return this;
  }

  withStatus(status: 'ACTIVE' | 'PLANNING' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED') {
    this.data.status = status;
    return this;
  }

  build() {
    return buildProject(this.data);
  }
}

export class ApplicationBuilder {
  private data: Partial<GrantApplication> = {};

  forOrganization(organizationId: string) {
    this.data.organizationId = organizationId;
    return this;
  }

  forProject(projectId: string) {
    this.data.projectId = projectId;
    return this;
  }

  forGrant(grantId: string) {
    this.data.grantId = grantId;
    return this;
  }

  withStatus(status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED') {
    this.data.status = status as any;
    return this;
  }

  withAmount(amount: number) {
    this.data.requestedAmount = amount;
    return this;
  }

  submitted() {
    this.data.status = 'SUBMITTED';
    this.data.submittedAt = new Date();
    return this;
  }

  approved(amount?: number) {
    this.data.status = 'APPROVED';
    this.data.decidedAt = new Date();
    if (amount) this.data.approvedAmount = amount;
    return this;
  }

  rejected(reason: string) {
    this.data.status = 'REJECTED';
    this.data.decidedAt = new Date();
    this.data.rejectionReason = reason;
    return this;
  }

  build() {
    return buildApplication(this.data);
  }
}

// Export convenient builder constructors
export const organization = () => new OrganizationBuilder();
export const grant = () => new GrantBuilder();
export const project = () => new ProjectBuilder();
export const application = () => new ApplicationBuilder();
