package com.expensetracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        String month,
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal balance,
        int transactionCount,
        List<CategoryTotal> expensesByCategory,
        List<MonthlyPoint> monthlyTrend
) {
    public record CategoryTotal(String categoryName, BigDecimal total) {}
    public record MonthlyPoint(String month, BigDecimal income, BigDecimal expenses) {}
}
