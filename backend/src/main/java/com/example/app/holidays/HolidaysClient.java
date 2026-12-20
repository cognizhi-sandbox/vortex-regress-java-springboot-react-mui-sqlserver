package com.example.app.holidays;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * The client of interface holidays.v3 (operation GET /api/v3/PublicHolidays/{year}/{countryCode}).
 * Its address is `app.integration.holidays.url`, read from VORTEX_INTERFACE_URL_HOLIDAYS_V3 first.
 * The timeouts, the retry rule and the mapping of every failure to an "unavailable" result are set
 * here, once. The call is a read, so it is safe to repeat: at most 3 attempts in all, waiting
 * 200 ms, then 400 ms, each with a random extra of up to 100 ms. A failure is logged once, with the
 * interface key and the request id (no personal data), and counted; it never throws, since the
 * chart is still worth showing without the marks.
 */
@Component
public class HolidaysClient {

  static final String INTERFACE_KEY = "holidays.v3";
  static final int ATTEMPTS = 3;
  static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(2);
  static final long BACKOFF_MS = 200;
  static final long JITTER_MS = 100;

  private static final Logger log = LoggerFactory.getLogger(HolidaysClient.class);

  /** One public holiday. */
  public record Holiday(LocalDate date, String name) {}

  /** The holidays of a year, or "unavailable" when the service could not give them. */
  public record Result(boolean available, List<Holiday> holidays) {
    static Result unavailable() {
      return new Result(false, List.of());
    }
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  record Wire(LocalDate date, String name) {}

  private final String base;
  private final RestClient http;
  private final Counter failures;

  /** A client whose failures are counted in a registry of its own, for a test. */
  public HolidaysClient(RestClient.Builder builder, String base, Duration readTimeout) {
    this(builder, base, readTimeout, new SimpleMeterRegistry());
  }

  @Autowired
  public HolidaysClient(
      RestClient.Builder builder,
      @Value("${app.integration.holidays.url:}") String base,
      @Value("${app.integration.holidays.read-timeout:5s}") Duration readTimeout,
      MeterRegistry meters) {
    this.base = base.strip();
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(CONNECT_TIMEOUT);
    factory.setReadTimeout(readTimeout);
    this.http =
        builder
            .requestFactory(factory)
            .baseUrl(this.base.isEmpty() ? "http://holidays-service.invalid" : this.base)
            .build();
    this.failures =
        Counter.builder("holidays_unavailable")
            .description("Calls to the Holidays service that gave no answer")
            .tag("interface", INTERFACE_KEY)
            .register(meters);
  }

  /** The public holidays of a year in a country, or unavailable. Never throws. */
  public Result forYear(int year, String country) {
    if (base.isEmpty()) {
      return failed("no address is set (VORTEX_INTERFACE_URL_HOLIDAYS_V3)");
    }
    String requestId = MDC.get("request_id");
    String reason = "";
    for (int attempt = 1; attempt <= ATTEMPTS; attempt++) {
      try {
        Wire[] found =
            http.get()
                .uri("/api/v3/PublicHolidays/{year}/{country}", year, country)
                .headers(
                    h -> {
                      if (requestId != null) h.set("X-Request-Id", requestId);
                    })
                .retrieve()
                .body(Wire[].class);
        List<Holiday> holidays =
            found == null
                ? List.of()
                : java.util.Arrays.stream(found)
                    .filter(w -> w.date() != null)
                    .map(w -> new Holiday(w.date(), w.name() == null ? "" : w.name()))
                    .toList();
        return new Result(true, holidays);
      } catch (HttpServerErrorException | ResourceAccessException e) {
        reason = e.getClass().getSimpleName();
        if (attempt < ATTEMPTS) pause(attempt);
      } catch (RestClientException e) {
        // A 4xx or an unreadable answer: repeating the call would not change it.
        return failed(e.getClass().getSimpleName());
      }
    }
    return failed(reason);
  }

  private Result failed(String reason) {
    failures.increment();
    log.warn("Holidays service unavailable interface={} reason={}", INTERFACE_KEY, reason);
    return Result.unavailable();
  }

  private static void pause(int attempt) {
    long wait = (BACKOFF_MS << (attempt - 1)) + ThreadLocalRandom.current().nextLong(JITTER_MS + 1);
    try {
      Thread.sleep(wait);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }
}
