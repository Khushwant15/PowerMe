package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.UserFollow;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserFollowRepository extends JpaRepository<UserFollow, Long> {
    boolean existsByFollowerIdAndFollowedId(Long followerId, Long followedId);
    long countByFollowedId(Long followedId);
    long countByFollowerId(Long followerId);
    void deleteByFollowerIdAndFollowedId(Long followerId, Long followedId);
}
