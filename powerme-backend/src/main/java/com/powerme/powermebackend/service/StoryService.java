package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.dto.StoryLikeResponse;
import com.powerme.powermebackend.dto.StoryViewerResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.entity.StoryLike;
import com.powerme.powermebackend.entity.StoryView;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.StoryRepository;
import com.powerme.powermebackend.repository.StoryLikeRepository;
import com.powerme.powermebackend.repository.StoryViewRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.util.StoryImageNormalizer;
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
    private final StoryLikeRepository storyLikeRepository;
    private final StoryViewRepository storyViewRepository;
    private final UserRepository userRepository;

    public StoryService(
            StoryRepository storyRepository,
            StoryLikeRepository storyLikeRepository,
            StoryViewRepository storyViewRepository,
            UserRepository userRepository
    ) {
        this.storyRepository = storyRepository;
        this.storyLikeRepository = storyLikeRepository;
        this.storyViewRepository = storyViewRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<StoryResponse> getActiveStories(String email) {
        User currentUser = (email != null && !email.isBlank())
                ? userRepository.findByEmail(email).orElse(null)
                : null;

        return storyRepository.findActiveStories(LocalDateTime.now())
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
        storyLikeRepository.deleteAllByStoryIds(expiredStoryIds);
        storyRepository.deleteAllByIdInBatch(expiredStoryIds);
    }

    @Transactional
    public StoryResponse createStoryImage(byte[] imageData, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        LocalDateTime now = LocalDateTime.now();
        byte[] normalizedImage = StoryImageNormalizer.centerCropToJpeg(imageData);
        Story story = storyRepository.save(new Story(user, now, now.plusHours(24), normalizedImage, "image/jpeg"));
        return toResponse(story, user);
    }

    @Transactional
    public StoryResponse createStoryVideo(byte[] videoData, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        LocalDateTime now = LocalDateTime.now();
        Story story = storyRepository.save(new Story(user, now, now.plusHours(24), null, null, videoData, "video/mp4"));
        return toResponse(story, user);
    }

    @Transactional(readOnly = true)
    public Story getActiveStoryOrThrow(Long storyId) {
        return storyRepository.findById(storyId)
                .filter(item -> item.getExpiresAt().isAfter(LocalDateTime.now()) && item.hasMedia())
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

    @Transactional
    public StoryLikeResponse likeStory(Long storyId, String email) {
        Story story = getActiveStoryOrThrow(storyId);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (!storyLikeRepository.existsByStoryIdAndUserId(storyId, user.getId())) {
            storyLikeRepository.save(new StoryLike(story, user, LocalDateTime.now()));
        }
        return new StoryLikeResponse(storyId, true, storyLikeRepository.countByStoryId(storyId));
    }

    @Transactional
    public StoryLikeResponse unlikeStory(Long storyId, String email) {
        getActiveStoryOrThrow(storyId);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        storyLikeRepository.deleteByStoryIdAndUserId(storyId, user.getId());
        return new StoryLikeResponse(storyId, false, storyLikeRepository.countByStoryId(storyId));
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
        storyLikeRepository.deleteByStoryId(storyId);
        storyRepository.delete(story);
    }

    private StoryResponse toResponse(Story story, User currentUser) {
        User author = story.getUser();
        boolean owned = currentUser != null && author.getId().equals(currentUser.getId());
        long viewCount = owned ? storyViewRepository.countByStoryId(story.getId()) : 0L;
        boolean viewed = currentUser != null
                && !owned
                && storyViewRepository.existsByStoryIdAndViewerId(story.getId(), currentUser.getId());
        long likeCount = storyLikeRepository.countByStoryId(story.getId());
        boolean liked = currentUser != null
                && storyLikeRepository.existsByStoryIdAndUserId(story.getId(), currentUser.getId());

        return new StoryResponse(
                story.getId(),
                author.getUsername(),
                story.getCreatedAt(),
                story.getExpiresAt(),
                story.getImageData() == null ? null : "/api/stories/" + story.getId() + "/image",
                story.getVideoData() == null ? null : "/api/stories/" + story.getId() + "/video",
                profilePhotoUrl(author),
                owned,
                viewCount,
                viewed,
                likeCount,
                liked
        );
    }

    private String profilePhotoUrl(User user) {
        return user.getProfilePhoto() == null
                ? null
                : "/api/users/" + user.getId() + "/profile-photo";
    }
}
