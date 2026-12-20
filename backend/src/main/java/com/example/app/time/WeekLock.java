package com.example.app.time;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * A locked week, by its Monday. An Admin locks it ({@link WeekLockController}); the trigger on
 * time_entry refuses a change dated in it, and the service checks it first for a clear message.
 */
@Entity
@Table(name = "week_lock")
public class WeekLock {

  @Id
  @Column(name = "week_start")
  private LocalDate weekStart;

  @Column(name = "locked_by", nullable = false, length = 255)
  private String lockedBy;

  @Column(name = "locked_at", nullable = false)
  private LocalDateTime lockedAt;

  protected WeekLock() {}

  public WeekLock(LocalDate weekStart, String lockedBy, LocalDateTime lockedAt) {
    this.weekStart = weekStart;
    this.lockedBy = lockedBy;
    this.lockedAt = lockedAt;
  }

  public LocalDate getWeekStart() {
    return weekStart;
  }

  public String getLockedBy() {
    return lockedBy;
  }

  public LocalDateTime getLockedAt() {
    return lockedAt;
  }
}
