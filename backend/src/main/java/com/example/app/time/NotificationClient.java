package com.example.app.time;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * The client of interface notification.v1 (operation POST /v1/notifications). Its address is
 * `app.integration.notification.url`, read from VORTEX_INTERFACE_URL_NOTIFICATION_V1 first. The
 * timeouts and the mapping of every failure to {@link NotificationException} are set here, once.
 * One attempt, no retry: telling the service twice is not safe. The caller decides what a failure
 * means; the save does not depend on it.
 */
@Component
public class NotificationClient {

  static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(2);
  static final Duration READ_TIMEOUT = Duration.ofSeconds(5);

  private final String base;
  private final RestClient http;

  public NotificationClient(
      RestClient.Builder builder, @Value("${app.integration.notification.url:}") String base) {
    this.base = base.strip();
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(CONNECT_TIMEOUT);
    factory.setReadTimeout(READ_TIMEOUT);
    this.http =
        builder
            .requestFactory(factory)
            .baseUrl(this.base.isEmpty() ? "http://notification-service.invalid" : this.base)
            .build();
  }

  /** Tells the service a time entry was saved. */
  public void saved(String subject, long entryId) {
    if (base.isEmpty()) {
      throw new NotificationException(
          "The Notification service has no address: set VORTEX_INTERFACE_URL_NOTIFICATION_V1.",
          null);
    }
    Map<String, String> body = new LinkedHashMap<>();
    body.put("event", "time_entry_saved");
    body.put("subject", subject);
    body.put("entryId", String.valueOf(entryId));
    String requestId = MDC.get("request_id");
    try {
      http.post()
          .uri("/v1/notifications")
          .headers(
              h -> {
                if (requestId != null) h.set("X-Request-Id", requestId);
              })
          .body(body)
          .retrieve()
          .toBodilessEntity();
    } catch (RestClientException e) {
      throw new NotificationException("The Notification service did not accept the call", e);
    }
  }
}
