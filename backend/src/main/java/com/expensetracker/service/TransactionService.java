package com.expensetracker.service;

import com.expensetracker.dto.TransactionRequest;
import com.expensetracker.dto.TransactionResponse;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public TransactionService(
            TransactionRepository transactionRepository,
            CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<TransactionResponse> getUserTransactions(
            User user, String month, TransactionType type, Long categoryId, String search) {

        List<Transaction> records;
        if (month != null && !month.isBlank()) {
            YearMonth ym = YearMonth.parse(month);
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth();
            records = transactionRepository
                    .findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescIdDesc(
                            user.getId(), start, end);
        } else {
            records = transactionRepository.findByUserIdOrderByTransactionDateDescIdDesc(user.getId());
        }

        String query = search == null ? "" : search.trim().toLowerCase();

        return records.stream()
                .filter(t -> type == null || t.getType() == type)
                .filter(t -> categoryId == null ||
                        (t.getCategory() != null && t.getCategory().getId().equals(categoryId)))
                .filter(t -> query.isEmpty() || matchesSearch(t, query))
                .map(this::toResponse)
                .toList();
    }

    public TransactionResponse createTransaction(User user, TransactionRequest request) {
        Category category = resolveCategory(user, request.categoryId(), request.type());

        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setCategory(category);
        tx.setType(request.type());
        tx.setAmount(request.amount());
        tx.setTransactionDate(request.transactionDate());
        tx.setNote(request.note() != null ? request.note().trim() : null);

        Transaction saved = transactionRepository.save(tx);
        return toResponse(saved);
    }

    public TransactionResponse updateTransaction(User user, Long id, TransactionRequest request) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));

        Category category = resolveCategory(user, request.categoryId(), request.type());

        tx.setCategory(category);
        tx.setType(request.type());
        tx.setAmount(request.amount());
        tx.setTransactionDate(request.transactionDate());
        tx.setNote(request.note() != null ? request.note().trim() : null);

        Transaction updated = transactionRepository.save(tx);
        return toResponse(updated);
    }

    public void deleteTransaction(User user, Long id) {
        Transaction tx = transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));
        transactionRepository.delete(tx);
    }

    private Category resolveCategory(User user, Long categoryId, TransactionType type) {
        if (categoryId == null) {
            return null;
        }
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Selected category not found"));
        if (category.getType() != type) {
            throw new IllegalArgumentException("Category type does not match transaction type");
        }
        return category;
    }

    private boolean matchesSearch(Transaction t, String query) {
        String note = t.getNote() != null ? t.getNote().toLowerCase() : "";
        String cat = t.getCategory() != null ? t.getCategory().getName().toLowerCase() : "";
        return note.contains(query) || cat.contains(query);
    }

    private TransactionResponse toResponse(Transaction t) {
        return new TransactionResponse(
                t.getId(),
                t.getType(),
                t.getAmount(),
                t.getTransactionDate(),
                t.getCategory() != null ? t.getCategory().getId() : null,
                t.getCategory() != null ? t.getCategory().getName() : "Uncategorised",
                t.getNote()
        );
    }
}
