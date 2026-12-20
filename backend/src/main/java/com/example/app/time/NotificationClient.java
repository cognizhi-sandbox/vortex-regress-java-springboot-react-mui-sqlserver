package com.example.app.time;

import com.example.app.VortexNotImplemented;
import org.springframework.web.client.RestClient;

/** Red-phase stub of the client of notification.v1. */
public class NotificationClient {

  public NotificationClient(RestClient.Builder builder, String base) {}

  public void saved(String subject, long entryId) {
    throw new VortexNotImplemented();
  }
}
