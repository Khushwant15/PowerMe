package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record NotificationItemResponse(
        Long id,
        String type,
        Long actorId,
        String actorUsername,
        String actorFullName,
        String actorProfilePhotoUrl,
        Long postId,
        String detail,
        LocalDateTime createdAt,
        LocalDateTime readAt) {
}
