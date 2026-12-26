package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record StoryResponse(
        Long id,
        String username,
        LocalDateTime createdAt,
        LocalDateTime expiresAt,
        String imageUrl,
        String videoUrl,
        String profilePhotoUrl,
        boolean owned,
        long viewCount,
        boolean viewed,
        long likeCount,
        boolean liked
) {}
