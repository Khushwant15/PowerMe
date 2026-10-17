
package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public class PostResponse {

    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private String username;
    private long likeCount;
    private boolean liked;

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

    public boolean isLiked() {
        return liked;
    }
}
