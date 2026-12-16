package com.powerme.powermebackend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "story_views",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_story_view_user",
                        columnNames = {"story_id", "user_id"}
                )
        }
)
public class StoryView {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "story_id", nullable = false)
    private Story story;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User viewer;

    @Column(nullable = false)
    private LocalDateTime viewedAt;

    public StoryView() {
    }

    public StoryView(Story story, User viewer, LocalDateTime viewedAt) {
        this.story = story;
        this.viewer = viewer;
        this.viewedAt = viewedAt;
    }

    public Long getId() {
        return id;
    }

    public Story getStory() {
        return story;
    }

    public User getViewer() {
        return viewer;
    }

    public LocalDateTime getViewedAt() {
        return viewedAt;
    }
}
