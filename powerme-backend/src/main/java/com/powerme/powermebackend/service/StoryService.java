package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.dto.StoryViewerResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.entity.StoryView;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.StoryRepository;
import com.powerme.powermebackend.repository.StoryViewRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StoryService {

    private final StoryRepository storyRepository;
    private final StoryViewRepository storyViewRepository;
    private final UserRepository userRepository;

    public StoryService(
            StoryRepository storyRepository,
            StoryViewRepository storyViewRepository,
            UserRepository userRepository
    ) {
        this.storyRepository = storyRepository;
        this.storyViewRepository = storyViewRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<StoryResponse> getActiveStories(String email) {
        User currentUser = (email != null && !email.isBlank())
                ? userRepository.findByEmail(email).orElse(null)
                : null;

        return storyRepository.findAllByExpiresAtAfterAndImageDataIsNotNullOrderByCreatedAtDesc(LocalDateTime.now())
                .stream()
                .map(story -> toResponse(story, currentUser))
                .toList();
    }

    @Scheduled(fixedDelay = 60_000L, initialDelay = 0L)
    @Transactional
    public void deleteExpiredStories() {
        List<Long> expiredStoryIds = storyRepository.findExpiredStoryIds(LocalDateTime.now());
        if (expiredStoryIds.isEmpty()) {
            return;
        }

        storyViewRepository.deleteAllByStoryIds(expiredStoryIds);
        storyRepository.deleteAllByIdInBatch(expiredStoryIds);
    }

    @Transactional
    public StoryResponse createStory(byte[] imageData, String contentType, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        LocalDateTime now = LocalDateTime.now();
        Story story = storyRepository.save(new Story(user, now, now.plusHours(24), imageData, contentType));
        return toResponse(story, user);
    }

    @Transactional(readOnly = true)
    public Story getActiveStoryOrThrow(Long storyId) {
        return storyRepository.findById(storyId)
                .filter(item -> item.getExpiresAt().isAfter(LocalDateTime.now()) && item.getImageData() != null)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vibe not found."));
    }

    @Transactional
    public void recordView(Long storyId, String email) {
        Story story = getActiveStoryOrThrow(storyId);
        User viewer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (story.getUser().getId().equals(viewer.getId())) {
            return;
        }
        if (storyViewRepository.existsByStoryIdAndViewerId(storyId, viewer.getId())) {
            return;
        }

        try {
            storyViewRepository.save(new StoryView(story, viewer, LocalDateTime.now()));
        } catch (DataIntegrityViolationException ignored) {
            // Concurrent view request for the same story/user already persisted.
        }
    }

    @Transactional(readOnly = true)
    public List<StoryViewerResponse> getStoryViewers(Long storyId, String email) {
        Story story = getActiveStoryOrThrow(storyId);
        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (!story.getUser().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only see who watched your own Vibes.");
        }

        return storyViewRepository.findAllByStoryIdOrderByViewedAtDesc(storyId)
                .stream()
                .filter(view -> !view.getViewer().getId().equals(currentUser.getId()))
                .map(view -> {
                    User viewer = view.getViewer();
                    return new StoryViewerResponse(
                            viewer.getId(),
                            viewer.getUsername(),
                            viewer.getFullName(),
                            profilePhotoUrl(viewer),
                            view.getViewedAt()
                    );
                })
                .toList();
    }

    @Transactional
    public void deleteStory(Long storyId, String email) {
        Story story = storyRepository.findById(storyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vibe not found."));
        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (!story.getUser().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own Vibes.");
        }

        storyViewRepository.deleteByStoryId(storyId);
        storyRepository.delete(story);
    }

    private StoryResponse toResponse(Story story, User currentUser) {
        User author = story.getUser();
        boolean owned = currentUser != null && author.getId().equals(currentUser.getId());
        long viewCount = owned ? storyViewRepository.countByStoryId(story.getId()) : 0L;
        boolean viewed = currentUser != null
                && !owned
                && storyViewRepository.existsByStoryIdAndViewerId(story.getId(), currentUser.getId());

        return new StoryResponse(
                story.getId(),
                author.getUsername(),
                story.getCreatedAt(),
                story.getExpiresAt(),
                "/api/stories/" + story.getId() + "/image",
                profilePhotoUrl(author),
                owned,
                viewCount,
                viewed
        );
    }

    private String profilePhotoUrl(User user) {
        return user.getProfilePhoto() == null
                ? null
                : "/api/users/" + user.getId() + "/profile-photo";
    }
}
