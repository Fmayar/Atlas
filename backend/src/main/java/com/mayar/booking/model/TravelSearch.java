package com.mayar.booking.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class TravelSearch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    private AppUser user;
    @Column(length = 2000)
    private String query;
    @Column(length = 4000)
    private String structuredFiltersJson;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }
    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }
    public String getStructuredFiltersJson() { return structuredFiltersJson; }
    public void setStructuredFiltersJson(String structuredFiltersJson) { this.structuredFiltersJson = structuredFiltersJson; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

