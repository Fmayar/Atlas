package com.mayar.booking.dto;

import com.mayar.booking.model.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {
    public record RegisterRequest(@NotBlank String name, @Email String email, @NotBlank String password) {}
    public record LoginRequest(@Email String email, @NotBlank String password) {}
    public record UserResponse(Long id, String name, String email, UserRole role, String homeAirport, String preferredCabin) {}
    public record AuthResponse(String token, UserResponse user) {}
}

