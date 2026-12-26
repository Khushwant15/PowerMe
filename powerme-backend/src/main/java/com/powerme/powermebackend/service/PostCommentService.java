package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.CommentResponse;
import com.powerme.powermebackend.dto.CreateCommentRequest;
import com.powerme.powermebackend.dto.PagedResponse;
import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.entity.PostComment;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PostCommentRepository;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;

@Service
public class PostCommentService {

    private final PostCommentRepository postCommentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public PostCommentService(PostCommentRepository postCommentRepository,
                              PostRepository postRepository,
                              UserRepository userRepository,
                              NotificationService notificationService) {
        this.postCommentRepository = postCommentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public CommentResponse addComment(Long postId, CreateCommentRequest request, String email) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found."));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PostComment comment = new PostComment(
                request.getContent().trim(),
                LocalDateTime.now(),
                post,
                user
        );

        PostComment saved = postCommentRepository.save(comment);
        notificationService.create(post.getUser(), user, "COMMENT", post.getId(), saved.getContent());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<CommentResponse> getComments(Long postId, int page, int size) {
        if (!postRepository.existsById(postId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found.");
        }

        Page<CommentResponse> commentPage = postCommentRepository
                .findByPostIdOrderByCreatedAtDescIdDesc(postId, PageRequest.of(page, size))
                .map(this::toResponse);
        ArrayList<CommentResponse> chronologicalItems = new ArrayList<>(commentPage.getContent());
        Collections.reverse(chronologicalItems);
        return new PagedResponse<>(chronologicalItems, page, size,
                commentPage.getTotalElements(), commentPage.hasNext());
    }

    private CommentResponse toResponse(PostComment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.getCreatedAt(),
                comment.getUser().getUsername()
        );
    }
}
