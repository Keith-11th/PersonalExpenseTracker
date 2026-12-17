package com.expensetracker.service;

import com.expensetracker.dto.DashboardSummaryResponse;
import com.expensetracker.dto.DashboardSummaryResponse.CategoryTotal;
import com.expensetracker.dto.DashboardSummaryResponse.MonthlyPoint;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.entity.User;
import com.expensetracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.*;

@Service
public class DashboardService {

    private final TransactionRepository transactionRepository;

    public DashboardService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public DashboardSummaryResponse getMonthlySummary(User user, String monthParam) {
        YearMonth targetMonth = (monthParam != null && !monthParam.isBlank())
                ? YearMonth.parse(monthParam)
                : YearMonth.now();

        List<Transaction> monthTransactions = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescIdDesc(
                        user.getId(), targetMonth.atDay(1), targetMonth.atEndOfMonth());

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpenses = BigDecimal.ZERO;
        Map<String, BigDecimal> expenseMap = new HashMap<>();

        for (Transaction tx : monthTransactions) {
            if (tx.getType() == TransactionType.INCOME) {
                totalIncome = totalIncome.add(tx.getAmount());
            } else {
                totalExpenses = totalExpenses.add(tx.getAmount());
                String catName = tx.getCategory() != null ? tx.getCategory().getName() : "Uncategorised";
                expenseMap.merge(catName, tx.getAmount(), BigDecimal::add);
            }
        }

        BigDecimal balance = totalIncome.subtract(totalExpenses);

        List<CategoryTotal> expensesByCategory = expenseMap.entrySet().stream()
                .map(e -> new CategoryTotal(e.getKey(), e.getValue()))
                .sorted(Comparator.comparing(CategoryTotal::total).reversed())
                .toList();

        // Build 6-month trend ending at targetMonth
        YearMonth startTrend = targetMonth.minusMonths(5);
        List<Transaction> trendTransactions = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescIdDesc(
                        user.getId(), startTrend.atDay(1), targetMonth.atEndOfMonth());

        Map<YearMonth, BigDecimal> incomeByMonth = new LinkedHashMap<>();
        Map<YearMonth, BigDecimal> expenseByMonth = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = targetMonth.minusMonths(i);
            incomeByMonth.put(ym, BigDecimal.ZERO);
            expenseByMonth.put(ym, BigDecimal.ZERO);
        }

        for (Transaction tx : trendTransactions) {
            YearMonth ym = YearMonth.from(tx.getTransactionDate());
            if (tx.getType() == TransactionType.INCOME) {
                incomeByMonth.merge(ym, tx.getAmount(), BigDecimal::add);
            } else {
                expenseByMonth.merge(ym, tx.getAmount(), BigDecimal::add);
            }
        }

        List<MonthlyPoint> monthlyTrend = incomeByMonth.keySet().stream()
                .map(ym -> new MonthlyPoint(ym.toString(), incomeByMonth.get(ym), expenseByMonth.get(ym)))
                .toList();

        return new DashboardSummaryResponse(
                targetMonth.toString(),
                totalIncome,
                totalExpenses,
                balance,
                monthTransactions.size(),
                expensesByCategory,
                monthlyTrend
        );
    }
}
