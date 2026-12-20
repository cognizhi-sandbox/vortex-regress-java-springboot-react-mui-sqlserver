package com.example.app.time;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** The name a user last signed in with, kept so an Admin's list can name an entry's owner. */
@Entity
@Table(name = "owner_name")
public class OwnerName {

  @Id
  @Column(length = 255)
  private String subject;

  @Column(nullable = false, length = 200)
  private String name;

  protected OwnerName() {}

  public OwnerName(String subject, String name) {
    this.subject = subject;
    this.name = name;
  }

  public String getSubject() {
    return subject;
  }

  public String getName() {
    return name;
  }
}
