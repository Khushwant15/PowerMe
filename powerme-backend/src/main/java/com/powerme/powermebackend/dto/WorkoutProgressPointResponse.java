package com.powerme.powermebackend.dto;

import java.time.LocalDate;

public record WorkoutProgressPointResponse(
        LocalDate trainingDate,
        String lift,
        Double estimatedOneRepMaxKg
) {}
