package com.powerme.powermebackend.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "workout_logs", indexes = {
        @Index(name = "idx_workout_logs_user_date", columnList = "user_id, training_date"),
        @Index(name = "idx_workout_logs_user_lift_e1rm", columnList = "user_id, lift, estimated_one_rep_max_kg")
})
public class WorkoutLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 12)
    private String lift;

    @Column(name = "training_date", nullable = false)
    private LocalDate trainingDate;

    @Column(name = "set_number", nullable = false)
    private Integer setNumber;

    @Column(nullable = false)
    private Integer repetitions;

    @Column(name = "weight_kg", nullable = false)
    private Double weightKg;

    @Column(nullable = false)
    private Double rpe;

    @Column(name = "estimated_one_rep_max_kg", nullable = false)
    private Double estimatedOneRepMaxKg;

    @Column(name = "personal_record", nullable = false)
    private boolean personalRecord;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public WorkoutLog() {}

    @PrePersist
    void setCreatedAtIfMissing() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getLift() { return lift; }
    public void setLift(String lift) { this.lift = lift; }
    public LocalDate getTrainingDate() { return trainingDate; }
    public void setTrainingDate(LocalDate trainingDate) { this.trainingDate = trainingDate; }
    public Integer getSetNumber() { return setNumber; }
    public void setSetNumber(Integer setNumber) { this.setNumber = setNumber; }
    public Integer getRepetitions() { return repetitions; }
    public void setRepetitions(Integer repetitions) { this.repetitions = repetitions; }
    public Double getWeightKg() { return weightKg; }
    public void setWeightKg(Double weightKg) { this.weightKg = weightKg; }
    public Double getRpe() { return rpe; }
    public void setRpe(Double rpe) { this.rpe = rpe; }
    public Double getEstimatedOneRepMaxKg() { return estimatedOneRepMaxKg; }
    public void setEstimatedOneRepMaxKg(Double estimatedOneRepMaxKg) { this.estimatedOneRepMaxKg = estimatedOneRepMaxKg; }
    public boolean isPersonalRecord() { return personalRecord; }
    public void setPersonalRecord(boolean personalRecord) { this.personalRecord = personalRecord; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
