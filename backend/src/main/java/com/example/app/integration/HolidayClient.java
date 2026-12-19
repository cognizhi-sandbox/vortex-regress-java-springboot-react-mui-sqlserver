package com.example.app.integration;

import java.net.http.HttpClient;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

/**
 * Client of holidays.v3: GET /api/v3/PublicHolidays/{year}/{countryCode}. Its address is
 * `app.integration.holidays.url` (VORTEX_INTERFACE_URL_HOLIDAYS_V3). The timeout, the retry rule
 * (a GET is safe to repeat: up to 3 tries, waiting longer each time with a random part, on a server
 * error or no answer only) and the error mapping (one {@link HolidaysUnavailable}) are set here.
 */
@Component
public class HolidayClient {

  private static final Logger log = LoggerFactory.getLogger(HolidayClient.class);
  private static final int TRIES = 3;

  /** One public holiday as the service names it. */
  public record Holiday(LocalDate date, String name) {}

  /** The service did not give the holidays. */
  public static class HolidaysUnavailable extends RuntimeException {
    public HolidaysUnavailable(String message, Throwable cause) {
      super(message, cause);
    }
  }

  private record Wire(LocalDate date, String name) {}

  private final String base;
  private final RestClient http;

  public HolidayClient(
      RestClient.Builder builder, @Value("${app.integration.holidays.url:}") String base) {
    this.base = base.strip();
    JdkClientHttpRequestFactory factory =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(2))
                .build());
    factory.setReadTimeout(Duration.ofSeconds(3));
    this.http =
        builder
            .requestFactory(factory)
            .baseUrl(this.base.isEmpty() ? "http://holidays.invalid" : this.base)
            .build();
  }

  /** The public holidays of the year in the country. */
  public List<Holiday> holidays(int year, String countryCode) {
    if (base.isEmpty()) {
      throw new HolidaysUnavailable("VORTEX_INTERFACE_URL_HOLIDAYS_V3 is not set", null);
    }
    RuntimeException last = null;
    for (int attempt = 1; attempt <= TRIES; attempt++) {
      try {
        List<Wire> body =
            http.get()
                .uri("/api/v3/PublicHolidays/{year}/{country}", year, countryCode)
                .retrieve()
                .body(new ParameterizedTypeReference<List<Wire>>() {});
        return (body == null ? List.<Wire>of() : body)
            .stream().map(w -> new Holiday(w.date(), w.name())).toList();
      } catch (HttpServerErrorException | ResourceAccessException e) {
        last = e;
        if (attempt < TRIES) pause(attempt);
      } catch (RuntimeException e) {
        throw new HolidaysUnavailable("The holidays could not be read", e);
      }
    }
    log.warn("Holidays not available for {}/{}: {}", year, countryCode, last.getClass().getSimpleName());
    throw new HolidaysUnavailable("The holidays service did not answer", last);
  }

  private static void pause(int attempt) {
    long millis = 100L * attempt + ThreadLocalRandom.current().nextLong(0, 100);
    try {
      Thread.sleep(millis);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }
}
