package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.dto.StoryViewerResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.service.StoryService;
import com.powerme.powermebackend.util.Mp4DurationReader;
import com.powerme.powermebackend.util.VideoRangeResponse;
import org.springframework.http.HttpHeaders;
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
    private static final long MAX_STORY_VIDEO_SIZE = 50L * 1024 * 1024;
    private static final double MAX_STORY_VIDEO_DURATION_SECONDS = 20.0;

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
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) MultipartFile video,
            Authentication authentication
    ) throws IOException {
        boolean hasImage = image != null && !image.isEmpty();
        boolean hasVideo = video != null && !video.isEmpty();
        if (hasImage == hasVideo) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose one image or video for your Vibe.");
        }

        StoryResponse response;
        if (hasImage) {
            if (image.getSize() > MAX_STORY_SIZE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image up to 5 MB.");
            }
            String contentType = image.getContentType();
            if (contentType == null || !contentType.matches("image/(jpeg|png|webp|gif)")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stories must be JPEG, PNG, WebP, or GIF images.");
            }
            response = storyService.createStoryImage(image.getBytes(), authentication.getName());
        } else {
            if (video.getSize() > MAX_STORY_VIDEO_SIZE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Story videos must be 50 MB or smaller.");
            }
            String contentType = video.getContentType();
            boolean mp4ContentType = false;
            try {
                mp4ContentType = contentType != null
                        && MediaType.valueOf("video/mp4").isCompatibleWith(MediaType.parseMediaType(contentType));
            } catch (IllegalArgumentException ignored) {
                // Reject malformed multipart content types as a client error below.
            }
            if (!mp4ContentType) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an MP4 story video.");
            }
            Mp4DurationReader.Metadata metadata;
            try {
                metadata = Mp4DurationReader.inspect(video.getBytes());
            } catch (IllegalArgumentException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
            }
            if (!"avc1".equalsIgnoreCase(metadata.videoCodec()) && !"avc3".equalsIgnoreCase(metadata.videoCodec())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vibe video must use the H.264 (AVC) codec.");
            }
            if (metadata.durationSeconds() > MAX_STORY_VIDEO_DURATION_SECONDS) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vibe videos must be 20 seconds or shorter.");
            }
            if (metadata.width() != 1080 || metadata.height() != 1920) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vibe videos must be 1080x1920 pixels.");
            }
            if (!Double.isFinite(metadata.frameRate()) || metadata.frameRate() < 30.0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vibe videos must be at least 30 fps.");
            }
            if (metadata.audioSampleRate() != 44100) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vibe audio must use AAC at 44.1 kHz.");
            }
            response = storyService.createStoryVideo(video.getBytes(), authentication.getName());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping(value = "/{storyId}/image")
    public ResponseEntity<byte[]> getStoryImage(@PathVariable Long storyId) {
        Story story = storyService.getActiveStoryOrThrow(storyId);
        if (story.getImageData() == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(story.getImageType()))
                .body(story.getImageData());
    }

    @GetMapping(value = "/{storyId}/video")
    public ResponseEntity<byte[]> getStoryVideo(
            @PathVariable Long storyId,
            @RequestHeader(value = HttpHeaders.RANGE, required = false) String rangeHeader
    ) {
        Story story = storyService.getActiveStoryOrThrow(storyId);
        if (story.getVideoData() == null) return ResponseEntity.notFound().build();
        return VideoRangeResponse.respond(
                story.getVideoData(),
                MediaType.parseMediaType(story.getVideoType()),
                rangeHeader
        );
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
