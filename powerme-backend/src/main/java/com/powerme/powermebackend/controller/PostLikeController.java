
package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.service.PostLikeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts/{postId}/likes")
public class PostLikeController {

    private final PostLikeService postLikeService;

    public PostLikeController(PostLikeService postLikeService) {
        this.postLikeService = postLikeService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> likePost(
            @PathVariable Long postId,
            Authentication authentication) {

        long likeCount = postLikeService.likePost(
                postId, authentication.getName());

        return ResponseEntity.ok(Map.of(
                "postId", postId,
                "liked", true,
                "likeCount", likeCount
        ));
    }

    @DeleteMapping
    public ResponseEntity<Map<String, Object>> unlikePost(
            @PathVariable Long postId,
            Authentication authentication) {

        long likeCount = postLikeService.unlikePost(
                postId, authentication.getName());

        return ResponseEntity.ok(Map.of(
                "postId", postId,
                "liked", false,
                "likeCount", likeCount
        ));
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getLikeStatus(
            @PathVariable Long postId,
            Authentication authentication) {

        long likeCount = postLikeService.getLikeCount(postId);
        boolean liked = false;

        if (authentication != null && authentication.isAuthenticated()) {
            liked = postLikeService.hasUserLiked(
                    postId, authentication.getName());
        }

        return ResponseEntity.ok(Map.of(
                "postId", postId,
                "liked", liked,
                "likeCount", likeCount
        ));
    }
}
