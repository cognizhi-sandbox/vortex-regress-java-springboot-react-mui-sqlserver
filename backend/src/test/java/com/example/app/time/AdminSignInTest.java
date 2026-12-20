package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class AdminSignInTest extends TimeEntryApiBaseTest {

  @Test
  @DisplayName("[CGNZ101-C-0039] a token whose roles claim holds Admin is treated as an Admin")
  void adminIsRecognised() {
    assertThat(mvc.get().uri("/api/me/admin").header("Authorization", bearer("a-1", "Admin"))).hasStatusOk();
  }

  @Test
  @DisplayName("[CGNZ101-C-0044] an Admin may record an entry")
  void adminMaySave() {
    assertThat(save("a-2", "Admin", body(LocalDate.now(), "1", null)).getResponse().getStatus()).isEqualTo(201);
  }
}
