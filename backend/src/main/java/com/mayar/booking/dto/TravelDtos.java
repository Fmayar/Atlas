package com.mayar.booking.dto;

import java.util.List;

public class TravelDtos {
    public record TravelRequest(String message, SearchFilters filters) {}

    public record SearchFilters(
            String departureCity,
            String destination,
            String departureDate,
            String returnDate,
            String tripType,
            Integer passengers,
            Integer adults,
            Integer children,
            String cabinClass,
            Boolean directOnly,
            String sortBy,
            String hotelLocation,
            String checkInDate,
            String checkOutDate,
            Integer guests,
            Integer rooms,
            Integer minBudget,
            Integer maxBudget,
            Integer starRating,
            List<String> amenities,
            String travelStyle,
            List<String> interests
    ) {}

    public record FollowUpQuestion(String field, String question, List<String> suggestions) {}

    public record AiPlan(
            SearchFilters filters,
            List<FollowUpQuestion> followUps,
            List<String> smartTips,
            List<String> warnings
    ) {}

    public record FlightResult(
            String id,
            String airline,
            String flightNumber,
            String fromCity,
            String toCity,
            String departTime,
            String arriveTime,
            String duration,
            Integer stops,
            String cabinClass,
            Integer price,
            Integer aiScore,
            List<String> highlights
    ) {}

    public record HotelResult(
            String id,
            String name,
            String location,
            Integer nightlyRate,
            Double rating,
            Integer stars,
            List<String> amenities,
            Integer aiScore,
            List<String> highlights
    ) {}

    public record ExperienceResult(
            String id,
            String title,
            String category,
            Integer price,
            String duration,
            List<String> tags
    ) {}

    public record PackagePlan(
            String id,
            String title,
            FlightResult flight,
            HotelResult hotel,
            List<ExperienceResult> experiences,
            Integer estimatedTotal,
            Integer aiScore,
            List<String> reasons
    ) {}

    public record SearchResponse(
            Long searchId,
            AiPlan aiPlan,
            List<FlightResult> flights,
            List<HotelResult> hotels,
            List<ExperienceResult> experiences,
            List<PackagePlan> packages
    ) {}

    public record SaveTripRequest(String name, String destination, Integer estimatedTotal, String planJson) {}
    public record BookingRequestDto(String destination, Integer estimatedTotal, String travelerName, String email, String detailsJson) {}
}

