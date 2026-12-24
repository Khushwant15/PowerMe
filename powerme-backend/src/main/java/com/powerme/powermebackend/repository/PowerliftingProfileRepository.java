package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.PowerliftingProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PowerliftingProfileRepository extends JpaRepository<PowerliftingProfile, Long> {
    Optional<PowerliftingProfile> findByUserId(Long userId);
}
