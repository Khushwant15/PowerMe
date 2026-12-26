package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.WorkoutLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, Long> {

    Page<WorkoutLog> findByUser_IdOrderByTrainingDateDescIdDesc(Long userId, Pageable pageable);

    Optional<WorkoutLog> findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(Long userId, String lift);

    Optional<WorkoutLog> findTopByUser_IdAndLiftAndTrainingDateGreaterThanEqualAndTrainingDateLessThanOrderByEstimatedOneRepMaxKgDescIdDesc(
            Long userId, String lift, LocalDate startDate, LocalDate endDate);

    @Query("SELECT w.trainingDate AS trainingDate, w.lift AS lift, " +
            "MAX(w.estimatedOneRepMaxKg) AS estimatedOneRepMaxKg " +
            "FROM WorkoutLog w WHERE w.user.id = :userId " +
            "GROUP BY w.trainingDate, w.lift ORDER BY w.trainingDate ASC")
    List<WorkoutProgressProjection> findProgressByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT COUNT(*) FROM workout_logs WHERE user_id = :userId", nativeQuery = true)
    long countSetsByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT COUNT(DISTINCT training_date) FROM workout_logs WHERE user_id = :userId", nativeQuery = true)
    long countTrainingDaysByUserId(@Param("userId") Long userId);
}
