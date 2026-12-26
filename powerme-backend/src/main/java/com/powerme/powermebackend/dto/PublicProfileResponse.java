package com.powerme.powermebackend.dto;

public record PublicProfileResponse(Long id, String username, String fullName, String bio,
                                    String profilePhotoUrl, long postCount, long followersCount,
                                    long followingCount, boolean following,
                                    PowerliftingStatsResponse powerliftingStats) {}
