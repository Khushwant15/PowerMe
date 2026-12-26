package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.LoginRequest;
import com.powerme.powermebackend.dto.LoginResponse;
import com.powerme.powermebackend.dto.RegisterRequest;
import com.powerme.powermebackend.dto.RegisterResponse;
import com.powerme.powermebackend.dto.RegistrationOtpResponse;
import com.powerme.powermebackend.dto.OtpDeliveryResponse;
import com.powerme.powermebackend.dto.PasswordResetOtpResponse;
import com.powerme.powermebackend.dto.ProfileResponse;
import com.powerme.powermebackend.dto.PowerliftingStatsResponse;
import com.powerme.powermebackend.dto.ForgotPasswordRequest;
import com.powerme.powermebackend.dto.ResetPasswordRequest;
import com.powerme.powermebackend.dto.VerifyRegistrationRequest;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.exception.InvalidCredentialsException;
import com.powerme.powermebackend.exception.ResourceAlreadyExistsException;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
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
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class UserService {

    private static final long REGISTRATION_OTP_TTL_SECONDS = 300;
    private static final long REGISTRATION_OTP_RESEND_SECONDS = 30;
    private static final long PASSWORD_RESET_OTP_TTL_SECONDS = 600;
    private static final long PASSWORD_RESET_RESEND_SECONDS = 30;
    private static final String PASSWORD_RESET_GENERIC_MESSAGE =
            "If an account exists for that email, a reset code will be sent.";
    private static final int OTP_FAILED_ATTEMPTS_LIMIT = 7;
    private static final long OTP_FAILURE_WINDOW_SECONDS = 3600;
    private static final long OTP_LOCKOUT_SECONDS = 3600;
    private static final String REGISTRATION_OTP_PURPOSE = "registration";
    private static final String PASSWORD_RESET_OTP_PURPOSE = "password-reset";
    private static final String LOGIN_ATTEMPT_PURPOSE = "login";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpDeliveryService otpDeliveryService;
    private final PostRepository postRepository;
    private final UserFollowRepository userFollowRepository;
    private final PowerliftingProfileRepository powerliftingProfileRepository;

    private final ConcurrentHashMap<String, PendingRegistration> pendingRegistrations = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ResetOtp> pendingPasswordResets = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Instant> passwordResetResendAvailableAt = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, OtpAttemptState> otpFailureAttempts = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       OtpDeliveryService otpDeliveryService,
                       PostRepository postRepository,
                       UserFollowRepository userFollowRepository,
                       PowerliftingProfileRepository powerliftingProfileRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.otpDeliveryService = otpDeliveryService;
        this.postRepository = postRepository;
        this.userFollowRepository = userFollowRepository;
        this.powerliftingProfileRepository = powerliftingProfileRepository;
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

        ensureOtpNotBlocked(REGISTRATION_OTP_PURPOSE, email);
        ensureContactDetailsAvailable(email, phoneNumber);
        ensureUsernameAvailable(username, email);

        Instant now = Instant.now();
        PendingRegistration pending = pendingRegistrations.get(email);
        if (pending != null && now.isBefore(pending.expiresAt)) {
            ensureResendAllowed(pending.resendAvailableAt);
            String emailOtp = createOtp();
            OtpDeliveryResponse delivery = otpDeliveryService.sendEmailOtp(email, emailOtp);
            Instant sentAt = Instant.now();
            pending.request = request;
            pending.emailOtpHash = passwordEncoder.encode(emailOtp);
            pending.deliveryId = delivery.deliveryId();
            pending.expiresAt = sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS);
            pending.resendAvailableAt = sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS);
            return registrationOtpResponse("A new verification email is being sent", email, phoneNumber, delivery);
        }

        String emailOtp = createOtp();
        OtpDeliveryResponse delivery = otpDeliveryService.sendEmailOtp(email, emailOtp);
        Instant sentAt = Instant.now();
        pendingRegistrations.put(email, new PendingRegistration(
                request,
                email,
                passwordEncoder.encode(emailOtp),
                delivery.deliveryId(),
                sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS),
                sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS)
        ));

        return registrationOtpResponse("Your verification email is being sent", email, phoneNumber, delivery);
    }

    public synchronized RegistrationOtpResponse resendRegistrationOtp(String requestedEmail) {
        String email = requestedEmail.trim().toLowerCase(Locale.ROOT);
        ensureOtpNotBlocked(REGISTRATION_OTP_PURPOSE, email);
        PendingRegistration pending = pendingRegistrations.get(email);
        if (pending == null) {
            throw new InvalidCredentialsException("Your verification session expired. Start registration again.");
        }

        ensureResendAllowed(pending.resendAvailableAt);
        String emailOtp = createOtp();
        OtpDeliveryResponse delivery = otpDeliveryService.sendEmailOtp(email, emailOtp);
        Instant sentAt = Instant.now();
        pending.emailOtpHash = passwordEncoder.encode(emailOtp);
        pending.deliveryId = delivery.deliveryId();
        pending.expiresAt = sentAt.plusSeconds(REGISTRATION_OTP_TTL_SECONDS);
        pending.resendAvailableAt = sentAt.plusSeconds(REGISTRATION_OTP_RESEND_SECONDS);
        return registrationOtpResponse("A new verification email is being sent", email, pending.request.getPhoneNumber(), delivery);
    }

    public synchronized RegisterResponse verifyRegistration(VerifyRegistrationRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        ensureOtpNotBlocked(REGISTRATION_OTP_PURPOSE, email);
        PendingRegistration pending = pendingRegistrations.get(email);

        if (pending == null) {
            throw new InvalidCredentialsException("Your verification session expired. Start registration again.");
        }
        if (!Instant.now().isBefore(pending.expiresAt)) {
            throw new InvalidCredentialsException("Your verification code expired. Request a new code.");
        }
        ensureOtpDeliveryCompleted(pending.deliveryId);

        if (!passwordEncoder.matches(request.getEmailOtp(), pending.emailOtpHash)) {
            Instant blockedUntil = recordFailedOtp(REGISTRATION_OTP_PURPOSE, email);
            if (blockedUntil != null) throwOtpBlocked(blockedUntil);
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
                .countryIso(pending.request.getCountryIso() == null
                        ? null
                        : pending.request.getCountryIso().trim().toUpperCase(Locale.ROOT))
                .dateOfBirth(pending.request.getDateOfBirth())
                .password(passwordEncoder.encode(pending.request.getPassword()))
                .build();

        User savedUser = userRepository.save(user);
        pendingRegistrations.remove(email);
        otpFailureAttempts.remove(otpAttemptKey(REGISTRATION_OTP_PURPOSE, email));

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

    private void ensureOtpNotBlocked(String purpose, String email) {
        ensureAttemptsNotBlocked(purpose, email, "Too many incorrect OTP attempts.");
    }

    private void ensureLoginNotBlocked(String accountKey) {
        ensureAttemptsNotBlocked(LOGIN_ATTEMPT_PURPOSE, accountKey, "Too many failed login attempts.");
    }

    private void ensureAttemptsNotBlocked(String purpose, String identifier, String blockedMessage) {
        String key = otpAttemptKey(purpose, identifier);
        Instant now = Instant.now();
        OtpAttemptState state = otpFailureAttempts.computeIfPresent(key, (ignored, current) -> {
            if (current.blockedUntil() != null) {
                return now.isBefore(current.blockedUntil()) ? current : null;
            }
            Instant cutoff = now.minusSeconds(OTP_FAILURE_WINDOW_SECONDS);
            List<Instant> recentFailures = current.failedAt().stream()
                    .filter(failedAt -> failedAt.isAfter(cutoff))
                    .toList();
            return recentFailures.isEmpty() ? null : new OtpAttemptState(recentFailures, null);
        });
        if (state != null && state.blockedUntil() != null) {
            throwAttemptsBlocked(state.blockedUntil(), blockedMessage);
        }
    }

    private Instant recordFailedOtp(String purpose, String email) {
        return recordFailedAttempt(purpose, email);
    }

    private Instant recordFailedLogin(String accountKey) {
        return recordFailedAttempt(LOGIN_ATTEMPT_PURPOSE, accountKey);
    }

    private Instant recordFailedAttempt(String purpose, String identifier) {
        String key = otpAttemptKey(purpose, identifier);
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(OTP_FAILURE_WINDOW_SECONDS);
        OtpAttemptState updated = otpFailureAttempts.compute(key, (ignored, current) -> {
            if (current != null && current.blockedUntil() != null && now.isBefore(current.blockedUntil())) {
                return current;
            }

            List<Instant> recentFailures = current == null
                    ? new ArrayList<>()
                    : new ArrayList<>(current.failedAt().stream()
                            .filter(failedAt -> failedAt.isAfter(cutoff))
                            .toList());
            recentFailures.add(now);
            if (recentFailures.size() >= OTP_FAILED_ATTEMPTS_LIMIT) {
                return new OtpAttemptState(List.of(), now.plusSeconds(OTP_LOCKOUT_SECONDS));
            }
            return new OtpAttemptState(List.copyOf(recentFailures), null);
        });
        return updated.blockedUntil() != null && now.isBefore(updated.blockedUntil())
                ? updated.blockedUntil()
                : null;
    }

    private String otpAttemptKey(String purpose, String email) {
        return purpose + ":" + email;
    }

    private void throwOtpBlocked(Instant blockedUntil) {
        throwAttemptsBlocked(blockedUntil, "Too many incorrect OTP attempts.");
    }

    private void throwLoginBlocked(Instant blockedUntil) {
        throwAttemptsBlocked(blockedUntil, "Too many failed login attempts.");
    }

    private void throwAttemptsBlocked(Instant blockedUntil, String message) {
        long secondsRemaining = Math.max(1, Duration.between(Instant.now(), blockedUntil).toSeconds() + 1);
        long minutesRemaining = Math.max(1, (secondsRemaining + 59) / 60);
        throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                message + " Try again in " + minutesRemaining + " minutes.");
    }

    private RegistrationOtpResponse registrationOtpResponse(
            String message,
            String email,
            String phoneNumber,
            OtpDeliveryResponse delivery) {
        return new RegistrationOtpResponse(
                message,
                email,
                phoneNumber,
                null,
                null,
                (int) REGISTRATION_OTP_TTL_SECONDS,
                (int) REGISTRATION_OTP_RESEND_SECONDS,
                delivery.deliveryId(),
                delivery.status(),
                delivery.message()
        );
    }

    private void ensureOtpDeliveryCompleted(String deliveryId) {
        String status = otpDeliveryService.deliveryState(deliveryId);
        if ("SENDING".equals(status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The email is still being sent. Wait a moment, then try again.");
        }
        if (!"SENT".equals(status)) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "The email could not be sent. Request a new code and try again.");
        }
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
                .countryIso(user.getCountryIso())
                .dateOfBirth(user.getDateOfBirth())
                .profilePhotoUrl(user.getProfilePhoto() == null
                        ? null
                        : "/api/users/" + user.getId() + "/profile-photo")
                .bio(user.getBio())
                .postCount(postRepository.countByUserId(user.getId()))
                .followersCount(userFollowRepository.countByFollowedId(user.getId()))
                .followingCount(userFollowRepository.countByFollowerId(user.getId()))
                .powerliftingStats(powerliftingProfileRepository.findByUserId(user.getId())
                        .map(profile -> new PowerliftingStatsResponse(
                                profile.getBodyWeightKg(),
                                profile.getSquatPrKg(),
                                profile.getBenchPrKg(),
                                profile.getDeadliftPrKg(),
                                profile.getUpdatedAt(),
                                profile.getCoachingPlan(),
                                profile.isStatsPublic()))
                        .orElse(null))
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
            user.setTokenVersion(user.getTokenVersion() + 1);
        }

        if (profilePhoto != null) {
            user.setProfilePhoto(profilePhoto);
            user.setProfilePhotoType(profilePhotoType);
        }

        userRepository.save(user);
        return getProfile(email);
    }

    public PasswordResetOtpResponse requestPasswordReset(ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        boolean eligibleToSend = isResetRequestAllowed(email);
        String otp = createOtp();
        String otpHash = passwordEncoder.encode(otp);
        Optional<User> user = userRepository.findByEmail(email);
        boolean resendWindowOpen = user.isPresent() && reservePasswordResetRequest(email);
        if (eligibleToSend && resendWindowOpen) {
            OtpDeliveryResponse delivery = otpDeliveryService.sendPasswordResetOtp(email, otp);
            pendingPasswordResets.put(email, new ResetOtp(
                    otpHash,
                    delivery.deliveryId(),
                    Instant.now().plusSeconds(PASSWORD_RESET_OTP_TTL_SECONDS)
            ));
        }
        return new PasswordResetOtpResponse(
                PASSWORD_RESET_GENERIC_MESSAGE,
                (int) PASSWORD_RESET_OTP_TTL_SECONDS,
                (int) PASSWORD_RESET_RESEND_SECONDS
        );
    }

    private boolean isResetRequestAllowed(String email) {
        try {
            ensureOtpNotBlocked(PASSWORD_RESET_OTP_PURPOSE, email);
            return true;
        } catch (ResponseStatusException exception) {
            if (exception.getStatusCode().value() == HttpStatus.TOO_MANY_REQUESTS.value()) {
                return false;
            }
            throw exception;
        }
    }

    private boolean reservePasswordResetRequest(String email) {
        Instant now = Instant.now();
        AtomicReference<Instant> retryAt = new AtomicReference<>();
        passwordResetResendAvailableAt.compute(email, (ignored, availableAt) -> {
            if (availableAt != null && now.isBefore(availableAt)) {
                retryAt.set(availableAt);
                return availableAt;
            }
            return now.plusSeconds(PASSWORD_RESET_RESEND_SECONDS);
        });

        return retryAt.get() == null;
    }

    public OtpDeliveryResponse getOtpDeliveryStatus(String deliveryId) {
        return otpDeliveryService.getDeliveryStatus(deliveryId);
    }

    public void resetPassword(ResetPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        ensureOtpNotBlocked(PASSWORD_RESET_OTP_PURPOSE, email);
        ResetOtp reset = pendingPasswordResets.get(email);

        if (reset == null || !Instant.now().isBefore(reset.expiresAt)) {
            pendingPasswordResets.remove(email);
            Instant blockedUntil = recordFailedOtp(PASSWORD_RESET_OTP_PURPOSE, email);
            if (blockedUntil != null) throwOtpBlocked(blockedUntil);
            throw new InvalidCredentialsException("Invalid or expired password reset code.");
        }
        ensureOtpDeliveryCompleted(reset.deliveryId);
        if (!passwordEncoder.matches(request.getOtp(), reset.otpHash)) {
            Instant blockedUntil = recordFailedOtp(PASSWORD_RESET_OTP_PURPOSE, email);
            if (blockedUntil != null) throwOtpBlocked(blockedUntil);
            throw new InvalidCredentialsException("Invalid or expired password reset code.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("User not found"));
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setTokenVersion(user.getTokenVersion() + 1);
        userRepository.save(user);
        pendingPasswordResets.remove(email);
        otpFailureAttempts.remove(otpAttemptKey(PASSWORD_RESET_OTP_PURPOSE, email));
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

        String accountKey = optionalUser
                .map(user -> user.getEmail().trim().toLowerCase(Locale.ROOT))
                .orElse(identifier.toLowerCase(Locale.ROOT));
        ensureLoginNotBlocked(accountKey);

        if (optionalUser.isEmpty()) {
            rejectLogin(accountKey);
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            rejectLogin(accountKey);
        }

        otpFailureAttempts.remove(otpAttemptKey(LOGIN_ATTEMPT_PURPOSE, accountKey));
        // Generate JWT Token
        String token = jwtService.generateToken(user.getEmail(), user.getTokenVersion());

        return LoginResponse.builder()
                .token(token)
                .type("Bearer")
                .message("Login successful")
                .build();
    }

    private void rejectLogin(String accountKey) {
        Instant blockedUntil = recordFailedLogin(accountKey);
        if (blockedUntil != null) {
            throwLoginBlocked(blockedUntil);
        }
        throw new InvalidCredentialsException("Invalid email or password");
    }

    private static class ResetOtp {
        private final String otpHash;
        private final String deliveryId;
        private final Instant expiresAt;

        private ResetOtp(String otpHash, String deliveryId, Instant expiresAt) {
            this.otpHash = otpHash;
            this.deliveryId = deliveryId;
            this.expiresAt = expiresAt;
        }
    }

    private record OtpAttemptState(List<Instant> failedAt, Instant blockedUntil) {}

    private static class PendingRegistration {
        private RegisterRequest request;
        private final String email;
        private String emailOtpHash;
        private String deliveryId;
        private Instant expiresAt;
        private Instant resendAvailableAt;

        private PendingRegistration(RegisterRequest request, String email,
                                    String emailOtpHash, String deliveryId,
                                    Instant expiresAt, Instant resendAvailableAt) {
            this.request = request;
            this.email = email;
            this.emailOtpHash = emailOtpHash;
            this.deliveryId = deliveryId;
            this.expiresAt = expiresAt;
            this.resendAvailableAt = resendAvailableAt;
        }
    }
}
