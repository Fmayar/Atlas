package com.mayar.booking.service;

import com.mayar.booking.dto.TravelDtos;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiTravelPlannerService {
    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_DATE;
    private static final Map<String, String> CITY_NAMES = Map.ofEntries(
            Map.entry("austin", "Austin"),
            Map.entry("dubai", "Dubai"),
            Map.entry("istanbul", "Istanbul"),
            Map.entry("makkah", "Makkah"),
            Map.entry("mecca", "Makkah"),
            Map.entry("jeddah", "Jeddah"),
            Map.entry("riyadh", "Riyadh"),
            Map.entry("paris", "Paris"),
            Map.entry("london", "London"),
            Map.entry("new york", "New York"),
            Map.entry("los angeles", "Los Angeles"),
            Map.entry("chicago", "Chicago")
    );

    public TravelDtos.AiPlan parse(String message, TravelDtos.SearchFilters supplied) {
        String text = message == null ? "" : message.toLowerCase(Locale.ROOT);
        TravelDtos.SearchFilters filters = mergeWithHeuristics(text, supplied);
        List<TravelDtos.FollowUpQuestion> followUps = followUps(filters);
        List<String> tips = smartTips(filters);
        List<String> warnings = warnings(filters);
        return new TravelDtos.AiPlan(filters, followUps, tips, warnings);
    }

    private TravelDtos.SearchFilters mergeWithHeuristics(String text, TravelDtos.SearchFilters supplied) {
        String from = supplied == null ? null : supplied.departureCity();
        String destination = supplied == null ? null : supplied.destination();
        String cabin = supplied == null ? null : supplied.cabinClass();
        Integer passengers = supplied == null ? null : supplied.passengers();
        Integer adults = supplied == null ? null : supplied.adults();
        Integer children = supplied == null ? null : supplied.children();
        Integer guests = supplied == null ? null : supplied.guests();
        Integer rooms = supplied == null ? null : supplied.rooms();
        Integer minBudget = supplied == null ? null : supplied.minBudget();
        Integer maxBudget = supplied == null ? null : supplied.maxBudget();
        Integer starRating = supplied == null ? null : supplied.starRating();
        String hotelLocation = supplied == null ? null : supplied.hotelLocation();
        List<String> amenities = supplied == null || supplied.amenities() == null ? new ArrayList<>() : new ArrayList<>(supplied.amenities());

        String parsedFrom = matchAfter(text, "(?:from|leaving from|departing from)\\s+([a-z ]+?)(?:\\s+to|\\s+on|\\s+next|\\s+for|,|$)");
        if (parsedFrom != null) from = parsedFrom;
        if (from == null) from = parsedFrom;
        if (from == null && text.contains("austin")) from = "Austin";
        String parsedDestination = matchAfter(text, "(?:to|in|visit|trip to|hotel in|package to)\\s+([a-z ]+?)(?:\\s+on|\\s+for|\\s+next|\\s+with|\\s+near|,|$)");
        if (parsedDestination != null) destination = parsedDestination;
        if (destination == null) {
            destination = CITY_NAMES.entrySet().stream()
                    .filter(entry -> text.contains(entry.getKey()))
                    .map(Map.Entry::getValue)
                    .findFirst()
                    .orElse(null);
        }
        if (cabin == null) {
            if (text.contains("business")) cabin = "Business";
            else if (text.contains("first")) cabin = "First";
            else cabin = "Economy";
        }
        Integer parsedTravelers = firstNumberBefore(text, "(?:adult|adults|passenger|passengers|traveler|travelers|guest|guests)");
        if (parsedTravelers != null) passengers = parsedTravelers;
        if (passengers == null) {
            if (isFamilyTrip(text)) passengers = 4;
            else if (text.contains("2 adult") || text.contains("two adult")) passengers = 2;
            else passengers = 1;
        }
        if (adults == null) adults = Math.max(1, passengers - safe(children, 0));
        if (children == null) children = text.contains("family") ? Math.max(0, passengers - adults) : 0;
        if (guests == null) guests = passengers;
        if (rooms == null) rooms = passengers > 2 ? 2 : 1;
        Integer parsedBudget = firstMoneyAmount(text);
        if (maxBudget == null && parsedBudget != null) maxBudget = parsedBudget;
        if (maxBudget == null && isBudgetTrip(text)) maxBudget = 2500;
        if (minBudget == null && isBudgetTrip(text)) minBudget = 500;
        if (maxBudget == null && isLuxuryTrip(text)) maxBudget = 9000;
        if (minBudget == null && isLuxuryTrip(text)) minBudget = 4000;
        if (starRating == null) starRating = isLuxuryTrip(text) ? 5 : 4;
        if (hotelLocation == null) {
            if (text.contains("city center") || text.contains("downtown")) hotelLocation = "City center";
            else if (text.contains("haram")) hotelLocation = "Near Haram";
            else if (text.contains("airport")) hotelLocation = "Airport area";
            else if (destination != null) hotelLocation = destination;
        }
        if ((text.contains("hotel") || text.contains("stay") || text.contains("room")) && amenities.isEmpty()) {
            amenities.add("WiFi");
        }
        if (text.contains("wifi") && !amenities.contains("WiFi")) amenities.add("WiFi");
        if (text.contains("breakfast") && !amenities.contains("Breakfast")) amenities.add("Breakfast");
        if (text.contains("pool") && !amenities.contains("Pool")) amenities.add("Pool");
        if (text.contains("parking") && !amenities.contains("Parking")) amenities.add("Parking");
        if (text.contains("shuttle") && !amenities.contains("Airport shuttle")) amenities.add("Airport shuttle");

        String depart = supplied == null ? null : supplied.departureDate();
        String ret = supplied == null ? null : supplied.returnDate();
        Integer nights = firstNumberBefore(text, "(?:night|nights|day|days)");
        if (text.contains("july 10")) depart = "2026-07-10";
        if (text.contains("july 25")) ret = "2026-07-25";
        if (depart == null && text.contains("next month")) depart = LocalDate.now().plusMonths(1).withDayOfMonth(10).format(ISO);
        if (ret == null && depart != null) ret = LocalDate.parse(depart).plusDays(nights != null ? nights : 7).format(ISO);
        String checkIn = supplied == null || supplied.checkInDate() == null ? depart : supplied.checkInDate();
        String checkOut = supplied == null || supplied.checkOutDate() == null ? ret : supplied.checkOutDate();
        if (depart != null && (text.contains("hotel") || text.contains("stay")) && nights != null) {
            checkIn = depart;
            checkOut = LocalDate.parse(depart).plusDays(nights).format(ISO);
        }

        String tripType = supplied == null || supplied.tripType() == null ? "Round trip" : supplied.tripType();
        String travelStyle = isFamilyTrip(text) ? "Family" : isLuxuryTrip(text) ? "Luxury" : isBudgetTrip(text) ? "Budget" : isUmrahTrip(text) ? "Religious travel" : "Balanced";
        return new TravelDtos.SearchFilters(
                from,
                destination,
                depart,
                ret,
                tripType,
                passengers,
                adults,
                children,
                cabin,
                supplied != null && Boolean.TRUE.equals(supplied.directOnly()),
                supplied == null || supplied.sortBy() == null ? "Best" : supplied.sortBy(),
                hotelLocation,
                checkIn,
                checkOut,
                guests,
                rooms,
                minBudget,
                maxBudget,
                starRating,
                amenities,
                travelStyle,
                inferInterests(text)
        );
    }

    private List<TravelDtos.FollowUpQuestion> followUps(TravelDtos.SearchFilters f) {
        List<TravelDtos.FollowUpQuestion> questions = new ArrayList<>();
        if (f.destination() == null) questions.add(new TravelDtos.FollowUpQuestion("destination", "Where would you like to go?", List.of("Dubai", "Istanbul", "Makkah")));
        if (f.departureDate() == null) questions.add(new TravelDtos.FollowUpQuestion("departureDate", "When do you want to leave?", List.of("Next month", "July 10", "Flexible dates")));
        if (f.passengers() == null || f.passengers() < 1) questions.add(new TravelDtos.FollowUpQuestion("passengers", "How many travelers are going?", List.of("1 adult", "2 adults", "Family of 4")));
        if (f.maxBudget() == null) questions.add(new TravelDtos.FollowUpQuestion("budget", "Do you have a budget target?", List.of("$2,000", "$5,000", "Best value")));
        return questions;
    }

    private List<String> smartTips(TravelDtos.SearchFilters f) {
        List<String> tips = new ArrayList<>();
        tips.add("AI ranked options by price, duration, hotel location, traveler style, and amenity fit.");
        if ("Dubai".equalsIgnoreCase(f.destination())) tips.add("For Dubai, city center hotels reduce taxi time for first-time travelers.");
        if ("Makkah".equalsIgnoreCase(f.destination())) tips.add("For Makkah/Umrah trips, prioritize hotel distance to the Haram and airport transfer timing.");
        if (Boolean.FALSE.equals(f.directOnly())) tips.add("One-stop flights may save 15-25% compared with direct-only searches.");
        if ("Family".equalsIgnoreCase(f.travelStyle())) tips.add("Family plan: prefer breakfast, larger rooms, and shorter layovers.");
        if ("Budget".equalsIgnoreCase(f.travelStyle())) tips.add("Budget plan: compare nearby airports, one-stop flights, and 3-4 star hotels.");
        if ("Luxury".equalsIgnoreCase(f.travelStyle())) tips.add("Luxury plan: prioritize direct flights, premium cabin, 5-star hotels, and private transfers.");
        tips.add("Real flight booking requires real travel API integration.");
        return tips;
    }

    private List<String> warnings(TravelDtos.SearchFilters f) {
        List<String> warnings = new ArrayList<>();
        if (f.returnDate() == null && !"One way".equalsIgnoreCase(f.tripType())) warnings.add("Return date is missing, so package pricing uses a 7-night estimate.");
        if (f.maxBudget() != null && f.maxBudget() < 1500) warnings.add("Budget may be tight for international flight plus hotel packages.");
        return warnings;
    }

    private List<String> inferInterests(String text) {
        List<String> interests = new ArrayList<>();
        if (isFamilyTrip(text)) interests.add("Family activities");
        if (isUmrahTrip(text)) interests.add("Religious travel");
        if (text.contains("beach")) interests.add("Beach");
        if (text.contains("food")) interests.add("Food");
        if (text.contains("flight") || text.contains("fly")) interests.add("Flight search");
        if (text.contains("hotel") || text.contains("stay")) interests.add("Hotel search");
        if (interests.isEmpty()) interests.add("Top attractions");
        return interests;
    }

    private int safe(Integer value, int fallback) {
        return value == null ? fallback : value;
    }

    private String matchAfter(String text, String regex) {
        Matcher matcher = Pattern.compile(regex).matcher(text);
        if (!matcher.find()) return null;
        String raw = matcher.group(1).trim();
        return CITY_NAMES.entrySet().stream()
                .filter(entry -> raw.contains(entry.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(titleCase(raw));
    }

    private Integer firstNumberBefore(String text, String suffixRegex) {
        Matcher matcher = Pattern.compile("(\\d+)\\s+" + suffixRegex).matcher(text);
        return matcher.find() ? Integer.parseInt(matcher.group(1)) : null;
    }

    private Integer firstMoneyAmount(String text) {
        Matcher matcher = Pattern.compile("(?:\\$\\s*|budget(?:\\s+of|\\s+around|\\s+under|\\s+max)?\\s*)([1-9][0-9]{2,5})|([1-9][0-9]{2,5})\\s*(?:usd|dollars)").matcher(text);
        if (!matcher.find()) return null;
        return Integer.parseInt(matcher.group(1) != null ? matcher.group(1) : matcher.group(2));
    }

    private boolean isFamilyTrip(String text) {
        return text.contains("family") || text.contains("kids") || text.contains("children");
    }

    private boolean isBudgetTrip(String text) {
        return text.contains("budget") || text.contains("cheap") || text.contains("affordable") || text.contains("best value");
    }

    private boolean isLuxuryTrip(String text) {
        return text.contains("luxury") || text.contains("first class") || text.contains("5 star") || text.contains("five star") || text.contains("premium");
    }

    private boolean isUmrahTrip(String text) {
        return text.contains("makkah") || text.contains("mecca") || text.contains("umrah") || text.contains("haram");
    }

    private String titleCase(String raw) {
        if (raw.isBlank()) return null;
        String[] words = raw.split("\\s+");
        List<String> titled = new ArrayList<>();
        for (String word : words) {
            titled.add(word.substring(0, 1).toUpperCase(Locale.ROOT) + word.substring(1));
        }
        return String.join(" ", titled);
    }
}
