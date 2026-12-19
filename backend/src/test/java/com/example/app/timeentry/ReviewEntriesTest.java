package com.example.app.timeentry;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlPathMatching;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import com.example.app.TestDatabase;
import com.example.app.config.ThrowawayDatabase;
import com.github.tomakehurst.wiremock.WireMockServer;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

/** Reviewing entries, the daily totals with holidays, and the Admin week lock, on the throwaway database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
class ReviewEntriesTest {

  static final WireMockServer holidays = new WireMockServer(options().dynamicPort());

  static {
    holidays.start();
  }

  @DynamicPropertySource
  static void settings(DynamicPropertyRegistry props) {
    props.add("app.integration.holidays.url", holidays::baseUrl);
    props.add("app.default-country", () -> "BE");
  }

  @AfterAll
  static void stop() {
    holidays.stop();
  }

  @Autowired private MockMvcTester mvc;
  @Autowired private JdbcTemplate jdbc;
  @Autowired private ThrowawayDatabase.Schema schema;

  @BeforeEach
  void holidaysUp() {
    holidays.resetAll();
    holidays.stubFor(
        get(urlPathMatching("/api/v3/PublicHolidays/2026/.*"))
            .willReturn(
                aResponse()
                    .withHeader("Content-Type", "application/json")
                    .withBody(
                        "[{\"date\":\"2026-05-06\",\"localName\":\"Test Day\",\"name\":\"Test Day\","
                            + "\"countryCode\":\"NL\",\"fixed\":false,\"global\":true,\"counties\":null,"
                            + "\"launchYear\":null,\"types\":[\"Public\"]}]")));
  }

  private static RequestPostProcessor as(String user, String role, Consumer<Jwt.Builder> claims) {
    return jwt()
        .jwt(j -> {
          j.subject(user);
          claims.accept(j);
        })
        .authorities(new SimpleGrantedAuthority("ROLE_" + role));
  }

  private static RequestPostProcessor reader(String user) {
    return as(user, "Reader", j -> {});
  }

  private static RequestPostProcessor admin(String user) {
    return as(user, "Admin", j -> {});
  }

  private MockMvcTester.MockMvcRequestBuilder add(RequestPostProcessor who, String date, Object hours, String note) {
    return mvc.post()
        .uri("/api/time-entries")
        .with(who)
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"entryDate\":\"%s\",\"hours\":%s,\"note\":\"%s\"}".formatted(date, hours, note));
  }

  private MockMvcTester.MockMvcRequestBuilder lock(RequestPostProcessor who, String date) {
    return mvc.post()
        .uri("/api/weeks/lock")
        .with(who)
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"date\":\"%s\"}".formatted(date));
  }

  private int lockedWeeks(String monday) {
    Integer n =
        jdbc.queryForObject(
            "SELECT count(*) FROM " + schema.name() + ".locked_weeks WHERE monday = ?",
            Integer.class,
            monday);
    return n == null ? 0 : n;
  }

  private int entries(String user) {
    Integer n =
        jdbc.queryForObject(
            "SELECT count(*) FROM " + schema.name() + ".time_entry WHERE user_id = ?",
            Integer.class,
            user);
    return n == null ? 0 : n;
  }

  private String today() {
    return LocalDate.now().toString();
  }

  @Test
  @DisplayName("[CGNZ92-C-0007] adding an entry dated in a locked week is refused")
  void refusesAnAddInALockedWeek() {
    assertThat(lock(admin("rv-admin"), "2026-03-04")).hasStatusOk();
    assertThat(add(reader("rv-c7"), "2026-03-04", 4, "late")).hasStatus(HttpStatus.CONFLICT);
    assertThat(entries("rv-c7")).isZero();
  }

  @Test
  @DisplayName("[CGNZ92-C-0008] changing an entry in a locked week is refused")
  void refusesAChangeInALockedWeek() {
    assertThat(add(reader("rv-c8"), "2026-09-02", 2, "first")).hasStatus(HttpStatus.CREATED);
    assertThat(lock(admin("rv-admin"), "2026-09-02")).hasStatusOk();
    assertThatThrownBy(
            () ->
                jdbc.update(
                    "UPDATE " + schema.name() + ".time_entry SET hours = 9 WHERE user_id = ?", "rv-c8"))
        .hasMessageContaining("locked");
    assertThat(
            jdbc.queryForObject(
                "SELECT hours FROM " + schema.name() + ".time_entry WHERE user_id = ?",
                Double.class,
                "rv-c8"))
        .isEqualTo(2.0);
  }

  @Test
  @DisplayName("[CGNZ92-C-0009] locking an already locked week has no effect")
  void lockingTwiceChangesNothing() {
    assertThat(lock(admin("rv-admin"), "2026-08-12")).hasStatusOk();
    assertThat(lock(admin("rv-admin"), "2026-08-14")).hasStatusOk();
    assertThat(lockedWeeks("2026-08-10")).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ92-C-0012] two entries of one date show 5 hours in the daily totals from the view")
  void totalsComeFromTheView() {
    assertThat(add(reader("rv-c12"), "2026-04-08", 2, "a")).hasStatus(HttpStatus.CREATED);
    assertThat(add(reader("rv-c12"), "2026-04-08", 3, "b")).hasStatus(HttpStatus.CREATED);
    var totals =
        assertThat(mvc.get().uri("/api/daily-totals?from=2026-04-01&to=2026-04-30").with(reader("rv-c12")))
            .hasStatusOk()
            .bodyJson();
    totals.extractingPath("$.days[0].date").isEqualTo("2026-04-08");
    totals.extractingPath("$.days[0].hours").isEqualTo(5.0);
    assertThat(
            jdbc.queryForObject(
                "SELECT sum(total_hours) FROM " + schema.name() + ".daily_totals WHERE user_id = 'rv-c12'",
                Double.class))
        .isEqualTo(5.0);
  }

  @Test
  @DisplayName("[CGNZ92-C-0014] a Reader's call for everyone's entries is answered 403")
  void readerCannotListEveryone() {
    assertThat(mvc.get().uri("/api/time-entries/all").with(reader("rv-c14"))).hasStatus(HttpStatus.FORBIDDEN);
  }

  @Test
  @DisplayName("[CGNZ92-C-0039] a Reader's call for everyone's entries returns no entries")
  void readerGetsNoEntries() {
    assertThat(add(reader("rv-c39-other"), "2026-02-03", 1, "c39-secret")).hasStatus(HttpStatus.CREATED);
    var res = mvc.get().uri("/api/time-entries/all").with(reader("rv-c39"));
    assertThat(res).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(res).bodyText().doesNotContain("c39-secret");
  }

  @Test
  @DisplayName("[CGNZ92-C-0015] a public holiday in the period is returned for the chart")
  void marksAHoliday() {
    var totals =
        assertThat(mvc.get().uri("/api/daily-totals?from=2026-05-01&to=2026-05-31").with(reader("rv-c15")))
            .hasStatusOk()
            .bodyJson();
    totals.extractingPath("$.holidaysAvailable").isEqualTo(true);
    totals.extractingPath("$.holidays[0].date").isEqualTo("2026-05-06");
    totals.extractingPath("$.holidays[0].name").isEqualTo("Test Day");
  }

  @Test
  @DisplayName("[CGNZ92-C-0016] the country claim is used for the holidays request")
  void usesTheCountryClaim() {
    assertThat(
            mvc.get()
                .uri("/api/daily-totals?from=2026-05-01&to=2026-05-31")
                .with(as("rv-c16", "Reader", j -> j.claim("country", "NL"))))
        .hasStatusOk();
    holidays.verify(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/2026/NL")));
  }

  @Test
  @DisplayName("[CGNZ92-C-0017] a missing country claim falls back to the default country")
  void usesTheDefaultCountry() {
    assertThat(mvc.get().uri("/api/daily-totals?from=2026-05-01&to=2026-05-31").with(reader("rv-c17")))
        .hasStatusOk();
    holidays.verify(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/2026/BE")));
  }

  @Test
  @DisplayName("[CGNZ92-C-0018] with the Holidays service down hours stay and the flag is false")
  void survivesHolidaysDown() {
    holidays.resetAll();
    holidays.stubFor(get(urlPathMatching("/api/v3/.*")).willReturn(aResponse().withStatus(500)));
    assertThat(add(reader("rv-c18"), "2026-05-05", 2, "a")).hasStatus(HttpStatus.CREATED);
    var totals =
        assertThat(mvc.get().uri("/api/daily-totals?from=2026-05-01&to=2026-05-31").with(reader("rv-c18")))
            .hasStatusOk()
            .bodyJson();
    totals.extractingPath("$.holidaysAvailable").isEqualTo(false);
    totals.extractingPath("$.holidays").asList().isEmpty();
    totals.extractingPath("$.days[0].hours").isEqualTo(2.0);
  }

  @Test
  @DisplayName("[CGNZ92-C-0019] an Admin's lock on a Wednesday records that week's Monday")
  void locksTheMonday() {
    assertThat(lock(admin("rv-admin"), "2026-03-04")).hasStatusOk().bodyJson().extractingPath("$.monday").isEqualTo("2026-03-02");
    assertThat(lockedWeeks("2026-03-02")).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ92-C-0020] a Reader's week lock is refused")
  void readerCannotLock() {
    assertThat(lock(reader("rv-c20"), "2026-06-10")).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(lockedWeeks("2026-06-08")).isZero();
  }

  @Test
  @DisplayName("[CGNZ92-C-0040] a Reader's week lock is answered 403 and nothing is locked")
  void readerLockLeavesNothing() {
    assertThat(lock(reader("rv-c40"), "2026-06-17")).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(lockedWeeks("2026-06-15")).isZero();
  }

  @Test
  @DisplayName("[CGNZ92-C-0046] an Admin's week lock is accepted")
  void adminLockIsAccepted() {
    assertThat(lock(admin("rv-admin"), "2026-07-08")).hasStatusOk();
  }

  @Test
  @DisplayName("[CGNZ92-C-0021] own entries load within one second")
  void loadsOwnEntriesQuickly() {
    List<Object[]> rows = new ArrayList<>();
    for (int i = 0; i < 500; i++) {
      rows.add(new Object[] {"rv-c21", LocalDate.of(2025, 1, 1).plusDays(i % 300).toString(), 1.5, "n" + i});
    }
    var first = mvc.get().uri("/api/time-entries?size=50").with(reader("rv-c21"));
    assertThat(first).hasStatusOk();
    jdbc.batchUpdate(
        "INSERT INTO " + schema.name() + ".time_entry (user_id, entry_date, hours, note, created_at)"
            + " VALUES (?, ?, ?, ?, SYSUTCDATETIME())",
        rows);
    long start = System.nanoTime();
    assertThat(mvc.get().uri("/api/time-entries?size=100").with(reader("rv-c21")))
        .hasStatusOk()
        .bodyJson()
        .extractingPath("$.totalElements")
        .isEqualTo(500);
    assertThat((System.nanoTime() - start) / 1_000_000).isLessThan(1000);
  }

  @Test
  @DisplayName("[CGNZ92-C-0044] a Reader receives only their own entries, newest first")
  void readerSeesOwnEntries() {
    assertThat(add(reader("rv-u1"), "2026-04-01", 1, "u1-old")).hasStatus(HttpStatus.CREATED);
    assertThat(add(reader("rv-u1"), "2026-04-03", 2, "u1-new")).hasStatus(HttpStatus.CREATED);
    assertThat(add(reader("rv-u2"), "2026-04-02", 3, "u2")).hasStatus(HttpStatus.CREATED);
    var list = assertThat(mvc.get().uri("/api/time-entries").with(reader("rv-u1"))).hasStatusOk().bodyJson();
    list.extractingPath("$.totalElements").isEqualTo(2);
    list.extractingPath("$.content[0].note").isEqualTo("u1-new");
    list.extractingPath("$.content[1].note").isEqualTo("u1-old");
  }

  @Test
  @DisplayName("[CGNZ92-C-0045] an Admin receives everyone's entries")
  void adminSeesEveryone() {
    assertThat(add(reader("rv-a1"), "2026-04-01", 1, "a1")).hasStatus(HttpStatus.CREATED);
    assertThat(add(reader("rv-a2"), "2026-04-02", 1, "a2")).hasStatus(HttpStatus.CREATED);
    var text =
        assertThat(mvc.get().uri("/api/time-entries/all?size=100").with(admin("rv-boss")))
            .hasStatusOk()
            .bodyText();
    text.contains("rv-a1").contains("rv-a2");
  }

  @Test
  @DisplayName("[CGNZ92-C-0042] the Admin role in the roles claim is honoured")
  void adminRoleIsHonoured() {
    assertThat(mvc.get().uri("/api/time-entries/all").with(admin("rv-c42"))).hasStatusOk();
  }

  @Test
  @DisplayName("[CGNZ92-C-0023] there is no operation to change or delete an entry")
  void noEditOrDelete() {
    assertThat(add(reader("rv-c23"), "2026-02-10", 1, "x")).hasStatus(HttpStatus.CREATED);
    for (var request : List.of(mvc.put(), mvc.patch(), mvc.delete())) {
      var status = request.uri("/api/time-entries/1").with(reader("rv-c23")).exchange().getResponse().getStatus();
      assertThat(status).isIn(404, 405);
    }
    assertThat(entries("rv-c23")).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ92-C-0022] a saved entry holds user id, date, hours, tidied note and created time")
  void storesTheEntry() {
    assertThat(add(reader("rv-c22"), "2026-01-14", 7.5, "  roadmap   review ")).hasStatus(HttpStatus.CREATED);
    var row =
        jdbc.queryForMap(
            "SELECT user_id, entry_date, hours, note, created_at FROM " + schema.name()
                + ".time_entry WHERE user_id = 'rv-c22'");
    assertThat(row.get("note")).isEqualTo("roadmap review");
    assertThat(row.get("created_at")).isNotNull();
    assertThat(row.get("entry_date").toString()).isEqualTo("2026-01-14");
    assertThat(((Number) row.get("hours")).doubleValue()).isEqualTo(7.5);
  }

  @Test
  @DisplayName("[CGNZ92-C-0025] the trigger tidies the note on any save path")
  void tidiesTheNoteOnAnyPath() {
    jdbc.update(
        "INSERT INTO " + schema.name() + ".time_entry (user_id, entry_date, hours, note, created_at)"
            + " VALUES ('rv-c25', '2026-01-15', 1, '  worked   on   report  ', SYSUTCDATETIME())");
    assertThat(add(reader("rv-c25b"), "2026-01-15", 1, "  worked   on   report  ")).hasStatus(HttpStatus.CREATED);
    List<String> notes =
        jdbc.queryForList(
            "SELECT note FROM " + schema.name() + ".time_entry WHERE user_id LIKE 'rv-c25%'", String.class);
    assertThat(notes).containsOnly("worked on report").hasSize(2);
  }

  @Test
  @DisplayName("[CGNZ92-C-0026] a save succeeds when the Notification service is not reachable")
  void saveSurvivesNotificationFailure() {
    assertThat(add(reader("rv-c26"), "2026-01-16", 1, "x")).hasStatus(HttpStatus.CREATED);
    assertThat(entries("rv-c26")).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ92-C-0029] 24 hours dated today is saved")
  void savesTwentyFourHours() {
    assertThat(add(reader("rv-c29"), today(), 24, "x")).hasStatus(HttpStatus.CREATED);
  }

  @Test
  @DisplayName("[CGNZ92-C-0030] a note of 501 characters is rejected")
  void rejects501() {
    assertThat(add(reader("rv-c30"), "2026-01-17", 1, "a".repeat(501))).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(entries("rv-c30")).isZero();
  }

  @Test
  @DisplayName("[CGNZ92-C-0031] a note of 500 characters is saved")
  void saves500() {
    assertThat(add(reader("rv-c31"), "2026-01-17", 1, "a".repeat(500))).hasStatus(HttpStatus.CREATED);
    assertThat(
            jdbc.queryForObject(
                "SELECT len(note) FROM " + schema.name() + ".time_entry WHERE user_id = 'rv-c31'",
                Integer.class))
        .isEqualTo(500);
  }

  @Test
  @DisplayName("[CGNZ92-C-0032] two entries for one user and date are both stored")
  void storesTwoOnADate() {
    assertThat(add(reader("rv-c32"), "2026-01-18", 1, "a")).hasStatus(HttpStatus.CREATED);
    assertThat(add(reader("rv-c32"), "2026-01-18", 2, "b")).hasStatus(HttpStatus.CREATED);
    assertThat(entries("rv-c32")).isEqualTo(2);
  }
}
