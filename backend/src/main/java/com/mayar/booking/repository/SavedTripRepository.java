package com.mayar.booking.repository;

import com.mayar.booking.model.AppUser;
import com.mayar.booking.model.SavedTrip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SavedTripRepository extends JpaRepository<SavedTrip, Long> {
    List<SavedTrip> findTop20ByUserOrderByCreatedAtDesc(AppUser user);
}

