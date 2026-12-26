
package com.powerme.powermebackend.service;

import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.entity.PostLike;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PostLikeRepository;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class PostLikeService {

    private final PostLikeRepository postLikeRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public PostLikeService(
            PostLikeRepository postLikeRepository,
            PostRepository postRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.postLikeRepository = postLikeRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public long likePost(Long postId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found."));

        boolean alreadyLiked =
                postLikeRepository.existsByPostIdAndUserId(
                        postId, user.getId());

        if (alreadyLiked) {
            return postLikeRepository.countByPostId(postId);
        }

        PostLike postLike =
                new PostLike(post, user, LocalDateTime.now());

        postLikeRepository.save(postLike);
        notificationService.create(post.getUser(), user, "LIKE", post.getId(), null);

        return postLikeRepository.countByPostId(postId);
    }

    @Transactional
    public long unlikePost(Long postId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found."));

        postLikeRepository.deleteByPostIdAndUserId(
                post.getId(), user.getId());

        return postLikeRepository.countByPostId(postId);
    }

    @Transactional(readOnly = true)
    public long getLikeCount(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found.");
        }

        return postLikeRepository.countByPostId(postId);
    }

    @Transactional(readOnly = true)
    public boolean hasUserLiked(Long postId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return postLikeRepository.existsByPostIdAndUserId(
                postId, user.getId());
    }
}
