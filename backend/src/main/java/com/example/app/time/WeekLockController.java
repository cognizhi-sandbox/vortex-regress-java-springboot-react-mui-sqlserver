package com.example.app.time;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Locks the week of a date, from its Monday: an Admin only. A lock is never undone, so there is no
 * unlock endpoint. The database trigger audits the change, with the Admin as the actor.
 */
@RestController
public class WeekLockController {

  public record LockRequest(@NotNull(message = "must be given") LocalDate date) {}

  public record LockView(LocalDate weekStart, String lockedBy) {}

  private final WeekLockRepository locks;
  private final JdbcTemplate jdbc;
  private final TransactionTemplate tx;

  public WeekLockController(
      WeekLockRepository locks, JdbcTemplate jdbc, PlatformTransactionManager transactions) {
    this.locks = locks;
    this.jdbc = jdbc;
    this.tx = new TransactionTemplate(transactions);
    this.tx.setTimeout(5);
  }

  @PostMapping("/api/week-locks")
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasRole('Admin')")
  public LockView lock(@AuthenticationPrincipal Jwt user, @Valid @RequestBody LockRequest request) {
    LocalDate monday = request.date().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    String admin = user.getSubject();
    tx.executeWithoutResult(
        status -> {
          jdbc.update("EXEC sp_set_session_context @key = N'actor', @value = ?", admin);
          try {
            if (locks.existsById(monday)) throw TimeEntryException.alreadyLocked();
            try {
              locks.saveAndFlush(new WeekLock(monday, admin, LocalDateTime.now(ZoneOffset.UTC)));
            } catch (DataIntegrityViolationException e) {
              // Another Admin locked the same week at the same moment.
              throw TimeEntryException.alreadyLocked();
            }
          } finally {
            jdbc.update("EXEC sp_set_session_context @key = N'actor', @value = NULL");
          }
        });
    return new LockView(monday, admin);
  }
}
