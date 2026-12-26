package com.powerme.powermebackend.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileResponse {
    private Long id;
    private String fullName;
    private String username;
    private String email;
    private String phoneNumber;
    private String countryIso;
    private LocalDate dateOfBirth;
    private String profilePhotoUrl;
    private String bio;
    private long postCount;
    private long followersCount;
    private long followingCount;
    private PowerliftingStatsResponse powerliftingStats;
}
