package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.dto.WorkoutLogRequest;
import com.powerme.powermebackend.dto.WorkoutLogResponse;
import com.powerme.powermebackend.dto.WorkoutTrackerSummaryResponse;
import com.powerme.powermebackend.service.WorkoutTrackerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutTrackerController {

    private final WorkoutTrackerService workoutTrackerService;

    public WorkoutTrackerController(WorkoutTrackerService workoutTrackerService) {
        this.workoutTrackerService = workoutTrackerService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<WorkoutLogResponse>> getHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(100, Math.max(1, size));
        return ResponseEntity.ok(workoutTrackerService.getHistory(authentication.getName(), safePage, safeSize));
    }

    @GetMapping("/summary")
    public ResponseEntity<WorkoutTrackerSummaryResponse> getSummary(Authentication authentication) {
        return ResponseEntity.ok(workoutTrackerService.getSummary(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<WorkoutLogResponse> createLog(
            @Valid @RequestBody WorkoutLogRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(workoutTrackerService.createLog(request, authentication.getName()));
    }
}
