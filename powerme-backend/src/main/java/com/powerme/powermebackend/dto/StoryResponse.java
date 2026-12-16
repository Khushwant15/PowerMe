package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record StoryResponse(
        Long id,
        String username,
        LocalDateTime createdAt,
        LocalDateTime expiresAt,
        String imageUrl,
        String profilePhotoUrl,
        boolean owned,
        long viewCount,
        boolean viewed
) {}
