package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.LoginRequest;
import com.powerme.powermebackend.dto.LoginResponse;
import com.powerme.powermebackend.dto.RegisterRequest;
import com.powerme.powermebackend.dto.RegisterResponse;
import com.powerme.powermebackend.dto.RegistrationOtpResponse;
import com.powerme.powermebackend.dto.ProfileResponse;
import com.powerme.powermebackend.dto.ForgotPasswordRequest;
import com.powerme.powermebackend.dto.ResetPasswordRequest;
import com.powerme.powermebackend.dto.VerifyRegistrationRequest;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.exception.InvalidCredentialsException;
import com.powerme.powermebackend.exception.ResourceAlreadyExistsException;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.UserFollowRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpDeliveryService otpDeliveryService;
    private final PostRepository postRepository;
    private final UserFollowRepository userFollowRepository;

    private final ConcurrentHashMap<String, PendingRegistration> pendingRegistrations = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ResetOtp> pendingPasswordResets = new ConcurrentHashMap<>();
    private final Random random = new Random();

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       OtpDeliveryService otpDeliveryService,
                       PostRepository postRepository,
                       UserFollowRepository userFollowRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.otpDeliveryService = otpDeliveryService;
        this.postRepository = postRepository;
        this.userFollowRepository = userFollowRepository;
    }

    // ========================= REGISTER =========================

    public RegistrationOtpResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResourceAlreadyExistsException("Email already exists");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ResourceAlreadyExistsException("Username already exists");
        }
        if (userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new ResourceAlreadyExistsException("Phone number already exists");
        }

        String emailOtp = String.format("%06d", random.nextInt(1_000_000));

        PendingRegistration pending = new PendingRegistration(
                request,
                email,
                emailOtp,
                Instant.now().plusSeconds(600)
        );
        pendingRegistrations.put(email, pending);

        otpDeliveryService.sendEmailOtp(email, emailOtp);

        return new RegistrationOtpResponse(
                "Email verification code sent",
                email,
                request.getPhoneNumber(),
                null,
                null
        );
    }

    public RegisterResponse verifyRegistration(VerifyRegistrationRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        PendingRegistration pending = pendingRegistrations.get(email);

        if (pending == null || Instant.now().isAfter(pending.expiresAt)) {
            pendingRegistrations.remove(email);
            throw new InvalidCredentialsException("OTP session expired or not found");
        }

        if (!pending.emailOtp.equals(request.getEmailOtp())) {
            throw new InvalidCredentialsException("Invalid email OTP");
        }


        User user = User.builder()
                .fullName(pending.request.getFullName())
                .username(pending.request.getUsername())
                .email(email)
                .phoneNumber(pending.request.getPhoneNumber())
                .dateOfBirth(pending.request.getDateOfBirth())
                .password(passwordEncoder.encode(pending.request.getPassword()))
                .build();

        User savedUser = userRepository.save(user);
        pendingRegistrations.remove(email);

        return RegisterResponse.builder()
                .id(savedUser.getId())
                .fullName(savedUser.getFullName())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .message("User registered and verified successfully")
                .build();
    }

    public ProfileResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));

        return ProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .username(user.getUsername())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .dateOfBirth(user.getDateOfBirth())
                .profilePhotoUrl(user.getProfilePhoto() == null
                        ? null
                        : "/api/users/" + user.getId() + "/profile-photo")
                .bio(user.getBio())
                .postCount(postRepository.countByUserId(user.getId()))
                .followersCount(userFollowRepository.countByFollowedId(user.getId()))
                .followingCount(userFollowRepository.countByFollowerId(user.getId()))
                .build();
    }

    @Transactional
    public ProfileResponse updateProfile(
            String email,
            String username,
            String bio,
            String currentPassword,
            String newPassword,
            byte[] profilePhoto,
            String profilePhotoType) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));

        if (username != null && !username.isBlank()) {
            String trimmedUsername = username.trim();
            if (!trimmedUsername.equals(user.getUsername())
                    && userRepository.existsByUsername(trimmedUsername)) {
                throw new ResourceAlreadyExistsException("Username already exists");
            }
            user.setUsername(trimmedUsername);
        }

        if (bio != null) {
            user.setBio(bio.trim());
        }

        if (newPassword != null && !newPassword.isBlank()) {
            if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
                throw new InvalidCredentialsException("Current password is incorrect");
            }
            if (newPassword.length() < 8) {
                throw new IllegalArgumentException("New password must be at least 8 characters");
            }
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        if (profilePhoto != null) {
            user.setProfilePhoto(profilePhoto);
            user.setProfilePhotoType(profilePhotoType);
        }

        userRepository.save(user);
        return getProfile(email);
    }

    public void requestPasswordReset(ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.findByEmail(email).isEmpty()) {
            throw new InvalidCredentialsException("No account found with that email");
        }

        String otp = String.format("%06d", random.nextInt(1_000_000));
        pendingPasswordResets.put(email, new ResetOtp(otp, Instant.now().plusSeconds(600)));
        otpDeliveryService.sendEmailOtp(email, otp);
    }

    public void resetPassword(ResetPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        ResetOtp reset = pendingPasswordResets.get(email);

        if (reset == null || Instant.now().isAfter(reset.expiresAt)) {
            pendingPasswordResets.remove(email);
            throw new InvalidCredentialsException("Password reset OTP expired or not found");
        }
        if (!reset.otp.equals(request.getOtp())) {
            throw new InvalidCredentialsException("Invalid password reset OTP");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        pendingPasswordResets.remove(email);
    }

    // ========================= LOGIN =========================

    public LoginResponse login(LoginRequest request) {

        String identifier = request.getIdentifier() != null
                ? request.getIdentifier()
                : request.getEmail();

        if (identifier == null || identifier.isBlank()) {
            throw new InvalidCredentialsException("Email, phone number or username is required");
        }
        identifier = identifier.trim();

        Optional<User> optionalUser;
        if (identifier.contains("@")) {
            optionalUser = userRepository.findByEmail(identifier.toLowerCase(Locale.ROOT));
        } else if (identifier.startsWith("+") || identifier.matches("[0-9]+")) {
            optionalUser = userRepository.findByPhoneNumber(identifier);
        } else {
            optionalUser = userRepository.findByUsername(identifier);
        }

        if (optionalUser.isEmpty()) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        User user = optionalUser.get();


        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        // Generate JWT Token
        String token = jwtService.generateToken(user.getEmail());

        return LoginResponse.builder()
                .token(token)
                .type("Bearer")
                .message("Login successful")
                .build();
    }

    private static class ResetOtp {
        private final String otp;
        private final Instant expiresAt;

        private ResetOtp(String otp, Instant expiresAt) {
            this.otp = otp;
            this.expiresAt = expiresAt;
        }
    }

    private static class PendingRegistration {
        private final RegisterRequest request;
        private final String email;
        private final String emailOtp;
        private final Instant expiresAt;

        private PendingRegistration(RegisterRequest request, String email,
                                    String emailOtp, Instant expiresAt) {
            this.request = request;
            this.email = email;
            this.emailOtp = emailOtp;
            this.expiresAt = expiresAt;
        }
    }
}
