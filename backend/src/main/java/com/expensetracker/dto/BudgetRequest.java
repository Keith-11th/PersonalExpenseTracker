package com.expensetracker.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record BudgetRequest(
        @NotNull(message = "Category is required")
        Long categoryId,

        @NotBlank(message = "Month period is required")
        @Pattern(regexp = "\\d{4}-\\d{2}", message = "Period must use YYYY-MM format")
        String period,

        @NotNull(message = "Limit amount is required")
        @DecimalMin(value = "1", message = "Budget limit must be greater than zero")
        BigDecimal limitAmount
) {}
