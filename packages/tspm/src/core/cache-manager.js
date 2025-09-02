const fs = require('fs-extra');
const path = require('path');

class CacheManager {
  constructor(config = {}) {
    this.config = {
      enabled: config.cacheEnabled !== false,
      ttl: config.cacheTTL || 300000, // 5 minutes default
      maxSize: config.cacheMaxSize || 1000,
      persistence: config.cachePersistence || false,
      persistencePath: config.cachePersistencePath || './cache/tspm-cache.json',
      evictionStrategy: config.evictionStrategy || 'lru', // 'lru' or 'fifo'
      adaptiveTTL: config.adaptiveTTL || false, // Enable adaptive TTL based on access patterns
      cacheWarming: config.cacheWarming || false, // Enable cache warming for frequently accessed items
      ...config
    };
    
    this.cache = new Map();
    this.accessTimes = new Map();
    this.insertionTimes = new Map();
    this.accessCounts = new Map(); // Track access frequency for adaptive TTL
    this.hits = 0;
    this.misses = 0;
    this.cacheWarmingPatterns = new Map(); // Patterns for cache warming
    
    // Load cache from disk if persistence is enabled
    if (this.config.persistence) {
      this.loadCache();
    }
  }

  /**
   * Get an item from the cache
   * @param {string} key - Cache key
   * @returns {*} Cached value or null if not found/expired
   */
  get(key) {
    if (!this.config.enabled) return null;
    
    const item = this.cache.get(key);
    
    if (!item) {
      this.misses++;
      return null;
    }
    
    // Check if item has expired
    if (Date.now() - item.timestamp > this.config.ttl) {
      this.cache.delete(key);
      this.accessTimes.delete(key);
      this.insertionTimes.delete(key);
      this.misses++;
      return null;
    }
    
    // Update access time
    this.accessTimes.set(key, Date.now());
    this.accessCounts.set(key, (this.accessCounts.get(key) || 0) + 1);
    this.hits++;
    return item.value;
  }

  /**
   * Set an item in the cache
   * @param {string} key - Cache key
   * @param {*} value - Value to cache
   * @param {number} customTTL - Custom TTL for this item (optional)
   */
  set(key, value, customTTL = null) {
    if (!this.config.enabled) return;
    
    // Check if we need to evict items due to size limit
    if (this.cache.size >= this.config.maxSize) {
      this.evict();
    }
    
    // Calculate TTL - use custom TTL or adaptive TTL if enabled
    let ttl = customTTL || this.config.ttl;
    if (this.config.adaptiveTTL && this.accessCounts.has(key)) {
      // Increase TTL for frequently accessed items
      const accessCount = this.accessCounts.get(key);
      if (accessCount > 10) { // If accessed more than 10 times
        ttl = Math.min(ttl * 2, this.config.ttl * 10); // Up to 10x TTL
      }
    }
    
    // Store the item with timestamp
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl: ttl
    });
    
    // Update access time and insertion time
    const now = Date.now();
    this.accessTimes.set(key, now);
    this.insertionTimes.set(key, now);
    
    // Initialize access count if not exists
    if (!this.accessCounts.has(key)) {
      this.accessCounts.set(key, 0);
    }
  }

  /**
   * Delete an item from the cache
   * @param {string} key - Cache key to delete
   */
  delete(key) {
    if (!this.config.enabled) return;
    
    this.cache.delete(key);
    this.accessTimes.delete(key);
    this.insertionTimes.delete(key);
  }

  /**
   * Clear the entire cache
   */
  clear() {
    this.cache.clear();
    this.accessTimes.clear();
    this.insertionTimes.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Check if an item exists in the cache
   * @param {string} key - Cache key
   * @returns {boolean} True if item exists and is not expired
   */
  has(key) {
    if (!this.config.enabled) return false;
    
    const item = this.cache.get(key);
    if (!item) return false;
    
    // Check if item has expired using item-specific TTL or default
    const ttl = item.ttl || this.config.ttl;
    if (Date.now() - item.timestamp > ttl) {
      this.cache.delete(key);
      this.accessTimes.delete(key);
      this.insertionTimes.delete(key);
      this.accessCounts.delete(key);
      return false;
    }
    
    return true;
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    const totalRequests = this.hits + this.misses;
    const hitRate = totalRequests > 0 ? (this.hits / totalRequests) * 100 : 0;
    
    return {
      enabled: this.config.enabled,
      size: this.cache.size,
      maxSize: this.config.maxSize,
      hits: this.hits,
      misses: this.misses,
      hitRate: hitRate.toFixed(2) + '%',
      ttl: this.config.ttl,
      persistence: this.config.persistence,
      evictionStrategy: this.config.evictionStrategy
    };
  }

  /**
   * Add a pattern for cache warming
   * @param {string} pattern - Pattern to match keys
   * @param {Function} warmer - Function to warm the cache
   */
  addCacheWarmingPattern(pattern, warmer) {
    if (!this.config.cacheWarming) return;
    
    this.cacheWarmingPatterns.set(pattern, warmer);
  }

  /**
   * Warm the cache based on registered patterns
   */
  async warmCache() {
    if (!this.config.cacheWarming || this.cacheWarmingPatterns.size === 0) return;
    
    console.log('Warming cache with', this.cacheWarmingPatterns.size, 'patterns');
    
    for (const [pattern, warmer] of this.cacheWarmingPatterns) {
      try {
        await warmer();
      } catch (error) {
        console.warn('Failed to warm cache for pattern', pattern, error.message);
      }
    }
  }

  /**
   * Get frequently accessed items
   * @param {number} minAccessCount - Minimum access count
   * @returns {Array} Array of frequently accessed items
   */
  getFrequentlyAccessedItems(minAccessCount = 10) {
    const frequentItems = [];
    
    for (const [key, count] of this.accessCounts) {
      if (count >= minAccessCount) {
        frequentItems.push({
          key,
          accessCount: count,
          value: this.cache.get(key)?.value
        });
      }
    }
    
    // Sort by access count descending
    frequentItems.sort((a, b) => b.accessCount - a.accessCount);
    
    return frequentItems;
  }

  /**
   * Evict items based on the configured strategy
   */
  evict() {
    if (this.cache.size === 0) return;
    
    if (this.config.evictionStrategy === 'fifo') {
      this.evictFIFO();
    } else {
      this.evictLRU();
    }
  }

  /**
   * Evict the least recently used item
   */
  evictLRU() {
    if (this.cache.size === 0) return;
    
    let oldestKey = null;
    let oldestTime = Infinity;
    
    // Find the least recently accessed item
    for (const [key, time] of this.accessTimes) {
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = key;
      }
    }
    
    // Remove the oldest item
    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.accessTimes.delete(oldestKey);
      this.insertionTimes.delete(oldestKey);
    }
  }

  /**
   * Evict the first inserted item (FIFO)
   */
  evictFIFO() {
    if (this.cache.size === 0) return;
    
    let oldestKey = null;
    let oldestTime = Infinity;
    
    // Find the earliest inserted item
    for (const [key, time] of this.insertionTimes) {
      if (time < oldestTime) {
        oldestTime = time;
        oldestKey = key;
      }
    }
    
    // Remove the oldest item
    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.accessTimes.delete(oldestKey);
      this.insertionTimes.delete(oldestKey);
    }
  }

  /**
   * Get all keys in the cache
   * @returns {Array} Array of cache keys
   */
  keys() {
    if (!this.config.enabled) return [];
    
    // Filter out expired keys
    const validKeys = [];
    for (const [key, item] of this.cache) {
      if (Date.now() - item.timestamp <= this.config.ttl) {
        validKeys.push(key);
      } else {
        // Clean up expired items
        this.cache.delete(key);
        this.accessTimes.delete(key);
        this.insertionTimes.delete(key);
      }
    }
    
    return validKeys;
  }

  /**
   * Get the size of the cache (number of valid items)
   * @returns {number} Number of valid items in cache
   */
  size() {
    if (!this.config.enabled) return 0;
    
    // Count valid items
    let count = 0;
    for (const [key, item] of this.cache) {
      if (Date.now() - item.timestamp <= this.config.ttl) {
        count++;
      } else {
        // Clean up expired items
        this.cache.delete(key);
        this.accessTimes.delete(key);
        this.insertionTimes.delete(key);
      }
    }
    
    return count;
  }

  /**
   * Save cache to disk
   */
  async saveCache() {
    if (!this.config.persistence || !this.config.enabled) return;
    
    try {
      // Convert Map to plain object for serialization
      const cacheObject = {};
      for (const [key, value] of this.cache) {
        cacheObject[key] = value;
      }
      
      // Ensure directory exists
      const dir = path.dirname(this.config.persistencePath);
      await fs.ensureDir(dir);
      
      // Save cache to file
      await fs.writeJson(this.config.persistencePath, {
        cache: cacheObject,
        accessTimes: Object.fromEntries(this.accessTimes),
        insertionTimes: Object.fromEntries(this.insertionTimes),
        hits: this.hits,
        misses: this.misses,
        timestamp: Date.now(),
        config: {
          ttl: this.config.ttl,
          maxSize: this.config.maxSize,
          evictionStrategy: this.config.evictionStrategy
        }
      });
    } catch (error) {
      console.warn('Failed to save TSPM cache to disk:', error.message);
    }
  }

  /**
   * Load cache from disk
   */
  async loadCache() {
    if (!this.config.persistence || !this.config.enabled) return;
    
    try {
      const cacheData = await fs.readJson(this.config.persistencePath);
      
      // Check if cache is expired
      if (Date.now() - cacheData.timestamp > this.config.ttl) {
        await fs.remove(this.config.persistencePath);
        return;
      }
      
      // Restore cache data
      this.cache = new Map(Object.entries(cacheData.cache || {}));
      this.accessTimes = new Map(Object.entries(cacheData.accessTimes || {}));
      this.insertionTimes = new Map(Object.entries(cacheData.insertionTimes || {}));
      this.hits = cacheData.hits || 0;
      this.misses = cacheData.misses || 0;
      
      // Apply config from saved cache if available
      if (cacheData.config) {
        this.config.ttl = cacheData.config.ttl || this.config.ttl;
        this.config.maxSize = cacheData.config.maxSize || this.config.maxSize;
        this.config.evictionStrategy = cacheData.config.evictionStrategy || this.config.evictionStrategy;
      }
    } catch (error) {
      // File doesn't exist or is corrupted, start with empty cache
      if (error.code !== 'ENOENT') {
        console.warn('Failed to load TSPM cache from disk:', error.message);
      }
    }
  }

  /**
   * Close the cache manager and save cache if persistence is enabled
   */
  async close() {
    if (this.config.persistence && this.config.enabled) {
      await this.saveCache();
    }
  }
  
  /**
   * Preload items into the cache
   * @param {Object} items - Object with key-value pairs to preload
   */
  preload(items) {
    if (!this.config.enabled || !items || typeof items !== 'object') return;
    
    for (const [key, value] of Object.entries(items)) {
      this.set(key, value);
    }
  }
  
  /**
   * Remove expired items from the cache
   */
  cleanup() {
    if (!this.config.enabled) return;
    
    const now = Date.now();
    let removedCount = 0;
    
    for (const [key, item] of this.cache) {
      if (now - item.timestamp > this.config.ttl) {
        this.cache.delete(key);
        this.accessTimes.delete(key);
        this.insertionTimes.delete(key);
        removedCount++;
      }
    }
    
    return removedCount;
  }
}

module.exports = CacheManager;