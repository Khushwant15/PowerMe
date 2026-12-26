package com.powerme.powermebackend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "powerlifting_profiles")
public class PowerliftingProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private Double bodyWeightKg;

    @Column(nullable = false)
    private Double squatPrKg;

    @Column(nullable = false)
    private Double benchPrKg;

    @Column(nullable = false)
    private Double deadliftPrKg;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String currentInjury;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String pastInjury;

    @Column(nullable = false)
    private String experience;

    @Column(nullable = false)
    private Integer gymDaysPerWeek;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "coaching_plan", length = 12)
    private String coachingPlan;

    @Column(name = "stats_public", nullable = false)
    private boolean statsPublic;

    public PowerliftingProfile() {
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Double getBodyWeightKg() {
        return bodyWeightKg;
    }

    public void setBodyWeightKg(Double bodyWeightKg) {
        this.bodyWeightKg = bodyWeightKg;
    }

    public Double getSquatPrKg() {
        return squatPrKg;
    }

    public void setSquatPrKg(Double squatPrKg) {
        this.squatPrKg = squatPrKg;
    }

    public Double getBenchPrKg() {
        return benchPrKg;
    }

    public void setBenchPrKg(Double benchPrKg) {
        this.benchPrKg = benchPrKg;
    }

    public Double getDeadliftPrKg() {
        return deadliftPrKg;
    }

    public void setDeadliftPrKg(Double deadliftPrKg) {
        this.deadliftPrKg = deadliftPrKg;
    }

    public String getCurrentInjury() {
        return currentInjury;
    }

    public void setCurrentInjury(String currentInjury) {
        this.currentInjury = currentInjury;
    }

    public String getPastInjury() {
        return pastInjury;
    }

    public void setPastInjury(String pastInjury) {
        this.pastInjury = pastInjury;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }

    public Integer getGymDaysPerWeek() {
        return gymDaysPerWeek;
    }

    public void setGymDaysPerWeek(Integer gymDaysPerWeek) {
        this.gymDaysPerWeek = gymDaysPerWeek;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getCoachingPlan() { return coachingPlan; }
    public void setCoachingPlan(String coachingPlan) { this.coachingPlan = coachingPlan; }

    public boolean isStatsPublic() { return statsPublic; }
    public void setStatsPublic(boolean statsPublic) { this.statsPublic = statsPublic; }
}
