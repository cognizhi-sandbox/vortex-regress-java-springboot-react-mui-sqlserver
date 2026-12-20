package com.example.app.time;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * One audit row: who changed what, when. Only the triggers in db/objects.sql write it, in the
 * transaction of the change, so the application has no repository for it and no way to alter or
 * remove a record. The entity exists so the schema (db/schema.sql) holds the table.
 */
@Entity
@Table(name = "audit_record")
public class AuditRecord {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "occurred_at", nullable = false)
  private LocalDateTime occurredAt;

  @Column(nullable = false, length = 255)
  private String actor;

  @Column(nullable = false, length = 10)
  private String action;

  @Column(name = "table_name", nullable = false, length = 64)
  private String tableName;

  @Column(name = "row_id", nullable = false, length = 64)
  private String rowId;

  @Column(name = "before_value", length = 1000)
  private String beforeValue;

  @Column(name = "after_value", length = 1000)
  private String afterValue;

  protected AuditRecord() {}
}
