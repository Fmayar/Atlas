# Atlas

Atlas is an AI-powered travel booking MVP built with React, TypeScript, Tailwind CSS, Spring Boot, and a database-ready backend. It starts with clean mock data so you can run it locally first, then later connect OpenAI, Amadeus, Expedia/RapidAPI, Booking.com, payment, maps, weather, visa, and loyalty APIs.

## What This MVP Includes

- Beautiful homepage with the Atlas welcome message.
- AI chat-style travel search using normal English prompts.
- Smart mock AI parser that extracts cities, dates, passengers, cabin class, hotel location, amenities, budget, interests, and travel style.
- Follow-up questions when destination, dates, passengers, or budget are missing.
- Advanced flight filters: from city, to city, dates, one-way/round trip, passengers, cabin, direct-only, and sort by best/cheapest/fastest.
- Advanced hotel filters: destination, check-in/out, guests, rooms, star rating, budget, WiFi, breakfast, parking, shuttle, and pool.
- Mock flight, hotel, and experience inventory.
- AI-ranked package builder that combines flight + hotel + experiences.
- Save trip plan.
- User dashboard with saved trips, recent searches, favorites, and profile sections.
- Booking flow mockup: select flight, select hotel, review trip, traveler details, payment UI, confirmation request.
- Admin dashboard for users, searches, saved trips, and booking requests.
- Loading, empty, success, and error states.
- Mobile responsive startup-style design.

## Tech Stack

- Frontend: React + TypeScript + Tailwind CSS + Vite
- Backend: Spring Boot Java 17
- Database default: H2 in-memory for easiest local run
- Database optional: PostgreSQL with Docker Compose
- AI: mock parser now, OpenAI-ready service boundary later
- Travel APIs: mock now, Amadeus/Expedia/Booking-ready service layer later

## Project Structure

```text
outputs/travel-ai-mvp/
  backend/
    src/main/java/com/mayar/booking/
      controller/
      dto/
      model/
      repository/
      service/
      config/
    src/main/resources/
  frontend/
    src/
      api/
      types/
      App.tsx
      styles.css
  docker-compose.yml
  README.md
```

## Run Locally

Open two terminals.

### 1. Start Backend

```bash
cd outputs/travel-ai-mvp/backend
mvn spring-boot:run
```

Backend runs at:

```text
http://127.0.0.1:8080
```

Demo accounts:

```text
User:  faisal@example.com / password123
Admin: admin@atlas.local / admin123
```

### 2. Start Frontend

```bash
cd outputs/travel-ai-mvp/frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://127.0.0.1:5173
```

## Optional PostgreSQL

Start PostgreSQL:

```bash
cd outputs/travel-ai-mvp
docker compose up -d
```

Run backend with the PostgreSQL profile:

```bash
cd outputs/travel-ai-mvp/backend
SPRING_PROFILES_ACTIVE=postgres mvn spring-boot:run
```

## API Overview

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Travel:

- `POST /api/travel/search`
- `GET /api/travel/recent-searches`
- `GET /api/travel/saved-trips`
- `POST /api/travel/saved-trips`
- `POST /api/travel/booking-requests`

Admin:

- `GET /api/admin/overview`

## How To Make It Smarter Than Traditional Travel Apps

The current MVP is designed so smarter features can be added without rewriting the app:

- Replace `AiTravelPlannerService` with OpenAI structured output parsing.
- Add memory and preferences per user: home airport, passport country, preferred airlines, hotel style, loyalty programs, family needs.
- Add price prediction: track fare history, recommend buy/wait decisions, alert on price drops.
- Add flexible date intelligence: weekend trips, cheapest month, nearby airports, layover comfort.
- Add full itinerary planning: restaurants, tours, prayer times, weather, visa rules, safety notes, local transport.
- Add multi-city trips and group planning.
- Add real provider adapters under the service layer for Amadeus, Expedia/RapidAPI, Booking.com, Duffel, Stripe, maps, weather, and visa APIs.

## Notes

This is still a mock booking MVP. It does not charge cards, issue tickets, reserve rooms, or connect to live travel inventory yet.
