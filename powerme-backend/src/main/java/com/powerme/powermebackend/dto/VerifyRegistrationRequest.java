package com.powerme.powermebackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class VerifyRegistrationRequest {
    @Email
    @NotBlank
    private String email;

    @NotBlank
    @Pattern(regexp = "[0-9]{6}", message = "Email OTP must be 6 digits")
    private String emailOtp;

}
