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
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class UserService {

    private static final long REGISTRATION_OTP_TTL_SECONDS = 300;
    private static final long REGISTRATION_OTP_RESEND_SECONDS = 30;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpDeliveryService otpDeliveryService;
    private final PostRepository postRepository;
    private final UserFollowRepository userFollowRepository;

    private final ConcurrentHashMap<String, PendingRegistration> pendingRegistrations = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ResetOtp> pendingPasswordResets = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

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

    public synchronized RegistrationOtpResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        String username = request.getUsername().trim();
        String fullName = request.getFullName().trim();
        String phoneNumber = request.getPhoneNumber().trim();

        request.setEmail(email);
        request.setUsername(username);
        request.setFullName(fullName);
        request.setPhoneNumber(phoneNumber);

        ensureContactDetailsAvailable(email, phoneNumber);
        ensureUsernameAvailable(username, email);

        Instant now = Instant.now();
        PendingRegistration pending = pendingRegistrations.get(email);
        if (pending != null && now.isBefore(pending.expiresAt)) {
            ensureResendAllowed(pending.resendAvailableAt);
            String emailOtp = createOtp();
            otpDeliveryService.sendEmailOtp(email, emailOtp);
            Instant sentAt = Instant.now();
            pending.request = request;
            pending.emailOtp = emailOtp;
            pending.expiresAt = sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS);
            pending.resendAvailableAt = sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS);
            return registrationOtpResponse("A new email verification code was sent", email, phoneNumber);
        }

        String emailOtp = createOtp();
        otpDeliveryService.sendEmailOtp(email, emailOtp);
        Instant sentAt = Instant.now();
        pendingRegistrations.put(email, new PendingRegistration(
                request,
                email,
                emailOtp,
                sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS),
                sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS)
        ));

        return registrationOtpResponse("Email verification code sent", email, phoneNumber);
    }

    public synchronized RegistrationOtpResponse resendRegistrationOtp(String requestedEmail) {
        String email = requestedEmail.trim().toLowerCase(Locale.ROOT);
        PendingRegistration pending = pendingRegistrations.get(email);
        if (pending == null) {
            throw new InvalidCredentialsException("Your verification session expired. Start registration again.");
        }

        ensureResendAllowed(pending.resendAvailableAt);
        String emailOtp = createOtp();
        otpDeliveryService.sendEmailOtp(email, emailOtp);
        Instant sentAt = Instant.now();
        pending.emailOtp = emailOtp;
        pending.expiresAt = sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS);
        pending.resendAvailableAt = sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS);
        return registrationOtpResponse("A new email verification code was sent", email, pending.request.getPhoneNumber());
    }

    public synchronized RegisterResponse verifyRegistration(VerifyRegistrationRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        PendingRegistration pending = pendingRegistrations.get(email);

        if (pending == null) {
            throw new InvalidCredentialsException("Your verification session expired. Start registration again.");
        }
        if (!Instant.now().isBefore(pending.expiresAt)) {
            throw new InvalidCredentialsException("Your verification code expired. Request a new code.");
        }

        if (!pending.emailOtp.equals(request.getEmailOtp())) {
            throw new InvalidCredentialsException("Invalid email OTP");
        }

        String username = pending.request.getUsername().trim();
        ensureContactDetailsAvailable(email, pending.request.getPhoneNumber());
        ensureUsernameAvailable(username, email);

        User user = User.builder()
                .fullName(pending.request.getFullName().trim())
                .username(username)
                .email(email)
                .phoneNumber(pending.request.getPhoneNumber().trim())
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

    private String createOtp() {
        return String.format("%06d", secureRandom.nextInt(1_000_000));
    }

    private RegistrationOtpResponse registrationOtpResponse(String message, String email, String phoneNumber) {
        return new RegistrationOtpResponse(
                message,
                email,
                phoneNumber,
                null,
                null,
                (int) REGISTRATION_OTP_TTL_SECONDS,
                (int) REGISTRATION_OTP_RESEND_SECONDS
        );
    }

    private void ensureResendAllowed(Instant resendAvailableAt) {
        Instant now = Instant.now();
        if (now.isBefore(resendAvailableAt)) {
            long secondsRemaining = Math.max(1, Duration.between(now, resendAvailableAt).toSeconds() + 1);
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Please wait " + secondsRemaining + " seconds before requesting another verification code.");
        }
    }

    private void ensureUsernameAvailable(String username, String excludeEmail) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username is required.");
        }
        String trimmedUsername = username.trim();
        if (userRepository.existsByUsernameIgnoreCase(trimmedUsername)) {
            throw new ResourceAlreadyExistsException("This username is already in use. Please choose a different username.");
        }
        Instant now = Instant.now();
        boolean reservedByPending = pendingRegistrations.entrySet().stream()
                .filter(entry -> excludeEmail == null || !entry.getKey().equalsIgnoreCase(excludeEmail))
                .map(entry -> entry.getValue())
                .anyMatch(pending -> now.isBefore(pending.expiresAt)
                        && pending.request.getUsername() != null
                        && pending.request.getUsername().trim().equalsIgnoreCase(trimmedUsername));
        if (reservedByPending) {
            throw new ResourceAlreadyExistsException("This username is already in use. Please choose a different username.");
        }
    }

    private void ensureContactDetailsAvailable(String email, String phoneNumber) {
        boolean emailInUse = userRepository.existsByEmailIgnoreCase(email);
        String normalizedPhone = normalizePhoneNumber(phoneNumber);
        boolean phoneInUse = userRepository.existsByNormalizedPhoneNumber(normalizedPhone);

        if (emailInUse && phoneInUse) {
            throw new ResourceAlreadyExistsException(
                    "This email address and phone number are already linked to profiles. Please use a different email address and phone number.");
        }
        if (emailInUse) {
            throw new ResourceAlreadyExistsException(
                    "This email address is already linked to a profile. Please use a different email address.");
        }
        if (phoneInUse) {
            throw new ResourceAlreadyExistsException(
                    "This phone number is already linked to a profile. Please use a different phone number.");
        }
    }

    private static String normalizePhoneNumber(String phoneNumber) {
        return phoneNumber == null ? "" : phoneNumber.replaceAll("[^0-9]", "");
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
            if (!trimmedUsername.equalsIgnoreCase(user.getUsername())) {
                ensureUsernameAvailable(trimmedUsername, user.getEmail());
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

        String otp = createOtp();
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
            optionalUser = userRepository.findByUsernameIgnoreCase(identifier);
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
        private RegisterRequest request;
        private final String email;
        private String emailOtp;
        private Instant expiresAt;
        private Instant resendAvailableAt;

        private PendingRegistration(RegisterRequest request, String email,
                                    String emailOtp, Instant expiresAt, Instant resendAvailableAt) {
            this.request = request;
            this.email = email;
            this.emailOtp = emailOtp;
            this.expiresAt = expiresAt;
            this.resendAvailableAt = resendAvailableAt;
        }
    }
}
