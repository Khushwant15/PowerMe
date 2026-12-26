package com.powerme.powermebackend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record WorkoutLogRequest(
        @NotBlank @Pattern(regexp = "(?i)SQUAT|BENCH|DEADLIFT") String lift,
        @NotNull LocalDate trainingDate,
        @NotNull @Min(1) @Max(30) Integer setNumber,
        @NotNull @Min(1) @Max(50) Integer repetitions,
        @NotNull @DecimalMin("0.5") @DecimalMax("1000.0") Double weightKg,
        @NotNull @DecimalMin("1.0") @DecimalMax("10.0") Double rpe
) {}
