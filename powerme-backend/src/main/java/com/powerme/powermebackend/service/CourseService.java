package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.PowerliftingProfileRequest;
import com.powerme.powermebackend.dto.PowerliftingProfileResponse;
import com.powerme.powermebackend.entity.PowerliftingProfile;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class CourseService {

    private final PowerliftingProfileRepository powerliftingProfileRepository;
    private final UserRepository userRepository;

    public CourseService(
            PowerliftingProfileRepository powerliftingProfileRepository,
            UserRepository userRepository
    ) {
        this.powerliftingProfileRepository = powerliftingProfileRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Optional<PowerliftingProfileResponse> getPowerliftingProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        return powerliftingProfileRepository.findByUserId(user.getId())
                .map(this::toResponse);
    }

    @Transactional
    public PowerliftingProfileResponse savePowerliftingProfile(PowerliftingProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        PowerliftingProfile profile = powerliftingProfileRepository.findByUserId(user.getId())
                .orElseGet(PowerliftingProfile::new);

        profile.setUser(user);
        profile.setBodyWeightKg(request.bodyWeightKg());
        profile.setSquatPrKg(request.squatPrKg());
        profile.setBenchPrKg(request.benchPrKg());
        profile.setDeadliftPrKg(request.deadliftPrKg());
        profile.setCurrentInjury(normalizeOptionalNote(request.currentInjury()));
        profile.setPastInjury(normalizeOptionalNote(request.pastInjury()));
        profile.setExperience(request.experience().trim());
        profile.setGymDaysPerWeek(request.gymDaysPerWeek());
        if (request.statsPublic() != null) {
            profile.setStatsPublic(request.statsPublic());
        }
        if (profile.getCoachingPlan() == null || profile.getCoachingPlan().isBlank()) {
            profile.setCoachingPlan("FREE");
        }
        profile.setUpdatedAt(LocalDateTime.now());

        PowerliftingProfile saved = powerliftingProfileRepository.save(profile);
        return toResponse(saved);
    }

    @Transactional
    public PowerliftingProfileResponse saveCoachingPlan(String plan, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        String normalizedPlan = plan == null ? "" : plan.trim().toUpperCase();
        if (!"FREE".equals(normalizedPlan) && !"PAID".equals(normalizedPlan)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose free or paid coaching.");
        }
        PowerliftingProfile profile = powerliftingProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Save your powerlifting details first."));
        profile.setCoachingPlan(normalizedPlan);
        profile.setUpdatedAt(LocalDateTime.now());
        return toResponse(powerliftingProfileRepository.save(profile));
    }

    private String normalizeOptionalNote(String note) {
        if (note == null || note.trim().isEmpty()) {
            return "None";
        }
        return note.trim();
    }

    private PowerliftingProfileResponse toResponse(PowerliftingProfile profile) {
        return new PowerliftingProfileResponse(
                profile.getBodyWeightKg(),
                profile.getSquatPrKg(),
                profile.getBenchPrKg(),
                profile.getDeadliftPrKg(),
                profile.getCurrentInjury(),
                profile.getPastInjury(),
                profile.getExperience(),
                profile.getGymDaysPerWeek(),
                profile.getUpdatedAt(),
                profile.getCoachingPlan() == null ? "FREE" : profile.getCoachingPlan(),
                profile.isStatsPublic()
        );
    }
}
