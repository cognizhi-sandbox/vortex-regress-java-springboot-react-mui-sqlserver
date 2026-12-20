package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class TimeEntryServiceTest {

  @Mock TimeEntryRepository entries;
  @Mock TimeEntryIdempotencyRepository keys;
  @Mock WeekLockRepository locks;
  @Mock NotificationClient notification;
  @Mock JdbcTemplate jdbc;
  @Mock PlatformTransactionManager transactions;

  private final SimpleMeterRegistry meters = new SimpleMeterRegistry();
  private TimeEntryService service;
  private final LocalDate day = LocalDate.of(2026, 12, 9);
  private final EntryRequest request = new EntryRequest(day, new BigDecimal("7.5"), "  hi   there ");

  @BeforeEach
  void build() {
    service = new TimeEntryService(entries, keys, locks, notification, jdbc, transactions, meters);
    given(entries.saveAndFlush(any(TimeEntry.class)))
        .willAnswer(
            call -> {
              TimeEntry e = call.getArgument(0);
              ReflectionTestUtils.setField(e, "id", 42L);
              return e;
            });
  }

  private double saved() {
    return meters.get("time_entries_saved").counter().count();
  }

  @Test
  @DisplayName("[CGNZ101-C-0037] a save stores the tidied note, counts once and tells Notification once")
  void saves() {
    EntryView view = service.create("u1", null, request);
    assertThat(view.id()).isEqualTo(42L);
    assertThat(view.note()).isEqualTo("hi there");
    assertThat(view.hours()).isEqualByComparingTo("7.50");
    assertThat(saved()).isEqualTo(1.0);
    verify(notification).saved("u1", 42L);
  }

  @Test
  @DisplayName("[CGNZ101-C-0031] a failing Notification service does not undo or fail the save")
  void survivesNotificationFailure() {
    doThrow(new NotificationException("down", null)).when(notification).saved(anyString(), anyLong());
    assertThat(service.create("u1", null, request).id()).isEqualTo(42L);
    assertThat(saved()).isEqualTo(1.0);
  }

  @Test
  @DisplayName("[CGNZ101-C-0033] a date in a locked week is refused before anything is written")
  void refusesLockedWeek() {
    given(locks.existsById(LocalDate.of(2026, 12, 7))).willReturn(true);
    assertThatThrownBy(() -> service.create("u1", null, request))
        .isInstanceOf(TimeEntryException.class)
        .hasMessageContaining("locked");
    verify(entries, never()).saveAndFlush(any());
    verify(notification, never()).saved(anyString(), anyLong());
    assertThat(saved()).isZero();
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] a repeated key and body answers the first save without a second one")
  void replaysTheFirstAnswer() {
    TimeEntry first = new TimeEntry("u1", day, new BigDecimal("7.50"), "hi there");
    ReflectionTestUtils.setField(first, "id", 7L);
    given(keys.findByOwnerAndKey("u1", "k"))
        .willReturn(Optional.of(new TimeEntryIdempotency("u1", "k", TimeEntryService.hash(request), 7L)));
    given(entries.findById(7L)).willReturn(Optional.of(first));
    assertThat(service.create("u1", "k", request).id()).isEqualTo(7L);
    verify(entries, never()).saveAndFlush(any());
    verify(notification, never()).saved(anyString(), anyLong());
    assertThat(saved()).isZero();
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] a key reused with another body is refused")
  void refusesReusedKey() {
    given(keys.findByOwnerAndKey("u1", "k"))
        .willReturn(Optional.of(new TimeEntryIdempotency("u1", "k", "another-hash", 7L)));
    assertThatThrownBy(() -> service.create("u1", "k", request)).isInstanceOf(TimeEntryException.class);
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] two saves with one key at once: the loser answers the winner's entry")
  void concurrentSameKey() {
    TimeEntry winner = new TimeEntry("u1", day, new BigDecimal("7.50"), "hi there");
    ReflectionTestUtils.setField(winner, "id", 7L);
    given(keys.findByOwnerAndKey("u1", "k"))
        .willReturn(Optional.empty())
        .willReturn(Optional.of(new TimeEntryIdempotency("u1", "k", TimeEntryService.hash(request), 7L)));
    given(keys.saveAndFlush(any(TimeEntryIdempotency.class)))
        .willThrow(new org.springframework.dao.DataIntegrityViolationException("unique"));
    given(entries.findById(7L)).willReturn(Optional.of(winner));
    assertThat(service.create("u1", "k", request).id()).isEqualTo(7L);
    assertThat(saved()).isZero();
    verify(notification, never()).saved(anyString(), anyLong());
  }

  @Test
  @DisplayName("[CGNZ101-C-0042] only the owner may change an entry")
  void onlyTheOwnerChanges() {
    TimeEntry mine = new TimeEntry("u1", day, new BigDecimal("2.00"), null);
    ReflectionTestUtils.setField(mine, "id", 5L);
    given(entries.findById(5L)).willReturn(Optional.of(mine));
    assertThatThrownBy(() -> service.update("u2", 5L, request))
        .isInstanceOf(TimeEntryException.class)
        .hasMessageContaining("owner");
    assertThat(mine.getHours()).isEqualByComparingTo("2");
    assertThat(service.update("u1", 5L, request).hours()).isEqualByComparingTo("7.5");
  }

  @Test
  @DisplayName("[CGNZ101-C-0042] an unknown entry is not found")
  void unknownEntry() {
    given(entries.findById(9L)).willReturn(Optional.empty());
    assertThatThrownBy(() -> service.update("u1", 9L, request)).isInstanceOf(TimeEntryException.class);
  }
}
