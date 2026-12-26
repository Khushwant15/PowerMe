package com.powerme.powermebackend.repository;

import java.time.LocalDateTime;

public interface ConversationParticipantProjection {
    Long getOtherUserId();
    LocalDateTime getLatestMessageAt();
}
