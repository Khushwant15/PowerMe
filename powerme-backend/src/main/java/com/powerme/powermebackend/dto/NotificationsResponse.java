package com.powerme.powermebackend.dto;

import java.util.List;

public record NotificationsResponse(List<NotificationItemResponse> items, long unreadCount) {
}
