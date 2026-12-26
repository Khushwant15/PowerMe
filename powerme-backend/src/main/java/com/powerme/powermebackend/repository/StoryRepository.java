package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Story;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface StoryRepository extends JpaRepository<Story, Long> {
    @EntityGraph(attributePaths = "user")
    List<Story> findAllByExpiresAtAfterAndImageDataIsNotNullOrderByCreatedAtDesc(LocalDateTime now);

    @Query("select story.id from Story story where story.expiresAt <= :now")
    List<Long> findExpiredStoryIds(@Param("now") LocalDateTime now);
}
