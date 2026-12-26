package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PowerliftingLeaderboardRepository extends JpaRepository<WorkoutLog, Long> {

    @Query(value = """
            WITH best_candidates AS (
                SELECT wl.user_id, wl.lift, wl.estimated_one_rep_max_kg AS best_kg
                FROM workout_logs wl
                JOIN powerlifting_profiles public_profile
                  ON public_profile.user_id = wl.user_id AND public_profile.stats_public = TRUE
                UNION ALL
                SELECT user_id, 'SQUAT', squat_pr_kg FROM powerlifting_profiles
                WHERE stats_public = TRUE AND squat_pr_kg > 0
                UNION ALL
                SELECT user_id, 'BENCH', bench_pr_kg FROM powerlifting_profiles
                WHERE stats_public = TRUE AND bench_pr_kg > 0
                UNION ALL
                SELECT user_id, 'DEADLIFT', deadlift_pr_kg FROM powerlifting_profiles
                WHERE stats_public = TRUE AND deadlift_pr_kg > 0
            ), lift_bests AS (
                SELECT user_id, lift, MAX(best_kg) AS best_kg
                FROM best_candidates
                GROUP BY user_id, lift
            ), athlete_scores AS (
                SELECT u.id AS user_id,
                       u.username AS username,
                       u.full_name AS full_name,
                       u.country_iso AS country_iso,
                       COALESCE(MAX(lb.best_kg) FILTER (WHERE lb.lift = 'SQUAT'), 0) AS squat_pr_kg,
                       COALESCE(MAX(lb.best_kg) FILTER (WHERE lb.lift = 'BENCH'), 0) AS bench_pr_kg,
                       COALESCE(MAX(lb.best_kg) FILTER (WHERE lb.lift = 'DEADLIFT'), 0) AS deadlift_pr_kg,
                       COALESCE(SUM(lb.best_kg), 0) AS total_kg
                FROM users u
                JOIN powerlifting_profiles public_profile
                  ON public_profile.user_id = u.id AND public_profile.stats_public = TRUE
                LEFT JOIN lift_bests lb ON lb.user_id = u.id
                WHERE (:countryIso = '' OR UPPER(COALESCE(u.country_iso, '')) = UPPER(:countryIso))
                GROUP BY u.id, u.username, u.full_name, u.country_iso
            ), scored AS (
                SELECT athlete_scores.*,
                       CASE UPPER(:lift)
                           WHEN 'SQUAT' THEN squat_pr_kg
                           WHEN 'BENCH' THEN bench_pr_kg
                           WHEN 'DEADLIFT' THEN deadlift_pr_kg
                           ELSE total_kg
                       END AS score_kg
                FROM athlete_scores
            ), ranked AS (
                SELECT scored.*,
                       ROW_NUMBER() OVER (ORDER BY score_kg DESC, total_kg DESC, LOWER(username) ASC) AS position
                FROM scored
                WHERE score_kg > 0
            )
            SELECT user_id AS "userId", username AS "username", full_name AS "fullName",
                   country_iso AS "countryIso", squat_pr_kg AS "squatPrKg", bench_pr_kg AS "benchPrKg",
                   deadlift_pr_kg AS "deadliftPrKg", score_kg AS "scoreKg", position AS "position"
            FROM ranked
            WHERE position <= 100
            ORDER BY position
            """, nativeQuery = true)
    List<PowerliftingLeaderboardProjection> findTopAthletes(
            @Param("lift") String lift,
            @Param("countryIso") String countryIso);
}
