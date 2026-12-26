package com.powerme.powermebackend.repository;

import java.time.LocalDateTime;

public interface PostFeedProjection {
    Long getId();
    String getContent();
    LocalDateTime getCreatedAt();
    Long getUserId();
    String getUsername();
    Boolean getHasImage();
    Boolean getHasVideo();
    Boolean getHasProfilePhoto();
    Long getCommentCount();
}
