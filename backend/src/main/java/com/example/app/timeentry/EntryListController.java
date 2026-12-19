package com.example.app.timeentry;

import com.example.app.account.CurrentUser;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Lists entries: the caller's own for anyone signed in, everyone's for an Admin. Read only. */
@RestController
public class EntryListController {

  /** One page of entries; `size` is at most 100 (spring.data.web.pageable.max-page-size). */
  public record EntryPage(List<TimeEntryView> content, int page, int size, long totalElements) {}

  private final TimeEntryRepository entries;

  public EntryListController(TimeEntryRepository entries) {
    this.entries = entries;
  }

  @GetMapping("/api/time-entries")
  @PreAuthorize("hasAnyRole('Admin', 'Reader')")
  public EntryPage own(
      @PageableDefault(size = 20, sort = "entryDate", direction = Sort.Direction.DESC) Pageable pageable,
      JwtAuthenticationToken auth) {
    return view(entries.findByUserId(CurrentUser.of(auth).subject(), stable(pageable)));
  }

  @GetMapping("/api/time-entries/all")
  @PreAuthorize("hasRole('Admin')")
  public EntryPage all(
      @PageableDefault(size = 20, sort = "entryDate", direction = Sort.Direction.DESC) Pageable pageable) {
    return view(entries.findAll(stable(pageable)));
  }

  /** The caller's sort, then the newest saved first, so a page never repeats or skips a row. */
  private static Pageable stable(Pageable p) {
    return PageRequest.of(p.getPageNumber(), p.getPageSize(), p.getSort().and(Sort.by("id").descending()));
  }

  private static EntryPage view(Page<TimeEntry> page) {
    return new EntryPage(
        page.getContent().stream().map(TimeEntryView::of).toList(),
        page.getNumber(),
        page.getSize(),
        page.getTotalElements());
  }
}
