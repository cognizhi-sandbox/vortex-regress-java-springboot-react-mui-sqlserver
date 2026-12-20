package com.example.app.time;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Hours one user worked on one date. The owner is the token's subject, never a request field. */
@Entity
@Table(
    name = "time_entry",
    indexes = {
      @Index(name = "ix_time_entry_owner_date", columnList = "owner, entry_date desc, id desc"),
      @Index(name = "ix_time_entry_date", columnList = "entry_date desc, id desc")
    })
public class TimeEntry {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 255)
  private String owner;

  @Column(name = "entry_date", nullable = false)
  private LocalDate entryDate;

  @Column(nullable = false, precision = 4, scale = 2)
  private BigDecimal hours;

  @Column(length = 500)
  private String note;

  protected TimeEntry() {}

  public TimeEntry(String owner, LocalDate entryDate, BigDecimal hours, String note) {
    this.owner = owner;
    this.entryDate = entryDate;
    this.hours = hours;
    this.note = note;
  }

  public Long getId() {
    return id;
  }

  public String getOwner() {
    return owner;
  }

  public LocalDate getEntryDate() {
    return entryDate;
  }

  public BigDecimal getHours() {
    return hours;
  }

  public String getNote() {
    return note;
  }

  /** Replaces the whole entry's values; the owner never changes. */
  public void replace(LocalDate entryDate, BigDecimal hours, String note) {
    this.entryDate = entryDate;
    this.hours = hours;
    this.note = note;
  }
}
