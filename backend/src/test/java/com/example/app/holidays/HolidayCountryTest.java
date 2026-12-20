package com.example.app.holidays;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class HolidayCountryTest {

  @Test
  @DisplayName("[CGNZ101-C-0011] a two-letter claim is used, in upper case")
  void claimIsUsed() {
    assertThat(HolidayCountry.of("de", "GB")).isEqualTo("DE");
    assertThat(HolidayCountry.of(" FR ", "GB")).isEqualTo("FR");
  }

  @Test
  @DisplayName("[CGNZ101-C-0012] a missing or malformed claim gives the configured default")
  void defaultIsUsed() {
    assertThat(HolidayCountry.of(null, "gb")).isEqualTo("GB");
    assertThat(HolidayCountry.of("", "GB")).isEqualTo("GB");
    assertThat(HolidayCountry.of("../x", "GB")).isEqualTo("GB");
    assertThat(HolidayCountry.of("DEU", "GB")).isEqualTo("GB");
  }
}
