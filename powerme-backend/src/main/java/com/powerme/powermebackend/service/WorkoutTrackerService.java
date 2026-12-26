package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.dto.WorkoutLogRequest;
import com.powerme.powermebackend.dto.WorkoutLogResponse;
import com.powerme.powermebackend.dto.WorkoutMonthComparisonResponse;
import com.powerme.powermebackend.dto.WorkoutPersonalRecordResponse;
import com.powerme.powermebackend.dto.WorkoutProgressPointResponse;
import com.powerme.powermebackend.dto.WorkoutTrackerSummaryResponse;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.entity.WorkoutLog;
import com.powerme.powermebackend.entity.PowerliftingProfile;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.repository.WorkoutLogRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class WorkoutTrackerService {

    private static final List<String> LIFTS = List.of("SQUAT", "BENCH", "DEADLIFT");

    private final WorkoutLogRepository workoutLogRepository;
    private final UserRepository userRepository;
    private final PowerliftingProfileRepository powerliftingProfileRepository;

    public WorkoutTrackerService(WorkoutLogRepository workoutLogRepository,
                                 UserRepository userRepository,
                                 PowerliftingProfileRepository powerliftingProfileRepository) {
        this.workoutLogRepository = workoutLogRepository;
        this.userRepository = userRepository;
        this.powerliftingProfileRepository = powerliftingProfileRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<WorkoutLogResponse> getHistory(String email, int page, int size) {
        User user = getCurrentUser(email);
        Page<WorkoutLogResponse> logs = workoutLogRepository
                .findByUser_IdOrderByTrainingDateDescIdDesc(user.getId(), PageRequest.of(page, size))
                .map(this::toResponse);
        return PagedResponse.from(logs);
    }

    @Transactional
    public WorkoutLogResponse createLog(WorkoutLogRequest request, String email) {
        User user = getCurrentUser(email);
        LocalDate today = LocalDate.now();
        if (request.trainingDate().isAfter(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Training date cannot be in the future.");
        }
        String lift = request.lift().trim().toUpperCase();
        if (!LIFTS.contains(lift)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose squat, bench, or deadlift.");
        }

        double estimatedOneRepMaxKg = roundToOneDecimal(request.repetitions() == 1
                ? request.weightKg()
                : request.weightKg() * (1.0 + request.repetitions() / 30.0));
        double previousLogBest = workoutLogRepository
                .findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(user.getId(), lift)
                .map(WorkoutLog::getEstimatedOneRepMaxKg)
                .orElse(0.0);
        double savedProfileBest = powerliftingProfileRepository.findByUserId(user.getId())
                .map(profile -> getSavedProfileBest(profile, lift))
                .orElse(0.0);
        double previousBest = Math.max(previousLogBest, savedProfileBest);

        WorkoutLog log = new WorkoutLog();
        log.setUser(user);
        log.setLift(lift);
        log.setTrainingDate(request.trainingDate());
        log.setSetNumber(request.setNumber());
        log.setRepetitions(request.repetitions());
        log.setWeightKg(roundToOneDecimal(request.weightKg()));
        log.setRpe(roundToOneDecimal(request.rpe()));
        log.setEstimatedOneRepMaxKg(estimatedOneRepMaxKg);
        log.setPersonalRecord(estimatedOneRepMaxKg > previousBest);
        return toResponse(workoutLogRepository.save(log));
    }

    @Transactional(readOnly = true)
    public WorkoutTrackerSummaryResponse getSummary(String email) {
        User user = getCurrentUser(email);
        List<WorkoutPersonalRecordResponse> personalRecords = new ArrayList<>();
        for (String lift : LIFTS) {
            workoutLogRepository.findTopByUser_IdAndLiftOrderByEstimatedOneRepMaxKgDescIdDesc(user.getId(), lift)
                    .ifPresent(log -> personalRecords.add(new WorkoutPersonalRecordResponse(
                            log.getLift(), log.getWeightKg(), log.getRepetitions(),
                            log.getEstimatedOneRepMaxKg(), log.getTrainingDate())));
        }

        YearMonth currentMonth = YearMonth.now();
        LocalDate currentStart = currentMonth.atDay(1);
        LocalDate nextStart = currentMonth.plusMonths(1).atDay(1);
        LocalDate previousStart = currentMonth.minusMonths(1).atDay(1);
        List<WorkoutMonthComparisonResponse> monthlyComparison = new ArrayList<>();
        for (String lift : LIFTS) {
            double currentBest = getMonthBest(user.getId(), lift, currentStart, nextStart);
            double previousBest = getMonthBest(user.getId(), lift, previousStart, currentStart);
            double change = roundToOneDecimal(currentBest - previousBest);
            Double changePercent = previousBest > 0
                    ? roundToOneDecimal((change / previousBest) * 100.0)
                    : null;
            monthlyComparison.add(new WorkoutMonthComparisonResponse(
                    lift, currentBest, previousBest, change, changePercent));
        }

        List<WorkoutProgressPointResponse> progress = workoutLogRepository.findProgressByUserId(user.getId())
                .stream()
                .map(point -> new WorkoutProgressPointResponse(
                        point.getTrainingDate(), point.getLift(), point.getEstimatedOneRepMaxKg()))
                .toList();

        return new WorkoutTrackerSummaryResponse(
                personalRecords,
                monthlyComparison,
                progress,
                workoutLogRepository.countSetsByUserId(user.getId()),
                workoutLogRepository.countTrainingDaysByUserId(user.getId()));
    }

    private double getMonthBest(Long userId, String lift, LocalDate start, LocalDate end) {
        return workoutLogRepository
                .findTopByUser_IdAndLiftAndTrainingDateGreaterThanEqualAndTrainingDateLessThanOrderByEstimatedOneRepMaxKgDescIdDesc(
                        userId, lift, start, end)
                .map(WorkoutLog::getEstimatedOneRepMaxKg)
                .orElse(0.0);
    }

    private WorkoutLogResponse toResponse(WorkoutLog log) {
        return new WorkoutLogResponse(
                log.getId(), log.getLift(), log.getTrainingDate(), log.getSetNumber(),
                log.getRepetitions(), log.getWeightKg(), log.getRpe(),
                log.getEstimatedOneRepMaxKg(), log.isPersonalRecord(), log.getCreatedAt());
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to use the workout tracker."));
    }

    private double roundToOneDecimal(double value) {
        return BigDecimal.valueOf(value).setScale(1, RoundingMode.HALF_UP).doubleValue();
    }

    private double getSavedProfileBest(PowerliftingProfile profile, String lift) {
        Double savedBest = switch (lift) {
            case "SQUAT" -> profile.getSquatPrKg();
            case "BENCH" -> profile.getBenchPrKg();
            case "DEADLIFT" -> profile.getDeadliftPrKg();
            default -> 0.0;
        };
        return savedBest == null ? 0.0 : savedBest;
    }
}
