import test from "node:test";
import assert from "node:assert";
import { LRUCache } from "../../src/utils/cache.js";

test("LRUCache - set and get", () => {
  const cache = new LRUCache(5, 1000);
  cache.set("key1", "value1");
  assert.strictEqual(cache.get("key1"), "value1");
});

test("LRUCache - miss returns undefined", () => {
  const cache = new LRUCache(5, 1000);
  assert.strictEqual(cache.get("nonexistent"), undefined);
});

test("LRUCache - TTL expiration", async () => {
  const cache = new LRUCache(5, 100); // 100ms TTL
  cache.set("temp", "data");
  assert.strictEqual(cache.get("temp"), "data");

  // Wait for TTL to expire
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.strictEqual(cache.get("temp"), undefined);
});

test("LRUCache - LRU eviction", () => {
  const cache = new LRUCache(3, 10000);
  cache.set("a", 1);
  cache.set("b", 2);
  cache.set("c", 3);
  
  // Access "a" to make it most recently used
  cache.get("a");

  // Add "d", this should evict "b" since it is now the least recently used
  cache.set("d", 4);

  assert.strictEqual(cache.get("a"), 1);
  assert.strictEqual(cache.get("b"), undefined); // Evicted
  assert.strictEqual(cache.get("c"), 3);
  assert.strictEqual(cache.get("d"), 4);
});

test("LRUCache - manual invalidation", () => {
  const cache = new LRUCache(5, 10000);
  cache.set("item", "123");
  assert.strictEqual(cache.get("item"), "123");

  cache.invalidate("item");
  assert.strictEqual(cache.get("item"), undefined);
});

test("LRUCache - clear", () => {
  const cache = new LRUCache(5, 10000);
  cache.set("x", 1);
  cache.set("y", 2);
  cache.clear();
  assert.strictEqual(cache.get("x"), undefined);
  assert.strictEqual(cache.get("y"), undefined);
});

