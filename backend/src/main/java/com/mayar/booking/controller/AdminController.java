package com.mayar.booking.controller;

import com.mayar.booking.model.UserRole;
import com.mayar.booking.repository.BookingRequestRepository;
import com.mayar.booking.repository.SavedTripRepository;
import com.mayar.booking.repository.TravelSearchRepository;
import com.mayar.booking.repository.UserRepository;
import com.mayar.booking.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AuthService auth;
    private final UserRepository users;
    private final TravelSearchRepository searches;
    private final SavedTripRepository savedTrips;
    private final BookingRequestRepository bookings;

    public AdminController(AuthService auth, UserRepository users, TravelSearchRepository searches, SavedTripRepository savedTrips, BookingRequestRepository bookings) {
        this.auth = auth;
        this.users = users;
        this.searches = searches;
        this.savedTrips = savedTrips;
        this.bookings = bookings;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(@RequestHeader("Authorization") String authorization) {
        requireAdmin(authorization);
        return Map.of(
                "users", users.findAll(),
                "searches", searches.findAll(),
                "savedTrips", savedTrips.findAll(),
                "bookingRequests", bookings.findAll(),
                "metrics", Map.of(
                        "totalUsers", users.count(),
                        "totalSearches", searches.count(),
                        "totalSavedTrips", savedTrips.count(),
                        "totalBookingRequests", bookings.count()
                )
        );
    }

    private void requireAdmin(String authorization) {
        if (auth.requireUser(authorization).getRole() != UserRole.ADMIN) {
            throw new IllegalArgumentException("Admin access required");
        }
    }
}

