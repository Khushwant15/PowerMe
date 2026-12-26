package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.PowerliftingLeaderboardEntryResponse;
import com.powerme.powermebackend.dto.PowerliftingLeaderboardResponse;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PowerliftingLeaderboardRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class PowerliftingLeaderboardService {

    private static final Set<String> LIFTS = Set.of("TOTAL", "SQUAT", "BENCH", "DEADLIFT");
    private final PowerliftingLeaderboardRepository leaderboardRepository;
    private final UserRepository userRepository;

    public PowerliftingLeaderboardService(PowerliftingLeaderboardRepository leaderboardRepository,
                                          UserRepository userRepository) {
        this.leaderboardRepository = leaderboardRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PowerliftingLeaderboardResponse getLeaderboard(String requestedLift, String requestedCountryIso) {
        String lift = requestedLift == null ? "TOTAL" : requestedLift.trim().toUpperCase(Locale.ROOT);
        if (!LIFTS.contains(lift)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose total, squat, bench, or deadlift.");
        }
        String countryIso = requestedCountryIso == null ? "" : requestedCountryIso.trim().toUpperCase(Locale.ROOT);
        if (!countryIso.isEmpty() && !countryIso.matches("[A-Z]{2}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid two-letter country code.");
        }

        List<PowerliftingLeaderboardEntryResponse> entries = leaderboardRepository
                .findTopAthletes(lift, countryIso)
                .stream()
                .map(row -> new PowerliftingLeaderboardEntryResponse(
                        row.getPosition(), row.getUserId(), row.getUsername(), row.getFullName(), row.getCountryIso(),
                        safe(row.getSquatPrKg()), safe(row.getBenchPrKg()), safe(row.getDeadliftPrKg()), safe(row.getScoreKg())))
                .toList();
        return new PowerliftingLeaderboardResponse(lift, countryIso.isEmpty() ? null : countryIso, entries);
    }

    @Transactional
    public String updateCountry(String email, String requestedCountryIso) {
        String countryIso = requestedCountryIso == null ? "" : requestedCountryIso.trim().toUpperCase(Locale.ROOT);
        if (!countryIso.matches("[A-Z]{2}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid country.");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to update your country."));
        user.setCountryIso(countryIso);
        userRepository.save(user);
        return countryIso;
    }

    private double safe(Double value) {
        return value == null ? 0 : value;
    }
}
