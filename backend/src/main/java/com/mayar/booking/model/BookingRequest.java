package com.mayar.booking.model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
public class BookingRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    private AppUser user;
    private String destination;
    private String status = "MOCK_PENDING";
    private Integer estimatedTotal;
    @Column(length = 5000)
    private String detailsJson;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }
    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getEstimatedTotal() { return estimatedTotal; }
    public void setEstimatedTotal(Integer estimatedTotal) { this.estimatedTotal = estimatedTotal; }
    public String getDetailsJson() { return detailsJson; }
    public void setDetailsJson(String detailsJson) { this.detailsJson = detailsJson; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

