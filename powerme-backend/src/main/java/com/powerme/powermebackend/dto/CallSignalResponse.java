package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record CallSignalResponse(Long id, String callId, Long senderId, String senderUsername,
                                 String type, String payload, LocalDateTime createdAt) {
}
