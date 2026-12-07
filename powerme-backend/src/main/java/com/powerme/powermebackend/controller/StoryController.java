package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.StoryRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/stories")
public class StoryController {

    private static final long MAX_STORY_SIZE = 5L * 1024 * 1024;

    private final StoryRepository storyRepository;
    private final UserRepository userRepository;

    public StoryController(StoryRepository storyRepository, UserRepository userRepository) {
        this.storyRepository = storyRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<StoryResponse> getActiveStories() {
        return storyRepository.findAllByExpiresAtAfterAndImageDataIsNotNullOrderByCreatedAtDesc(LocalDateTime.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<StoryResponse> createStory(
            @RequestParam MultipartFile image,
            Authentication authentication
    ) throws IOException {
        if (image.isEmpty() || image.getSize() > MAX_STORY_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image up to 5 MB.");
        }
        String contentType = image.getContentType();
        if (contentType == null || !contentType.matches("image/(jpeg|png|webp|gif)")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stories must be JPEG, PNG, WebP, or GIF images.");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        LocalDateTime now = LocalDateTime.now();
        Story story = storyRepository.save(new Story(user, now, now.plusHours(24), image.getBytes(), contentType));
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(story));
    }

    @GetMapping(value = "/{storyId}/image")
    public ResponseEntity<byte[]> getStoryImage(@PathVariable Long storyId) {
        Story story = storyRepository.findById(storyId)
                .filter(item -> item.getExpiresAt().isAfter(LocalDateTime.now()) && item.getImageData() != null)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(story.getImageType()))
                .body(story.getImageData());
    }

    private StoryResponse toResponse(Story story) {
        return new StoryResponse(
                story.getId(),
                story.getUser().getUsername(),
                story.getCreatedAt(),
                story.getExpiresAt(),
                "/api/stories/" + story.getId() + "/image",
                story.getUser().getProfilePhoto() == null ? null : "/api/users/" + story.getUser().getId() + "/profile-photo"
        );
    }
}
