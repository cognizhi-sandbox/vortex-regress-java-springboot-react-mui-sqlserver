package com.example.app.timeentry;

import org.springframework.data.repository.Repository;

/** Saves and reads entries only: it offers no update or delete. */
public interface TimeEntryRepository extends Repository<TimeEntry, Long> {

  TimeEntry saveAndFlush(TimeEntry entry);

  java.util.Optional<TimeEntry> findById(Long id);
}
