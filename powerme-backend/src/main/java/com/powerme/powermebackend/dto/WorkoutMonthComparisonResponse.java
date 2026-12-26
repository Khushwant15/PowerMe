package com.powerme.powermebackend.dto;

public record WorkoutMonthComparisonResponse(
        String lift,
        Double currentMonthBestKg,
        Double previousMonthBestKg,
        Double changeKg,
        Double changePercent
) {}
