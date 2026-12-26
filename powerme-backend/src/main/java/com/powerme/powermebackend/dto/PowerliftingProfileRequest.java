package com.powerme.powermebackend.dto;

import jakarta.validation.constraints.*;

public record PowerliftingProfileRequest(
        @NotNull(message = "Current body weight is required.")
        @DecimalMin(value = "20.0", message = "Enter a valid body weight (at least 20 kg).")
        @DecimalMax(value = "350.0", message = "Enter a valid body weight (up to 350 kg).")
        Double bodyWeightKg,

        @NotNull(message = "Squat PR is required.")
        @DecimalMin(value = "0.0", message = "Squat PR cannot be negative.")
        @DecimalMax(value = "600.0", message = "Enter a realistic Squat PR (up to 600 kg).")
        Double squatPrKg,

        @NotNull(message = "Bench PR is required.")
        @DecimalMin(value = "0.0", message = "Bench PR cannot be negative.")
        @DecimalMax(value = "500.0", message = "Enter a realistic Bench PR (up to 500 kg).")
        Double benchPrKg,

        @NotNull(message = "Deadlift PR is required.")
        @DecimalMin(value = "0.0", message = "Deadlift PR cannot be negative.")
        @DecimalMax(value = "600.0", message = "Enter a realistic Deadlift PR (up to 600 kg).")
        Double deadliftPrKg,

        @Size(max = 500, message = "Current injury details must be 500 characters or fewer.")
        String currentInjury,

        @Size(max = 500, message = "Past injury details must be 500 characters or fewer.")
        String pastInjury,

        @NotBlank(message = "Select your powerlifting or gym experience.")
        @Size(max = 120, message = "Experience must be 120 characters or fewer.")
        String experience,

        @NotNull(message = "Select how many days per week you go to the gym.")
        @Min(value = 1, message = "Gym days per week must be between 1 and 7.")
        @Max(value = 7, message = "Gym days per week must be between 1 and 7.")
        Integer gymDaysPerWeek,

        Boolean statsPublic
) {}
