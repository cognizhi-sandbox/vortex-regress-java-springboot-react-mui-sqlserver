package com.example.app.time;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimeEntryRepository extends JpaRepository<TimeEntry, Long> {

  /** One user's entries, newest first: the order is fixed so a page is stable. */
  Page<TimeEntry> findByOwnerOrderByEntryDateDescIdDesc(String owner, Pageable page);

  /** Everyone's entries, newest first. */
  Page<TimeEntry> findAllByOrderByEntryDateDescIdDesc(Pageable page);
}
