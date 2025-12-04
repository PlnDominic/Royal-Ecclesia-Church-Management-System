/**
 * Cache configuration for optimized data fetching
 * Centralized cache management for better performance
 */

export const CACHE_CONFIG = {
  MEMBERS: {
    TTL: 5 * 60 * 1000, // 5 minutes
    KEY: 'members-cache'
  },
  DASHBOARD_STATS: {
    TTL: 2 * 60 * 1000, // 2 minutes
    KEY: 'dashboard-stats-cache'
  },
  ATTENDANCE: {
    TTL: 1 * 60 * 1000, // 1 minute
    KEY: 'attendance-cache'
  },
  GIVING: {
    TTL: 5 * 60 * 1000, // 5 minutes
    KEY: 'giving-cache'
  },
  EVENTS: {
    TTL: 10 * 60 * 1000, // 10 minutes
    KEY: 'events-cache'
  }
} as const

/**
 * Generic cache manager
 */
export class CacheManager<T> {
  private cache: T | null = null
  private timestamp = 0
  private promise: Promise<T> | null = null

  constructor(private ttl: number) {}

  isValid(): boolean {
    return this.cache !== null && Date.now() - this.timestamp < this.ttl
  }

  get(): T | null {
    return this.isValid() ? this.cache : null
  }

  set(data: T): void {
    this.cache = data
    this.timestamp = Date.now()
  }

  clear(): void {
    this.cache = null
    this.timestamp = 0
    this.promise = null
  }

  setPromise(promise: Promise<T>): void {
    this.promise = promise
  }

  getPromise(): Promise<T> | null {
    return this.promise
  }

  clearPromise(): void {
    this.promise = null
  }
}
