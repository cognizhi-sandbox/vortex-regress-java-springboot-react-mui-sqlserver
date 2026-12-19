package com.example.app.timeentry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * One saved time entry. There is no setter and no update or delete operation: a saved entry is
 * never changed. The database trigger on this table tidies the note on insert (db/objects.sql).
 * Changing this class changes the schema: run the regenerate-schema command.
 */
@Entity
@Table(name = "time_entry", indexes = @Index(name = "ix_time_entry_user_date", columnList = "user_id, entry_date"))
public class TimeEntry {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "user_id", nullable = false, length = 256, updatable = false)
  private String userId;

  @Column(name = "entry_date", nullable = false, updatable = false)
  private LocalDate entryDate;

  @Column(nullable = false, precision = 4, scale = 2, updatable = false)
  private BigDecimal hours;

  @Column(nullable = false, length = 500, updatable = false)
  private String note;

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  protected TimeEntry() {}

  public TimeEntry(String userId, LocalDate entryDate, BigDecimal hours, String note) {
    this.userId = userId;
    this.entryDate = entryDate;
    this.hours = hours;
    this.note = note;
    this.createdAt = Instant.now();
  }

  public Long getId() {
    return id;
  }

  public String getUserId() {
    return userId;
  }

  public LocalDate getEntryDate() {
    return entryDate;
  }

  public BigDecimal getHours() {
    return hours;
  }

  public String getNote() {
    return note;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
