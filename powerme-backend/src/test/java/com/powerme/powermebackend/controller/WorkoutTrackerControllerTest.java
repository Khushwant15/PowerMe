package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.dto.WorkoutLogRequest;
import com.powerme.powermebackend.dto.WorkoutLogResponse;
import com.powerme.powermebackend.dto.WorkoutTrackerSummaryResponse;
import com.powerme.powermebackend.service.WorkoutTrackerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutTrackerControllerTest {

    @Mock
    private WorkoutTrackerService workoutTrackerService;

    @Mock
    private Authentication authentication;

    private WorkoutTrackerController controller;

    @BeforeEach
    void setUp() {
        controller = new WorkoutTrackerController(workoutTrackerService);
        when(authentication.getName()).thenReturn("lifter@example.com");
    }

    @Test
    void getHistoryClampsPageAndSizeBeforeDelegating() {
        PagedResponse<WorkoutLogResponse> history = new PagedResponse<>(List.of(), 0, 100, 0, false);
        when(workoutTrackerService.getHistory("lifter@example.com", 0, 100)).thenReturn(history);

        var response = controller.getHistory(-4, 500, authentication);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertSame(history, response.getBody());
        verify(workoutTrackerService).getHistory("lifter@example.com", 0, 100);
    }

    @Test
    void getHistoryAppliesMinimumPageSize() {
        PagedResponse<WorkoutLogResponse> history = new PagedResponse<>(List.of(), 2, 1, 0, false);
        when(workoutTrackerService.getHistory("lifter@example.com", 2, 1)).thenReturn(history);

        var response = controller.getHistory(2, 0, authentication);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(workoutTrackerService).getHistory("lifter@example.com", 2, 1);
    }

    @Test
    void getSummaryDelegatesTheAuthenticatedEmail() {
        WorkoutTrackerSummaryResponse summary = new WorkoutTrackerSummaryResponse(List.of(), List.of(), List.of(), 0, 0);
        when(workoutTrackerService.getSummary("lifter@example.com")).thenReturn(summary);

        var response = controller.getSummary(authentication);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertSame(summary, response.getBody());
        verify(workoutTrackerService).getSummary("lifter@example.com");
    }

    @Test
    void createLogReturnsCreatedAndPassesValidatedRequestToService() {
        WorkoutLogRequest request = new WorkoutLogRequest("SQUAT", LocalDate.now(), 1, 3, 100.0, 8.0);
        WorkoutLogResponse created = new WorkoutLogResponse(12L, "SQUAT", request.trainingDate(), 1, 3, 100.0, 8.0, 110.0, true, null);
        when(workoutTrackerService.createLog(request, "lifter@example.com")).thenReturn(created);

        var response = controller.createLog(request, authentication);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertSame(created, response.getBody());
        verify(workoutTrackerService).createLog(request, "lifter@example.com");
    }
}
