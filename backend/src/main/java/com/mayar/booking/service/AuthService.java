package com.mayar.booking.service;

import com.mayar.booking.dto.AuthDtos;
import com.mayar.booking.model.AppUser;
import com.mayar.booking.model.UserRole;
import com.mayar.booking.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class AuthService {
    private final UserRepository users;

    public AuthService(UserRepository users) {
        this.users = users;
    }

    @PostConstruct
    public void seedUsers() {
        createIfMissing("Admin", "admin@atlas.local", "admin123", UserRole.ADMIN);
        createIfMissing("Faisal", "faisal@example.com", "password123", UserRole.USER);
    }

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        users.findByEmailIgnoreCase(request.email()).ifPresent(existing -> {
            throw new IllegalArgumentException("Email already registered");
        });
        AppUser user = new AppUser();
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase());
        user.setPassword(request.password());
        user.setRole(UserRole.USER);
        users.save(user);
        return authResponse(user);
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        AppUser user = users.findByEmailIgnoreCase(request.email())
                .filter(candidate -> candidate.getPassword().equals(request.password()))
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        return authResponse(user);
    }

    public AppUser requireUser(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Missing bearer token");
        }
        String email = new String(Base64.getDecoder().decode(authorization.substring(7)), StandardCharsets.UTF_8);
        return users.findByEmailIgnoreCase(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    public AuthDtos.UserResponse toResponse(AppUser user) {
        return new AuthDtos.UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getHomeAirport(), user.getPreferredCabin());
    }

    private AuthDtos.AuthResponse authResponse(AppUser user) {
        String token = Base64.getEncoder().encodeToString(user.getEmail().getBytes(StandardCharsets.UTF_8));
        return new AuthDtos.AuthResponse(token, toResponse(user));
    }

    private void createIfMissing(String name, String email, String password, UserRole role) {
        users.findByEmailIgnoreCase(email).orElseGet(() -> {
            AppUser user = new AppUser();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(password);
            user.setRole(role);
            user.setHomeAirport("AUS");
            users.save(user);
            return user;
        });
    }
}
