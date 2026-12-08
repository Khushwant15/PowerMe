package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record DirectMessageResponse(
        Long id,
        Long senderId,
        String senderUsername,
        Long recipientId,
        String content,
        LocalDateTime createdAt,
        LocalDateTime readAt) {
}
