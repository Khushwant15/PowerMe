package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.LoginRequest;
import com.powerme.powermebackend.dto.LoginResponse;
import com.powerme.powermebackend.dto.RegisterRequest;
import com.powerme.powermebackend.dto.RegisterResponse;
import com.powerme.powermebackend.dto.RegistrationOtpResponse;
import com.powerme.powermebackend.dto.VerifyRegistrationRequest;
import com.powerme.powermebackend.dto.ResendRegistrationOtpRequest;
import com.powerme.powermebackend.dto.ForgotPasswordRequest;
import com.powerme.powermebackend.dto.ResetPasswordRequest;
import com.powerme.powermebackend.dto.OtpDeliveryResponse;
import com.powerme.powermebackend.dto.PasswordResetOtpResponse;
import com.powerme.powermebackend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/test")
    public String test() {
        return "Registration API is working!";
    }

    // ================= REGISTER =================

    @PostMapping("/register")
    public ResponseEntity<RegistrationOtpResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        RegistrationOtpResponse response = userService.register(request);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PostMapping("/register/verify")
    public ResponseEntity<RegisterResponse> verifyRegistration(
            @Valid @RequestBody VerifyRegistrationRequest request) {

        RegisterResponse response = userService.verifyRegistration(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/register/resend")
    public ResponseEntity<RegistrationOtpResponse> resendRegistrationOtp(
            @Valid @RequestBody ResendRegistrationOtpRequest request) {
        return ResponseEntity.ok(userService.resendRegistrationOtp(request.getEmail()));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<PasswordResetOtpResponse> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(userService.requestPasswordReset(request));
    }

    @GetMapping("/otp-delivery/{deliveryId}")
    public ResponseEntity<OtpDeliveryResponse> getOtpDeliveryStatus(@PathVariable String deliveryId) {
        return ResponseEntity.ok(userService.getOtpDeliveryStatus(deliveryId));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(request);
        return ResponseEntity.ok(java.util.Map.of("message", "Password reset successfully"));
    }

    // ================= LOGIN =================

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = userService.login(request);

        return ResponseEntity.ok(response);
    }
}
