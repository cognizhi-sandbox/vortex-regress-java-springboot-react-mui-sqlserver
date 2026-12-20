package com.example.app.time;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;

import com.example.app.TestDatabase;
import com.example.app.config.TestIssuer;
import com.example.app.config.ThrowawayDatabase;
import com.github.tomakehurst.wiremock.WireMockServer;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/**
 * The whole application on the throwaway database, with a stand-in identity provider and a
 * WireMock Notification service. Subclasses share one context.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
@ExtendWith(OutputCaptureExtension.class)
class TimeEntryApiBaseTest {

  static final TestIssuer issuer = new TestIssuer();
  static final WireMockServer notification = new WireMockServer(options().dynamicPort());

  static final WireMockServer holidays = new WireMockServer(options().dynamicPort());

  static {
    notification.start();
    holidays.start();
  }

  @DynamicPropertySource
  static void outside(DynamicPropertyRegistry props) {
    props.add("app.security.issuer-uri", issuer::issuer);
    props.add("app.security.audience", () -> TestIssuer.AUDIENCE);
    props.add("app.security.client-id", () -> "test-client");
    props.add("app.integration.notification.url", notification::baseUrl);
    props.add("app.integration.holidays.url", holidays::baseUrl);
    // A short read timeout keeps the tests of a slow Holidays service quick.
    props.add("app.integration.holidays.read-timeout", () -> "1s");
  }

  @AfterAll
  static void stop() {
    // The issuer and the stand-in live for the whole test run; the JVM ends them.
  }

  @Autowired protected MockMvcTester mvc;
  @Autowired protected JdbcTemplate jdbc;
  @Autowired protected ThrowawayDatabase.Schema schema;

  @BeforeEach
  void notificationAnswers() {
    holidays.resetAll();
    notification.resetAll();
    notification.stubFor(
        com.github.tomakehurst.wiremock.client.WireMock.post("/v1/notifications")
            .willReturn(
                aResponse()
                    .withStatus(202)
                    .withHeader("Content-Type", "application/json")
                    .withBody("{\"id\":\"n-1\"}")));
  }

  @org.junit.jupiter.api.Test
  void theApplicationStartsWithTheStandIns() {
    org.assertj.core.api.Assertions.assertThat(schema.name()).isNotBlank();
  }

  protected static String unique(String prefix) {
    return prefix + "-" + UUID.randomUUID().toString().substring(0, 8);
  }

  protected static String bearer(String sub, String role) {
    return "Bearer " + issuer.tokenWith(c -> c.subject(sub), role);
  }

  protected static String body(LocalDate date, Object hours, String note) {
    String n = note == null ? "" : ",\"note\":\"" + note + "\"";
    return "{\"date\":\"" + date + "\",\"hours\":" + hours + n + "}";
  }

  protected MvcTestResult save(String sub, String role, String json) {
    return mvc.post()
        .uri("/api/time-entries")
        .header("Authorization", bearer(sub, role))
        .contentType(MediaType.APPLICATION_JSON)
        .content(json)
        .exchange();
  }

  protected MvcTestResult change(String sub, String role, long id, String json) {
    return mvc.put()
        .uri("/api/time-entries/" + id)
        .header("Authorization", bearer(sub, role))
        .contentType(MediaType.APPLICATION_JSON)
        .content(json)
        .exchange();
  }

  /** Saves an entry and returns its id. */
  protected long create(String sub, LocalDate date, Object hours, String note) {
    MvcTestResult r = save(sub, "Reader", body(date, hours, note));
    org.assertj.core.api.Assertions.assertThat(r.getResponse().getStatus()).isEqualTo(201);
    try {
      java.util.regex.Matcher m =
          java.util.regex.Pattern.compile("\"id\"\\s*:\\s*(\\d+)").matcher(r.getResponse().getContentAsString());
      if (!m.find()) throw new IllegalStateException("no id in the answer");
      return Long.parseLong(m.group(1));
    } catch (java.io.UnsupportedEncodingException e) {
      throw new IllegalStateException(e);
    }
  }

  protected String table(String name) {
    return schema.name() + "." + name;
  }

  protected List<Map<String, Object>> entriesOf(String owner) {
    return query(
        "SELECT id, owner, entry_date, hours, note FROM " + table("time_entry") + " WHERE owner = ? ORDER BY id",
        owner);
  }

  /** A read whose failure is a failed assertion about the data, not an error of the test. */
  protected List<Map<String, Object>> query(String sql, Object... args) {
    try {
      return jdbc.queryForList(sql, args);
    } catch (org.springframework.dao.DataAccessException e) {
      throw new AssertionError("the data is not there: " + e.getMessage(), e);
    }
  }

  /** As {@link #asActor}, where the statement is expected to work: a failure fails the test. */
  protected void asActorOk(String actor, String sql, Object... args) {
    try {
      asActor(actor, sql, args);
    } catch (org.springframework.dao.DataAccessException e) {
      throw new AssertionError("the statement should have worked: " + e.getMessage(), e);
    }
  }

  /** Runs one statement with the database session's actor set, as the application does. */
  protected void asActor(String actor, String sql, Object... args) {
    jdbc.execute(
        (ConnectionCallback<Void>)
            con -> {
              try (var set = con.prepareStatement("EXEC sp_set_session_context @key = N'actor', @value = ?")) {
                set.setString(1, actor);
                set.execute();
              }
              try (var st = con.prepareStatement(sql)) {
                for (int i = 0; i < args.length; i++) st.setObject(i + 1, args[i]);
                st.execute();
              } finally {
                // the pool hands this connection to the next caller: leave no actor on it
                try (var clear = con.prepareStatement("EXEC sp_set_session_context @key = N'actor', @value = NULL")) {
                  clear.execute();
                }
              }
              return null;
            });
  }

  /** Locks the week (Monday start) that holds the date. */
  protected void lockWeekOf(LocalDate date) {
    LocalDate monday = date.minusDays(date.getDayOfWeek().getValue() - 1L);
    asActorOk(
        "admin-test",
        "INSERT INTO " + table("week_lock") + " (week_start, locked_by, locked_at) VALUES (?, ?, SYSUTCDATETIME())",
        monday,
        "admin-test");
  }

  /** A date in a week no other test uses, in the past. */
  protected static LocalDate freshPastDate() {
    return LocalDate.now().minusDays(30L + (long) (Math.random() * 9000));
  }
}
