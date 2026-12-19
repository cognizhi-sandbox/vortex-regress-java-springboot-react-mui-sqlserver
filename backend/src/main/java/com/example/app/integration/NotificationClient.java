package com.example.app.integration;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Client of notification.v1 (POST /v1/notifications). Its address is a setting
 * (`app.integration.notification.url`, from VORTEX_INTERFACE_URL_NOTIFICATION_V1). A save never
 * waits for it and never fails because of it: the call runs on its own thread after the entry is
 * committed, with its own timeouts (3 s to connect, 5 s to answer), and any failure is only logged
 * (without the note).
 */
@Component
public class NotificationClient implements DisposableBean {

  private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

  private final String base;
  private final RestClient http;
  private final ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();

  public NotificationClient(
      RestClient.Builder builder, @Value("${app.integration.notification.url:}") String base) {
    this.base = base.strip();
    // HTTP/1.1 with a time limit on connecting and on waiting for the answer (AVL-002).
    JdkClientHttpRequestFactory factory =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(3))
                .build());
    factory.setReadTimeout(Duration.ofSeconds(5));
    this.http =
        builder
            .requestFactory(factory)
            .baseUrl(this.base.isEmpty() ? "http://notification.invalid" : this.base)
            .build();
  }

  /** Tells the service a time entry was saved. Returns at once. */
  public void timeEntrySaved(String subject, long entryId) {
    executor.execute(() -> send(subject, entryId));
  }

  private void send(String subject, long entryId) {
    if (base.isEmpty()) {
      log.warn("Notification not sent for entry {}: VORTEX_INTERFACE_URL_NOTIFICATION_V1 is not set", entryId);
      return;
    }
    try {
      http.post()
          .uri("/v1/notifications")
          .contentType(MediaType.APPLICATION_JSON)
          .body(Map.of("event", "time_entry_saved", "subject", subject, "entryId", String.valueOf(entryId)))
          .retrieve()
          .toBodilessEntity();
    } catch (RuntimeException e) {
      log.warn("Notification not sent for entry {}: {}", entryId, e.getClass().getSimpleName());
    }
  }

  @Override
  public void destroy() {
    executor.shutdown();
  }
}
