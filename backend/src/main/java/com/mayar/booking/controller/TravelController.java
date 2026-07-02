package com.mayar.booking.controller;

import com.mayar.booking.dto.TravelDtos;
import com.mayar.booking.model.BookingRequest;
import com.mayar.booking.model.SavedTrip;
import com.mayar.booking.model.TravelSearch;
import com.mayar.booking.service.AuthService;
import com.mayar.booking.service.TravelService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/travel")
public class TravelController {
    private final AuthService auth;
    private final TravelService travel;

    public TravelController(AuthService auth, TravelService travel) {
        this.auth = auth;
        this.travel = travel;
    }

    @PostMapping("/search")
    public TravelDtos.SearchResponse search(@RequestHeader("Authorization") String authorization, @RequestBody TravelDtos.TravelRequest request) {
        return travel.search(auth.requireUser(authorization), request);
    }

    @GetMapping("/recent-searches")
    public List<TravelSearch> recentSearches(@RequestHeader("Authorization") String authorization) {
        return travel.recentSearches(auth.requireUser(authorization));
    }

    @GetMapping("/saved-trips")
    public List<SavedTrip> savedTrips(@RequestHeader("Authorization") String authorization) {
        return travel.savedTrips(auth.requireUser(authorization));
    }

    @PostMapping("/saved-trips")
    public SavedTrip saveTrip(@RequestHeader("Authorization") String authorization, @RequestBody TravelDtos.SaveTripRequest request) {
        return travel.saveTrip(auth.requireUser(authorization), request);
    }

    @PostMapping("/booking-requests")
    public BookingRequest createBooking(@RequestHeader("Authorization") String authorization, @RequestBody TravelDtos.BookingRequestDto request) {
        return travel.createBookingRequest(auth.requireUser(authorization), request);
    }
}

