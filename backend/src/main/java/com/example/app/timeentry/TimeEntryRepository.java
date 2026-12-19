package com.example.app.timeentry;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

/** Saves and reads entries only: it offers no update or delete. */
public interface TimeEntryRepository extends Repository<TimeEntry, Long> {

  TimeEntry saveAndFlush(TimeEntry entry);

  java.util.Optional<TimeEntry> findById(Long id);

  Page<TimeEntry> findByUserId(String userId, Pageable pageable);

  Page<TimeEntry> findAll(Pageable pageable);
}
