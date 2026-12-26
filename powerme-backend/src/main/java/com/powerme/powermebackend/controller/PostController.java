
package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CreatePostRequest;
import com.powerme.powermebackend.dto.PostResponse;
import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.util.Mp4DurationReader;
import com.powerme.powermebackend.util.VideoRangeResponse;

import java.io.IOException;

import java.util.List;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private static final long MAX_VIDEO_BYTES = 50L * 1024 * 1024;
    private static final double MAX_VIDEO_DURATION_SECONDS = 20.0;

    private final PostService postService;
    private final PostRepository postRepository;

    public PostController(PostService postService, PostRepository postRepository) {
        this.postService = postService;
        this.postRepository = postRepository;
    }

    @Deprecated
    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @Valid @RequestBody CreatePostRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        PostResponse response =
                postService.createPost(request, email);

        return new ResponseEntity<>(
                response,
                HttpStatus.CREATED
        );
    }

    @PostMapping(value = "with-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostResponse> createPostWithImage(
            @RequestParam(required = false) String content,
            @RequestParam(required = false) MultipartFile image,
            Authentication authentication) throws IOException {

        if (image == null || image.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        if (image != null && !image.isEmpty()) {
            String contentType = image.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest().build();
            }
            if (image.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest().build();
            }
        }

        byte[] imageData = image.getBytes();
        String imageType = image.getContentType();

        PostResponse response = postService.createPostWithImage(
                content,
                imageData,
                imageType,
                authentication.getName()
        );

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping(value = "with-video", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createPostWithVideo(
            @RequestParam(required = false) String content,
            @RequestParam(required = false) MultipartFile video,
            Authentication authentication) throws IOException {

        if (video == null || video.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Select an MP4 video to upload."));
        }
        boolean isMp4 = false;
        try {
            isMp4 = video.getContentType() != null
                    && MediaType.valueOf("video/mp4").isCompatibleWith(MediaType.parseMediaType(video.getContentType()));
        } catch (org.springframework.http.InvalidMediaTypeException ignored) {
        }
        if (!isMp4) {
            return ResponseEntity.badRequest().body(Map.of("message", "Please upload an MP4 video."));
        }
        if (video.getSize() > MAX_VIDEO_BYTES) {
            return ResponseEntity.badRequest().body(Map.of("message", "Video must be 50 MB or smaller."));
        }

        byte[] videoData = video.getBytes();
        Mp4DurationReader.Metadata metadata;
        try {
            metadata = Mp4DurationReader.inspect(videoData);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
        }
        if (metadata.durationSeconds() > MAX_VIDEO_DURATION_SECONDS) {
            return ResponseEntity.badRequest().body(Map.of("message", "Videos must be 20 seconds or shorter."));
        }
        if (metadata.width() != 1080 || (metadata.height() != 1920 && metadata.height() != 1350)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Video dimensions must be 1080x1920 or 1080x1350 pixels."
            ));
        }
        if (!Double.isFinite(metadata.frameRate()) || metadata.frameRate() < 30.0) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Video frame rate must be at least 30 fps."
            ));
        }
        if (metadata.audioSampleRate() != 44100) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "Audio must use AAC at 44.1 kHz."
            ));
        }

        PostResponse response = postService.createPostWithVideo(
                content,
                videoData,
                "video/mp4",
                authentication.getName()
        );
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long postId,
            Authentication authentication) {

        postService.deletePost(postId, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{postId}/image")
    public ResponseEntity<byte[]> getPostImage(@PathVariable Long postId) {
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null || post.getImageData() == null) {
            return ResponseEntity.notFound().build();
        }

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (post.getImageType() != null) {
            try {
                mediaType = MediaType.parseMediaType(post.getImageType());
            } catch (Exception ignored) {
            }
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .body(post.getImageData());
    }

    @GetMapping("/{postId}/video")
    public ResponseEntity<byte[]> getPostVideo(
            @PathVariable Long postId,
            @RequestHeader(value = HttpHeaders.RANGE, required = false) String rangeHeader
    ) {
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null || post.getVideoData() == null) {
            return ResponseEntity.notFound().build();
        }

        MediaType mediaType = MediaType.valueOf("video/mp4");
        if (post.getVideoType() != null) {
            try {
                mediaType = MediaType.parseMediaType(post.getVideoType());
            } catch (Exception ignored) {
            }
        }

        return VideoRangeResponse.respond(post.getVideoData(), mediaType, rangeHeader);
    }

    @GetMapping
    public ResponseEntity<PagedResponse<PostResponse>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String username,
            Authentication authentication) {

        String email = authentication != null
                && authentication.isAuthenticated()
                ? authentication.getName()
                : null;

        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));
        PagedResponse<PostResponse> posts = postService.getAllPosts(email, username, safePage, safeSize);

        return ResponseEntity.ok(posts);
    }
}
