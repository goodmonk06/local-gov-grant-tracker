/**
 * Scraper Adapter Interface
 * Allows plugging in different grant data sources
 */

export interface ScrapedGrant {
  title: string;
  issuer: string;
  region: string;
  deadline: Date;
  url: string;
  category: string;
  rawText: string;
  fundingAmountMin?: number;
  fundingAmountMax?: number;
  eligibilityCriteria?: string;
  requiredDocuments?: string[];
  tags?: string[];
}

export interface IScraperAdapter {
  /**
   * Unique identifier for this scraper
   */
  readonly id: string;

  /**
   * Human-readable name
   */
  readonly name: string;

  /**
   * Scrape grants from source
   */
  scrape(): Promise<ScrapedGrant[]>;

  /**
   * Test if scraper is working
   */
  test(): Promise<boolean>;

  /**
   * Get last scrape time
   */
  getLastScrapeTime(): Date | null;
}

/**
 * Base class for scrapers
 */
export abstract class BaseScraperAdapter implements IScraperAdapter {
  abstract readonly id: string;
  abstract readonly name: string;

  protected lastScrapeTime: Date | null = null;

  abstract scrape(): Promise<ScrapedGrant[]>;

  async test(): Promise<boolean> {
    try {
      const results = await this.scrape();
      return results.length > 0;
    } catch {
      return false;
    }
  }

  getLastScrapeTime(): Date | null {
    return this.lastScrapeTime;
  }

  protected updateScrapeTime() {
    this.lastScrapeTime = new Date();
  }
}

/**
 * Example HTML scraper (placeholder)
 */
export class ExampleHtmlScraperAdapter extends BaseScraperAdapter {
  readonly id = 'example-html';
  readonly name = 'Example HTML Scraper';

  async scrape(): Promise<ScrapedGrant[]> {
    // Implementation in scripts/scrape-example.ts
    this.updateScrapeTime();
    return [];
  }
}

/**
 * Scraper Registry
 */
class ScraperRegistry {
  private scrapers = new Map<string, IScraperAdapter>();

  register(scraper: IScraperAdapter) {
    this.scrapers.set(scraper.id, scraper);
  }

  get(id: string): IScraperAdapter | undefined {
    return this.scrapers.get(id);
  }

  getAll(): IScraperAdapter[] {
    return Array.from(this.scrapers.values());
  }

  remove(id: string) {
    this.scrapers.delete(id);
  }
}

export const scraperRegistry = new ScraperRegistry();
