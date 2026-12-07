package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.UserFollow;
import com.powerme.powermebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface UserFollowRepository extends JpaRepository<UserFollow, Long> {
    boolean existsByFollowerIdAndFollowedId(Long followerId, Long followedId);
    long countByFollowedId(Long followedId);
    long countByFollowerId(Long followerId);
    @Query("select f.follower from UserFollow f where f.followed.id = :userId order by f.createdAt desc")
    List<User> findFollowers(@Param("userId") Long userId);
    @Query("select f.followed from UserFollow f where f.follower.id = :userId order by f.createdAt desc")
    List<User> findFollowing(@Param("userId") Long userId);
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Transactional
    @Query(value = "DELETE FROM user_follows WHERE follower_id = :followerId AND followed_id = :followedId", nativeQuery = true)
    int deleteFollow(@Param("followerId") Long followerId, @Param("followedId") Long followedId);
}
