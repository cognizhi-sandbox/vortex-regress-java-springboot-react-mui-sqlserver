package com.example.app.holidays;

import com.example.app.VortexNotImplemented;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.client.RestClient;

public class HolidaysClient {

  /** One public holiday. */
  public record Holiday(LocalDate date, String name) {}

  /** The holidays of a year, or "unavailable" when the service could not be reached. */
  public record Result(boolean available, List<Holiday> holidays) {}

  public HolidaysClient(RestClient.Builder builder, String base, Duration readTimeout) {
    throw new VortexNotImplemented();
  }

  public Result forYear(int year, String country) {
    throw new VortexNotImplemented();
  }
}
