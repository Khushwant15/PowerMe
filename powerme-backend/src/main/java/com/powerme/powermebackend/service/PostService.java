
package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.CreatePostRequest;
import com.powerme.powermebackend.dto.PostResponse;
import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PostLikeRepository;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final PostLikeRepository postLikeRepository;

    public PostService(
            PostRepository postRepository,
            UserRepository userRepository,
            PostLikeRepository postLikeRepository) {

        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.postLikeRepository = postLikeRepository;
    }

    @Transactional
    public PostResponse createPost(
            CreatePostRequest request,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Post post = new Post();
        post.setContent(request.getContent());
        post.setCreatedAt(LocalDateTime.now());
        post.setUser(user);

        Post savedPost = postRepository.save(post);

        return new PostResponse(
                savedPost.getId(),
                savedPost.getContent(),
                savedPost.getCreatedAt(),
                user.getUsername(),
                0L,
                false
        );
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPosts(String email) {

        User currentUser = null;

        if (email != null && !email.isBlank()) {
            currentUser = userRepository.findByEmail(email)
                    .orElse(null);
        }

        final User loggedInUser = currentUser;

        return postRepository.findAll()
                .stream()
                .map(post -> {
                    long likeCount =
                            postLikeRepository.countByPostId(post.getId());

                    boolean liked = loggedInUser != null
                            && postLikeRepository
                            .existsByPostIdAndUserId(
                                    post.getId(),
                                    loggedInUser.getId()
                            );

                    return new PostResponse(
                            post.getId(),
                            post.getContent(),
                            post.getCreatedAt(),
                            post.getUser().getUsername(),
                            likeCount,
                            liked
                    );
                })
                .toList();
    }
}
