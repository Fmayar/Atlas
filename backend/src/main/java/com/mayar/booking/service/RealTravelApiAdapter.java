package com.mayar.booking.service;

import com.mayar.booking.dto.TravelDtos;

import java.util.List;

/**
 * Placeholder adapter for future live inventory providers such as Amadeus,
 * Skyscanner, Expedia, or Duffel. It is intentionally not a Spring bean yet:
 * mock data remains the only active inventory source in this MVP.
 */
public class RealTravelApiAdapter implements TravelInventoryProvider {
    @Override
    public List<TravelDtos.FlightResult> flights(TravelDtos.SearchFilters filters) {
        throw new UnsupportedOperationException("Real flight booking requires real travel API integration.");
    }

    @Override
    public List<TravelDtos.HotelResult> hotels(TravelDtos.SearchFilters filters) {
        throw new UnsupportedOperationException("Real hotel booking requires real travel API integration.");
    }

    @Override
    public List<TravelDtos.ExperienceResult> experiences(TravelDtos.SearchFilters filters) {
        throw new UnsupportedOperationException("Real experiences require real travel API integration.");
    }

    @Override
    public List<TravelDtos.PackagePlan> packages(List<TravelDtos.FlightResult> flights, List<TravelDtos.HotelResult> hotels, List<TravelDtos.ExperienceResult> experiences) {
        throw new UnsupportedOperationException("Real package booking requires real travel API integration.");
    }

    @Override
    public String providerName() {
        return "future-live-travel-api";
    }

    @Override
    public boolean liveBookingEnabled() {
        return false;
    }
}

