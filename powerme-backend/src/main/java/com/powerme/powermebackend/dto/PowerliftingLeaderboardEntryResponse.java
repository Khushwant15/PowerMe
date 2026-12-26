package com.powerme.powermebackend.dto;

public record PowerliftingLeaderboardEntryResponse(
        long position,
        Long userId,
        String username,
        String fullName,
        String countryIso,
        double squatPrKg,
        double benchPrKg,
        double deadliftPrKg,
        double scoreKg
) {}
