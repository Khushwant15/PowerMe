package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record PowerliftingProfileResponse(
        Double bodyWeightKg,
        Double squatPrKg,
        Double benchPrKg,
        Double deadliftPrKg,
        String currentInjury,
        String pastInjury,
        String experience,
        Integer gymDaysPerWeek,
        LocalDateTime updatedAt,
        String coachingPlan,
        boolean statsPublic
) {}
