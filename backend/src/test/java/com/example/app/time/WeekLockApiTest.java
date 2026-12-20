package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** The lock_week procedure behind POST /api/week-locks, and the rules around a locked week. */
class WeekLockApiTest extends TimeEntryApiBaseTest {

  private static LocalDate wednesday() {
    // 1990s: a range the other tests' random dates never reach, so a lock here never refuses their saves
    return LocalDate.of(1990, 1, 1).plusDays((long) (Math.random() * 3000)).with(TemporalAdjusters.nextOrSame(DayOfWeek.WEDNESDAY));
  }

  private MvcTestResult lock(String token, LocalDate date) {
    return mvc.post().uri("/api/week-locks").header("Authorization", token)
        .contentType("application/json").content("{\"date\":\"" + date + "\"}").exchange();
  }

  @Test
  @DisplayName("[CGNZ101-C-0014] locking a Wednesday locks its week from Monday to Sunday")
  void locksMondayToSunday() {
    LocalDate wed = wednesday();
    LocalDate monday = wed.minusDays(2);
    assertThat(lock(bearer(unique("adm"), "Admin"), wed).getResponse().getStatus()).isEqualTo(201);
    var rows = query("SELECT week_start FROM " + table("week_lock") + " WHERE week_start = ?", monday);
    assertThat(rows).hasSize(1);
    assertThat(query("SELECT name FROM sys.procedures WHERE name = 'lock_week' AND schema_id = SCHEMA_ID(?)", schema.name())).hasSize(1);
    for (LocalDate d : new LocalDate[] {monday, wed, monday.plusDays(6)}) {
      assertThat(save(unique("u"), "Reader", body(d, "1", null)).getResponse().getStatus()).as(d.toString()).isEqualTo(422);
    }
    assertThat(save(unique("u"), "Reader", body(monday.minusDays(1), "1", null)).getResponse().getStatus()).isEqualTo(201);
    assertThat(save(unique("u"), "Reader", body(monday.plusDays(7), "1", null)).getResponse().getStatus()).isEqualTo(201);
  }

  @Test
  @DisplayName("[CGNZ101-C-0014] the stored procedure normalises the date to its Monday and refuses a second lock")
  void procedureNormalisesAndRefusesTwice() {
    LocalDate wed = wednesday();
    asActorOk("proc-admin", "EXEC " + schema.name() + ".lock_week ?, ?", wed, "proc-admin");
    assertThat(query("SELECT locked_by FROM " + table("week_lock") + " WHERE week_start = ?", wed.minusDays(2))).hasSize(1);
    assertThatThrownBy(() -> asActor("proc-admin", "EXEC " + schema.name() + ".lock_week ?, ?", wed.plusDays(1), "proc-admin"))
        .hasMessageContaining("already locked");
  }

  @Test
  @DisplayName("[CGNZ101-C-0015] a Reader's lock request is refused and no row is written")
  void readerRefused() {
    LocalDate wed = wednesday();
    assertThat(lock(bearer(unique("r"), "Reader"), wed).getResponse().getStatus()).isEqualTo(403);
    assertThat(query("SELECT week_start FROM " + table("week_lock") + " WHERE week_start = ?", wed.minusDays(2))).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0016] no unlock endpoint, procedure or method exists")
  void noUnlock() throws Exception {
    String docs = mvc.get().uri("/v3/api-docs").exchange().getResponse().getContentAsString();
    assertThat(docs).contains("/api/week-locks").doesNotContainIgnoringCase("unlock").doesNotContainIgnoringCase("reopen");
    var procs = query("SELECT name FROM sys.procedures WHERE schema_id = SCHEMA_ID(?)", schema.name());
    assertThat(procs.stream().map(r -> String.valueOf(r.get("name")))).contains("lock_week").noneMatch(n -> n.matches("(?i).*(unlock|release|reopen).*"));
    String admin = bearer(unique("adm"), "Admin");
    LocalDate wed = wednesday();
    assertThat(lock(admin, wed).getResponse().getStatus()).isEqualTo(201);
    for (var m : new org.springframework.http.HttpMethod[] {org.springframework.http.HttpMethod.DELETE, org.springframework.http.HttpMethod.PUT, org.springframework.http.HttpMethod.PATCH}) {
      assertThat(mvc.method(m).uri("/api/week-locks").header("Authorization", admin).contentType("application/json")
              .content("{\"date\":\"" + wed + "\"}").exchange().getResponse().getStatus())
          .as(m.name()).isGreaterThanOrEqualTo(400);
    }
    assertThat(save(unique("u"), "Reader", body(wed, "1", null)).getResponse().getStatus()).isEqualTo(422);
  }

  @Test
  @DisplayName("[CGNZ101-C-0018] the answer and the row hold the week's Monday, the Admin and the time")
  void recordsMondayAdminAndTime() throws Exception {
    LocalDate wed = wednesday();
    String admin = unique("adm");
    MvcTestResult r = lock(bearer(admin, "Admin"), wed);
    String json = r.getResponse().getContentAsString();
    assertThat(json).contains("\"weekStart\":\"" + wed.minusDays(2) + "\"").contains("\"lockedBy\":\"" + admin + "\"")
        .containsPattern("\"lockedAt\":\"\\d{4}-\\d{2}-\\d{2}T[^\"]+Z\"");
    var row = query("SELECT locked_by, locked_at FROM " + table("week_lock") + " WHERE week_start = ?", wed.minusDays(2)).get(0);
    assertThat(row.get("locked_by")).isEqualTo(admin);
    assertThat(row.get("locked_at")).isNotNull();
    assertThat(lock(bearer(unique("adm"), "Admin"), wed).getResponse().getStatus()).isEqualTo(409);
  }

  @Test
  @DisplayName("[CGNZ101-C-0019] adding or changing an entry dated in a locked week is refused and nothing changes")
  void lockedWeekRefusesSaves() throws Exception {
    LocalDate wed = wednesday();
    String sub = unique("u");
    long id = create(sub, wed.minusDays(2), 2, null);
    assertThat(lock(bearer(unique("adm"), "Admin"), wed).getResponse().getContentAsString()).contains("lockedAt");
    assertThat(save(sub, "Reader", body(wed, "3", null)).getResponse().getStatus()).isEqualTo(422);
    assertThat(change(sub, "Reader", id, body(wed.minusDays(2), "9", "changed")).getResponse().getStatus()).isEqualTo(422);
    var rows = entriesOf(sub);
    assertThat(rows).hasSize(1);
    assertThat(((Number) rows.get(0).get("hours")).doubleValue()).isEqualTo(2.0);
  }
}
