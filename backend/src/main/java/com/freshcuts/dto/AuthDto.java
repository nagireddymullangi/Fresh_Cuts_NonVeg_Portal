package com.freshcuts.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDto {

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        String email,

        @NotBlank(message = "Phone number is required")
        @Size(min = 10, max = 15, message = "Valid 10+ digit phone is required")
        String phone,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 80, message = "Password must be at least 6 characters")
        String password,

        String preferredPincode
    ) {}

    public record LoginRequest(
        @NotBlank(message = "Email or phone is required")
        String identifier,

        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record UserSummary(
        Long id,
        String fullName,
        String email,
        String phone,
        String role,
        String preferredPincode
    ) {}

    public record AuthResponse(
        String token,
        UserSummary user
    ) {}
}
