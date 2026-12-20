package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.slf4j.MDC;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.web.context.request.ServletWebRequest;

class TimeEntryBehaviourTest {

  @Test
  @DisplayName("every refusal carries its status, title and message")
  void refusals() {
    check(TimeEntryException.weekLocked(), HttpStatus.UNPROCESSABLE_CONTENT, "Week locked",
        "This week is locked: entries dated in it can't be added or changed.");
    check(TimeEntryException.keyReused(), HttpStatus.UNPROCESSABLE_CONTENT,
        "Idempotency key reused", "This Idempotency-Key was already used for a different entry.");
    check(TimeEntryException.alreadyLocked(), HttpStatus.CONFLICT, "Week already locked",
        "This week is already locked.");
    check(TimeEntryException.notOwner(), HttpStatus.FORBIDDEN, "Not your entry",
        "Only the owner of an entry may change it.");
    check(TimeEntryException.notFound(), HttpStatus.NOT_FOUND, "No such entry",
        "There is no such entry.");
  }

  private static void check(TimeEntryException e, HttpStatus status, String title, String message) {
    assertThat(e.status()).isEqualTo(status);
    assertThat(e.title()).isEqualTo(title);
    assertThat(e.getMessage()).isEqualTo(message);
  }

  @Test
  @DisplayName("a locked week holds its Monday, who locked it and when")
  void weekLock() {
    LocalDateTime at = LocalDateTime.of(2026, 12, 9, 10, 0);
    WeekLock lock = new WeekLock(LocalDate.of(2026, 12, 7), "admin-1", at);
    assertThat(lock.getWeekStart()).isEqualTo(LocalDate.of(2026, 12, 7));
    assertThat(lock.getLockedBy()).isEqualTo("admin-1");
    assertThat(lock.getLockedAt()).isEqualTo(at);
  }

  @Test
  @DisplayName("a refusal answers problem details with its title, detail, status and request id")
  void problemDetails() {
    TimeEntryProblems problems = new TimeEntryProblems();
    ServletWebRequest request = new ServletWebRequest(new MockHttpServletRequest());
    MDC.put("request_id", "req-5");
    try {
      ResponseEntity<Object> answer = problems.refused(TimeEntryException.weekLocked(), request);
      assertThat(answer.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_CONTENT);
      ProblemDetail body = (ProblemDetail) answer.getBody();
      assertThat(body).isNotNull();
      assertThat(body.getTitle()).isEqualTo("Week locked");
      assertThat(body.getDetail()).startsWith("This week is locked");
      assertThat(body.getStatus()).isEqualTo(422);
      assertThat(body.getProperties()).containsEntry("requestId", "req-5");
    } finally {
      MDC.remove("request_id");
    }
  }

  @Test
  @DisplayName("an invalid parameter answers 400 'Invalid request' and no request id without one")
  void invalidParameter() {
    TimeEntryProblems problems = new TimeEntryProblems();
    ServletWebRequest request = new ServletWebRequest(new MockHttpServletRequest());
    ResponseEntity<Object> answer =
        problems.invalid(new jakarta.validation.ConstraintViolationException(java.util.Set.of()), request);
    assertThat(answer.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    ProblemDetail body = (ProblemDetail) answer.getBody();
    assertThat(body).isNotNull();
    assertThat(body.getTitle()).isEqualTo("Invalid request");
    assertThat(body.getDetail()).isEqualTo("The request is not valid.");
    assertThat(body.getProperties()).isNull();
  }

  private final TimeEntryRepository entries = mock(TimeEntryRepository.class);
  private final TimeEntryIdempotencyRepository keys = mock(TimeEntryIdempotencyRepository.class);
  private final WeekLockRepository locks = mock(WeekLockRepository.class);
  private final NotificationClient notification = mock(NotificationClient.class);
  private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
  private final SimpleMeterRegistry meters = new SimpleMeterRegistry();
  private final TimeEntryService service =
      new TimeEntryService(
          entries, keys, locks, notification, jdbc, mock(PlatformTransactionManager.class), meters);
  private final LocalDate day = LocalDate.of(2026, 12, 9);

  private void saving() {
    given(entries.saveAndFlush(any(TimeEntry.class)))
        .willAnswer(
            call -> {
              TimeEntry e = call.getArgument(0);
              ReflectionTestUtils.setField(e, "id", 42L);
              return e;
            });
  }

  @Test
  @DisplayName("a save with a key stores the key, sets and clears the actor, and counts")
  void saveWithKey() {
    saving();
    EntryRequest request = new EntryRequest(day, new BigDecimal("7.5"), "a  b");
    assertThat(service.create("u1", "k1", request).id()).isEqualTo(42L);
    ArgumentCaptor<TimeEntryIdempotency> key = ArgumentCaptor.forClass(TimeEntryIdempotency.class);
    verify(keys).saveAndFlush(key.capture());
    assertThat(key.getValue().getEntryId()).isEqualTo(42L);
    assertThat(key.getValue().getRequestHash()).isEqualTo(TimeEntryService.hash(request));
    verify(jdbc).update(contains("N'actor', @value = ?"), eq("u1"));
    verify(jdbc).update(contains("@value = NULL"));
    assertThat(meters.get("time_entries_saved").counter().count()).isEqualTo(1.0);
  }

  @Test
  @DisplayName("a save without a key writes no key row")
  void saveWithoutKey() {
    saving();
    service.create("u1", null, new EntryRequest(day, BigDecimal.ONE, null));
    verify(keys, never()).saveAndFlush(any());
    verify(keys, never()).findByOwnerAndKey(anyString(), anyString());
  }

  @Test
  @DisplayName("without a key a failed insert is raised, not retried")
  void noKeyNoRetry() {
    given(entries.saveAndFlush(any(TimeEntry.class)))
        .willThrow(new DataIntegrityViolationException("x"));
    assertThatThrownBy(
            () -> service.create("u1", null, new EntryRequest(day, BigDecimal.ONE, null)))
        .isInstanceOf(DataIntegrityViolationException.class);
    verify(entries, times(1)).saveAndFlush(any());
  }

  @Test
  @DisplayName("a locked Sunday is refused through its Monday, and a Monday through itself")
  void lockedWeekByMonday() {
    given(locks.existsById(LocalDate.of(2026, 12, 7))).willReturn(true);
    for (LocalDate d : new LocalDate[] {LocalDate.of(2026, 12, 13), LocalDate.of(2026, 12, 7)}) {
      assertThatThrownBy(() -> service.create("u1", null, new EntryRequest(d, BigDecimal.ONE, null)))
          .isInstanceOf(TimeEntryException.class)
          .extracting(e -> ((TimeEntryException) e).title())
          .isEqualTo("Week locked");
    }
    saving();
    assertThat(
            service.create("u1", null, new EntryRequest(LocalDate.of(2026, 12, 14), BigDecimal.ONE, null)).id())
        .isEqualTo(42L);
  }

  @Test
  @DisplayName("the database's own locked-week refusal is told as a locked week")
  void databaseRefusal() {
    SQLException sql = new SQLException("locked", "S0001", TimeEntryService.LOCKED_WEEK_ERROR);
    given(entries.saveAndFlush(any(TimeEntry.class)))
        .willThrow(new org.springframework.jdbc.UncategorizedSQLException("w", "sql", sql));
    assertThatThrownBy(
            () -> service.create("u1", null, new EntryRequest(day, BigDecimal.ONE, null)))
        .isInstanceOf(TimeEntryException.class)
        .hasMessageContaining("locked");
    SQLException other = new SQLException("other", "S0001", 1);
    given(entries.saveAndFlush(any(TimeEntry.class)))
        .willThrow(new org.springframework.jdbc.UncategorizedSQLException("w", "sql", other));
    assertThatThrownBy(
            () -> service.create("u1", null, new EntryRequest(day, BigDecimal.ONE, null)))
        .isInstanceOf(DataAccessException.class);
  }

  @Test
  @DisplayName("a failing actor reset does not fail the save")
  void actorResetFails() {
    saving();
    doThrow(new org.springframework.dao.DataAccessResourceFailureException("gone"))
        .when(jdbc)
        .update(contains("@value = NULL"));
    assertThat(service.create("u1", null, new EntryRequest(day, BigDecimal.ONE, null)).id())
        .isEqualTo(42L);
  }

  @Test
  @DisplayName("a change by the owner replaces the values, refuses a locked target week and writes")
  void owner() {
    saving();
    TimeEntry mine = new TimeEntry("u1", day, new BigDecimal("2.00"), "old");
    ReflectionTestUtils.setField(mine, "id", 5L);
    given(entries.findById(5L)).willReturn(Optional.of(mine));
    given(locks.existsById(LocalDate.of(2026, 12, 14))).willReturn(true);
    EntryRequest elsewhere = new EntryRequest(LocalDate.of(2026, 12, 15), BigDecimal.ONE, null);
    assertThatThrownBy(() -> service.update("u1", 5L, elsewhere))
        .isInstanceOf(TimeEntryException.class)
        .hasMessageContaining("locked");
    assertThat(mine.getHours()).isEqualByComparingTo("2");
    given(locks.existsById(LocalDate.of(2026, 12, 14))).willReturn(false);
    given(locks.existsById(LocalDate.of(2026, 12, 7))).willReturn(true);
    assertThatThrownBy(
            () -> service.update("u1", 5L, new EntryRequest(LocalDate.of(2026, 12, 15), BigDecimal.ONE, "n")))
        .isInstanceOf(TimeEntryException.class);
    given(locks.existsById(LocalDate.of(2026, 12, 7))).willReturn(false);
    EntryView view = service.update("u1", 5L, new EntryRequest(LocalDate.of(2026, 12, 15), new BigDecimal("3.5"), " n  m "));
    assertThat(view.hours()).isEqualByComparingTo("3.50");
    assertThat(view.note()).isEqualTo("n m");
    assertThat(view.date()).isEqualTo(LocalDate.of(2026, 12, 15));
    verify(entries).saveAndFlush(mine);
    verify(notification, never()).saved(anyString(), anyLong());
  }

  @Test
  @DisplayName("the request hash differs by date, hours and tidied note, and ignores extra spaces")
  void hashes() {
    EntryRequest base = new EntryRequest(day, new BigDecimal("7.5"), "a b");
    String hash = TimeEntryService.hash(base);
    assertThat(hash).matches("[0-9a-f]{64}");
    assertThat(TimeEntryService.hash(new EntryRequest(day, new BigDecimal("7.50"), " a   b "))).isEqualTo(hash);
    assertThat(TimeEntryService.hash(new EntryRequest(day.plusDays(1), new BigDecimal("7.5"), "a b"))).isNotEqualTo(hash);
    assertThat(TimeEntryService.hash(new EntryRequest(day, new BigDecimal("7.25"), "a b"))).isNotEqualTo(hash);
    assertThat(TimeEntryService.hash(new EntryRequest(day, new BigDecimal("7.5"), "a c"))).isNotEqualTo(hash);
  }

  private static jakarta.persistence.EntityManager lockingEm(jakarta.persistence.Query query) {
    jakarta.persistence.EntityManager em = mock(jakarta.persistence.EntityManager.class);
    given(em.createNativeQuery(contains("lock_week"))).willReturn(query);
    given(query.setParameter(org.mockito.ArgumentMatchers.anyInt(), any())).willReturn(query);
    return em;
  }

  @Test
  @DisplayName("a lock request calls the lock_week procedure with the Monday of its date and the Admin, once")
  void locking() {
    JdbcTemplate db = mock(JdbcTemplate.class);
    WeekLockRepository repo = mock(WeekLockRepository.class);
    jakarta.persistence.Query query = mock(jakarta.persistence.Query.class);
    LocalDate monday = LocalDate.of(2026, 12, 7);
    given(repo.findById(monday)).willReturn(Optional.of(new WeekLock(monday, "admin-1", LocalDateTime.of(2026, 12, 20, 14, 32))));
    WeekLockController controller =
        new WeekLockController(repo, db, mock(PlatformTransactionManager.class), lockingEm(query));
    Jwt admin = Jwt.withTokenValue("t").header("alg", "none").subject("admin-1").build();
    WeekLockController.LockView view =
        controller.lock(admin, new WeekLockController.LockRequest(LocalDate.of(2026, 12, 13)));
    assertThat(view.weekStart()).isEqualTo(monday);
    assertThat(view.lockedBy()).isEqualTo("admin-1");
    assertThat(view.lockedAt()).isEqualTo(java.time.Instant.parse("2026-12-20T14:32:00Z"));
    verify(query).setParameter(1, monday);
    verify(query).setParameter(2, "admin-1");
    verify(query).executeUpdate();
    verify(db).update(contains("@value = NULL"));

    given(repo.existsById(monday)).willReturn(true);
    assertThatThrownBy(
            () -> controller.lock(admin, new WeekLockController.LockRequest(LocalDate.of(2026, 12, 8))))
        .isInstanceOf(TimeEntryException.class)
        .extracting(e -> ((TimeEntryException) e).status())
        .isEqualTo(HttpStatus.CONFLICT);
    verify(query).executeUpdate();
    verify(db, times(2)).update(contains("@value = NULL"));
  }

  @Test
  @DisplayName("the procedure's already-locked error, from a lost race, reads as already locked")
  void lockRace() {
    WeekLockRepository repo = mock(WeekLockRepository.class);
    jakarta.persistence.Query query = mock(jakarta.persistence.Query.class);
    given(query.executeUpdate())
        .willThrow(new jakarta.persistence.PersistenceException(new SQLException("locked", "S0001", 50004)));
    WeekLockController controller =
        new WeekLockController(repo, mock(JdbcTemplate.class), mock(PlatformTransactionManager.class), lockingEm(query));
    Jwt admin = Jwt.withTokenValue("t").header("alg", "none").subject("a").build();
    assertThatThrownBy(
            () -> controller.lock(admin, new WeekLockController.LockRequest(LocalDate.of(2026, 12, 8))))
        .isInstanceOf(TimeEntryException.class)
        .hasMessageContaining("already locked");
  }

  @Test
  @DisplayName("the controller passes the token's subject, the key and the request on, and the view back")
  void controllerDelegates() {
    TimeEntryService svc = mock(TimeEntryService.class);
    TimeEntryController controller = new TimeEntryController(svc, mock(OwnerNames.class));
    Jwt user = Jwt.withTokenValue("t").header("alg", "none").subject("u9").build();
    EntryRequest request = new EntryRequest(day, BigDecimal.ONE, null);
    EntryView view = new EntryView(3L, day, BigDecimal.ONE, null);
    given(svc.create("u9", "kk", request)).willReturn(view);
    given(svc.update("u9", 3L, request)).willReturn(view);
    assertThat(controller.create(user, "kk", request)).isSameAs(view);
    assertThat(controller.update(user, 3L, request)).isSameAs(view);
  }

  @Test
  @DisplayName("the Notification client limits the connect and the read time")
  void notificationLimits() {
    assertThat(NotificationClient.CONNECT_TIMEOUT).isEqualTo(java.time.Duration.ofSeconds(2));
    assertThat(NotificationClient.READ_TIMEOUT).isEqualTo(java.time.Duration.ofSeconds(5));
  }

  private static <T> T eq(T value) {
    return org.mockito.ArgumentMatchers.eq(value);
  }
}
