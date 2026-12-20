package com.example.app.holidays;

import java.util.Locale;
import java.util.regex.Pattern;

/** Which country's holidays a user sees: the token's country claim, else the configured default. */
public final class HolidayCountry {

  private static final Pattern CODE = Pattern.compile("[A-Za-z]{2}");

  private HolidayCountry() {}

  /** The claim as a two-letter upper-case code when it is one, else the default. */
  public static String of(String claim, String fallback) {
    if (claim != null && CODE.matcher(claim.strip()).matches()) {
      return claim.strip().toUpperCase(Locale.ROOT);
    }
    return fallback.strip().toUpperCase(Locale.ROOT);
  }
}
