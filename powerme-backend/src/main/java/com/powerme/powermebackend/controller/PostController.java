
package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CreatePostRequest;
import com.powerme.powermebackend.dto.PostResponse;
import com.powerme.powermebackend.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.repository.PostRepository;

import java.io.IOException;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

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

    @GetMapping
    public ResponseEntity<List<PostResponse>> getAllPosts(
            Authentication authentication) {

        String email = authentication != null
                && authentication.isAuthenticated()
                ? authentication.getName()
                : null;

        List<PostResponse> posts =
                postService.getAllPosts(email);

        return ResponseEntity.ok(posts);
    }
}
