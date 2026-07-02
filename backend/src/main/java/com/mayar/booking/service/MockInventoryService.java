package com.mayar.booking.service;

import com.mayar.booking.dto.TravelDtos;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class MockInventoryService implements TravelInventoryProvider {
    @Override
    public List<TravelDtos.FlightResult> flights(TravelDtos.SearchFilters filters) {
        String from = value(filters.departureCity(), "Austin");
        String to = value(filters.destination(), "Dubai");
        String cabin = value(filters.cabinClass(), "Economy");
        List<TravelDtos.FlightResult> flights = List.of(
                new TravelDtos.FlightResult("fl-101", "Atlas Demo Air", "MY 710", from, to, "10:25 AM", "8:15 AM +1", "14h 50m", 0, cabin, 1285, 94, List.of("Demo result", "Best overall", "Flexible ticket")),
                new TravelDtos.FlightResult("fl-202", "Qatar Airways Mock", "QR 732", from, to, "6:40 PM", "7:35 PM +1", "16h 55m", 1, cabin, 980, 91, List.of("Demo result", "Cheapest", "Good family timing")),
                new TravelDtos.FlightResult("fl-303", "Turkish Airlines Mock", "TK 190", from, to, "1:10 PM", "10:45 PM +1", "19h 35m", 1, cabin, 870, 86, List.of("Demo result", "Lowest price", "Good baggage policy")),
                new TravelDtos.FlightResult("fl-404", "Emirates Mock", "EK 212", from, to, "8:30 PM", "11:40 PM +1", "15h 10m", 0, cabin, 1460, 93, List.of("Demo result", "Direct option", "Premium experience"))
        );
        if (Boolean.TRUE.equals(filters.directOnly())) {
            flights = flights.stream().filter(f -> f.stops() == 0).toList();
        }
        String sortBy = value(filters.sortBy(), "Best").toLowerCase();
        if ("cheapest".equals(sortBy)) {
            return flights.stream().sorted(Comparator.comparing(TravelDtos.FlightResult::price)).toList();
        }
        if ("fastest".equals(sortBy)) {
            return flights.stream().sorted(Comparator.comparing(TravelDtos.FlightResult::stops).thenComparing(TravelDtos.FlightResult::duration)).toList();
        }
        return flights.stream().sorted(Comparator.comparing(TravelDtos.FlightResult::aiScore).reversed()).toList();
    }

    @Override
    public List<TravelDtos.HotelResult> hotels(TravelDtos.SearchFilters filters) {
        String location = value(filters.hotelLocation(), value(filters.destination(), "City center"));
        List<TravelDtos.HotelResult> hotels = List.of(
                new TravelDtos.HotelResult("ht-101", "Atlas Grand City Hotel", location, 188, 4.7, 4, List.of("WiFi", "Breakfast", "Pool", "Airport shuttle"), 95, List.of("Best AI match", "Great for families", "Walkable area")),
                new TravelDtos.HotelResult("ht-202", "Central Vista Suites", location, 236, 4.8, 5, List.of("WiFi", "Breakfast", "Parking", "Spa"), 92, List.of("Luxury value", "Large rooms", "High guest rating")),
                new TravelDtos.HotelResult("ht-303", "Budget Smart Stay", location, 119, 4.2, 3, List.of("WiFi", "Parking"), 84, List.of("Budget pick", "Simple rooms", "Good transit access")),
                new TravelDtos.HotelResult("ht-404", "Airport Express Hotel", "Airport area", 142, 4.3, 4, List.of("WiFi", "Airport shuttle", "Breakfast"), 81, List.of("Best for early flights", "Free shuttle", "Fast check-in"))
        );
        return hotels.stream()
                .filter(h -> filters.starRating() == null || h.stars() >= filters.starRating())
                .filter(h -> filters.maxBudget() == null || h.nightlyRate() <= Math.max(filters.maxBudget(), 300))
                .sorted(Comparator.comparing(TravelDtos.HotelResult::aiScore).reversed())
                .toList();
    }

    @Override
    public List<TravelDtos.ExperienceResult> experiences(TravelDtos.SearchFilters filters) {
        String destination = value(filters.destination(), "Destination");
        return List.of(
                new TravelDtos.ExperienceResult("ex-101", destination + " private arrival transfer", "Transport", 55, "45 min", List.of("Airport", "Family friendly")),
                new TravelDtos.ExperienceResult("ex-202", destination + " highlights tour", "Activities", 85, "4 hours", List.of("Top attractions", "Guided")),
                new TravelDtos.ExperienceResult("ex-303", "Local food and culture walk", "Food", 65, "3 hours", List.of("Food", "Culture"))
        );
    }

    @Override
    public List<TravelDtos.PackagePlan> packages(List<TravelDtos.FlightResult> flights, List<TravelDtos.HotelResult> hotels, List<TravelDtos.ExperienceResult> experiences) {
        if (flights.isEmpty() || hotels.isEmpty()) return List.of();
        TravelDtos.FlightResult bestFlight = flights.get(0);
        TravelDtos.HotelResult bestHotel = hotels.get(0);
        TravelDtos.HotelResult valueHotel = hotels.stream().min(Comparator.comparing(TravelDtos.HotelResult::nightlyRate)).orElse(bestHotel);
        return List.of(
                new TravelDtos.PackagePlan("pkg-101", "AI recommended package", bestFlight, bestHotel, experiences.subList(0, Math.min(2, experiences.size())), bestFlight.price() + bestHotel.nightlyRate() * 7, 96, List.of("Best balance of price, time, location, and traveler fit", "Includes arrival transfer suggestion")),
                new TravelDtos.PackagePlan("pkg-202", "Best value package", flights.stream().min(Comparator.comparing(TravelDtos.FlightResult::price)).orElse(bestFlight), valueHotel, experiences.subList(0, 1), flights.stream().min(Comparator.comparing(TravelDtos.FlightResult::price)).orElse(bestFlight).price() + valueHotel.nightlyRate() * 7, 90, List.of("Lowest estimated total", "Keeps hotel near key areas"))
        );
    }

    @Override
    public String providerName() {
        return "mock-demo-inventory";
    }

    @Override
    public boolean liveBookingEnabled() {
        return false;
    }

    private String value(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
