package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record MessageConversationResponse(
        Long userId,
        String username,
        String fullName,
        String profilePhotoUrl,
        String latestMessage,
        LocalDateTime latestMessageAt,
        long unreadCount,
        boolean online) {
}
