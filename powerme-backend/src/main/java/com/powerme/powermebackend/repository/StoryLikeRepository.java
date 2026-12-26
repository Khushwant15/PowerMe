package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.StoryLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StoryLikeRepository extends JpaRepository<StoryLike, Long> {

    boolean existsByStoryIdAndUserId(Long storyId, Long userId);

    long countByStoryId(Long storyId);

    void deleteByStoryIdAndUserId(Long storyId, Long userId);

    void deleteByStoryId(Long storyId);

    @Modifying
    @Query("delete from StoryLike storyLike where storyLike.story.id in :storyIds")
    int deleteAllByStoryIds(@Param("storyIds") List<Long> storyIds);
}
