package com.powerme.powermebackend.dto;

public record StoryLikeResponse(Long storyId, boolean liked, long likeCount) {
}
