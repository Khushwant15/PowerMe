
package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.CreatePostRequest;
import com.powerme.powermebackend.dto.PostResponse;
import com.powerme.powermebackend.entity.Post;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.PostCommentRepository;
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
    private final PostCommentRepository postCommentRepository;

    public PostService(
            PostRepository postRepository,
            UserRepository userRepository,
            PostLikeRepository postLikeRepository,
            PostCommentRepository postCommentRepository) {

        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.postLikeRepository = postLikeRepository;
        this.postCommentRepository = postCommentRepository;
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

        PostResponse response = new PostResponse(
                savedPost.getId(),
                savedPost.getContent(),
                savedPost.getCreatedAt(),
                user.getUsername(),
                0L,
                false
        );
        response.setProfilePhotoUrl(profilePhotoUrl(user));
        return response;
    }

    @Transactional
    public PostResponse createPostWithImage(
            String content,
            byte[] imageData,
            String imageType,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = new Post();
        post.setContent(content == null ? "" : content.trim());
        post.setCreatedAt(LocalDateTime.now());
        post.setUser(user);
        post.setImageData(imageData);
        post.setImageType(imageType);

        Post savedPost = postRepository.save(post);

        PostResponse response = new PostResponse(
                savedPost.getId(),
                savedPost.getContent(),
                savedPost.getCreatedAt(),
                user.getUsername(),
                0L,
                false,
                imageData == null ? null : "/api/posts/" + savedPost.getId() + "/image",
                true
        );
        response.setProfilePhotoUrl(profilePhotoUrl(user));
        return response;
    }

    @Transactional
    public PostResponse createPostWithVideo(
            String content,
            byte[] videoData,
            String videoType,
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = new Post();
        post.setContent(content == null ? "" : content.trim());
        post.setCreatedAt(LocalDateTime.now());
        post.setUser(user);
        post.setVideoData(videoData);
        post.setVideoType(videoType);

        Post savedPost = postRepository.save(post);
        PostResponse response = new PostResponse(
                savedPost.getId(),
                savedPost.getContent(),
                savedPost.getCreatedAt(),
                user.getUsername(),
                0L,
                false,
                null,
                true
        );
        response.setVideoUrl("/api/posts/" + savedPost.getId() + "/video");
        response.setProfilePhotoUrl(profilePhotoUrl(user));
        return response;
    }

    @Transactional
    public void deletePost(Long postId, String email) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!post.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("You can only delete your own posts");
        }

        postLikeRepository.deleteByPostId(postId);
        postCommentRepository.deleteByPostId(postId);
        postRepository.delete(post);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPosts(String email) {

        User currentUser = null;

        if (email != null && !email.isBlank()) {
            currentUser = userRepository.findByEmail(email)
                    .orElse(null);
        }

        final User loggedInUser = currentUser;

        return postRepository.findAllForFeed()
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

                    String imageUrl = !Boolean.TRUE.equals(post.getHasImage())
                            ? null
                            : "/api/posts/" + post.getId() + "/image";
                    String videoUrl = !Boolean.TRUE.equals(post.getHasVideo())
                            ? null
                            : "/api/posts/" + post.getId() + "/video";

                    PostResponse response = new PostResponse(
                            post.getId(),
                            post.getContent(),
                            post.getCreatedAt(),
                            post.getUsername(),
                            likeCount,
                            liked,
                            imageUrl,
                            loggedInUser != null
                                    && post.getUserId().equals(loggedInUser.getId())
                    );
                    response.setVideoUrl(videoUrl);
                    response.setProfilePhotoUrl(Boolean.TRUE.equals(post.getHasProfilePhoto())
                            ? "/api/users/" + post.getUserId() + "/profile-photo"
                            : null);
                    return response;
                })
                .toList();
    }

    private String profilePhotoUrl(User user) {
        return user.getProfilePhoto() == null
                ? null
                : "/api/users/" + user.getId() + "/profile-photo";
    }
}
