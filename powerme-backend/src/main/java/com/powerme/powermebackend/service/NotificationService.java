package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.NotificationItemResponse;
import com.powerme.powermebackend.dto.NotificationsResponse;
import com.powerme.powermebackend.entity.Notification;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.NotificationRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void create(User recipient, User actor, String type, Long postId, String detail) {
        if (recipient.getId().equals(actor.getId())) return;
        notificationRepository.save(new Notification(recipient, actor, type, postId, detail, LocalDateTime.now()));
    }

    @Transactional(readOnly = true)
    public NotificationsResponse getNotifications(String email) {
        User recipient = getUser(email);
        var items = notificationRepository.findLatestForRecipient(recipient.getId(), PageRequest.of(0, 50))
                .stream()
                .map(notification -> {
                    User actor = notification.getActor();
                    return new NotificationItemResponse(
                            notification.getId(),
                            notification.getType(),
                            actor.getId(),
                            actor.getUsername(),
                            actor.getFullName(),
                            actor.getProfilePhoto() == null
                                    ? null
                                    : "/api/users/" + actor.getId() + "/profile-photo",
                            notification.getPostId(),
                            notification.getDetail(),
                            notification.getCreatedAt(),
                            notification.getReadAt()
                    );
                })
                .toList();
        return new NotificationsResponse(items,
                notificationRepository.countByRecipient_IdAndReadAtIsNull(recipient.getId()));
    }

    @Transactional
    public void markAllRead(String email) {
        User recipient = getUser(email);
        notificationRepository.markAllReadForRecipient(recipient.getId(), LocalDateTime.now());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
