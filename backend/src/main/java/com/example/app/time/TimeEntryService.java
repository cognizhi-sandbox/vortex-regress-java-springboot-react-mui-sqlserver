package com.example.app.time;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.SQLException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.HexFormat;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Saves and changes time entries. One database transaction (5 s limit) does the work: it sets the
 * session's actor for the audit trigger, checks the lock and the idempotency key, and writes the
 * entry. The counter, the log line and the Notification call come after it has committed, so none
 * of them can undo or delay the save beyond the bounded outside call.
 */
@Service
public class TimeEntryService {

  private static final Logger log = LoggerFactory.getLogger(TimeEntryService.class);

  /** The database's error number for a change dated in a locked week (db/objects.sql). */
  static final int LOCKED_WEEK_ERROR = 50002;

  private record Outcome(TimeEntry entry, boolean replay) {}

  private final TimeEntryRepository entries;
  private final TimeEntryIdempotencyRepository keys;
  private final WeekLockRepository locks;
  private final NotificationClient notification;
  private final JdbcTemplate jdbc;
  private final TransactionTemplate tx;
  private final Counter saved;

  public TimeEntryService(
      TimeEntryRepository entries,
      TimeEntryIdempotencyRepository keys,
      WeekLockRepository locks,
      NotificationClient notification,
      JdbcTemplate jdbc,
      PlatformTransactionManager transactions,
      MeterRegistry meters) {
    this.entries = entries;
    this.keys = keys;
    this.locks = locks;
    this.notification = notification;
    this.jdbc = jdbc;
    this.tx = new TransactionTemplate(transactions);
    this.tx.setTimeout(5);
    this.saved = Counter.builder("time_entries_saved").description("Time entries saved").register(meters);
  }

  /** Saves a new entry for the owner; a repeat of the same key and body answers the first save. */
  public EntryView create(String owner, String key, EntryRequest request) {
    String hash = key == null ? null : hash(request);
    Outcome outcome;
    try {
      outcome = tx.execute(status -> store(owner, key, hash, request));
    } catch (DataIntegrityViolationException e) {
      // Two saves with the same key at once: the other one won the unique (owner, key) row. This
      // one's transaction is rolled back, so it answers the winner's entry like any repeat.
      if (key == null) throw e;
      outcome = tx.execute(status -> store(owner, key, hash, request));
    }
    TimeEntry entry = outcome.entry();
    if (!outcome.replay()) {
      saved.increment();
      log.info("Time entry saved id={} user={}", entry.getId(), owner);
      try {
        notification.saved(owner, entry.getId());
      } catch (RuntimeException e) {
        log.warn(
            "Notification of time entry {} failed: {}", entry.getId(), e.getMessage());
      }
    }
    return EntryView.of(entry);
  }

  /** Replaces an entry's values; only its owner may, and only while its weeks are unlocked. */
  public EntryView update(String owner, long id, EntryRequest request) {
    TimeEntry entry = tx.execute(status -> change(owner, id, request));
    log.info("Time entry updated id={} user={}", entry.getId(), owner);
    return EntryView.of(entry);
  }

  private Outcome store(String owner, String key, String hash, EntryRequest request) {
    return asActor(owner, () -> storeAs(owner, key, hash, request));
  }

  private Outcome storeAs(String owner, String key, String hash, EntryRequest request) {
    if (key != null) {
      Optional<TimeEntryIdempotency> earlier = keys.findByOwnerAndKey(owner, key);
      if (earlier.isPresent()) {
        if (!earlier.get().getRequestHash().equals(hash)) throw TimeEntryException.keyReused();
        TimeEntry first = entries.findById(earlier.get().getEntryId()).orElseThrow(TimeEntryException::notFound);
        return new Outcome(first, true);
      }
    }
    refuseLockedWeek(request.date());
    TimeEntry entry =
        new TimeEntry(owner, request.date(), scaled(request.hours()), NoteText.tidy(request.note()));
    write(() -> entries.saveAndFlush(entry));
    if (key != null) keys.saveAndFlush(new TimeEntryIdempotency(owner, key, hash, entry.getId()));
    return new Outcome(entry, false);
  }

  private TimeEntry change(String owner, long id, EntryRequest request) {
    return asActor(owner, () -> changeAs(owner, id, request));
  }

  private TimeEntry changeAs(String owner, long id, EntryRequest request) {
    TimeEntry entry = entries.findById(id).orElseThrow(TimeEntryException::notFound);
    if (!entry.getOwner().equals(owner)) throw TimeEntryException.notOwner();
    refuseLockedWeek(entry.getEntryDate());
    refuseLockedWeek(request.date());
    entry.replace(request.date(), scaled(request.hours()), NoteText.tidy(request.note()));
    write(() -> entries.saveAndFlush(entry));
    return entry;
  }

  /**
   * The audit trigger reads who from the database session; the same connection serves this
   * transaction. The actor is cleared afterwards, since the pool hands the connection to the next
   * caller and a write with no actor set must stay refused.
   */
  private <T> T asActor(String owner, java.util.function.Supplier<T> work) {
    jdbc.update("EXEC sp_set_session_context @key = N'actor', @value = ?", owner);
    try {
      return work.get();
    } finally {
      try {
        jdbc.update("EXEC sp_set_session_context @key = N'actor', @value = NULL");
      } catch (DataAccessException e) {
        // Deliberately ignored: the transaction is already doomed, and its connection is reset
        // when it is rolled back.
        log.debug("Could not clear the actor", e);
      }
    }
  }

  private void refuseLockedWeek(LocalDate date) {
    LocalDate monday = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    if (locks.existsById(monday)) throw TimeEntryException.weekLocked();
  }

  /** A write; the database's own refusal of a locked week reads the same as the check above. */
  private static void write(Runnable write) {
    try {
      write.run();
    } catch (DataAccessException e) {
      for (Throwable t = e; t != null; t = t.getCause()) {
        if (t instanceof SQLException sql && sql.getErrorCode() == LOCKED_WEEK_ERROR) {
          throw TimeEntryException.weekLocked();
        }
      }
      throw e;
    }
  }

  private static BigDecimal scaled(BigDecimal hours) {
    return hours.setScale(2, java.math.RoundingMode.UNNECESSARY);
  }

  static String hash(EntryRequest request) {
    String text = request.date() + "|" + scaled(request.hours()) + "|" + NoteText.tidy(request.note());
    try {
      return HexFormat.of()
          .formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
