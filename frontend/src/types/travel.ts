export type SearchFilters = {
  departureCity?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  tripType?: string;
  passengers?: number;
  adults?: number;
  children?: number;
  cabinClass?: string;
  directOnly?: boolean;
  sortBy?: string;
  hotelLocation?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guests?: number;
  rooms?: number;
  minBudget?: number;
  maxBudget?: number;
  starRating?: number;
  amenities?: string[];
  travelStyle?: string;
  interests?: string[];
};

export type FlightResult = {
  id: string;
  airline: string;
  flightNumber: string;
  fromCity: string;
  toCity: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: number;
  cabinClass: string;
  price: number;
  aiScore: number;
  highlights: string[];
};

export type HotelResult = {
  id: string;
  name: string;
  location: string;
  nightlyRate: number;
  rating: number;
  stars: number;
  amenities: string[];
  aiScore: number;
  highlights: string[];
};

export type ExperienceResult = {
  id: string;
  title: string;
  category: string;
  price: number;
  duration: string;
  tags: string[];
};

export type PackagePlan = {
  id: string;
  title: string;
  flight: FlightResult;
  hotel: HotelResult;
  experiences: ExperienceResult[];
  estimatedTotal: number;
  aiScore: number;
  reasons: string[];
};

export type SearchResponse = {
  searchId: number;
  aiPlan: {
    filters: SearchFilters;
    followUps: { field: string; question: string; suggestions: string[] }[];
    smartTips: string[];
    warnings: string[];
  };
  flights: FlightResult[];
  hotels: HotelResult[];
  experiences: ExperienceResult[];
  packages: PackagePlan[];
};
