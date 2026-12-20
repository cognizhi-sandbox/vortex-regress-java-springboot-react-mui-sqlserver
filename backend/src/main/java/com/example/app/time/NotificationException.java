package com.example.app.time;

import com.example.app.VortexNotImplemented;

/** Red-phase stub. */
public class NotificationException extends RuntimeException {
  public NotificationException(String message, Throwable cause) {
    super(message, cause);
    throw new VortexNotImplemented();
  }
}
