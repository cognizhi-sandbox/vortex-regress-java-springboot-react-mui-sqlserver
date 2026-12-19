package com.example.app.timeentry;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.equalToJson;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.postRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.example.app.TestDatabase;
import com.example.app.config.ThrowawayDatabase;
import com.github.tomakehurst.wiremock.WireMockServer;
import java.time.LocalDate;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** Recording a time entry through the whole application on the throwaway database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
class TimeEntryTest {

  static final WireMockServer notification = new WireMockServer(options().dynamicPort());

  static {
    notification.start();
  }

  @DynamicPropertySource
  static void notificationAddress(DynamicPropertyRegistry props) {
    props.add("app.integration.notification.url", notification::baseUrl);
  }

  @AfterAll
  static void stop() {
    notification.stop();
  }

  @Autowired private MockMvcTester mvc;
  @Autowired private JdbcTemplate jdbc;
  @Autowired private ThrowawayDatabase.Schema schema;

  @BeforeEach
  void resetNotification() {
    notification.resetAll();
    notification.stubFor(
        post(urlEqualTo("/v1/notifications"))
            .willReturn(
                aResponse()
                    .withStatus(202)
                    .withHeader("Content-Type", "application/json")
                    .withBody("{\"id\":\"n-1\"}")));
  }

  private static org.springframework.test.web.servlet.request.RequestPostProcessor as(String user) {
    return jwt()
        .jwt(j -> j.subject(user).claim("name", "Test " + user))
        .authorities(new SimpleGrantedAuthority("ROLE_Reader"));
  }

  private MockMvcTester.MockMvcRequestBuilder save(String user, String date, Object hours, String note) {
    String body =
        "{\"entryDate\":\"%s\",\"hours\":%s,\"note\":\"%s\"}".formatted(date, hours, note);
    return mvc.post()
        .uri("/api/time-entries")
        .with(as(user))
        .contentType(MediaType.APPLICATION_JSON)
        .content(body);
  }

  private int count(String user) {
    Integer n =
        jdbc.queryForObject(
            "SELECT count(*) FROM " + schema.name() + ".time_entry WHERE user_id = ?",
            Integer.class,
            user);
    return n == null ? 0 : n;
  }

  private static String today() {
    return LocalDate.now().toString();
  }

  private double savedCounter() throws Exception {
    String text =
        mvc.get().uri("/actuator/prometheus").with(as("metrics")).exchange().getResponse().getContentAsString();
    Matcher m = Pattern.compile("(?m)^time_entries_saved_total(?:\\{[^}]*})? ([0-9.eE+]+)$").matcher(text);
    return m.find() ? Double.parseDouble(m.group(1)) : 0;
  }

  @Test
  @DisplayName("[CGNZ92-C-0027] hours of 0 or 25 are answered 400 and nothing is stored")
  void rejectsHoursOutOfRange() {
    assertThat(save("rte-hours", today(), 0, "x")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(save("rte-hours", today(), 25, "x")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(count("rte-hours")).isZero();
  }

  @Test
  @DisplayName("[CGNZ92-C-0028] an entry dated tomorrow is answered 400 and nothing is stored")
  void rejectsAFutureDate() {
    String tomorrow = LocalDate.now().plusDays(1).toString();
    assertThat(save("rte-future", tomorrow, 1, "x")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(count("rte-future")).isZero();
  }

  @Test
  void savesTheLimitsAndStoresForTheTokenUser() {
    assertThat(save("rte-limit", today(), 24, "x")).hasStatus(HttpStatus.CREATED);
    var created =
        assertThat(save("rte-limit", today(), 7.5, "  worked   on   report  "))
            .hasStatus(HttpStatus.CREATED)
            .bodyJson();
    created.extractingPath("$.userId").isEqualTo("rte-limit");
    created.extractingPath("$.note").isEqualTo("worked on report");
    assertThat(count("rte-limit")).isEqualTo(2);
    assertThat(save("rte-limit", today(), 1, "a".repeat(500))).hasStatus(HttpStatus.CREATED);
    assertThat(save("rte-limit", today(), 1, "a".repeat(501))).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(count("rte-limit")).isEqualTo(3);
  }

  @Test
  void hasNoEditOrDelete() {
    assertThat(mvc.delete().uri("/api/time-entries/1").with(as("rte-del"))).hasStatus(HttpStatus.NOT_FOUND);
    assertThat(mvc.put().uri("/api/time-entries/1").with(as("rte-del")))
        .hasStatus(HttpStatus.NOT_FOUND);
    assertThat(save("rte-del", today(), 1, "x")).hasStatus(HttpStatus.CREATED);
  }

  @Test
  @DisplayName("[CGNZ92-C-0033] a save answers within one second")
  void answersWithinOneSecond() {
    for (int i = 0; i < 5; i++) {
      long start = System.nanoTime();
      assertThat(save("rte-time", today(), 1, "x")).hasStatus(HttpStatus.CREATED);
      assertThat((System.nanoTime() - start) / 1_000_000).isLessThan(1000);
    }
  }

  @Test
  @DisplayName("[CGNZ92-C-0034] the saved-entries counter increases by one per save")
  void countsEachSave() throws Exception {
    double before = savedCounter();
    assertThat(save("rte-count", today(), 1, "x")).hasStatus(HttpStatus.CREATED);
    assertThat(savedCounter()).isEqualTo(before + 1);
    assertThat(save("rte-count", today(), 0, "x")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(savedCounter()).isEqualTo(before + 1);
  }

  @Test
  @DisplayName("[CGNZ92-C-0035] one log line per save holds the user id and no note text")
  void writesOneCleanLogLine() {
    Logger app = (Logger) LoggerFactory.getLogger("com.example.app");
    ListAppender<ILoggingEvent> lines = new ListAppender<>();
    lines.start();
    app.addAppender(lines);
    try {
      assertThat(save("rte-log-U1", today(), 2, "distinctive-note-text")).hasStatus(HttpStatus.CREATED);
    } finally {
      app.detachAppender(lines);
    }
    List<String> messages = lines.list.stream().map(ILoggingEvent::getFormattedMessage).toList();
    assertThat(messages).hasSize(1);
    assertThat(messages.get(0)).contains("rte-log-U1").doesNotContain("distinctive-note-text");
  }

  @Test
  @DisplayName("[CGNZ92-C-0036] a saved entry is sent to POST /v1/notifications")
  void notifiesAfterTheSave() throws InterruptedException {
    var created = assertThat(save("rte-notify", today(), 1, "x")).hasStatus(HttpStatus.CREATED).bodyJson();
    created.extractingPath("$.id").isNotNull();
    for (int i = 0; i < 50 && notification.findAll(postRequestedFor(urlEqualTo("/v1/notifications"))).isEmpty(); i++) {
      Thread.sleep(100);
    }
    assertThat(notification.findAll(postRequestedFor(urlEqualTo("/v1/notifications")))).hasSize(1);
    notification.verify(
        postRequestedFor(urlEqualTo("/v1/notifications"))
            .withRequestBody(equalToJson("{\"event\":\"time_entry_saved\",\"subject\":\"rte-notify\"}", true, true)));
  }

  @Test
  void keepsTheEntryWhenNotificationFails() {
    notification.resetAll();
    notification.stubFor(post(urlEqualTo("/v1/notifications")).willReturn(aResponse().withStatus(500)));
    assertThat(save("rte-down", today(), 1, "x")).hasStatus(HttpStatus.CREATED);
    assertThat(count("rte-down")).isEqualTo(1);
  }
}
