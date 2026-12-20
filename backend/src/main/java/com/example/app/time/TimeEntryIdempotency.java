package com.example.app.time;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/** A save already made under an Idempotency-Key: its owner, a hash of the body and the entry. */
@Entity
@Table(
    name = "time_entry_idempotency",
    uniqueConstraints = @UniqueConstraint(columnNames = {"owner", "idempotency_key"}))
public class TimeEntryIdempotency {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 255)
  private String owner;

  @Column(name = "idempotency_key", nullable = false, length = 64)
  private String key;

  @Column(name = "request_hash", nullable = false, length = 64)
  private String requestHash;

  @Column(name = "entry_id", nullable = false)
  private Long entryId;

  protected TimeEntryIdempotency() {}

  public TimeEntryIdempotency(String owner, String key, String requestHash, Long entryId) {
    this.owner = owner;
    this.key = key;
    this.requestHash = requestHash;
    this.entryId = entryId;
  }

  public String getRequestHash() {
    return requestHash;
  }

  public Long getEntryId() {
    return entryId;
  }
}
