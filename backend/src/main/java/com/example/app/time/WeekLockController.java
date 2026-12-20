package com.example.app.time;

import jakarta.persistence.EntityManager;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.sql.SQLException;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;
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
 * Locks the week of a date, from its Monday: an Admin only. The week is locked by the stored
 * procedure lock_week (db/objects.sql), which normalises the date to its Monday, records who and
 * when, and refuses a week already locked. A lock is never undone, so there is no unlock endpoint
 * and no unlock procedure. The database trigger audits the change, with the Admin as the actor.
 */
@RestController
public class WeekLockController {

  /** The database's error number for a week that is already locked (db/objects.sql). */
  static final int ALREADY_LOCKED_ERROR = 50004;

  public record LockRequest(@NotNull(message = "must be given") LocalDate date) {}

  public record LockView(LocalDate weekStart, String lockedBy, Instant lockedAt) {}

  private final WeekLockRepository locks;
  private final JdbcTemplate jdbc;
  private final TransactionTemplate tx;
  private final EntityManager em;

  public WeekLockController(
      WeekLockRepository locks,
      JdbcTemplate jdbc,
      PlatformTransactionManager transactions,
      EntityManager em) {
    this.locks = locks;
    this.jdbc = jdbc;
    this.em = em;
    this.tx = new TransactionTemplate(transactions);
    this.tx.setTimeout(5);
  }

  @PostMapping("/api/week-locks")
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasRole('Admin')")
  public LockView lock(@AuthenticationPrincipal Jwt user, @Valid @RequestBody LockRequest request) {
    LocalDate monday = request.date().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    String admin = user.getSubject();
    WeekLock row =
        tx.execute(
            status -> {
              try {
                if (locks.existsById(monday)) throw TimeEntryException.alreadyLocked();
                try {
                  em.createNativeQuery("EXEC {h-schema}lock_week ?1, ?2")
                      .setParameter(1, monday)
                      .setParameter(2, admin)
                      .executeUpdate();
                } catch (RuntimeException e) {
                  if (isAlreadyLocked(e)) throw TimeEntryException.alreadyLocked();
                  throw e;
                }
                em.clear();
                return locks.findById(monday).orElseThrow();
              } finally {
                jdbc.update("EXEC sp_set_session_context @key = N'actor', @value = NULL");
              }
            });
    return new LockView(row.getWeekStart(), row.getLockedBy(), row.getLockedAt().toInstant(ZoneOffset.UTC));
  }

  private static boolean isAlreadyLocked(Throwable e) {
    for (Throwable t = e; t != null; t = t.getCause()) {
      if (t instanceof SQLException sql
          && (sql.getErrorCode() == ALREADY_LOCKED_ERROR
              || sql.getErrorCode() == 2627
              || sql.getErrorCode() == 2601)) return true;
    }
    return false;
  }
}
