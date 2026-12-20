package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ReaderSignInTest extends TimeEntryApiTestBase {

  @Test
  @DisplayName("[CGNZ101-C-0039] a Reader is not an Admin")
  void readerIsNotAdmin() {
    assertThat(mvc.get().uri("/api/me/admin").header("Authorization", bearer("r-1", "Reader"))).hasStatus(403);
  }

  @Test
  @DisplayName("[CGNZ101-C-0043] a Reader may record an entry of their own")
  void readerMaySave() {
    assertThat(save("r-2", "Reader", body(LocalDate.now(), "1", null)).getResponse().getStatus()).isEqualTo(201);
  }
}
