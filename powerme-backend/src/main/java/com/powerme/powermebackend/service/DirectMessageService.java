package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.DirectMessageResponse;
import com.powerme.powermebackend.dto.MessageConversationResponse;
import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.dto.SendMessageRequest;
import com.powerme.powermebackend.entity.DirectMessage;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.DirectMessageRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class DirectMessageService {

    private final DirectMessageRepository messageRepository;
    private final UserRepository userRepository;
    private final PresenceService presenceService;

    public DirectMessageService(
            DirectMessageRepository messageRepository,
            UserRepository userRepository,
            PresenceService presenceService
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.presenceService = presenceService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<MessageConversationResponse> getConversations(String email, int page, int size) {
        User currentUser = getCurrentUser(email);
        Page<com.powerme.powermebackend.repository.ConversationParticipantProjection> participantPage =
                messageRepository.findConversationParticipants(currentUser.getId(), PageRequest.of(page, size));
        List<MessageConversationResponse> result = new ArrayList<>();
        for (var row : participantPage.getContent()) {
            User participant = userRepository.findById(row.getOtherUserId()).orElse(null);
            if (participant == null) continue;
            List<DirectMessage> latestMessages = messageRepository.findLatestConversationMessages(
                    currentUser.getId(), participant.getId(), PageRequest.of(0, 1));
            if (latestMessages.isEmpty()) continue;
            DirectMessage latestMessage = latestMessages.get(0);
            long unreadCount = messageRepository.countBySender_IdAndRecipient_IdAndReadAtIsNull(
                    participant.getId(), currentUser.getId());
            result.add(new MessageConversationResponse(
                    participant.getId(),
                    participant.getUsername(),
                    participant.getFullName(),
                    participant.getProfilePhoto() == null ? null : "/api/users/" + participant.getId() + "/profile-photo",
                    latestMessage.getContent(),
                    latestMessage.getCreatedAt(),
                    unreadCount,
                    presenceService.isOnline(participant.getId(), LocalDateTime.now())));
        }
        return new PagedResponse<>(result, page, size, participantPage.getTotalElements(), participantPage.hasNext());
    }

    @Transactional
    public PagedResponse<DirectMessageResponse> getConversation(Long otherUserId, String email, int page, int size) {
        User currentUser = getCurrentUser(email);
        User otherUser = getOtherUser(otherUserId, currentUser);
        messageRepository.markReceivedMessagesRead(otherUser.getId(), currentUser.getId(), LocalDateTime.now());
        Page<DirectMessageResponse> responsePage = messageRepository
                .findConversationMessagesPage(currentUser.getId(), otherUser.getId(), PageRequest.of(page, size))
                .map(this::toResponse);
        java.util.ArrayList<DirectMessageResponse> chronologicalItems = new java.util.ArrayList<>(responsePage.getContent());
        Collections.reverse(chronologicalItems);
        return new PagedResponse<>(chronologicalItems, page, size,
                responsePage.getTotalElements(), responsePage.hasNext());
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

}
