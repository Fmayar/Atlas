package com.mayar.booking.repository;

import com.mayar.booking.model.AppUser;
import com.mayar.booking.model.TravelSearch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TravelSearchRepository extends JpaRepository<TravelSearch, Long> {
    List<TravelSearch> findTop20ByUserOrderByCreatedAtDesc(AppUser user);
}

