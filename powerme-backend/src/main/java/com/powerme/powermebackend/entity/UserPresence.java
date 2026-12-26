package com.powerme.powermebackend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_presence")
public class UserPresence {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @OneToOne(optional = false)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private LocalDateTime lastSeenAt;

    private Long typingToUserId;
    private LocalDateTime typingAt;

    protected UserPresence() {
    }

    public UserPresence(User user, LocalDateTime lastSeenAt, Long typingToUserId, LocalDateTime typingAt) {
        this.user = user;
        this.lastSeenAt = lastSeenAt;
        this.typingToUserId = typingToUserId;
        this.typingAt = typingAt;
    }

    public Long getUserId() { return userId; }
    public LocalDateTime getLastSeenAt() { return lastSeenAt; }
    public void setLastSeenAt(LocalDateTime lastSeenAt) { this.lastSeenAt = lastSeenAt; }
    public Long getTypingToUserId() { return typingToUserId; }
    public void setTypingToUserId(Long typingToUserId) { this.typingToUserId = typingToUserId; }
    public LocalDateTime getTypingAt() { return typingAt; }
    public void setTypingAt(LocalDateTime typingAt) { this.typingAt = typingAt; }
}
