package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.RegisterRequest;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.exception.ResourceAlreadyExistsException;
import com.powerme.powermebackend.repository.PostRepository;
import com.powerme.powermebackend.repository.PowerliftingProfileRepository;
import com.powerme.powermebackend.repository.UserFollowRepository;
import com.powerme.powermebackend.repository.UserRepository;
import com.powerme.powermebackend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private OtpDeliveryService otpDeliveryService;

    @Mock
    private PostRepository postRepository;

    @Mock
    private UserFollowRepository userFollowRepository;

    @Mock
    private PowerliftingProfileRepository powerliftingProfileRepository;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(
                userRepository,
                passwordEncoder,
                jwtService,
                otpDeliveryService,
                postRepository,
                userFollowRepository,
                powerliftingProfileRepository
        );
    }

    private RegisterRequest buildRequest(String username, String email, String phone) {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Test User");
        req.setUsername(username);
        req.setEmail(email);
        req.setPhoneNumber(phone);
        req.setDateOfBirth(LocalDate.of(2000, 1, 15));
        req.setPassword("strongpassword123");
        return req;
    }

    @Test
    void registerRejectsExistingUsernameIgnoringCaseAndWhitespace() {
        when(userRepository.existsByEmailIgnoreCase("second@example.com")).thenReturn(false);
        when(userRepository.existsByNormalizedPhoneNumber("919876543211")).thenReturn(false);
        when(userRepository.existsByUsernameIgnoreCase("Alex")).thenReturn(true);

        RegisterRequest request = buildRequest("  Alex  ", "second@example.com", "+919876543211");

        assertThrows(ResourceAlreadyExistsException.class, () -> userService.register(request));
    }

    @Test
    void registerRejectsUsernameHeldByAnotherPendingRegistration() {
        when(userRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(userRepository.existsByNormalizedPhoneNumber(anyString())).thenReturn(false);
        when(userRepository.existsByUsernameIgnoreCase(anyString())).thenReturn(false);
        doNothing().when(otpDeliveryService).sendEmailOtp(anyString(), anyString());

        userService.register(buildRequest("IronLifter", "first@example.com", "+919876543210"));

        assertThrows(
                ResourceAlreadyExistsException.class,
                () -> userService.register(buildRequest("ironlifter", "second@example.com", "+919876543211"))
        );
    }

    @Test
    void updateProfileRejectsUsernameAlreadyTakenIgnoringCase() {
        User currentUser = User.builder()
                .id(1L)
                .fullName("Second User")
                .username("second_user")
                .email("second@example.com")
                .password("hashed")
                .build();

        when(userRepository.findByEmail("second@example.com")).thenReturn(Optional.of(currentUser));
        when(userRepository.existsByUsernameIgnoreCase("IronLifter")).thenReturn(true);

        assertThrows(
                ResourceAlreadyExistsException.class,
                () -> userService.updateProfile("second@example.com", "  IronLifter ", null, null, null, null, null)
        );
    }
}
