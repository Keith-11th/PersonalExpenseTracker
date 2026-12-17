package com.expensetracker.service;

import com.expensetracker.dto.BudgetRequest;
import com.expensetracker.dto.BudgetResponse;
import com.expensetracker.entity.Budget;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.entity.User;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            CategoryRepository categoryRepository,
            TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<BudgetResponse> getBudgetsForMonth(User user, String monthParam) {
        YearMonth ym = (monthParam != null && !monthParam.isBlank())
                ? YearMonth.parse(monthParam)
                : YearMonth.now();
        String period = ym.toString();

        List<Budget> budgets = budgetRepository.findByUserIdAndPeriod(user.getId(), period);
        List<Transaction> monthTx = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescIdDesc(
                        user.getId(), ym.atDay(1), ym.atEndOfMonth());

        Map<Long, BigDecimal> spentByCategory = new HashMap<>();
        for (Transaction tx : monthTx) {
            if (tx.getType() == TransactionType.EXPENSE && tx.getCategory() != null) {
                spentByCategory.merge(tx.getCategory().getId(), tx.getAmount(), BigDecimal::add);
            }
        }

        return budgets.stream()
                .map(b -> toResponse(b, spentByCategory.getOrDefault(b.getCategory().getId(), BigDecimal.ZERO)))
                .toList();
    }

    public BudgetResponse saveBudget(User user, BudgetRequest request) {
        Category category = categoryRepository.findByIdAndUserId(request.categoryId(), user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));

        if (category.getType() != TransactionType.EXPENSE) {
            throw new IllegalArgumentException("Budgets can only be set on expense categories");
        }

        Budget budget = budgetRepository
                .findByUserIdAndCategoryIdAndPeriod(user.getId(), category.getId(), request.period())
                .orElseGet(Budget::new);

        budget.setUser(user);
        budget.setCategory(category);
        budget.setPeriod(request.period());
        budget.setLimitAmount(request.limitAmount());

        Budget saved = budgetRepository.save(budget);

        YearMonth ym = YearMonth.parse(request.period());
        BigDecimal spent = transactionRepository
                .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescIdDesc(
                        user.getId(), ym.atDay(1), ym.atEndOfMonth())
                .stream()
                .filter(tx -> tx.getType() == TransactionType.EXPENSE
                        && tx.getCategory() != null
                        && tx.getCategory().getId().equals(category.getId()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return toResponse(saved, spent);
    }

    public void deleteBudget(User user, Long budgetId) {
        Budget budget = budgetRepository.findByIdAndUserId(budgetId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Budget not found"));
        budgetRepository.delete(budget);
    }

    private BudgetResponse toResponse(Budget b, BigDecimal spent) {
        BigDecimal limit = b.getLimitAmount();
        BigDecimal remaining = limit.subtract(spent);
        int percentUsed = limit.compareTo(BigDecimal.ZERO) > 0
                ? spent.multiply(BigDecimal.valueOf(100))
                        .divide(limit, 0, RoundingMode.HALF_UP)
                        .intValue()
                : 0;

        String status = "OK";
        if (spent.compareTo(limit) > 0) {
            status = "EXCEEDED";
        } else if (percentUsed >= 80) {
            status = "WARNING";
        }

        return new BudgetResponse(
                b.getId(),
                b.getCategory().getId(),
                b.getCategory().getName(),
                b.getPeriod(),
                limit,
                spent,
                remaining,
                percentUsed,
                status
        );
    }
}
