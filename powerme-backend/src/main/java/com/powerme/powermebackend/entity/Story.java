package com.powerme.powermebackend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "stories")
public class Story {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "image_data", columnDefinition = "bytea")
    private byte[] imageData;

    @Column(name = "image_type")
    private String imageType;

    @Column(name = "video_data", columnDefinition = "bytea")
    private byte[] videoData;

    @Column(name = "video_type")
    private String videoType;

    public Story() {
    }

    public Story(User user, LocalDateTime createdAt, LocalDateTime expiresAt, byte[] imageData, String imageType) {
        this(user, createdAt, expiresAt, imageData, imageType, null, null);
    }

    public Story(User user, LocalDateTime createdAt, LocalDateTime expiresAt,
                 byte[] imageData, String imageType, byte[] videoData, String videoType) {
        this.user = user;
        this.content = "";
        this.createdAt = createdAt;
        this.expiresAt = expiresAt;
        this.imageData = imageData;
        this.imageType = imageType;
        this.videoData = videoData;
        this.videoType = videoType;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public byte[] getImageData() { return imageData; }
    public String getImageType() { return imageType; }
    public byte[] getVideoData() { return videoData; }
    public String getVideoType() { return videoType; }
    public boolean hasMedia() { return imageData != null || videoData != null; }
}
