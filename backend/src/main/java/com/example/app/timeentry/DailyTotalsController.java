package com.example.app.timeentry;

import com.example.app.account.CurrentUser;
import com.example.app.integration.HolidayClient;
import com.example.app.integration.HolidayClient.Holiday;
import com.example.app.integration.HolidayClient.HolidaysUnavailable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The caller's hours per day (from the daily_totals view) and the public holidays of the period. */
@RestController
public class DailyTotalsController {

  public record Day(LocalDate date, BigDecimal hours) {}

  public record HolidayMark(LocalDate date, String name) {}

  public record Totals(List<Day> days, List<HolidayMark> holidays, boolean holidaysAvailable) {}

  private static final Pattern COUNTRY = Pattern.compile("^[A-Z]{2}$");

  private final DailyTotalsRepository totals;
  private final HolidayClient holidayClient;
  private final String defaultCountry;

  public DailyTotalsController(
      DailyTotalsRepository totals,
      HolidayClient holidayClient,
      @Value("${app.default-country:NL}") String defaultCountry) {
    this.totals = totals;
    this.holidayClient = holidayClient;
    this.defaultCountry = defaultCountry;
  }

  @GetMapping("/api/daily-totals")
  @PreAuthorize("hasAnyRole('Admin', 'Reader')")
  public Totals daily(
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
      JwtAuthenticationToken auth) {
    List<Day> days =
        totals.totals(CurrentUser.of(auth).subject(), from, to).stream()
            .map(d -> new Day(d.getDate(), d.getHours()))
            .toList();
    String country = countryOf(auth);
    List<HolidayMark> marks = new ArrayList<>();
    boolean available = true;
    try {
      for (int year = from.getYear(); year <= to.getYear(); year++) {
        for (Holiday h : holidayClient.holidays(year, country)) {
          if (!h.date().isBefore(from) && !h.date().isAfter(to)) {
            marks.add(new HolidayMark(h.date(), h.name()));
          }
        }
      }
    } catch (HolidaysUnavailable e) {
      marks.clear();
      available = false;
    }
    return new Totals(days, marks, available);
  }

  /** The profile's `country` claim, else the product-setting default. */
  private String countryOf(JwtAuthenticationToken auth) {
    String claim = auth.getToken().getClaimAsString("country");
    String code = claim == null ? "" : claim.strip().toUpperCase();
    return COUNTRY.matcher(code).matches() ? code : defaultCountry;
  }
}
