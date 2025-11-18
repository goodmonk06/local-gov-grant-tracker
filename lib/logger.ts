/**
 * Structured logging utility
 * Provides context-aware logging with different levels
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export interface LogContext {
  service?: string;
  organizationId?: string;
  userId?: string;
  requestId?: string;
  [key: string]: any;
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
  context?: LogContext;
  error?: Error;
  data?: any;
}

class Logger {
  private minLevel: LogLevel = LogLevel.INFO;
  private context: LogContext = {};

  /**
   * Set minimum log level
   */
  setLevel(level: LogLevel) {
    this.minLevel = level;
  }

  /**
   * Set default context for all logs
   */
  setContext(context: LogContext) {
    this.context = { ...this.context, ...context };
  }

  /**
   * Create a child logger with additional context
   */
  child(context: LogContext): Logger {
    const child = new Logger();
    child.minLevel = this.minLevel;
    child.context = { ...this.context, ...context };
    return child;
  }

  /**
   * Log at DEBUG level
   */
  debug(message: string, data?: any, context?: LogContext) {
    this.log(LogLevel.DEBUG, message, data, context);
  }

  /**
   * Log at INFO level
   */
  info(message: string, data?: any, context?: LogContext) {
    this.log(LogLevel.INFO, message, data, context);
  }

  /**
   * Log at WARN level
   */
  warn(message: string, data?: any, context?: LogContext) {
    this.log(LogLevel.WARN, message, data, context);
  }

  /**
   * Log at ERROR level
   */
  error(message: string, error?: Error | any, context?: LogContext) {
    const errorObj = error instanceof Error ? error : undefined;
    const data = error instanceof Error ? undefined : error;
    this.log(LogLevel.ERROR, message, data, context, errorObj);
  }

  private log(
    level: LogLevel,
    message: string,
    data?: any,
    context?: LogContext,
    error?: Error
  ) {
    if (level < this.minLevel) {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date(),
      context: { ...this.context, ...context },
      data,
      error,
    };

    this.write(entry);
  }

  private write(entry: LogEntry) {
    const levelName = LogLevel[entry.level];
    const timestamp = entry.timestamp.toISOString();

    const contextStr = entry.context
      ? ` [${Object.entries(entry.context)
          .map(([k, v]) => `${k}=${v}`)
          .join(' ')}]`
      : '';

    const baseMsg = `[${timestamp}] ${levelName}${contextStr}: ${entry.message}`;

    switch (entry.level) {
      case LogLevel.DEBUG:
        console.debug(baseMsg, entry.data || '');
        break;
      case LogLevel.INFO:
        console.log(baseMsg, entry.data || '');
        break;
      case LogLevel.WARN:
        console.warn(baseMsg, entry.data || '');
        break;
      case LogLevel.ERROR:
        console.error(baseMsg, entry.error || entry.data || '');
        if (entry.error?.stack) {
          console.error(entry.error.stack);
        }
        break;
    }
  }
}

// Global logger instance
export const logger = new Logger();

// Set level from environment
if (process.env.LOG_LEVEL) {
  const level = LogLevel[process.env.LOG_LEVEL as keyof typeof LogLevel];
  if (level !== undefined) {
    logger.setLevel(level);
  }
}
