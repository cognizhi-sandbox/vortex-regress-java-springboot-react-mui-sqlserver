package com.example.app.time;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.equalToJson;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.postRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.github.tomakehurst.wiremock.WireMockServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.web.client.RestClient;

class NotificationClientTest {

  private WireMockServer service;
  private NotificationClient client;

  @BeforeEach
  void start() {
    service = new WireMockServer(options().dynamicPort());
    service.start();
    client = new NotificationClient(RestClient.builder(), service.baseUrl());
  }

  @AfterEach
  void stop() {
    MDC.clear();
    service.stop();
  }

  @Test
  @DisplayName("[CGNZ101-C-0030] posts one notification with the event, subject and entry id")
  void posts() {
    service.stubFor(post("/v1/notifications").willReturn(aResponse().withStatus(202).withHeader("Content-Type", "application/json").withBody("{\"id\":\"n-1\"}")));
    MDC.put("request_id", "req-1");
    client.saved("user-7", 42L);
    service.verify(
        1,
        postRequestedFor(urlEqualTo("/v1/notifications"))
            .withHeader("X-Request-Id", com.github.tomakehurst.wiremock.client.WireMock.equalTo("req-1"))
            .withRequestBody(
                equalToJson("{\"event\":\"time_entry_saved\",\"subject\":\"user-7\",\"entryId\":\"42\"}")));
  }

  @Test
  @DisplayName("[CGNZ101-C-0031] a 500 answer becomes a NotificationException, with no retry")
  void mapsAnError() {
    service.stubFor(post("/v1/notifications").willReturn(aResponse().withStatus(500)));
    assertThatThrownBy(() -> client.saved("user-7", 42L)).isInstanceOf(NotificationException.class);
    service.verify(1, postRequestedFor(urlEqualTo("/v1/notifications")));
  }

  @Test
  @DisplayName("[CGNZ101-C-0031] an unreachable service becomes a NotificationException")
  void mapsNoConnection() {
    service.stop();
    assertThatThrownBy(() -> client.saved("user-7", 42L)).isInstanceOf(NotificationException.class);
  }
}
