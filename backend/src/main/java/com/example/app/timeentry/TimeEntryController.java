package com.example.app.timeentry;

import com.example.app.account.CurrentUser;
import com.example.app.integration.NotificationClient;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Records a time entry for the signed-in user. There is no way to change or delete one. */
@RestController
public class TimeEntryController {

  private static final Logger log = LoggerFactory.getLogger(TimeEntryController.class);

  private final TimeEntryRepository entries;
  private final NotificationClient notifications;
  private final LockedWeeks lockedWeeks;
  private final Counter saved;

  public TimeEntryController(
      TimeEntryRepository entries,
      NotificationClient notifications,
      LockedWeeks lockedWeeks,
      MeterRegistry meters) {
    this.lockedWeeks = lockedWeeks;
    this.entries = entries;
    this.notifications = notifications;
    this.saved =
        Counter.builder("time_entries_saved").description("Time entries saved").register(meters);
  }

  @PostMapping("/api/time-entries")
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('Admin', 'Reader')")
  public TimeEntryView save(@Valid @RequestBody TimeEntryRequest request, JwtAuthenticationToken auth) {
    if (lockedWeeks.isLocked(request.entryDate())) throw new LockedWeekException();
    String user = CurrentUser.of(auth).subject();
    String raw = request.note() == null ? "" : request.note();
    TimeEntry entry = entries.saveAndFlush(new TimeEntry(user, request.entryDate(), request.hours(), raw));
    // Read back, so the answer holds the note as the database stored it (tidied by its trigger).
    TimeEntry stored = entries.findById(entry.getId()).orElse(entry);
    saved.increment();
    log.info("Time entry saved for user {}", user);
    notifications.timeEntrySaved(user, stored.getId());
    return TimeEntryView.of(stored);
  }
}
