package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.ProfileResponse;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/users")
public class UserProfileController {

    private final UserService userService;
    private final UserRepository userRepository;

    public UserProfileController(UserService userService, UserRepository userRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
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
            if (profilePhoto.getSize() > 5 * 1024 * 1024
                    || profilePhoto.getContentType() == null
                    || !profilePhoto.getContentType().startsWith("image/")) {
                return ResponseEntity.badRequest().build();
            }
            photoData = profilePhoto.getBytes();
            photoType = profilePhoto.getContentType();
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
