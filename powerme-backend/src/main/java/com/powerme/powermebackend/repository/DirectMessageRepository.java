package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.DirectMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

public interface DirectMessageRepository extends JpaRepository<DirectMessage, Long> {

    @Query("SELECT m FROM DirectMessage m JOIN FETCH m.sender JOIN FETCH m.recipient " +
            "WHERE m.sender.id = :userId OR m.recipient.id = :userId " +
            "ORDER BY m.createdAt DESC, m.id DESC")
    List<DirectMessage> findInboxMessages(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT m FROM DirectMessage m JOIN FETCH m.sender JOIN FETCH m.recipient " +
            "WHERE (m.sender.id = :firstUserId AND m.recipient.id = :secondUserId) " +
            "OR (m.sender.id = :secondUserId AND m.recipient.id = :firstUserId) " +
            "ORDER BY m.createdAt ASC, m.id ASC")
    List<DirectMessage> findConversationMessages(
            @Param("firstUserId") Long firstUserId,
            @Param("secondUserId") Long secondUserId);

    @Modifying
    @Transactional
    @Query("UPDATE DirectMessage m SET m.readAt = :readAt " +
            "WHERE m.sender.id = :senderId AND m.recipient.id = :recipientId AND m.readAt IS NULL")
    int markReceivedMessagesRead(
            @Param("senderId") Long senderId,
            @Param("recipientId") Long recipientId,
            @Param("readAt") LocalDateTime readAt);
}
