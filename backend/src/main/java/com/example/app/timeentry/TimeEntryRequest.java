package com.example.app.timeentry;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** What a caller sends. The user is never in it: it comes from the token. */
public record TimeEntryRequest(
    @NotNull @PastOrPresent LocalDate entryDate,
    @NotNull @DecimalMin(value = "0", inclusive = false) @DecimalMax("24") @Digits(integer = 2, fraction = 2)
        BigDecimal hours,
    @Size(max = 500) String note) {}
