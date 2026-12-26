package com.powerme.powermebackend.dto;

public record PasswordResetOtpResponse(
        String message,
        int expiresInSeconds,
        int resendAfterSeconds
) {
}
