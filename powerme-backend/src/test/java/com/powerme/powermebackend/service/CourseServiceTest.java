package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.PowerliftingProfileRequest;
import com.powerme.powermebackend.dto.PowerliftingProfileResponse;
import com.powerme.powermebackend.entity.PowerliftingProfile;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private PowerliftingProfileRepository powerliftingProfileRepository;

    @Mock
    private UserRepository userRepository;

    private CourseService courseService;
    private User lifter;

    @BeforeEach
    void setUp() {
        courseService = new CourseService(powerliftingProfileRepository, userRepository);
        lifter = User.builder()
                .id(5L)
                .username("alex")
                .fullName("Alex Lifter")
                .email("alex@example.com")
                .password("hashed")
                .build();
    }

    @Test
    void savePowerliftingProfileNormalizesEmptyInjuriesAndPersistsAllFields() {
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(lifter));
        when(powerliftingProfileRepository.findByUserId(5L)).thenReturn(Optional.empty());
        when(powerliftingProfileRepository.save(any(PowerliftingProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PowerliftingProfileRequest request = new PowerliftingProfileRequest(
                82.5,
                160.0,
                115.0,
                200.0,
                "   ",
                "Mild shoulder strain in 2024",
                "Intermediate (1-3 years)",
                4,
                false
        );

        PowerliftingProfileResponse response = courseService.savePowerliftingProfile(request, "alex@example.com");

        assertEquals(82.5, response.bodyWeightKg());
        assertEquals(160.0, response.squatPrKg());
        assertEquals(115.0, response.benchPrKg());
        assertEquals(200.0, response.deadliftPrKg());
        assertEquals("None", response.currentInjury());
        assertEquals("Mild shoulder strain in 2024", response.pastInjury());
        assertEquals("Intermediate (1-3 years)", response.experience());
        assertEquals(4, response.gymDaysPerWeek());
        assertNotNull(response.updatedAt());
    }

    @Test
    void getPowerliftingProfileReturnsEmptyWhenNotConfigured() {
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(lifter));
        when(powerliftingProfileRepository.findByUserId(5L)).thenReturn(Optional.empty());

        assertTrue(courseService.getPowerliftingProfile("alex@example.com").isEmpty());
    }
}
