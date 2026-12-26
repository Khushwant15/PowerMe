package com.powerme.powermebackend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record WorkoutLogResponse(
        Long id,
        String lift,
        LocalDate trainingDate,
        Integer setNumber,
        Integer repetitions,
        Double weightKg,
        Double rpe,
        Double estimatedOneRepMaxKg,
        boolean personalRecord,
        LocalDateTime createdAt
) {}
