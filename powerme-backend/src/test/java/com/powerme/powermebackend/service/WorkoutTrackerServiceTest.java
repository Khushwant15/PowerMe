package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.WorkoutLogRequest;
import com.powerme.powermebackend.dto.WorkoutLogResponse;
import com.powerme.powermebackend.dto.WorkoutTrackerSummaryResponse;
import com.powerme.powermebackend.entity.PowerliftingProfile;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.entity.WorkoutLog;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.repository.WorkoutLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutTrackerServiceTest {

    private static final String EMAIL = "lifter@example.com";

    @Mock
    private WorkoutLogRepository workoutLogRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PowerliftingProfileRepository powerliftingProfileRepository;

    private WorkoutTrackerService service;
    private User lifter;

    @BeforeEach
    void setUp() {
        service = new WorkoutTrackerService(workoutLogRepository, userRepository, powerliftingProfileRepository);
        lifter = User.builder()
                .id(42L)
                .username("lifter")
                .fullName("Power Lifter")
                .email(EMAIL)
                .password("hashed")
                .build();
    }

    @Test
    void createLogNormalizesLiftCalculatesEstimatedOneRepMaxAndDetectsProfilePr() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(lifter));
        when(workoutLogRepository.findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(42L, "SQUAT"))
                .thenReturn(Optional.of(log("SQUAT", 107.0, LocalDate.now().minusDays(3))));
        PowerliftingProfile profile = new PowerliftingProfile();
        profile.setSquatPrKg(108.0);
        when(powerliftingProfileRepository.findByUserId(42L)).thenReturn(Optional.of(profile));
        when(workoutLogRepository.save(any(WorkoutLog.class))).thenAnswer(invocation -> {
            WorkoutLog saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 91L);
            return saved;
        });

        WorkoutLogResponse response = service.createLog(
                new WorkoutLogRequest("squat", LocalDate.now().minusDays(1), 3, 3, 100.0, 8.0), EMAIL);

        assertEquals("SQUAT", response.lift());
        assertEquals(110.0, response.estimatedOneRepMaxKg());
        assertTrue(response.personalRecord());
        assertEquals(91L, response.id());
        ArgumentCaptor<WorkoutLog> savedLog = ArgumentCaptor.forClass(WorkoutLog.class);
        verify(workoutLogRepository).save(savedLog.capture());
        assertSame(lifter, savedLog.getValue().getUser());
        assertEquals(100.0, savedLog.getValue().getWeightKg());
        assertEquals(8.0, savedLog.getValue().getRpe());
    }

    @Test
    void createLogUsesSingleRepWeightAndRequiresStrictlyHigherPr() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(lifter));
        when(workoutLogRepository.findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(42L, "BENCH"))
                .thenReturn(Optional.empty());
        PowerliftingProfile profile = new PowerliftingProfile();
        profile.setBenchPrKg(120.0);
        when(powerliftingProfileRepository.findByUserId(42L)).thenReturn(Optional.of(profile));
        when(workoutLogRepository.save(any(WorkoutLog.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkoutLogResponse response = service.createLog(
                new WorkoutLogRequest("BENCH", LocalDate.now(), 1, 1, 120.0, 9.0), EMAIL);

        assertEquals(120.0, response.estimatedOneRepMaxKg());
        assertFalse(response.personalRecord());
    }

    @Test
    void createLogRejectsFutureTrainingDatesWithoutPersisting() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(lifter));

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.createLog(
                new WorkoutLogRequest("SQUAT", LocalDate.now().plusDays(1), 1, 1, 100.0, 8.0), EMAIL));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verifyNoInteractions(workoutLogRepository, powerliftingProfileRepository);
    }

    @Test
    void getHistoryReturnsPagedLogsForTheAuthenticatedUser() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(lifter));
        WorkoutLog workoutLog = log("DEADLIFT", 220.0, LocalDate.now().minusDays(2));
        workoutLog.setUser(lifter);
        workoutLog.setSetNumber(2);
        workoutLog.setRepetitions(1);
        workoutLog.setWeightKg(220.0);
        workoutLog.setRpe(8.5);
        workoutLog.setPersonalRecord(true);
        ReflectionTestUtils.setField(workoutLog, "id", 18L);
        when(workoutLogRepository.findByUser_IdOrderByTrainingDateDescIdDesc(42L, PageRequest.of(1, 1)))
                .thenReturn(new PageImpl<>(List.of(workoutLog), PageRequest.of(1, 1), 3));

        var response = service.getHistory(EMAIL, 1, 1);

        assertEquals(1, response.items().size());
        assertEquals(18L, response.items().get(0).id());
        assertEquals("DEADLIFT", response.items().get(0).lift());
        assertTrue(response.items().get(0).personalRecord());
        assertEquals(1, response.page());
        assertEquals(3, response.totalElements());
        assertTrue(response.hasMore());
    }

    @Test
    void getSummaryReturnsPersonalRecordsAndTrainingCounts() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(lifter));
        WorkoutLog squatPr = log("SQUAT", 150.0, LocalDate.now().minusDays(1));
        squatPr.setWeightKg(140.0);
        squatPr.setRepetitions(2);
        when(workoutLogRepository.findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(42L, "SQUAT"))
                .thenReturn(Optional.of(squatPr));
        when(workoutLogRepository.countSetsByUserId(42L)).thenReturn(8L);
        when(workoutLogRepository.countTrainingDaysByUserId(42L)).thenReturn(4L);

        WorkoutTrackerSummaryResponse response = service.getSummary(EMAIL);

        assertEquals(1, response.personalRecords().size());
        assertEquals("SQUAT", response.personalRecords().get(0).lift());
        assertEquals(3, response.monthlyComparison().size());
        assertEquals(0.0, response.monthlyComparison().get(0).currentMonthBestKg());
        assertEquals(8L, response.totalSets());
        assertEquals(4L, response.trainingDays());
        assertTrue(response.progress().isEmpty());
        verify(workoutLogRepository).findProgressByUserId(42L);
    }

    @Test
    void workoutTrackerRequiresAnExistingAuthenticatedUser() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.getHistory(EMAIL, 0, 20));

        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
        verifyNoInteractions(workoutLogRepository);
    }

    private WorkoutLog log(String lift, double estimatedOneRepMax, LocalDate trainingDate) {
        WorkoutLog log = new WorkoutLog();
        log.setLift(lift);
        log.setTrainingDate(trainingDate);
        log.setEstimatedOneRepMaxKg(estimatedOneRepMax);
        log.setSetNumber(1);
        log.setRepetitions(1);
        log.setWeightKg(estimatedOneRepMax);
        log.setRpe(8.0);
        return log;
    }
}
