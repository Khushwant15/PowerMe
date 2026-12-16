package com.powerme.powermebackend.dto;

import java.time.LocalDateTime;

public record StoryViewerResponse(
        Long id,
        String username,
        String fullName,
        String profilePhotoUrl,
        LocalDateTime viewedAt
) {}
