package com.mayar.booking.service;

import com.mayar.booking.dto.TravelDtos;

import java.util.List;

public interface TravelInventoryProvider {
    List<TravelDtos.FlightResult> flights(TravelDtos.SearchFilters filters);

    List<TravelDtos.HotelResult> hotels(TravelDtos.SearchFilters filters);

    List<TravelDtos.ExperienceResult> experiences(TravelDtos.SearchFilters filters);

    List<TravelDtos.PackagePlan> packages(
            List<TravelDtos.FlightResult> flights,
            List<TravelDtos.HotelResult> hotels,
            List<TravelDtos.ExperienceResult> experiences
    );

    String providerName();

    boolean liveBookingEnabled();
}

