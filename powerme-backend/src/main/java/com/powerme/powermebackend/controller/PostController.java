
package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CreatePostRequest;
import com.powerme.powermebackend.dto.PostResponse;
import com.powerme.powermebackend.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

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
