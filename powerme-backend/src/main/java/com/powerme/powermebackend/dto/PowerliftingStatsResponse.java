package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record PowerliftingStatsResponse(
        Double bodyWeightKg,
        Double squatPrKg,
        Double benchPrKg,
        Double deadliftPrKg,
        LocalDateTime updatedAt,
        String coachingPlan,
        boolean statsPublic
) {
}
