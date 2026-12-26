package com.powerme.powermebackend.repository;

public interface PowerliftingLeaderboardProjection {
    Long getUserId();
    String getUsername();
    String getFullName();
    String getCountryIso();
    Double getSquatPrKg();
    Double getBenchPrKg();
    Double getDeadliftPrKg();
    Double getScoreKg();
    Long getPosition();
}
