package com.example.app.time;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Records and changes the signed-in user's time entries. The owner is the token's subject. */
@RestController
@RequestMapping("/api/time-entries")
@Validated
public class TimeEntryController {

  private final TimeEntryService service;
  private final OwnerNames ownerNames;

  public TimeEntryController(TimeEntryService service, OwnerNames ownerNames) {
    this.service = service;
    this.ownerNames = ownerNames;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('Reader', 'Admin')")
  public EntryView create(
      @AuthenticationPrincipal Jwt user,
      @RequestHeader(name = "Idempotency-Key", required = false)
          @Size(min = 1, max = 64, message = "must be 1 to 64 characters")
          String key,
      @Valid @RequestBody EntryRequest request) {
    ownerNames.remember(user);
    return service.create(user.getSubject(), key, request);
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('Reader', 'Admin')")
  public EntryView update(
      @AuthenticationPrincipal Jwt user,
      @PathVariable long id,
      @Valid @RequestBody EntryRequest request) {
    ownerNames.remember(user);
    return service.update(user.getSubject(), id, request);
  }
}
