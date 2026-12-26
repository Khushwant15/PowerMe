package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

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
                   (u.profile_photo IS NOT NULL) AS "hasProfilePhoto",
                   (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS "commentCount"
            FROM posts p
            JOIN users u ON u.id = p.user_id
            ORDER BY p.created_at DESC, p.id DESC
            """, countQuery = "SELECT COUNT(*) FROM posts", nativeQuery = true)
    Page<PostFeedProjection> findAllForFeed(Pageable pageable);

    @Query(value = """
            SELECT p.id AS id,
                   p.content AS content,
                   p.created_at AS "createdAt",
                   p.user_id AS "userId",
                   u.username AS username,
                   (p.image_data IS NOT NULL) AS "hasImage",
                   (p.video_data IS NOT NULL) AS "hasVideo",
                   (u.profile_photo IS NOT NULL) AS "hasProfilePhoto",
                   (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS "commentCount"
            FROM posts p
            JOIN users u ON u.id = p.user_id
            WHERE LOWER(u.username) = LOWER(:username)
            ORDER BY p.created_at DESC, p.id DESC
            """, countQuery = """
            SELECT COUNT(*) FROM posts p JOIN users u ON u.id = p.user_id
            WHERE LOWER(u.username) = LOWER(:username)
            """, nativeQuery = true)
    Page<PostFeedProjection> findAllForUsername(@Param("username") String username, Pageable pageable);
}
