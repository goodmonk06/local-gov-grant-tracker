/**
 * Notification Adapter Interface
 * Allows plugging in different notification providers (email, Slack, webhooks)
 */

export interface NotificationPayload {
  title: string;
  message: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: Record<string, any>;
}

export interface INotificationAdapter {
  /**
   * Send a notification
   */
  send(recipient: string, payload: NotificationPayload): Promise<void>;

  /**
   * Send bulk notifications
   */
  sendBulk(recipients: string[], payload: NotificationPayload): Promise<void>;

  /**
   * Test connection/configuration
   */
  test(): Promise<boolean>;
}

/**
 * In-memory implementation (for testing/development)
 */
export class InMemoryNotificationAdapter implements INotificationAdapter {
  private sent: Array<{ recipient: string; payload: NotificationPayload }> = [];

  async send(recipient: string, payload: NotificationPayload): Promise<void> {
    this.sent.push({ recipient, payload });
    console.log(`[InMemoryNotification] Sent to ${recipient}:`, payload.title);
  }

  async sendBulk(
    recipients: string[],
    payload: NotificationPayload
  ): Promise<void> {
    for (const recipient of recipients) {
      await this.send(recipient, payload);
    }
  }

  async test(): Promise<boolean> {
    return true;
  }

  getSent() {
    return this.sent;
  }

  clear() {
    this.sent = [];
  }
}

/**
 * Console implementation (logs to console)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(recipient: string, payload: NotificationPayload): Promise<void> {
    console.log(`
📧 Notification to: ${recipient}
📌 Title: ${payload.title}
💬 Message: ${payload.message}
⚡ Priority: ${payload.priority || 'normal'}
${payload.metadata ? `📎 Metadata: ${JSON.stringify(payload.metadata)}` : ''}
    `.trim());
  }

  async sendBulk(
    recipients: string[],
    payload: NotificationPayload
  ): Promise<void> {
    console.log(`📧 Bulk notification to ${recipients.length} recipients`);
    for (const recipient of recipients) {
      await this.send(recipient, payload);
    }
  }

  async test(): Promise<boolean> {
    console.log('✅ Console notification adapter test passed');
    return true;
  }
}

// Global singleton registry
class NotificationAdapterRegistry {
  private adapter: INotificationAdapter = new ConsoleNotificationAdapter();

  setAdapter(adapter: INotificationAdapter) {
    this.adapter = adapter;
  }

  getAdapter(): INotificationAdapter {
    return this.adapter;
  }
}

export const notificationRegistry = new NotificationAdapterRegistry();
