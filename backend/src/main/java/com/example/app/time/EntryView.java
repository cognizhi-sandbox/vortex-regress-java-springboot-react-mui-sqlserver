package com.example.app.time;

import java.math.BigDecimal;
import java.time.LocalDate;

/** What the API answers for an entry: never the entity. */
public record EntryView(long id, LocalDate date, BigDecimal hours, String note) {

  static EntryView of(TimeEntry e) {
    return new EntryView(e.getId(), e.getEntryDate(), e.getHours(), e.getNote());
  }
}
