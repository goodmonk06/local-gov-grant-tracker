/**
 * Metrics collection utility
 * Provides simple counters, gauges, and histograms
 */

export interface MetricLabels {
  [key: string]: string | number;
}

interface CounterValue {
  value: number;
  labels: MetricLabels;
}

interface GaugeValue {
  value: number;
  labels: MetricLabels;
  timestamp: Date;
}

interface HistogramValue {
  values: number[];
  labels: MetricLabels;
}

class Metrics {
  private counters = new Map<string, CounterValue[]>();
  private gauges = new Map<string, GaugeValue[]>();
  private histograms = new Map<string, HistogramValue[]>();

  /**
   * Increment a counter
   */
  incrementCounter(name: string, value: number = 1, labels: MetricLabels = {}) {
    if (!this.counters.has(name)) {
      this.counters.set(name, []);
    }

    const existing = this.counters
      .get(name)!
      .find((c) => this.labelsMatch(c.labels, labels));

    if (existing) {
      existing.value += value;
    } else {
      this.counters.get(name)!.push({ value, labels });
    }
  }

  /**
   * Set a gauge value
   */
  setGauge(name: string, value: number, labels: MetricLabels = {}) {
    if (!this.gauges.has(name)) {
      this.gauges.set(name, []);
    }

    const gauges = this.gauges.get(name)!;
    const existing = gauges.find((g) => this.labelsMatch(g.labels, labels));

    if (existing) {
      existing.value = value;
      existing.timestamp = new Date();
    } else {
      gauges.push({ value, labels, timestamp: new Date() });
    }
  }

  /**
   * Record a histogram value
   */
  recordHistogram(name: string, value: number, labels: MetricLabels = {}) {
    if (!this.histograms.has(name)) {
      this.histograms.set(name, []);
    }

    const histograms = this.histograms.get(name)!;
    const existing = histograms.find((h) => this.labelsMatch(h.labels, labels));

    if (existing) {
      existing.values.push(value);
    } else {
      histograms.push({ values: [value], labels });
    }
  }

  /**
   * Time a function execution
   */
  async time<T>(
    name: string,
    fn: () => Promise<T>,
    labels: MetricLabels = {}
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      this.recordHistogram(name, Date.now() - start, labels);
      return result;
    } catch (error) {
      this.recordHistogram(name, Date.now() - start, {
        ...labels,
        error: 'true',
      });
      throw error;
    }
  }

  /**
   * Get counter value
   */
  getCounter(name: string, labels?: MetricLabels): number {
    const counters = this.counters.get(name);
    if (!counters) return 0;

    if (!labels) {
      return counters.reduce((sum, c) => sum + c.value, 0);
    }

    const counter = counters.find((c) => this.labelsMatch(c.labels, labels));
    return counter?.value || 0;
  }

  /**
   * Get gauge value
   */
  getGauge(name: string, labels?: MetricLabels): number | null {
    const gauges = this.gauges.get(name);
    if (!gauges) return null;

    if (!labels) {
      return gauges.length > 0 ? gauges[gauges.length - 1].value : null;
    }

    const gauge = gauges.find((g) => this.labelsMatch(g.labels, labels));
    return gauge?.value ?? null;
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(
    name: string,
    labels?: MetricLabels
  ): { min: number; max: number; avg: number; p50: number; p95: number; p99: number } | null {
    const histograms = this.histograms.get(name);
    if (!histograms) return null;

    let values: number[] = [];

    if (labels) {
      const histogram = histograms.find((h) => this.labelsMatch(h.labels, labels));
      if (!histogram) return null;
      values = histogram.values;
    } else {
      values = histograms.flatMap((h) => h.values);
    }

    if (values.length === 0) return null;

    values.sort((a, b) => a - b);

    return {
      min: values[0],
      max: values[values.length - 1],
      avg: values.reduce((sum, v) => sum + v, 0) / values.length,
      p50: values[Math.floor(values.length * 0.5)],
      p95: values[Math.floor(values.length * 0.95)],
      p99: values[Math.floor(values.length * 0.99)],
    };
  }

  /**
   * Get all metrics as JSON
   */
  toJSON() {
    return {
      counters: Array.from(this.counters.entries()).map(([name, values]) => ({
        name,
        values,
      })),
      gauges: Array.from(this.gauges.entries()).map(([name, values]) => ({
        name,
        values,
      })),
      histograms: Array.from(this.histograms.entries()).map(([name, values]) => ({
        name,
        stats: this.getHistogramStats(name),
      })),
    };
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.counters.clear();
    this.gauges.clear();
    this.histograms.clear();
  }

  private labelsMatch(a: MetricLabels, b: MetricLabels): boolean {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();

    if (keysA.length !== keysB.length) return false;
    if (keysA.join(',') !== keysB.join(',')) return false;

    return keysA.every((key) => a[key] === b[key]);
  }
}

// Global metrics instance
export const metrics = new Metrics();

// Common metric names
export const MetricNames = {
  HTTP_REQUESTS: 'http.requests',
  HTTP_DURATION: 'http.duration_ms',
  DB_QUERIES: 'db.queries',
  DB_DURATION: 'db.duration_ms',
  MATCHES_CALCULATED: 'matches.calculated',
  GRANTS_SCRAPED: 'grants.scraped',
  NOTIFICATIONS_SENT: 'notifications.sent',
  APPLICATIONS_CREATED: 'applications.created',
  ERRORS: 'errors',
} as const;
