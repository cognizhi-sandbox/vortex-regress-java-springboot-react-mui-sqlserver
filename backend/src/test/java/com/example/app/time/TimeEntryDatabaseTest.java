package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The triggers in db/objects.sql, reached by direct SQL, whatever route saves. */
class TimeEntryDatabaseTest extends TimeEntryApiBaseTest {

  private static final String INSERT =
      "INSERT INTO %s (owner, entry_date, hours, note) VALUES (?, ?, ?, ?)";

  private String insertSql() {
    return INSERT.formatted(table("time_entry"));
  }

  @Test
  @DisplayName("[CGNZ101-C-0032] a row inserted directly has its note tidied")
  void tidiesDirectInsert() {
    String sub = unique("db");
    asActorOk(sub, insertSql(), sub, freshPastDate(), 1, "  worked   on  x ");
    assertThat(entriesOf(sub).get(0).get("note")).isEqualTo("worked on x");
  }

  @Test
  @DisplayName("[CGNZ101-C-0032] a direct update has its note tidied too")
  void tidiesDirectUpdate() {
    String sub = unique("db");
    asActorOk(sub, insertSql(), sub, freshPastDate(), 1, "a");
    asActorOk(sub, "UPDATE " + table("time_entry") + " SET note = ? WHERE owner = ?", "  b    c ", sub);
    assertThat(entriesOf(sub).get(0).get("note")).isEqualTo("b c");
  }

  @Test
  @DisplayName("[CGNZ101-C-0033] a direct insert dated in a locked week is refused by the database")
  void refusesLockedInsert() {
    String sub = unique("db");
    LocalDate d = freshPastDate();
    lockWeekOf(d);
    assertThatThrownBy(() -> asActor(sub, insertSql(), sub, d, 1, "x")).hasMessageContaining("locked");
    assertThat(entriesOf(sub)).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0034] a direct update in a locked week is refused by the database")
  void refusesLockedUpdate() {
    String sub = unique("db");
    LocalDate d = freshPastDate();
    asActorOk(sub, insertSql(), sub, d, 1, "x");
    lockWeekOf(d);
    assertThatThrownBy(() -> asActor(sub, "UPDATE " + table("time_entry") + " SET hours = 5 WHERE owner = ?", sub))
        .hasMessageContaining("locked");
  }

  @Test
  @DisplayName("[CGNZ101-C-0044] a write with no actor on the session is refused, and a week lock is audited")
  void needsAnActor() {
    String sub = unique("db");
    assertThatThrownBy(
            () -> jdbc.update(insertSql(), sub, freshPastDate(), 1, "x"))
        .hasMessageContaining("actor");
    LocalDate d = freshPastDate();
    lockWeekOf(d);
    assertThat(
            query("SELECT count(*) AS n FROM " + table("audit_record") + " WHERE table_name = 'week_lock' AND actor = 'admin-test'")
                .get(0)
                .get("n"))
        .isNotEqualTo(0);
  }
}
