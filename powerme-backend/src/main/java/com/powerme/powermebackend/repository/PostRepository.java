package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    long countByUserId(Long userId);

    @Query(value = """
            SELECT p.id AS id,
                   p.content AS content,
                   p.created_at AS "createdAt",
                   p.user_id AS "userId",
                   u.username AS username,
                   (p.image_data IS NOT NULL) AS "hasImage",
                   (p.video_data IS NOT NULL) AS "hasVideo",
                   (u.profile_photo IS NOT NULL) AS "hasProfilePhoto"
            FROM posts p
            JOIN users u ON u.id = p.user_id
            ORDER BY p.created_at DESC
            """, nativeQuery = true)
    List<PostFeedProjection> findAllForFeed();
}
