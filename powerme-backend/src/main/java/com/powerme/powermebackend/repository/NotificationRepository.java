package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Notification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("select notification from Notification notification join fetch notification.actor " +
            "where notification.recipient.id = :recipientId " +
            "order by notification.createdAt desc, notification.id desc")
    List<Notification> findLatestForRecipient(@Param("recipientId") Long recipientId, Pageable pageable);

    long countByRecipient_IdAndReadAtIsNull(Long recipientId);

    @Modifying
    @Query("update Notification notification set notification.readAt = :readAt " +
            "where notification.recipient.id = :recipientId and notification.readAt is null")
    int markAllReadForRecipient(@Param("recipientId") Long recipientId,
                                @Param("readAt") LocalDateTime readAt);
}
