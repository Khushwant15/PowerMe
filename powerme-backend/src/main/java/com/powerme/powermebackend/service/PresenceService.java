package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.PresenceResponse;
import com.powerme.powermebackend.dto.PresenceUpdateRequest;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.entity.UserPresence;
import com.powerme.powermebackend.repository.UserPresenceRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class PresenceService {

    private final UserPresenceRepository presenceRepository;
    private final UserRepository userRepository;

    public PresenceService(UserPresenceRepository presenceRepository, UserRepository userRepository) {
        this.presenceRepository = presenceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void update(String email, PresenceUpdateRequest request) {
        User user = getUser(email);
        LocalDateTime now = LocalDateTime.now();
        Long typingToUserId = request == null ? null : request.typingToUserId();
        if (typingToUserId != null) {
            if (typingToUserId.equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot type to your own profile.");
            }
            if (!userRepository.existsById(typingToUserId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found.");
            }
        }

        UserPresence presence = presenceRepository.findById(user.getId())
                .orElseGet(() -> new UserPresence(user, now, null, null));
        presence.setLastSeenAt(now);
        presence.setTypingToUserId(typingToUserId);
        presence.setTypingAt(typingToUserId == null ? null : now);
        presenceRepository.save(presence);
    }

    @Transactional(readOnly = true)
    public PresenceResponse get(Long otherUserId, String email) {
        User currentUser = getUser(email);
        if (otherUserId.equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your own presence is not available here.");
        }
        if (!userRepository.existsById(otherUserId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found.");
        }

        UserPresence presence = presenceRepository.findById(otherUserId).orElse(null);
        if (presence == null) return new PresenceResponse(false, false, null);
        LocalDateTime now = LocalDateTime.now();
        boolean online = presence.getLastSeenAt().isAfter(now.minusSeconds(45));
        boolean typing = online
                && currentUser.getId().equals(presence.getTypingToUserId())
                && presence.getTypingAt() != null
                && presence.getTypingAt().isAfter(now.minusSeconds(7));
        return new PresenceResponse(online, typing, presence.getLastSeenAt());
    }

    public boolean isOnline(Long userId, LocalDateTime now) {
        return presenceRepository.findById(userId)
                .map(presence -> presence.getLastSeenAt().isAfter(now.minusSeconds(45)))
                .orElse(false);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to use messages."));
    }
}
