package com.example.app.time;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class NoteTextTest {

  @Test
  @DisplayName("[CGNZ101-C-0032] trims both ends and collapses runs of spaces")
  void tidies() {
    assertThat(NoteText.tidy("  worked   on  x ")).isEqualTo("worked on x");
  }

  @Test
  @DisplayName("[CGNZ101-C-0028] an absent or blank note stays absent")
  void keepsNoNote() {
    assertThat(NoteText.tidy(null)).isNull();
    assertThat(NoteText.tidy("   ")).isNull();
  }

  @Test
  @DisplayName("[CGNZ101-C-0029] length is counted after tidying")
  void lengthAfterTidy() {
    assertThat(NoteText.tidy(" " + "x".repeat(500) + "   ")).hasSize(500);
    assertThat(NoteText.tidy("x".repeat(501))).hasSize(501);
  }
}
