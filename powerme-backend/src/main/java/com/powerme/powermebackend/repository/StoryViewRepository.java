package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.StoryView;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StoryViewRepository extends JpaRepository<StoryView, Long> {

    boolean existsByStoryIdAndViewerId(Long storyId, Long viewerId);

    @EntityGraph(attributePaths = "viewer")
    List<StoryView> findAllByStoryIdOrderByViewedAtDesc(Long storyId);

    long countByStoryId(Long storyId);

    void deleteByStoryId(Long storyId);

    @Modifying
    @Query("delete from StoryView storyView where storyView.story.id in :storyIds")
    int deleteAllByStoryIds(@Param("storyIds") List<Long> storyIds);
}
