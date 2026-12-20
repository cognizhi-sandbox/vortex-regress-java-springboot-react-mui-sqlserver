package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class TimeEntryApiTest extends TimeEntryApiTestBase {

  private static int status(MvcTestResult r) {
    return r.getResponse().getStatus();
  }

  private static String text(MvcTestResult r) throws Exception {
    return r.getResponse().getContentAsString();
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] [CGNZ101-C-0027] a valid entry is stored with the token's subject as owner")
  void storesAValidEntry() throws Exception {
    String sub = unique("u");
    MvcTestResult r = save(sub, "Reader", body(LocalDate.now(), "7.5", "worked"));
    assertThat(status(r)).isEqualTo(201);
    assertThat(text(r)).contains("\"id\"").contains("7.5");
    List<Map<String, Object>> rows = entriesOf(sub);
    assertThat(rows).hasSize(1);
    assertThat((BigDecimal) rows.get(0).get("hours")).isEqualByComparingTo("7.5");
    assertThat(rows.get(0).get("entry_date").toString()).isEqualTo(LocalDate.now().toString());
    assertThat(rows.get(0).get("note")).isEqualTo("worked");
  }

  @Test
  @DisplayName("[CGNZ101-C-0027] the owner is never taken from the body")
  void ownerComesFromTheToken() {
    String sub = unique("u");
    MvcTestResult r =
        save(sub, "Reader", "{\"date\":\"" + LocalDate.now() + "\",\"hours\":1,\"owner\":\"someone-else\"}");
    assertThat(status(r)).isEqualTo(201);
    assertThat(entriesOf(sub)).hasSize(1);
    assertThat(entriesOf("someone-else")).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0023] 24.5 hours is refused as a problem response and nothing is stored")
  void refusesTooManyHours() throws Exception {
    String sub = unique("u");
    MvcTestResult r = save(sub, "Reader", body(freshPastDate(), "24.5", null));
    assertThat(status(r)).isEqualTo(400);
    assertThat(r.getResponse().getContentType()).contains("problem+json");
    assertThat(text(r)).contains("requestId");
    assertThat(entriesOf(sub)).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0023] zero, negative and three-decimal hours are refused; 24 is accepted")
  void hoursBounds() {
    String sub = unique("u");
    for (String h : List.of("0", "-1", "7.123")) {
      assertThat(status(save(sub, "Reader", body(freshPastDate(), h, null)))).as(h).isEqualTo(400);
    }
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "24", null)))).isEqualTo(201);
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "0.25", null)))).isEqualTo(201);
  }

  @Test
  @DisplayName("[CGNZ101-C-0024] an entry dated tomorrow is refused with 400 and nothing is stored")
  void refusesAFutureDate() {
    String sub = unique("u");
    assertThat(status(save(sub, "Reader", body(LocalDate.now().plusDays(1), "2", null)))).isEqualTo(400);
    assertThat(status(save(sub, "Reader", "{\"hours\":2}"))).isEqualTo(400);
    assertThat(status(save(sub, "Reader", "not json"))).isEqualTo(400);
    assertThat(entriesOf(sub)).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0025] entries are checked individually: 8 more hours on a day with 20 is saved")
  void noDailyLimit() {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    create(sub, d, 10, null);
    create(sub, d, 10, null);
    assertThat(status(save(sub, "Reader", body(d, "8", null)))).isEqualTo(201);
    assertThat(entriesOf(sub)).hasSize(3);
  }

  @Test
  @DisplayName("[CGNZ101-C-0028] an entry without a note is saved")
  void noteIsOptional() {
    String sub = unique("u");
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "3", null)))).isEqualTo(201);
    assertThat(entriesOf(sub).get(0).get("note")).isNull();
  }

  @Test
  @DisplayName("[CGNZ101-C-0029] a note of 501 characters is refused and one of 500 is saved")
  void noteLength() {
    String sub = unique("u");
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "1", "x".repeat(501))))).isEqualTo(400);
    assertThat(entriesOf(sub)).isEmpty();
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "1", "x".repeat(500))))).isEqualTo(201);
    // 502 characters that tidy to 500 are accepted: the length counts after tidying
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "1", "  " + "y".repeat(500) + "  ")))).isEqualTo(201);
  }

  @Test
  @DisplayName("[CGNZ101-C-0030] saving calls POST /v1/notifications exactly once")
  void notifiesOnce() {
    int before = notification.getAllServeEvents().size();
    create(unique("u"), freshPastDate(), 2, null);
    assertThat(notification.getAllServeEvents().size() - before).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ101-C-0031] the entry is stored and the failure logged when Notification answers 500")
  void notificationDown(CapturedOutput output) {
    notification.stubFor(
        com.github.tomakehurst.wiremock.client.WireMock.post("/v1/notifications")
            .willReturn(com.github.tomakehurst.wiremock.client.WireMock.aResponse().withStatus(500)));
    String sub = unique("u");
    assertThat(status(save(sub, "Reader", body(freshPastDate(), "2", null)))).isEqualTo(201);
    assertThat(entriesOf(sub)).hasSize(1);
    assertThat(output.getAll().lines().filter(l -> l.toLowerCase().contains("notification") && l.contains("WARN")))
        .hasSize(1);
  }

  @Test
  @DisplayName("[CGNZ101-C-0032] the stored note is tidied on create and on change")
  void notesAreTidied() throws Exception {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    long id = create(sub, d, 1, "  worked   on  x ");
    assertThat(status(change(sub, "Reader", id, body(d, "1", " changed    note  ")))).isEqualTo(200);
    assertThat(entriesOf(sub).get(0).get("note")).isEqualTo("changed note");
    create(sub, d, 1, "  worked   on  x ");
    assertThat(entriesOf(sub).get(1).get("note")).isEqualTo("worked on x");
  }

  @Test
  @DisplayName("[CGNZ101-C-0033] saving into a locked week is refused with a message that it is locked")
  void lockedWeek() throws Exception {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    lockWeekOf(d);
    MvcTestResult r = save(sub, "Reader", body(d, "2", null));
    assertThat(status(r)).isEqualTo(422);
    assertThat(text(r)).containsIgnoringCase("locked").contains("requestId");
    assertThat(entriesOf(sub)).isEmpty();
    // a day in the neighbouring weeks is still open
    assertThat(status(save(sub, "Reader", body(d.plusDays(7), "2", null)))).isEqualTo(201);
  }

  @Test
  @DisplayName("[CGNZ101-C-0034] the owner's change in a locked week is refused and leaves the entry unchanged")
  void lockedChange() throws Exception {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    long id = create(sub, d, 2, null);
    lockWeekOf(d);
    MvcTestResult r = change(sub, "Reader", id, body(d, "9", null));
    assertThat(status(r)).isEqualTo(422);
    assertThat(text(r)).containsIgnoringCase("locked");
    assertThat((BigDecimal) entriesOf(sub).get(0).get("hours")).isEqualByComparingTo("2");
  }

  @Test
  @DisplayName("[CGNZ101-C-0035] every valid save answers in under one second")
  void fastSaves() {
    String sub = unique("u");
    save(sub, "Reader", body(freshPastDate(), "1", null));
    for (int i = 0; i < 5; i++) {
      long start = System.nanoTime();
      MvcTestResult r = save(sub, "Reader", body(freshPastDate(), "1", null));
      long ms = (System.nanoTime() - start) / 1_000_000;
      assertThat(status(r)).isEqualTo(201);
      assertThat(ms).isLessThan(1000);
    }
  }

  @Test
  @DisplayName("[CGNZ101-C-0036] the health endpoint reports UP, with liveness and readiness")
  void health() {
    assertThat(mvc.get().uri("/actuator/health")).hasStatusOk().bodyJson().extractingPath("$.status").isEqualTo("UP");
    assertThat(mvc.get().uri("/actuator/health/liveness")).hasStatusOk();
    assertThat(mvc.get().uri("/actuator/health/readiness")).hasStatusOk();
  }

  @Test
  @DisplayName("[CGNZ101-C-0037] the saved-entry counter rises by one on a save")
  void counterRises() throws Exception {
    double before = counter();
    create(unique("u"), freshPastDate(), 1, null);
    assertThat(counter()).isEqualTo(before + 1);
  }

  private double counter() throws Exception {
    String text =
        mvc.get().uri("/actuator/prometheus").header("Authorization", bearer("m", "Reader")).exchange()
            .getResponse().getContentAsString().toString();
    return text.lines()
        .filter(l -> l.matches("^time_entries_saved(_total)?(\\{.*\\})?\\s.*"))
        .mapToDouble(l -> Double.parseDouble(l.substring(l.lastIndexOf(' ') + 1)))
        .findFirst()
        .orElse(0.0);
  }

  @Test
  @DisplayName("[CGNZ101-C-0038] exactly one log line records a save, with the request id")
  void oneLogLine(CapturedOutput output) {
    String sub = unique("u");
    int before = saveLines(output);
    save(sub, "Reader", body(freshPastDate(), "1", null));
    assertThat(saveLines(output) - before).isEqualTo(1);
    assertThat(output.getAll()).contains("request_id");
  }

  private static int saveLines(CapturedOutput output) {
    return (int) output.getAll().lines().filter(l -> l.contains("Time entry saved")).count();
  }

  @Test
  @DisplayName("[CGNZ101-C-0040] a request without a token is answered 401")
  void noToken() {
    assertThat(
            mvc.post().uri("/api/time-entries").contentType(MediaType.APPLICATION_JSON)
                .content(body(LocalDate.now(), "1", null)))
        .hasStatus(401);
    assertThat(mvc.put().uri("/api/time-entries/1").contentType(MediaType.APPLICATION_JSON)
                .content(body(LocalDate.now(), "1", null)))
        .hasStatus(401);
  }

  @Test
  @DisplayName("[CGNZ101-C-0040] a signed-in user with no known role is refused with 403")
  void noRole() {
    String token = "Bearer " + issuer.tokenWith(c -> c.subject("x"), "Stranger");
    assertThat(
            mvc.post().uri("/api/time-entries").header("Authorization", token)
                .contentType(MediaType.APPLICATION_JSON).content(body(LocalDate.now(), "1", null)))
        .hasStatus(403);
  }

  @Test
  @DisplayName("[CGNZ101-C-0041] the owner's change in an unlocked week is stored")
  void ownerChanges() {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    long id = create(sub, d, 2, null);
    assertThat(status(change(sub, "Reader", id, body(d, "6", "new")))).isEqualTo(200);
    List<Map<String, Object>> rows = entriesOf(sub);
    assertThat(rows).hasSize(1);
    assertThat((BigDecimal) rows.get(0).get("hours")).isEqualByComparingTo("6");
    assertThat(rows.get(0).get("note")).isEqualTo("new");
  }

  @Test
  @DisplayName("[CGNZ101-C-0042] [CGNZ101-C-0043] another user's change is refused, even an Admin's, and the entry is unchanged")
  void otherUserChanges() {
    String a = unique("a");
    LocalDate d = freshPastDate();
    long id = create(a, d, 2, null);
    assertThat(status(change(unique("b"), "Reader", id, body(d, "9", null)))).isEqualTo(403);
    assertThat(status(change(unique("c"), "Admin", id, body(d, "9", null)))).isEqualTo(403);
    assertThat(status(change(a, "Reader", id + 100000, body(d, "9", null)))).isEqualTo(404);
    assertThat((BigDecimal) entriesOf(a).get(0).get("hours")).isEqualByComparingTo("2");
  }

  @Test
  @DisplayName("[CGNZ101-C-0044] an Admin saves entries of their own too")
  void adminSaves() {
    String sub = unique("adm");
    assertThat(status(save(sub, "Admin", body(freshPastDate(), "1", null)))).isEqualTo(201);
    assertThat(entriesOf(sub)).hasSize(1);
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] a repeated Idempotency-Key with the same body creates no second entry")
  void idempotent() throws Exception {
    String sub = unique("u");
    String json = body(freshPastDate(), "4", "once");
    String key = unique("key");
    MvcTestResult first = postKeyed(sub, key, json);
    MvcTestResult second = postKeyed(sub, key, json);
    assertThat(status(first)).isEqualTo(201);
    assertThat(status(second)).isEqualTo(201);
    assertThat(text(second)).isEqualTo(text(first));
    assertThat(entriesOf(sub)).hasSize(1);
    assertThat(status(postKeyed(sub, key, body(freshPastDate(), "5", null)))).isEqualTo(422);
    assertThat(status(postKeyed(sub, "k".repeat(65), json))).isEqualTo(400);
    assertThat(entriesOf(sub)).hasSize(1);
  }

  private MvcTestResult postKeyed(String sub, String key, String json) {
    return mvc.post().uri("/api/time-entries").header("Authorization", bearer(sub, "Reader"))
        .header("Idempotency-Key", key).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] a body over 16 KB is refused with 413")
  void bodyLimit() {
    assertThat(status(save(unique("u"), "Reader", body(LocalDate.now(), "1", "z".repeat(20000))))).isEqualTo(413);
  }

  @Test
  @DisplayName("[CGNZ101-C-0022] each change writes an audit record of who and what, never the note")
  void audited() {
    String sub = unique("u");
    LocalDate d = freshPastDate();
    long id = create(sub, d, 2, "secret note text");
    change(sub, "Reader", id, body(d, "3", "other secret"));
    List<Map<String, Object>> audit =
        jdbc.queryForList(
            "SELECT action, actor, row_id, before_value, after_value FROM " + table("audit_record")
                + " WHERE actor = ? AND table_name = 'time_entry' ORDER BY id",
            sub);
    assertThat(audit).extracting(m -> m.get("action")).containsExactly("INSERT", "UPDATE");
    assertThat(audit.toString()).doesNotContain("secret");
    assertThat(audit.get(0).get("row_id").toString()).isEqualTo(String.valueOf(id));
  }
}
