package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class EntryScopeApiTest extends TimeEntryApiBaseTest {

  private MvcTestResult list(String sub, String role, String query) {
    return mvc.get().uri("/api/entries" + query).header("Authorization", bearer(sub, role)).exchange();
  }

  private static String text(MvcTestResult r) throws Exception {
    return r.getResponse().getContentAsString();
  }

  @Test
  @DisplayName("[CGNZ101-C-0043] a Reader gets only their own entries, newest first, and not everyone's")
  void readerGetsOwn() throws Exception {
    String a = unique("a");
    String b = unique("b");
    LocalDate d = freshPastDate();
    create(a, d.minusDays(1), 1, null);
    create(a, d, 2, null);
    create(b, d, 3, null);
    MvcTestResult own = list(a, "Reader", "?scope=own&page=0&size=100");
    assertThat(own.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(own)).contains(a).doesNotContain(b);
    assertThat(text(own).indexOf(d.toString())).isLessThan(text(own).indexOf(d.minusDays(1).toString()));
    assertThat(list(a, "Reader", "?scope=all").getResponse().getStatus()).isEqualTo(403);
    assertThat(list(a, "Reader", "").getResponse().getStatus()).isEqualTo(200);
  }

  @Test
  @DisplayName("[CGNZ101-C-0044] an Admin sees everyone's entries and a week lock is accepted")
  void adminSeesAll() throws Exception {
    String a = unique("a");
    String b = unique("b");
    create(a, freshPastDate(), 1, null);
    create(b, freshPastDate(), 2, null);
    MvcTestResult all = list(unique("adm"), "Admin", "?scope=all&page=0&size=100");
    assertThat(all.getResponse().getStatus()).isEqualTo(200);
    assertThat(text(all)).contains(a).contains(b);
    LocalDate d = freshPastDate();
    MvcTestResult lock =
        mvc.post().uri("/api/week-locks").header("Authorization", bearer(unique("adm"), "Admin"))
            .contentType("application/json").content("{\"date\":\"" + d + "\"}").exchange();
    assertThat(lock.getResponse().getStatus()).isEqualTo(201);
    assertThat(save(unique("u"), "Reader", body(d, "1", null)).getResponse().getStatus()).isEqualTo(422);
  }

  @Test
  @DisplayName("[CGNZ101-C-0044] only an Admin may lock a week, and a locked week is locked once")
  void lockRules() {
    LocalDate d = freshPastDate();
    String json = "{\"date\":\"" + d + "\"}";
    assertThat(
            mvc.post().uri("/api/week-locks").header("Authorization", bearer(unique("r"), "Reader"))
                .contentType("application/json").content(json))
        .hasStatus(403);
    String admin = bearer(unique("adm"), "Admin");
    assertThat(mvc.post().uri("/api/week-locks").header("Authorization", admin).contentType("application/json").content(json))
        .hasStatus(201);
    assertThat(mvc.post().uri("/api/week-locks").header("Authorization", admin).contentType("application/json").content(json))
        .hasStatus(409);
    assertThat(mvc.post().uri("/api/week-locks").contentType("application/json").content(json)).hasStatus(401);
  }

  @Test
  @DisplayName("[CGNZ101-C-0043] a page is at most 100 entries: a larger size is refused with a problem")
  void pageSizeIsBounded() {
    assertThat(list(unique("a"), "Reader", "?size=101").getResponse().getStatus()).isEqualTo(400);
    assertThat(list(unique("a"), "Reader", "?size=0").getResponse().getStatus()).isEqualTo(400);
    assertThat(list(unique("a"), "Reader", "?page=-1").getResponse().getStatus()).isEqualTo(400);
    assertThat(list(unique("a"), "Reader", "?scope=nobody").getResponse().getStatus()).isEqualTo(400);
  }
}
