package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.ProfileResponse;
import com.powerme.powermebackend.dto.PublicProfileResponse;
import com.powerme.powermebackend.dto.PowerliftingStatsResponse;
import com.powerme.powermebackend.dto.UserSearchResult;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.entity.UserFollow;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserFollowRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.service.NotificationService;
import com.powerme.powermebackend.service.UserService;
import com.powerme.powermebackend.util.ImageUploadValidator;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserProfileController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final UserFollowRepository followRepository;
    private final PostRepository postRepository;
    private final NotificationService notificationService;
    private final PowerliftingProfileRepository powerliftingProfileRepository;

    public UserProfileController(UserService userService, UserRepository userRepository,
                                 UserFollowRepository followRepository, PostRepository postRepository,
                                 NotificationService notificationService,
                                 PowerliftingProfileRepository powerliftingProfileRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.followRepository = followRepository;
        this.postRepository = postRepository;
        this.notificationService = notificationService;
        this.powerliftingProfileRepository = powerliftingProfileRepository;
    }

    @GetMapping("/search")
    public List<UserSearchResult> searchUsers(@RequestParam(defaultValue = "") String q) {
        String query = q.trim();
        if (query.isBlank()) return List.of();
        return userRepository.findTop12ByUsernameContainingIgnoreCaseOrFullNameContainingIgnoreCase(query, query)
                .stream().map(this::toUserSearchResult)
                .toList();
    }

    @GetMapping("/by-username/{username}")
    public ResponseEntity<PublicProfileResponse> getPublicProfile(@PathVariable String username, Authentication authentication) {
        User user = userRepository.findByUsernameIgnoreCase(username.trim()).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();
        User viewer = authentication == null ? null : userRepository.findByEmail(authentication.getName()).orElse(null);
        boolean following = viewer != null && followRepository.existsByFollowerIdAndFollowedId(viewer.getId(), user.getId());
        PowerliftingStatsResponse powerliftingStats = powerliftingProfileRepository.findByUserId(user.getId())
                .filter(profile -> profile.isStatsPublic() || (viewer != null && viewer.getId().equals(user.getId())))
                .map(profile -> new PowerliftingStatsResponse(
                        profile.getBodyWeightKg(), profile.getSquatPrKg(), profile.getBenchPrKg(),
                        profile.getDeadliftPrKg(), profile.getUpdatedAt(), profile.getCoachingPlan(), profile.isStatsPublic()))
                .orElse(null);
        return ResponseEntity.ok(new PublicProfileResponse(user.getId(), user.getUsername(), user.getFullName(), user.getBio(),
                user.getProfilePhoto() == null ? null : "/api/users/" + user.getId() + "/profile-photo",
                postRepository.countByUserId(user.getId()), followRepository.countByFollowedId(user.getId()),
                followRepository.countByFollowerId(user.getId()), following, powerliftingStats));
    }

    @GetMapping("/{userId}/followers")
    public ResponseEntity<List<UserSearchResult>> getFollowers(@PathVariable Long userId) {
        if (!userRepository.existsById(userId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(followRepository.findFollowers(userId).stream().map(this::toUserSearchResult).toList());
    }

    @GetMapping("/{userId}/following")
    public ResponseEntity<List<UserSearchResult>> getFollowing(@PathVariable Long userId) {
        if (!userRepository.existsById(userId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(followRepository.findFollowing(userId).stream().map(this::toUserSearchResult).toList());
    }

    private UserSearchResult toUserSearchResult(User user) {
        return new UserSearchResult(user.getId(), user.getUsername(), user.getFullName(),
                user.getProfilePhoto() == null ? null : "/api/users/" + user.getId() + "/profile-photo");
    }

    @PostMapping("/{userId}/follow")
    @Transactional
    public ResponseEntity<Void> followUser(@PathVariable Long userId, Authentication authentication) {
        User follower = userRepository.findByEmail(authentication.getName()).orElseThrow();
        User followed = userRepository.findById(userId).orElse(null);
        if (followed == null) return ResponseEntity.notFound().build();
        if (follower.getId().equals(userId)) return ResponseEntity.badRequest().build();
        if (!followRepository.existsByFollowerIdAndFollowedId(follower.getId(), userId)) {
            followRepository.save(new UserFollow(follower, followed, LocalDateTime.now()));
            notificationService.create(followed, follower, "FOLLOW", null, null);
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{userId}/follow")
    public ResponseEntity<Void> unfollowUser(@PathVariable Long userId, Authentication authentication) {
        User follower = userRepository.findByEmail(authentication.getName()).orElseThrow();
        followRepository.deleteFollow(follower.getId(), userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getProfile(Authentication authentication) {
        return ResponseEntity.ok(userService.getProfile(authentication.getName()));
    }

    @PutMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProfileResponse> updateProfile(
            Authentication authentication,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String bio,
            @RequestParam(required = false) String currentPassword,
            @RequestParam(required = false) String newPassword,
            @RequestParam(required = false) MultipartFile profilePhoto) throws IOException {

        byte[] photoData = null;
        String photoType = null;
        if (profilePhoto != null && !profilePhoto.isEmpty()) {
            if (profilePhoto.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest().build();
            }
            photoData = profilePhoto.getBytes();
            photoType = ImageUploadValidator.validateAndGetMediaType(photoData, profilePhoto.getContentType());
        }

        ProfileResponse response = userService.updateProfile(
                authentication.getName(), username, bio, currentPassword, newPassword,
                photoData, photoType);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/profile-photo")
    public ResponseEntity<byte[]> getMyProfilePhoto(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElse(null);
        return profilePhotoResponse(user);
    }

    @GetMapping("/{userId}/profile-photo")
    public ResponseEntity<byte[]> getProfilePhoto(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        return profilePhotoResponse(user);
    }

    private ResponseEntity<byte[]> profilePhotoResponse(User user) {
        if (user == null || user.getProfilePhoto() == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType type = MediaType.APPLICATION_OCTET_STREAM;
        if (user.getProfilePhotoType() != null) {
            try {
                type = MediaType.parseMediaType(user.getProfilePhotoType());
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok()
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .contentType(type)
                .body(user.getProfilePhoto());
    }
}
