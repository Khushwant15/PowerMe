package com.powerme.powermebackend.repository;

import java.time.LocalDate;

public interface WorkoutProgressProjection {
    LocalDate getTrainingDate();
    String getLift();
    Double getEstimatedOneRepMaxKg();
}
