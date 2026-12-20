package com.example.app.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ExpiringCacheTest {

  @Test
  @DisplayName("an entry is returned until its time is up, then it is gone")
  void expires() throws InterruptedException {
    ExpiringCache cache = new ExpiringCache(1);
    cache.put("k", "v");
    assertThat(cache.get("k", String.class)).isEqualTo("v");
    assertThat(cache.get("k", () -> "other")).isEqualTo("v");
    Thread.sleep(1100);
    assertThat(cache.get("k")).isNull();
    assertThat(cache.get("k", () -> "loaded")).isEqualTo("loaded");
    cache.evict("k");
    assertThat(cache.get("k")).isNull();
    cache.put("a", 1);
    cache.clear();
    assertThat(cache.get("a")).isNull();
  }

  @Test
  @DisplayName("a negative time keeps nothing")
  void negativeKeepsNothing() {
    ExpiringCache cache = new ExpiringCache(-1);
    cache.put("k", "v");
    assertThat(cache.get("k")).isNull();
  }

  @Test
  @DisplayName("the cache is named jwk-set and its native cache holds what was put")
  void nameAndNative() {
    ExpiringCache cache = new ExpiringCache(60);
    assertThat(cache.getName()).isEqualTo("jwk-set");
    cache.put("k", "v");
    assertThat(((java.util.Map<?, ?>) cache.getNativeCache()).containsKey("k")).isTrue();
    cache.evict("k");
    assertThat(((java.util.Map<?, ?>) cache.getNativeCache()).containsKey("k")).isFalse();
  }

  @Test
  @DisplayName("an expired entry is removed, and a typed read of a missing key is null")
  void expiredIsRemoved() {
    ExpiringCache cache = new ExpiringCache(0);
    cache.put("k", "v");
    assertThat(cache.get("k", String.class)).isNull();
    assertThat(((java.util.Map<?, ?>) cache.getNativeCache())).isEmpty();
  }

  @Test
  @DisplayName("a loader that fails is wrapped and nothing is cached")
  void failingLoader() {
    ExpiringCache cache = new ExpiringCache(60);
    org.assertj.core.api.Assertions.assertThatThrownBy(
            () -> cache.get("k", () -> {
              throw new IllegalStateException("boom");
            }))
        .isInstanceOf(org.springframework.cache.Cache.ValueRetrievalException.class)
        .hasCauseInstanceOf(IllegalStateException.class);
    assertThat(cache.get("k")).isNull();
  }

  @Test
  @DisplayName("a loaded value is kept for the next read")
  void loadedIsKept() {
    ExpiringCache cache = new ExpiringCache(60);
    assertThat(cache.get("k", () -> "first")).isEqualTo("first");
    assertThat(cache.get("k", () -> "second")).isEqualTo("first");
  }
}
