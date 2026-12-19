package com.example.app.timeentry;

import jakarta.persistence.EntityManager;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Which weeks are locked, and locking one through the stored procedure. */
@Component
public class LockedWeeks {

  private final EntityManager entityManager;

  public LockedWeeks(EntityManager entityManager) {
    this.entityManager = entityManager;
  }

  /** The Monday of the Monday-to-Sunday week the date is in. */
  public static LocalDate mondayOf(LocalDate date) {
    return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
  }

  @Transactional(readOnly = true)
  public boolean isLocked(LocalDate date) {
    return entityManager.find(LockedWeek.class, mondayOf(date)) != null;
  }

  /** Locks the week of the date; locking a locked week changes nothing. Returns the Monday. */
  @Transactional
  public LocalDate lock(LocalDate date) {
    LocalDate monday = mondayOf(date);
    entityManager
        .createNativeQuery("EXEC {h-schema}lock_week :monday")
        .setParameter("monday", monday)
        .executeUpdate();
    return monday;
  }
}
