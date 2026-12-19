package com.example.app.timeentry;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Reads the database view daily_totals (db/objects.sql), never the entry table. */
public interface DailyTotalsRepository extends Repository<TimeEntry, Long> {

  @Query(
      value =
          "SELECT entry_date AS date, total_hours AS hours FROM {h-schema}daily_totals"
              + " WHERE user_id = :user AND entry_date BETWEEN :from AND :to ORDER BY entry_date",
      nativeQuery = true)
  List<DayTotal> totals(
      @Param("user") String user, @Param("from") LocalDate from, @Param("to") LocalDate to);
}
