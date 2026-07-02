package com.mayar.booking.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mayar.booking.dto.TravelDtos;
import com.mayar.booking.model.AppUser;
import com.mayar.booking.model.BookingRequest;
import com.mayar.booking.model.SavedTrip;
import com.mayar.booking.model.TravelSearch;
import com.mayar.booking.repository.BookingRequestRepository;
import com.mayar.booking.repository.SavedTripRepository;
import com.mayar.booking.repository.TravelSearchRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TravelService {
    private final AiTravelPlannerService ai;
    private final TravelInventoryProvider inventory;
    private final TravelSearchRepository searches;
    private final SavedTripRepository savedTrips;
    private final BookingRequestRepository bookingRequests;
    private final ObjectMapper mapper = new ObjectMapper();

    public TravelService(AiTravelPlannerService ai, TravelInventoryProvider inventory, TravelSearchRepository searches, SavedTripRepository savedTrips, BookingRequestRepository bookingRequests) {
        this.ai = ai;
        this.inventory = inventory;
        this.searches = searches;
        this.savedTrips = savedTrips;
        this.bookingRequests = bookingRequests;
    }

    public TravelDtos.SearchResponse search(AppUser user, TravelDtos.TravelRequest request) {
        TravelDtos.AiPlan plan = ai.parse(request.message(), request.filters());
        List<TravelDtos.FlightResult> flights = inventory.flights(plan.filters());
        List<TravelDtos.HotelResult> hotels = inventory.hotels(plan.filters());
        List<TravelDtos.ExperienceResult> experiences = inventory.experiences(plan.filters());
        List<TravelDtos.PackagePlan> packages = inventory.packages(flights, hotels, experiences);

        TravelSearch search = new TravelSearch();
        search.setUser(user);
        search.setQuery(request.message());
        search.setStructuredFiltersJson(toJson(plan));
        searches.save(search);

        return new TravelDtos.SearchResponse(search.getId(), plan, flights, hotels, experiences, packages);
    }

    public SavedTrip saveTrip(AppUser user, TravelDtos.SaveTripRequest request) {
        SavedTrip trip = new SavedTrip();
        trip.setUser(user);
        trip.setName(request.name());
        trip.setDestination(request.destination());
        trip.setEstimatedTotal(request.estimatedTotal());
        trip.setPlanJson(request.planJson());
        return savedTrips.save(trip);
    }

    public BookingRequest createBookingRequest(AppUser user, TravelDtos.BookingRequestDto request) {
        BookingRequest booking = new BookingRequest();
        booking.setUser(user);
        booking.setDestination(request.destination());
        booking.setEstimatedTotal(request.estimatedTotal());
        booking.setDetailsJson(request.detailsJson());
        return bookingRequests.save(booking);
    }

    public List<TravelSearch> recentSearches(AppUser user) {
        return searches.findTop20ByUserOrderByCreatedAtDesc(user);
    }

    public List<SavedTrip> savedTrips(AppUser user) {
        return savedTrips.findTop20ByUserOrderByCreatedAtDesc(user);
    }

    private String toJson(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }
}
