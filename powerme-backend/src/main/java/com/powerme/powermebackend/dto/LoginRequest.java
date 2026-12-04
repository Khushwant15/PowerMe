package com.powerme.powermebackend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    private String identifier;

    // Kept for compatibility with existing clients.
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
}