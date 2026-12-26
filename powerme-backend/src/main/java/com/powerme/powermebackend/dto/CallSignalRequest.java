package com.powerme.powermebackend.dto;

public record CallSignalRequest(Long toUserId, String callId, String type, String payload) {
}
