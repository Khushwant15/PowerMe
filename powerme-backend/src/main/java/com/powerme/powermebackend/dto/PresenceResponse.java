package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record PresenceResponse(boolean online, boolean typing, LocalDateTime lastSeenAt) {
}
