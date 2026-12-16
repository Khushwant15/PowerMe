package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.dto.StoryViewerResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.service.StoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/stories")
public class StoryController {

    private static final long MAX_STORY_SIZE = 5L * 1024 * 1024;

    private final StoryService storyService;

    public StoryController(StoryService storyService) {
        this.storyService = storyService;
    }

    @GetMapping
    public List<StoryResponse> getActiveStories(Authentication authentication) {
        String email = authentication != null && authentication.isAuthenticated()
                ? authentication.getName()
                : null;
        return storyService.getActiveStories(email);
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

        StoryResponse response = storyService.createStory(image.getBytes(), contentType, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping(value = "/{storyId}/image")
    public ResponseEntity<byte[]> getStoryImage(@PathVariable Long storyId) {
        Story story = storyService.getActiveStoryOrThrow(storyId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(story.getImageType()))
                .body(story.getImageData());
    }

    @PostMapping("/{storyId}/view")
    public ResponseEntity<Void> recordStoryView(
            @PathVariable Long storyId,
            Authentication authentication
    ) {
        storyService.recordView(storyId, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{storyId}/views")
    public List<StoryViewerResponse> getStoryViewers(
            @PathVariable Long storyId,
            Authentication authentication
    ) {
        return storyService.getStoryViewers(storyId, authentication.getName());
    }

    @DeleteMapping("/{storyId}")
    public ResponseEntity<Void> deleteStory(
            @PathVariable Long storyId,
            Authentication authentication
    ) {
        storyService.deleteStory(storyId, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
