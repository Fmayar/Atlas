package com.mayar.booking.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class SavedTrip {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    private AppUser user;
    private String name;
    private String destination;
    private Integer estimatedTotal;
    @Column(length = 5000)
    private String planJson;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }
    public Integer getEstimatedTotal() { return estimatedTotal; }
    public void setEstimatedTotal(Integer estimatedTotal) { this.estimatedTotal = estimatedTotal; }
    public String getPlanJson() { return planJson; }
    public void setPlanJson(String planJson) { this.planJson = planJson; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

