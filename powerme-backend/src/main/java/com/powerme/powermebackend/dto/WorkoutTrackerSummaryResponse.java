package com.powerme.powermebackend.dto;

import java.util.List;

public record WorkoutTrackerSummaryResponse(
        List<WorkoutPersonalRecordResponse> personalRecords,
        List<WorkoutMonthComparisonResponse> monthlyComparison,
        List<WorkoutProgressPointResponse> progress,
        long totalSets,
        long trainingDays
) {}
