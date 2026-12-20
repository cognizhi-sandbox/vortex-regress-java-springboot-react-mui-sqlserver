package com.example.app.time;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TimeEntryIdempotencyRepository extends JpaRepository<TimeEntryIdempotency, Long> {

  Optional<TimeEntryIdempotency> findByOwnerAndKey(String owner, String key);
}
