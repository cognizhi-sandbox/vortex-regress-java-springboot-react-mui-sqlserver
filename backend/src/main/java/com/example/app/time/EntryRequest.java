package com.example.app.time;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** The body of a save or a change. The owner is not here: it is the token's subject. */
public record EntryRequest(
    @NotNull(message = "must be given") @PastOrPresent(message = "can't be in the future")
        LocalDate date,
    @NotNull(message = "must be given")
        @DecimalMin(value = "0", inclusive = false, message = "must be more than 0")
        @DecimalMax(value = "24", message = "must be 24 or less")
        @Digits(integer = 2, fraction = 2, message = "must have at most two decimals")
        BigDecimal hours,
    @Size(max = 2000, message = "is too long") String note) {

  /** At most 500 characters after tidying, which is how the database stores it. */
  @AssertTrue(message = "note must be 500 characters or fewer")
  public boolean isNoteWithinLimit() {
    String tidy = NoteText.tidy(note);
    return tidy == null || tidy.length() <= 500;
  }
}
