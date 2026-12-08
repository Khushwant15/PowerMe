package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.DirectMessageResponse;
import com.powerme.powermebackend.dto.MessageConversationResponse;
import com.powerme.powermebackend.dto.SendMessageRequest;
import com.powerme.powermebackend.entity.DirectMessage;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.DirectMessageRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DirectMessageService {

    private final DirectMessageRepository messageRepository;
    private final UserRepository userRepository;

    public DirectMessageService(DirectMessageRepository messageRepository, UserRepository userRepository) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<MessageConversationResponse> getConversations(String email) {
        User currentUser = getCurrentUser(email);
        List<DirectMessage> recentMessages = messageRepository.findInboxMessages(
                currentUser.getId(), PageRequest.of(0, 1000));
        Map<Long, ConversationSummary> conversations = new LinkedHashMap<>();

        for (DirectMessage message : recentMessages) {
            User otherUser = message.getSender().getId().equals(currentUser.getId())
                    ? message.getRecipient()
                    : message.getSender();
            ConversationSummary summary = conversations.get(otherUser.getId());
            if (summary == null) {
                summary = new ConversationSummary(otherUser, message.getContent(), message.getCreatedAt());
                conversations.put(otherUser.getId(), summary);
            }
            if (message.getRecipient().getId().equals(currentUser.getId()) && message.getReadAt() == null) {
                summary.unreadCount++;
            }
        }

        List<MessageConversationResponse> result = new ArrayList<>();
        for (ConversationSummary summary : conversations.values()) {
            User participant = summary.participant;
            result.add(new MessageConversationResponse(
                    participant.getId(),
                    participant.getUsername(),
                    participant.getFullName(),
                    participant.getProfilePhoto() == null ? null : "/api/users/" + participant.getId() + "/profile-photo",
                    summary.latestMessage,
                    summary.latestMessageAt,
                    summary.unreadCount));
        }
        return result;
    }

    @Transactional
    public List<DirectMessageResponse> getConversation(Long otherUserId, String email) {
        User currentUser = getCurrentUser(email);
        User otherUser = getOtherUser(otherUserId, currentUser);
        messageRepository.markReceivedMessagesRead(otherUser.getId(), currentUser.getId(), LocalDateTime.now());
        return messageRepository.findConversationMessages(currentUser.getId(), otherUser.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public DirectMessageResponse sendMessage(Long otherUserId, SendMessageRequest request, String email) {
        User currentUser = getCurrentUser(email);
        User otherUser = getOtherUser(otherUserId, currentUser);
        String content = request.getContent().trim();
        if (content.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message cannot be blank.");
        }
        DirectMessage saved = messageRepository.save(
                new DirectMessage(currentUser, otherUser, content, LocalDateTime.now()));
        return toResponse(saved);
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to use messages."));
    }

    private User getOtherUser(Long userId, User currentUser) {
        User otherUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
        if (otherUser.getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot message your own profile.");
        }
        return otherUser;
    }

    private DirectMessageResponse toResponse(DirectMessage message) {
        return new DirectMessageResponse(
                message.getId(),
                message.getSender().getId(),
                message.getSender().getUsername(),
                message.getRecipient().getId(),
                message.getContent(),
                message.getCreatedAt(),
                message.getReadAt());
    }

    private static class ConversationSummary {
        private final User participant;
        private final String latestMessage;
        private final LocalDateTime latestMessageAt;
        private long unreadCount;

        private ConversationSummary(User participant, String latestMessage, LocalDateTime latestMessageAt) {
            this.participant = participant;
            this.latestMessage = latestMessage;
            this.latestMessageAt = latestMessageAt;
        }
    }
}
