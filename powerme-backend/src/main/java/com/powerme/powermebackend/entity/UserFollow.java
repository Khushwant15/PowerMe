package com.powerme.powermebackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_follows", uniqueConstraints = @UniqueConstraint(
        name = "uk_user_follow_pair", columnNames = {"follower_id", "followed_id"}))
public class UserFollow {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "follower_id", nullable = false)
    private User follower;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "followed_id", nullable = false)
    private User followed;
    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected UserFollow() {}
    public UserFollow(User follower, User followed, LocalDateTime createdAt) {
        this.follower = follower; this.followed = followed; this.createdAt = createdAt;
    }
}
