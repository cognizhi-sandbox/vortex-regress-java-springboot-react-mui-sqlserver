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
}
