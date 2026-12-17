package com.expensetracker.service;

import com.expensetracker.dto.CategoryRequest;
import com.expensetracker.dto.CategoryResponse;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> getUserCategories(User user) {
        return categoryRepository.findByUserIdOrderByNameAsc(user.getId())
                .stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName(), c.getType()))
                .toList();
    }

    public CategoryResponse createCategory(User user, CategoryRequest request) {
        String cleanName = request.name().trim();

        if (categoryRepository.existsByUserIdAndNameIgnoreCaseAndType(
                user.getId(), cleanName, request.type())) {
            throw new IllegalArgumentException("You already have this category");
        }

        Category saved = categoryRepository.save(new Category(user, cleanName, request.type()));
        return new CategoryResponse(saved.getId(), saved.getName(), saved.getType());
    }

    public void deleteCategory(User user, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        categoryRepository.delete(category);
    }
}
