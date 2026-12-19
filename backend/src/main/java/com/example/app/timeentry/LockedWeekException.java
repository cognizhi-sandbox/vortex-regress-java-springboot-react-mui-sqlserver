package com.example.app.timeentry;

/** An entry was dated in a locked week. */
public class LockedWeekException extends RuntimeException {

  public LockedWeekException() {
    super("That week is locked.");
  }
}
