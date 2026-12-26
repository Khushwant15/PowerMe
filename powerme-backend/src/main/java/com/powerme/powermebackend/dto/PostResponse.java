
package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public class PostResponse {

    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private String username;
    private long likeCount;
    private long commentCount;
    private boolean liked;
    private String imageUrl;
    private String videoUrl;
    private String profilePhotoUrl;
    private boolean owned;

    public PostResponse() {
    }

    public PostResponse(
            Long id,
            String content,
            LocalDateTime createdAt,
            String username,
            long likeCount,
            boolean liked) {

        this.id = id;
        this.content = content;
        this.createdAt = createdAt;
        this.username = username;
        this.likeCount = likeCount;
        this.liked = liked;
        this.imageUrl = null;
        this.owned = false;
    }

    public PostResponse(
            Long id,
            String content,
            LocalDateTime createdAt,
            String username,
            long likeCount,
            boolean liked,
            String imageUrl) {

        this.id = id;
        this.content = content;
        this.createdAt = createdAt;
        this.username = username;
        this.likeCount = likeCount;
        this.liked = liked;
        this.imageUrl = imageUrl;
        this.owned = false;
    }

    public PostResponse(
            Long id,
            String content,
            LocalDateTime createdAt,
            String username,
            long likeCount,
            boolean liked,
            String imageUrl,
            boolean owned) {

        this.id = id;
        this.content = content;
        this.createdAt = createdAt;
        this.username = username;
        this.likeCount = likeCount;
        this.liked = liked;
        this.imageUrl = imageUrl;
        this.owned = owned;
    }

    public Long getId() {
        return id;
    }

    public String getContent() {
        return content;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getUsername() {
        return username;
    }

    public long getLikeCount() {
        return likeCount;
    }

    public long getCommentCount() {
        return commentCount;
    }

    public void setCommentCount(long commentCount) {
        this.commentCount = commentCount;
    }

    public boolean isLiked() {
        return liked;
    }

    public boolean isOwned() {
        return owned;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public String getProfilePhotoUrl() {
        return profilePhotoUrl;
    }

    public void setProfilePhotoUrl(String profilePhotoUrl) {
        this.profilePhotoUrl = profilePhotoUrl;
    }
}
