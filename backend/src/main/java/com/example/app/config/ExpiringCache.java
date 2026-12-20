package com.example.app.config;

import java.time.Duration;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.cache.Cache;

/** A small cache whose entries expire after a fixed time, for the identity provider's keys. */
final class ExpiringCache implements Cache {

  private record Entry(Object value, long expiresAtNanos) {}

  private final ConcurrentHashMap<Object, Entry> entries = new ConcurrentHashMap<>();
  private final long ttlNanos;

  ExpiringCache(long seconds) {
    this.ttlNanos = Duration.ofSeconds(Math.max(0, seconds)).toNanos();
  }

  @Override
  public String getName() {
    return "jwk-set";
  }

  @Override
  public Object getNativeCache() {
    return entries;
  }

  @Override
  public ValueWrapper get(Object key) {
    Entry e = entries.get(key);
    if (e == null || System.nanoTime() - e.expiresAtNanos() >= 0) {
      entries.remove(key);
      return null;
    }
    return () -> e.value();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> T get(Object key, Class<T> type) {
    ValueWrapper w = get(key);
    return w == null ? null : (T) w.get();
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> T get(Object key, Callable<T> loader) {
    ValueWrapper w = get(key);
    if (w != null) return (T) w.get();
    try {
      T value = loader.call();
      put(key, value);
      return value;
    } catch (Exception e) {
      throw new ValueRetrievalException(key, loader, e);
    }
  }

  @Override
  public void put(Object key, Object value) {
    entries.put(key, new Entry(value, System.nanoTime() + ttlNanos));
  }

  @Override
  public void evict(Object key) {
    entries.remove(key);
  }

  @Override
  public void clear() {
    entries.clear();
  }
}
