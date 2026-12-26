package com.powerme.powermebackend.dto;

import java.util.List;

public record PowerliftingLeaderboardResponse(
        String lift,
        String countryIso,
        List<PowerliftingLeaderboardEntryResponse> entries
) {}
