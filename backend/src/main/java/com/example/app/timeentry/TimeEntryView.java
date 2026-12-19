package com.example.app.timeentry;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** What the API answers for a saved entry, with the note as stored. */
public record TimeEntryView(
    long id, String userId, LocalDate entryDate, BigDecimal hours, String note, Instant createdAt) {

  static TimeEntryView of(TimeEntry e) {
    return new TimeEntryView(
        e.getId(), e.getUserId(), e.getEntryDate(), e.getHours(), e.getNote(), e.getCreatedAt());
  }
}
