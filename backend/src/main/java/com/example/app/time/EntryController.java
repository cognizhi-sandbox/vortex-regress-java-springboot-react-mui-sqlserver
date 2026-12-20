package com.example.app.time;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lists entries, newest first. A Reader gets their own; an Admin may ask for everyone's with
 * `scope=all`, which is refused (403) for a Reader. A page is at most 100 entries: a larger size
 * is refused, never reduced.
 */
@RestController
@Validated
public class EntryController {

  /** One entry of a list; `owner` is the subject of the user who recorded it. */
  public record EntryRow(
      long id, String owner, String ownerName, LocalDate date, BigDecimal hours, String note) {}

  /** A page of entries. */
  public record EntryPage(
      List<EntryRow> content, int page, int size, long totalElements, int totalPages) {}

  private final TimeEntryRepository entries;
  private final OwnerNames ownerNames;

  public EntryController(TimeEntryRepository entries, OwnerNames ownerNames) {
    this.entries = entries;
    this.ownerNames = ownerNames;
  }

  @GetMapping("/api/entries")
  @PreAuthorize("hasAnyRole('Reader', 'Admin') and (#scope != 'all' or hasRole('Admin'))")
  public EntryPage list(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "own") @Pattern(regexp = "own|all", message = "must be own or all")
          String scope,
      @RequestParam(defaultValue = "0") @Min(value = 0, message = "must be 0 or more") int page,
      @RequestParam(defaultValue = "25")
          @Min(value = 1, message = "must be 1 or more")
          @Max(value = 100, message = "must be 100 or less")
          int size) {
    PageRequest paging = PageRequest.of(page, size);
    Page<TimeEntry> found =
        scope.equals("all")
            ? entries.findAllByOrderByEntryDateDescIdDesc(paging)
            : entries.findByOwnerOrderByEntryDateDescIdDesc(user.getSubject(), paging);
    Map<String, String> names =
        ownerNames.of(found.getContent().stream().map(TimeEntry::getOwner).distinct().toList());
    return new EntryPage(
        found.getContent().stream()
            .map(
                e ->
                    new EntryRow(
                        e.getId(),
                        e.getOwner(),
                        names.get(e.getOwner()),
                        e.getEntryDate(),
                        e.getHours(),
                        e.getNote()))
            .toList(),
        found.getNumber(),
        found.getSize(),
        found.getTotalElements(),
        found.getTotalPages());
  }
}
