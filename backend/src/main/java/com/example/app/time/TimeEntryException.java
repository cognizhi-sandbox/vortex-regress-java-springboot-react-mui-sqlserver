package com.example.app.time;

import org.springframework.http.HttpStatus;

/** A refusal of a save or a change, with the status and the message the client is given. */
public class TimeEntryException extends RuntimeException {

  private final HttpStatus status;
  private final String title;

  private TimeEntryException(HttpStatus status, String title, String message) {
    super(message);
    this.status = status;
    this.title = title;
  }

  public HttpStatus status() {
    return status;
  }

  public String title() {
    return title;
  }

  public static TimeEntryException weekLocked() {
    return new TimeEntryException(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "Week locked",
        "This week is locked: entries dated in it can't be added or changed.");
  }

  public static TimeEntryException keyReused() {
    return new TimeEntryException(
        HttpStatus.UNPROCESSABLE_CONTENT,
        "Idempotency key reused",
        "This Idempotency-Key was already used for a different entry.");
  }

  public static TimeEntryException alreadyLocked() {
    return new TimeEntryException(
        HttpStatus.CONFLICT, "Week already locked", "This week is already locked.");
  }

  public static TimeEntryException invalid(String message) {
    return new TimeEntryException(HttpStatus.BAD_REQUEST, "Invalid request", message);
  }

  public static TimeEntryException notOwner() {
    return new TimeEntryException(
        HttpStatus.FORBIDDEN, "Not your entry", "Only the owner of an entry may change it.");
  }

  public static TimeEntryException notFound() {
    return new TimeEntryException(HttpStatus.NOT_FOUND, "No such entry", "There is no such entry.");
  }
}
