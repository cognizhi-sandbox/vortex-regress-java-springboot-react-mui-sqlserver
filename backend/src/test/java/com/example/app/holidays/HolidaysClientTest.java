package com.example.app.holidays;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThat;

import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.stubbing.Scenario;
import java.time.Duration;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

class HolidaysClientTest {

  private static final String PATH = "/api/v3/PublicHolidays/2026/DE";
  private static final String BODY =
      "[{\"date\":\"2026-12-25\",\"localName\":\"Weihnachten\",\"name\":\"Christmas Day\",\"countryCode\":\"DE\","
          + "\"fixed\":true,\"global\":true,\"counties\":null,\"launchYear\":null,\"types\":[\"Public\"]}]";

  private WireMockServer service;
  private HolidaysClient client;

  @BeforeEach
  void start() {
    service = new WireMockServer(options().dynamicPort());
    service.start();
    client = new HolidaysClient(RestClient.builder(), service.baseUrl(), Duration.ofMillis(700));
  }

  @AfterEach
  void stop() {
    service.stop();
  }

  @Test
  @DisplayName("[CGNZ101-C-0010] a holiday of the service is returned with its date and name")
  void returnsHolidays() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody(BODY)));
    HolidaysClient.Result result = client.forYear(2026, "DE");
    assertThat(result.available()).isTrue();
    assertThat(result.holidays()).containsExactly(new HolidaysClient.Holiday(LocalDate.of(2026, 12, 25), "Christmas Day"));
    service.verify(1, getRequestedFor(urlEqualTo(PATH)));
  }

  @Test
  @DisplayName("[CGNZ101-C-0011] the request path carries the country code it was given")
  void usesTheCountry() {
    service.stubFor(get("/api/v3/PublicHolidays/2025/FR").willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody("[]")));
    assertThat(client.forYear(2025, "FR").available()).isTrue();
    service.verify(1, getRequestedFor(urlEqualTo("/api/v3/PublicHolidays/2025/FR")));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] a 500 is retried up to three attempts in all, then reported as unavailable")
  void retriesThenUnavailable() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(500)));
    HolidaysClient.Result result = client.forYear(2026, "DE");
    assertThat(result.available()).isFalse();
    assertThat(result.holidays()).isEmpty();
    service.verify(3, getRequestedFor(urlEqualTo(PATH)));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] an attempt that fails is retried and a later success is used")
  void retriesThenSucceeds() {
    service.stubFor(get(PATH).inScenario("flaky").whenScenarioStateIs(Scenario.STARTED).willReturn(aResponse().withStatus(503)).willSetStateTo("second"));
    service.stubFor(get(PATH).inScenario("flaky").whenScenarioStateIs("second").willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody(BODY)));
    HolidaysClient.Result result = client.forYear(2026, "DE");
    assertThat(result.available()).isTrue();
    assertThat(result.holidays()).hasSize(1);
    service.verify(2, getRequestedFor(urlEqualTo(PATH)));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] an answer slower than the read timeout is unavailable, not an error")
  void timesOut() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withFixedDelay(2000).withBody("[]")));
    assertThat(client.forYear(2026, "DE").available()).isFalse();
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] a client error (4xx) is not retried")
  void doesNotRetryA4xx() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(404)));
    assertThat(client.forYear(2026, "DE").available()).isFalse();
    service.verify(1, getRequestedFor(urlEqualTo(PATH)));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] an unreachable service is unavailable")
  void unreachable() {
    service.stop();
    assertThat(client.forYear(2026, "DE").available()).isFalse();
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] a client with no address is unavailable")
  void noAddress() {
    assertThat(new HolidaysClient(RestClient.builder(), "", Duration.ofSeconds(1)).forYear(2026, "DE").available()).isFalse();
  }

  private static String json(String body) {
    return body;
  }

  @Test
  @DisplayName("[CGNZ101-C-0010] an entry without a date is left out and a missing name becomes empty")
  void leavesOutEntriesWithoutADate() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json")
        .withBody(json("[{\"date\":null,\"name\":\"No date\"},{\"date\":\"2026-01-01\"}]"))));
    HolidaysClient.Result result = client.forYear(2026, "DE");
    assertThat(result.available()).isTrue();
    assertThat(result.holidays()).containsExactly(new HolidaysClient.Holiday(LocalDate.of(2026, 1, 1), ""));
  }

  @Test
  @DisplayName("[CGNZ101-C-0010] an empty answer is available with no holidays")
  void emptyAnswer() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody("[]")));
    HolidaysClient.Result result = client.forYear(2026, "DE");
    assertThat(result.available()).isTrue();
    assertThat(result.holidays()).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] an unreadable answer is unavailable and tried once")
  void unreadableAnswer() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody("{not json")));
    assertThat(client.forYear(2026, "DE").available()).isFalse();
    service.verify(1, getRequestedFor(urlEqualTo(PATH)));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] the request id of the caller is passed on, and none is sent without one")
  void passesTheRequestId() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody("[]")));
    org.slf4j.MDC.put("request_id", "req-123");
    try {
      client.forYear(2026, "DE");
    } finally {
      org.slf4j.MDC.remove("request_id");
    }
    client.forYear(2026, "DE");
    service.verify(1, getRequestedFor(urlEqualTo(PATH)).withHeader("X-Request-Id", com.github.tomakehurst.wiremock.client.WireMock.equalTo("req-123")));
    service.verify(1, getRequestedFor(urlEqualTo(PATH)).withoutHeader("X-Request-Id"));
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] each failed call is counted once, and a success is not counted")
  void countsFailures() {
    io.micrometer.core.instrument.simple.SimpleMeterRegistry meters = new io.micrometer.core.instrument.simple.SimpleMeterRegistry();
    HolidaysClient counted = new HolidaysClient(RestClient.builder(), service.baseUrl(), Duration.ofMillis(700), meters);
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(500)));
    counted.forYear(2026, "DE");
    service.stubFor(get("/api/v3/PublicHolidays/2025/DE").willReturn(aResponse().withStatus(404)));
    counted.forYear(2025, "DE");
    service.stubFor(get("/api/v3/PublicHolidays/2024/DE").willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody("[]")));
    counted.forYear(2024, "DE");
    assertThat(meters.get("holidays_unavailable").tag("interface", "holidays.v3").counter().count()).isEqualTo(2.0);
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] the attempts wait 200 ms, then 400 ms, before the next one")
  void backsOff() {
    service.stubFor(get(PATH).willReturn(aResponse().withStatus(500)));
    long start = System.nanoTime();
    client.forYear(2026, "DE");
    long ms = (System.nanoTime() - start) / 1_000_000;
    assertThat(ms).isGreaterThanOrEqualTo(600).isLessThan(1500);
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] the service's constants are three attempts and a two-second connect")
  void constants() {
    assertThat(HolidaysClient.ATTEMPTS).isEqualTo(3);
    assertThat(HolidaysClient.CONNECT_TIMEOUT).isEqualTo(Duration.ofSeconds(2));
    assertThat(HolidaysClient.INTERFACE_KEY).isEqualTo("holidays.v3");
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] a blank address counts as no address")
  void blankAddress() {
    HolidaysClient blank = new HolidaysClient(RestClient.builder(), "   ", Duration.ofSeconds(1));
    assertThat(blank.forYear(2026, "DE").available()).isFalse();
  }
}
