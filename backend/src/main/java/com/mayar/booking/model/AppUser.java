package com.mayar.booking.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(unique = true, nullable = false)
    private String email;
    private String password;
    @Enumerated(EnumType.STRING)
    private UserRole role = UserRole.USER;
    private String homeAirport;
    private String preferredCabin = "Economy";
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }
    public String getHomeAirport() { return homeAirport; }
    public void setHomeAirport(String homeAirport) { this.homeAirport = homeAirport; }
    public String getPreferredCabin() { return preferredCabin; }
    public void setPreferredCabin(String preferredCabin) { this.preferredCabin = preferredCabin; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

