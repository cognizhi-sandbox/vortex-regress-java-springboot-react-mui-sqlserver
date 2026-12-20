package com.example.app.time;

/** The Notification service could not be told: any failure of the call, mapped once. */
public class NotificationException extends RuntimeException {
  public NotificationException(String message, Throwable cause) {
    super(message, cause);
  }
}
