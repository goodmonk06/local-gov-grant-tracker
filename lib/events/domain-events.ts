/**
 * Domain Events System
 * Provides pub/sub mechanism for domain events
 */

export interface DomainEvent<T = any> {
  readonly type: string;
  readonly timestamp: Date;
  readonly data: T;
  readonly metadata?: Record<string, any>;
}

export type EventHandler<T = any> = (event: DomainEvent<T>) => Promise<void> | void;

/**
 * Event Bus for domain events
 */
class EventBus {
  private handlers = new Map<string, Set<EventHandler>>();
  private middleware: Array<(event: DomainEvent) => Promise<void>> = [];

  /**
   * Subscribe to an event type
   */
  on<T = any>(eventType: string, handler: EventHandler<T>): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler as EventHandler);

    // Return unsubscribe function
    return () => {
      this.handlers.get(eventType)?.delete(handler as EventHandler);
    };
  }

  /**
   * Subscribe to an event type once
   */
  once<T = any>(eventType: string, handler: EventHandler<T>): void {
    const wrappedHandler: EventHandler<T> = async (event) => {
      await handler(event);
      this.handlers.get(eventType)?.delete(wrappedHandler as EventHandler);
    };

    this.on(eventType, wrappedHandler);
  }

  /**
   * Emit an event
   */
  async emit<T = any>(eventType: string, data: T, metadata?: Record<string, any>): Promise<void> {
    const event: DomainEvent<T> = {
      type: eventType,
      timestamp: new Date(),
      data,
      metadata,
    };

    // Run middleware
    for (const mw of this.middleware) {
      await mw(event);
    }

    // Get handlers for this event type
    const handlers = this.handlers.get(eventType);
    if (!handlers || handlers.size === 0) {
      return;
    }

    // Execute all handlers
    const promises = Array.from(handlers).map((handler) =>
      Promise.resolve(handler(event)).catch((error) => {
        console.error(`Error in event handler for ${eventType}:`, error);
      })
    );

    await Promise.all(promises);
  }

  /**
   * Add middleware to intercept all events
   */
  use(middleware: (event: DomainEvent) => Promise<void>): void {
    this.middleware.push(middleware);
  }

  /**
   * Remove all handlers for an event type
   */
  removeAllListeners(eventType?: string): void {
    if (eventType) {
      this.handlers.delete(eventType);
    } else {
      this.handlers.clear();
    }
  }

  /**
   * Get count of handlers for an event type
   */
  listenerCount(eventType: string): number {
    return this.handlers.get(eventType)?.size || 0;
  }
}

export const eventBus = new EventBus();

/**
 * Event type definitions
 */
export const EventTypes = {
  // Project events
  PROJECT_CREATED: 'project.created',
  PROJECT_UPDATED: 'project.updated',
  PROJECT_DELETED: 'project.deleted',

  // Grant events
  GRANT_CREATED: 'grant.created',
  GRANT_UPDATED: 'grant.updated',
  GRANT_DEADLINE_APPROACHING: 'grant.deadline_approaching',

  // Application events
  APPLICATION_CREATED: 'application.created',
  APPLICATION_SUBMITTED: 'application.submitted',
  APPLICATION_STATUS_CHANGED: 'application.status_changed',
  APPLICATION_APPROVED: 'application.approved',
  APPLICATION_REJECTED: 'application.rejected',

  // Match events
  MATCH_CREATED: 'match.created',
  HIGH_SCORE_MATCH_FOUND: 'match.high_score_found',

  // Alert events
  ALERT_TRIGGERED: 'alert.triggered',
  ALERT_DELIVERED: 'alert.delivered',

  // Organization events
  ORGANIZATION_CREATED: 'organization.created',
  MEMBER_ADDED: 'organization.member_added',
  MEMBER_REMOVED: 'organization.member_removed',
} as const;

/**
 * Typed event data interfaces
 */
export interface ProjectCreatedData {
  projectId: string;
  organizationId?: string;
  name: string;
}

export interface ApplicationStatusChangedData {
  applicationId: string;
  organizationId: string;
  fromStatus: string;
  toStatus: string;
  changedBy?: string;
}

export interface HighScoreMatchFoundData {
  matchId: string;
  projectId: string;
  grantId: string;
  score: number;
}

export interface AlertTriggeredData {
  alertId: string;
  organizationId: string;
  type: string;
  recipients: string[];
}
