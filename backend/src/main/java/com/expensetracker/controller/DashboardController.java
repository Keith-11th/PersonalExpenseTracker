package com.expensetracker.controller;

import com.expensetracker.dto.DashboardSummaryResponse;
import com.expensetracker.entity.User;
import com.expensetracker.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> summary(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String month) {
        return ResponseEntity.ok(dashboardService.getMonthlySummary(user, month));
    }
}
