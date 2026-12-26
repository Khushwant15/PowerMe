package com.powerme.powermebackend.dto;

import java.time.LocalDate;

public record WorkoutPersonalRecordResponse(
        String lift,
        Double weightKg,
        Integer repetitions,
        Double estimatedOneRepMaxKg,
        LocalDate trainingDate
) {}
