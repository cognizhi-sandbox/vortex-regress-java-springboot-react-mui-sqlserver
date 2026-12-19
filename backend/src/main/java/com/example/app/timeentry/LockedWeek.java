package com.example.app.timeentry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

/** A locked week, held by its Monday. Rows are written only by the stored procedure lock_week. */
@Entity
@Table(name = "locked_weeks")
public class LockedWeek {

  @Id
  @Column(name = "monday", nullable = false, updatable = false)
  private LocalDate monday;

  protected LockedWeek() {}

  public LocalDate getMonday() {
    return monday;
  }
}
