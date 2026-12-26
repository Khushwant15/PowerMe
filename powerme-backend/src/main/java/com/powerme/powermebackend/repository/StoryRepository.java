package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Story;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface StoryRepository extends JpaRepository<Story, Long> {
    @EntityGraph(attributePaths = "user")
    @Query("select story from Story story where story.expiresAt > :now "
            + "and (story.imageData is not null or story.videoData is not null) order by story.createdAt desc")
    List<Story> findActiveStories(@Param("now") LocalDateTime now);

    @Query("select story.id from Story story where story.expiresAt <= :now")
    List<Long> findExpiredStoryIds(@Param("now") LocalDateTime now);
}
