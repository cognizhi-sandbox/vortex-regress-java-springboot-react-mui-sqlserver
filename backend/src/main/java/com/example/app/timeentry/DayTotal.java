package com.example.app.timeentry;

import java.math.BigDecimal;
import java.time.LocalDate;

/** One row of the daily_totals view for a user. */
public interface DayTotal {

  LocalDate getDate();

  BigDecimal getHours();
}
