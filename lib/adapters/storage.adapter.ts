/**
 * Storage Adapter Interface
 * Allows plugging in different storage providers for documents
 */

export interface StorageFile {
  key: string; // unique identifier
  name: string; // original filename
  mimeType: string;
  size: number; // bytes
  url?: string; // public URL if available
  metadata?: Record<string, any>;
}

export interface IStorageAdapter {
  /**
   * Upload a file
   */
  upload(
    key: string,
    data: Buffer | string,
    options?: {
      mimeType?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<StorageFile>;

  /**
   * Download a file
   */
  download(key: string): Promise<Buffer>;

  /**
   * Delete a file
   */
  delete(key: string): Promise<void>;

  /**
   * Get file metadata
   */
  getMetadata(key: string): Promise<StorageFile | null>;

  /**
   * Generate a signed URL for temporary access
   */
  getSignedUrl(key: string, expiresIn?: number): Promise<string>;

  /**
   * List files with prefix
   */
  list(prefix?: string): Promise<StorageFile[]>;
}

/**
 * In-memory storage (for testing)
 */
export class InMemoryStorageAdapter implements IStorageAdapter {
  private storage = new Map<string, { data: Buffer; meta: StorageFile }>();

  async upload(
    key: string,
    data: Buffer | string,
    options?: { mimeType?: string; metadata?: Record<string, any> }
  ): Promise<StorageFile> {
    const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);

    const file: StorageFile = {
      key,
      name: key.split('/').pop() || key,
      mimeType: options?.mimeType || 'application/octet-stream',
      size: buffer.length,
      url: `memory://${key}`,
      metadata: options?.metadata,
    };

    this.storage.set(key, { data: buffer, meta: file });
    return file;
  }

  async download(key: string): Promise<Buffer> {
    const item = this.storage.get(key);
    if (!item) {
      throw new Error(`File not found: ${key}`);
    }
    return item.data;
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key);
  }

  async getMetadata(key: string): Promise<StorageFile | null> {
    const item = this.storage.get(key);
    return item?.meta || null;
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const exists = this.storage.has(key);
    if (!exists) {
      throw new Error(`File not found: ${key}`);
    }
    return `memory://${key}?expires=${Date.now() + expiresIn * 1000}`;
  }

  async list(prefix?: string): Promise<StorageFile[]> {
    const files: StorageFile[] = [];
    for (const [key, { meta }] of this.storage.entries()) {
      if (!prefix || key.startsWith(prefix)) {
        files.push(meta);
      }
    }
    return files;
  }

  clear() {
    this.storage.clear();
  }
}

/**
 * Local filesystem storage
 */
export class LocalStorageAdapter implements IStorageAdapter {
  constructor(private basePath: string) {}

  async upload(
    key: string,
    data: Buffer | string,
    options?: { mimeType?: string; metadata?: Record<string, any> }
  ): Promise<StorageFile> {
    // Implementation would use fs module
    throw new Error('LocalStorageAdapter not fully implemented');
  }

  async download(key: string): Promise<Buffer> {
    throw new Error('LocalStorageAdapter not fully implemented');
  }

  async delete(key: string): Promise<void> {
    throw new Error('LocalStorageAdapter not fully implemented');
  }

  async getMetadata(key: string): Promise<StorageFile | null> {
    throw new Error('LocalStorageAdapter not fully implemented');
  }

  async getSignedUrl(key: string, expiresIn?: number): Promise<string> {
    throw new Error('LocalStorageAdapter not fully implemented');
  }

  async list(prefix?: string): Promise<StorageFile[]> {
    throw new Error('LocalStorageAdapter not fully implemented');
  }
}

// Global registry
class StorageAdapterRegistry {
  private adapter: IStorageAdapter = new InMemoryStorageAdapter();

  setAdapter(adapter: IStorageAdapter) {
    this.adapter = adapter;
  }

  getAdapter(): IStorageAdapter {
    return this.adapter;
  }
}

export const storageRegistry = new StorageAdapterRegistry();
