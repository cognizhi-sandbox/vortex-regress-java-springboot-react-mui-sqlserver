package com.example.app.time;

import com.example.app.holidays.HolidayCountry;
import com.example.app.holidays.HolidaysClient;
import jakarta.persistence.EntityManager;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * The chart's data: hours per day, read from the daily_totals view (db/objects.sql), with the
 * public holidays of the user's country in the same years. A user gets their own days; an Admin may
 * ask for `scope=all`, which sums every user's hours per date and is refused (403) for a Reader.
 * With no range every date is listed, newest first; a range is at most 92 days. A page is at most
 * 100 days. When the Holidays service gives no answer the days are still returned, with
 * `holidaysAvailable` false.
 */
@RestController
@Validated
public class DailyTotalsController {

  static final int MAX_SPAN_DAYS = 92;

  /** One day's total; `owner` is null when the days of every user are summed. */
  public record DayTotal(LocalDate date, String owner, BigDecimal totalHours) {}

  public record HolidayMark(LocalDate date, String name) {}

  public record DailyTotalsPage(
      List<DayTotal> content,
      int page,
      int size,
      long totalElements,
      int totalPages,
      List<HolidayMark> holidays,
      boolean holidaysAvailable,
      String country) {}

  private final EntityManager em;
  private final HolidaysClient holidays;
  private final String defaultCountry;

  public DailyTotalsController(
      EntityManager em,
      HolidaysClient holidays,
      @Value("${app.holidays.default-country:GB}") String defaultCountry) {
    this.em = em;
    this.holidays = holidays;
    this.defaultCountry = defaultCountry;
  }

  @GetMapping("/api/daily-totals")
  @PreAuthorize("hasAnyRole('Reader', 'Admin') and (#scope != 'all' or hasRole('Admin'))")
  @Transactional(readOnly = true, timeout = 5)
  public DailyTotalsPage list(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "own") @Pattern(regexp = "own|all", message = "must be own or all")
          String scope,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
      @RequestParam(defaultValue = "0") @Min(value = 0, message = "must be 0 or more") int page,
      @RequestParam(defaultValue = "100")
          @Min(value = 1, message = "must be 1 or more")
          @Max(value = 100, message = "must be 100 or less")
          int size) {
    if ((from == null) != (to == null)) {
      throw TimeEntryException.invalid("Give both from and to, or neither.");
    }
    if (from != null && (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > MAX_SPAN_DAYS)) {
      throw TimeEntryException.invalid(
          "The range must run forwards and span at most " + MAX_SPAN_DAYS + " days.");
    }
    boolean all = scope.equals("all");
    String where = (all ? "where 1 = 1" : "where owner = :owner") + (from == null ? "" : " and entry_date between :from and :to");
    var rows =
        em.createNativeQuery(
                all
                    ? "select entry_date, sum(total_hours) from {h-schema}daily_totals "
                        + where
                        + " group by entry_date order by entry_date desc offset :skip rows fetch next :size rows only"
                    : "select entry_date, total_hours from {h-schema}daily_totals "
                        + where
                        + " order by entry_date desc, owner offset :skip rows fetch next :size rows only")
            .setParameter("skip", page * size)
            .setParameter("size", size);
    var count =
        em.createNativeQuery(
            all
                ? "select count(distinct entry_date) from {h-schema}daily_totals " + where
                : "select count(*) from {h-schema}daily_totals " + where);
    for (var q : List.of(rows, count)) {
      if (!all) q.setParameter("owner", user.getSubject());
      if (from != null) q.setParameter("from", from).setParameter("to", to);
    }
    List<DayTotal> days = new ArrayList<>();
    for (Object r : rows.getResultList()) {
      Object[] cols = (Object[]) r;
      days.add(new DayTotal(date(cols[0]), all ? null : user.getSubject(), (BigDecimal) cols[1]));
    }
    long total = ((Number) count.getSingleResult()).longValue();

    String country = HolidayCountry.of(user.getClaimAsString("country"), defaultCountry);
    TreeSet<Integer> years = new TreeSet<>();
    if (from != null) {
      for (int y = from.getYear(); y <= to.getYear(); y++) years.add(y);
    } else {
      years.add(LocalDate.now().getYear());
      days.forEach(d -> years.add(d.date().getYear()));
    }
    List<HolidayMark> marks = new ArrayList<>();
    boolean available = true;
    for (int year : years) {
      HolidaysClient.Result result = holidays.forYear(year, country);
      if (!result.available()) {
        available = false;
        break;
      }
      for (HolidaysClient.Holiday h : result.holidays()) {
        if (from == null || (!h.date().isBefore(from) && !h.date().isAfter(to))) {
          marks.add(new HolidayMark(h.date(), h.name()));
        }
      }
    }
    return new DailyTotalsPage(
        days, page, size, total, (int) ((total + size - 1) / size), marks, available, country);
  }

  private static LocalDate date(Object value) {
    if (value instanceof java.sql.Date d) return d.toLocalDate();
    if (value instanceof LocalDate d) return d;
    return LocalDate.parse(value.toString().substring(0, 10));
  }
}
