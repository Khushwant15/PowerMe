package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CountryRequest;
import com.powerme.powermebackend.dto.PowerliftingLeaderboardResponse;
import com.powerme.powermebackend.service.PowerliftingLeaderboardService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/leaderboard")
public class PowerliftingLeaderboardController {

    private final PowerliftingLeaderboardService leaderboardService;

    public PowerliftingLeaderboardController(PowerliftingLeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public ResponseEntity<PowerliftingLeaderboardResponse> getLeaderboard(
            @RequestParam(defaultValue = "TOTAL") String lift,
            @RequestParam(defaultValue = "") String country,
            Authentication authentication) {
        return ResponseEntity.ok(leaderboardService.getLeaderboard(lift, country));
    }

    @PutMapping("/country")
    public ResponseEntity<Map<String, String>> updateCountry(
            @Valid @RequestBody CountryRequest request,
            Authentication authentication) {
        String countryIso = leaderboardService.updateCountry(authentication.getName(), request.countryIso());
        return ResponseEntity.ok(Map.of("countryIso", countryIso));
    }
}
