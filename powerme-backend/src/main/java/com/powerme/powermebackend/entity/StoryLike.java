package com.powerme.powermebackend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "story_likes",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_story_like_user",
                columnNames = {"story_id", "user_id"}
        )
)
public class StoryLike {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "story_id", nullable = false)
    private Story story;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected StoryLike() {
    }

    public StoryLike(Story story, User user, LocalDateTime createdAt) {
        this.story = story;
        this.user = user;
        this.createdAt = createdAt;
    }
}
