package com.example.app.time;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlPathMatching;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** GET /api/daily-totals: the chart's data, read from the daily_totals view, with holiday marks. */
class DailyTotalsApiTest extends TimeEntryApiBaseTest {

  private static String holidaysBody(LocalDate date) {
    return "[{\"date\":\"" + date + "\",\"localName\":\"Test\",\"name\":\"Test holiday\",\"countryCode\":\"DE\"}]";
  }

  private void holidaysOk(LocalDate date) {
    holidays.stubFor(
        get(urlPathMatching("/api/v3/PublicHolidays/\\d{4}/[A-Za-z]{2}"))
            .willReturn(aResponse().withStatus(200).withHeader("Content-Type", "application/json").withBody(holidaysBody(date))));
  }

  private MvcTestResult totals(String token, String query) {
    return mvc.get().uri("/api/daily-totals" + query).header("Authorization", token).exchange();
  }

  private static String text(MvcTestResult r) throws Exception {
    return r.getResponse().getContentAsString();
  }

  @Test
  @DisplayName("[CGNZ101-C-0017] a day's total is the sum of its entries and the view holds the same 7")
  void totalComesFromTheView() throws Exception {
    String sub = unique("v");
    LocalDate d = freshPastDate();
    create(sub, d, 3, null);
    create(sub, d, 4, null);
    holidaysOk(d.minusDays(1));
    var inView = query("SELECT total_hours FROM " + table("daily_totals") + " WHERE owner = ? AND entry_date = ?", sub, d);
    assertThat(inView).hasSize(1);
    assertThat(((Number) inView.get(0).get("total_hours")).doubleValue()).isEqualTo(7.0);
    MvcTestResult r = totals(bearer(sub, "Reader"), "?scope=own&from=" + d.minusDays(5) + "&to=" + d.plusDays(5));
    assertThat(r.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(r)).contains("\"date\":\"" + d + "\"").containsPattern("\"totalHours\":7(\\.0+)?[,}]");
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] everyone's scope sums the hours of all users on one date")
  void everyoneSumsAcrossUsers() throws Exception {
    LocalDate d = freshPastDate();
    create(unique("a"), d, 3, null);
    create(unique("b"), d, 4, null);
    holidaysOk(d.minusDays(1));
    MvcTestResult r = totals(bearer(unique("adm"), "Admin"), "?scope=all&from=" + d + "&to=" + d);
    assertThat(r.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(r)).containsPattern("\"date\":\"" + d + "\"[^}]*\"totalHours\":7(\\.0+)?[,}]");
  }

  @Test
  @DisplayName("[CGNZ101-C-0010] a holiday inside the range is returned as a mark and the service was called")
  void holidayIsMarked() throws Exception {
    String sub = unique("h");
    LocalDate d = freshPastDate();
    create(sub, d, 2, null);
    LocalDate holiday = d.plusDays(1);
    holidaysOk(holiday);
    MvcTestResult r = totals(bearer(sub, "Reader"), "?scope=own&from=" + d.minusDays(3) + "&to=" + d.plusDays(3));
    assertThat(text(r)).contains("\"holidaysAvailable\":true").contains("\"holidays\":[{\"date\":\"" + holiday + "\"");
    assertThat(holidays.findAll(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/" + holiday.getYear() + "/GB")))).isNotEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0011] the country claim's code is used in the holidays request")
  void claimCountryIsUsed() throws Exception {
    String sub = unique("c");
    LocalDate d = freshPastDate();
    holidaysOk(d);
    String token = "Bearer " + issuer.tokenWith(c -> c.subject(sub).claim("country", "de"), "Reader");
    totals(token, "?scope=own&from=" + d + "&to=" + d);
    assertThat(holidays.findAll(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/\\d{4}/DE")))).isNotEmpty();
    assertThat(holidays.findAll(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/\\d{4}/GB")))).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0012] the configured default country (GB) is used when the claim is missing")
  void defaultCountryIsUsed() throws Exception {
    String sub = unique("g");
    LocalDate d = freshPastDate();
    holidaysOk(d);
    totals(bearer(sub, "Reader"), "?scope=own&from=" + d + "&to=" + d);
    assertThat(holidays.findAll(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/\\d{4}/GB")))).isNotEmpty();
    String bad = "Bearer " + issuer.tokenWith(c -> c.subject(sub).claim("country", "../x"), "Reader");
    holidays.resetRequests();
    totals(bad, "?scope=own&from=" + d + "&to=" + d);
    assertThat(holidays.findAll(getRequestedFor(urlPathMatching("/api/v3/PublicHolidays/\\d{4}/GB")))).isNotEmpty();
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] the totals are served with no marks when the Holidays service fails")
  void failsSoft() throws Exception {
    String sub = unique("f");
    LocalDate d = freshPastDate();
    create(sub, d, 2, null);
    holidays.stubFor(get(urlPathMatching("/api/v3/PublicHolidays/.*")).willReturn(aResponse().withStatus(500)));
    MvcTestResult r = totals(bearer(sub, "Reader"), "?scope=own&from=" + d + "&to=" + d);
    assertThat(r.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(r)).contains("\"holidaysAvailable\":false").contains("\"holidays\":[]").contains("\"date\":\"" + d + "\"");
  }

  @Test
  @DisplayName("[CGNZ101-C-0013] the totals are served with no marks when the Holidays service is too slow")
  void timesOutSoft() throws Exception {
    String sub = unique("s");
    LocalDate d = freshPastDate();
    create(sub, d, 2, null);
    holidays.stubFor(get(urlPathMatching("/api/v3/PublicHolidays/.*")).willReturn(aResponse().withStatus(200).withFixedDelay(2500).withBody("[]")));
    MvcTestResult r = totals(bearer(sub, "Reader"), "?scope=own&from=" + d + "&to=" + d);
    assertThat(r.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(r)).contains("\"holidaysAvailable\":false").contains("\"date\":\"" + d + "\"");
  }

  @Test
  @DisplayName("[CGNZ101-C-0021] a Reader asking for everyone's totals is refused with 403")
  void readerRefusedForAll() {
    assertThat(totals(bearer(unique("r"), "Reader"), "?scope=all").getResponse().getStatus()).isEqualTo(403);
    assertThat(mvc.get().uri("/api/daily-totals?scope=own")).hasStatus(401);
  }

  @Test
  @DisplayName("[CGNZ101-C-0017] a range over 92 days and a page over 100 are refused with a problem")
  void limits() {
    String t = bearer(unique("l"), "Reader");
    LocalDate to = LocalDate.now();
    assertThat(totals(t, "?from=" + to.minusDays(93) + "&to=" + to).getResponse().getStatus()).isEqualTo(400);
    assertThat(totals(t, "?from=" + to.minusDays(92) + "&to=" + to).getResponse().getStatus()).isEqualTo(200);
    assertThat(totals(t, "?size=101").getResponse().getStatus()).isEqualTo(400);
    assertThat(totals(t, "?scope=nobody").getResponse().getStatus()).isEqualTo(400);
    assertThat(totals(t, "?from=" + to).getResponse().getStatus()).isEqualTo(400);
  }
}
