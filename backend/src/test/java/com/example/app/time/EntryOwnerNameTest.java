package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The entries list names each entry's owner for an Admin, from the name the owner signed in with. */
class EntryOwnerNameTest extends TimeEntryApiBaseTest {

  private String saveAs(String sub, String name, LocalDate d, String hours) throws Exception {
    String token = "Bearer " + issuer.tokenWith(c -> c.subject(sub).claim("name", name), "Reader");
    return mvc.post().uri("/api/time-entries").header("Authorization", token).contentType("application/json")
        .content(body(d, hours, null)).exchange().getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
  }

  private String list(String token, String query) throws Exception {
    return mvc.get().uri("/api/entries" + query).header("Authorization", token).exchange().getResponse().getContentAsString();
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] an Admin's list of everyone's entries carries each owner's name")
  void adminSeesOwnerNames() throws Exception {
    String sub = unique("o");
    String name = "Alice " + unique("n");
    LocalDate d = freshPastDate();
    saveAs(sub, name, d, "3");
    String json = list(bearer(unique("adm"), "Admin"), "?scope=all&page=0&size=100");
    assertThat(json).contains("\"ownerName\":\"" + name + "\"");
  }

  @Test
  @DisplayName("[CGNZ101-C-0007] a user's own list is newest first, has only their entries and names them")
  void ownListNewestFirst() throws Exception {
    String sub = unique("o");
    String other = unique("p");
    String name = "Rita " + unique("n");
    LocalDate d = freshPastDate();
    saveAs(sub, name, d.minusDays(1), "1");
    saveAs(sub, name, d, "2");
    create(other, d, 5, null);
    String json = list("Bearer " + issuer.tokenWith(c -> c.subject(sub), "Reader"), "?scope=own&page=0&size=100");
    assertThat(json).doesNotContain(other).contains("\"ownerName\":\"" + name + "\"");
    assertThat(json.indexOf(d.toString())).isLessThan(json.indexOf(d.minusDays(1).toString()));
  }

  @Test
  @DisplayName("[CGNZ101-C-0009] an owner with no recorded name is shown by their subject")
  void fallsBackToSubject() throws Exception {
    String sub = unique("nameless");
    asActorOk(sub, "INSERT INTO " + table("time_entry") + " (owner, entry_date, hours) VALUES (?, ?, 1)", sub, freshPastDate());
    assertThat(list(bearer(unique("adm"), "Admin"), "?scope=all&page=0&size=100")).contains("\"ownerName\":\"" + sub + "\"");
  }

  @Test
  @DisplayName("[CGNZ101-C-0021] a Reader asking for everyone's entries gets 403")
  void readerRefused() {
    String reader = bearer(unique("r"), "Reader");
    assertThat(mvc.get().uri("/api/entries?scope=all").header("Authorization", reader)).hasStatus(403);
    assertThat(mvc.get().uri("/api/daily-totals?scope=all").header("Authorization", reader)).hasStatus(403);
  }
}
