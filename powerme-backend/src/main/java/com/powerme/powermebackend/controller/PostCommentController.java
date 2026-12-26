package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CommentResponse;
import com.powerme.powermebackend.dto.CreateCommentRequest;
import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.service.PostCommentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts/{postId}/comments")
public class PostCommentController {

    private final PostCommentService postCommentService;

    public PostCommentController(PostCommentService postCommentService) {
        this.postCommentService = postCommentService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<CommentResponse>> getComments(
            @PathVariable Long postId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));
        return ResponseEntity.ok(postCommentService.getComments(postId, safePage, safeSize));
    }

    @PostMapping
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long postId,
            @Valid @RequestBody CreateCommentRequest request,
            Authentication authentication) {

        CommentResponse response = postCommentService.addComment(
                postId, request, authentication.getName());

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
