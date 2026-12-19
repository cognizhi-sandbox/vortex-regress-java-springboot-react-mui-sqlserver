package com.example.app.timeentry;

import com.example.app.account.CurrentUser;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** The Admin's week lock. */
@RestController
public class WeekLockController {

  private static final Logger log = LoggerFactory.getLogger(WeekLockController.class);

  public record LockRequest(@NotNull LocalDate date) {}

  public record Locked(LocalDate monday) {}

  private final LockedWeeks lockedWeeks;
  private final Counter locks;

  public WeekLockController(LockedWeeks lockedWeeks, MeterRegistry meters) {
    this.lockedWeeks = lockedWeeks;
    this.locks = Counter.builder("weeks_locked").description("Week lock requests").register(meters);
  }

  /** Locks the week of the date through the stored procedure; a second lock changes nothing. */
  @PostMapping("/api/weeks/lock")
  @PreAuthorize("hasRole('Admin')")
  public Locked lock(@Valid @RequestBody LockRequest request, JwtAuthenticationToken auth) {
    LocalDate monday = lockedWeeks.lock(request.date());
    locks.increment();
    // The audit record: who locked which week, and when (the log line's own time).
    log.info("Week of {} locked by {}", monday, CurrentUser.of(auth).subject());
    return new Locked(monday);
  }
}
