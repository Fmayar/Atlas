import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Bot,
  Brain,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  CreditCard,
  Gift,
  Gauge,
  Globe2,
  Heart,
  Hotel,
  Loader2,
  MapPin,
  Plane,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  Users
} from 'lucide-react';
import { createBookingRequest, getAdminOverview, getRecentSearches, getSavedTrips, login, register, saveTrip, searchTravel } from './api/client';
import type { PackagePlan, SearchFilters, SearchResponse } from './types/travel';

type Session = { token: string; user: { id: number; name: string; email: string; role: 'USER' | 'ADMIN' } };
type SearchQuickAction = { label: string; icon: ReactNode; message: string; patch: SearchFilters };
type LinkQuickAction = { label: string; icon: ReactNode; href: string };
type QuickAction = SearchQuickAction | LinkQuickAction;

const prompts = [
  'Find me a flight from Austin to Dubai next month',
  'I need a hotel in Istanbul for 5 nights',
  'Plan a family trip to Makkah with flights and hotel'
];

const quickActions: QuickAction[] = [
  { label: 'Flights', icon: <Plane size={17} />, message: 'Find me the best flights from Austin to Dubai next month', patch: { tripType: 'Round trip', sortBy: 'Best' } },
  { label: 'Hotels', icon: <Hotel size={17} />, message: 'I need a hotel in Istanbul for 5 nights with breakfast and WiFi', patch: { destination: 'Istanbul', hotelLocation: 'City center', amenities: ['WiFi', 'Breakfast'] } },
  { label: 'Packages', icon: <Building2 size={17} />, message: 'Build me a flight and hotel package to Dubai with a good total price', patch: { destination: 'Dubai', sortBy: 'Best' } },
  { label: 'Family trips', icon: <Users size={17} />, message: 'Plan a family trip to Dubai with flights, hotel, breakfast, and easy airport transfer', patch: { passengers: 4, adults: 2, children: 2, rooms: 2, travelStyle: 'Family', amenities: ['WiFi', 'Breakfast', 'Airport shuttle', 'Pool'] } },
  { label: 'Umrah/Makkah trips', icon: <MapPin size={17} />, message: 'Plan an Umrah trip to Makkah with flights, hotel near the Haram, and airport transfer', patch: { destination: 'Makkah', hotelLocation: 'Near Haram', travelStyle: 'Religious travel', amenities: ['WiFi', 'Breakfast', 'Airport shuttle'] } },
  { label: 'Budget travel', icon: <Gauge size={17} />, message: 'Find a budget friendly flight and hotel package with the best value', patch: { minBudget: 800, maxBudget: 2500, sortBy: 'Cheapest', starRating: 3 } },
  { label: 'Luxury travel', icon: <Sparkles size={17} />, message: 'Plan a luxury first class trip with a five star hotel and premium airport transfer', patch: { cabinClass: 'First', minBudget: 4000, maxBudget: 9000, starRating: 5, travelStyle: 'Luxury' } },
  { label: 'Saved trips', icon: <Save size={17} />, href: '#dashboard' },
  { label: 'Dashboard', icon: <User size={17} />, href: '#dashboard' }
];

const defaultFilters: SearchFilters = {
  departureCity: 'Austin',
  destination: 'Dubai',
  departureDate: '2026-07-10',
  returnDate: '2026-07-25',
  tripType: 'Round trip',
  passengers: 2,
  cabinClass: 'Economy',
  directOnly: false,
  sortBy: 'Best',
  hotelLocation: 'City center',
  checkInDate: '2026-07-10',
  checkOutDate: '2026-07-25',
  guests: 2,
  rooms: 1,
  minBudget: 1000,
  maxBudget: 6000,
  starRating: 4,
  amenities: ['WiFi', 'Breakfast', 'Airport shuttle']
};

const popularDestinations = [
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    price: '$652',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=720&q=80'
  },
  {
    city: 'Istanbul',
    country: 'Turkey',
    price: '$723',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=720&q=80'
  },
  {
    city: 'London',
    country: 'United Kingdom',
    price: '$512',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=720&q=80'
  },
  {
    city: 'Makkah',
    country: 'Saudi Arabia',
    price: '$430',
    image: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=720&q=80'
  },
  {
    city: 'New York',
    country: 'United States',
    price: '$340',
    image: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=720&q=80'
  }
];

const languages = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'zh', name: 'Chinese', nativeName: '简体中文', flag: '🇨🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰' },
  { code: 'ps', name: 'Pashto', nativeName: 'پښتو', flag: '🇦🇫' },
  { code: 'fa-AF', name: 'Dari', nativeName: 'دری', flag: '🇦🇫' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' }
];

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ name: 'Faisal', email: 'faisal@example.com', password: 'password123' });
  const [message, setMessage] = useState('I want a flight from Austin to Dubai on July 10 and return July 25, 2 adults, economy, and I need a hotel near the city center.');
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PackagePlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState<{ savedTrips: unknown[]; recentSearches: unknown[] }>({ savedTrips: [], recentSearches: [] });
  const [admin, setAdmin] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [languageOpen, setLanguageOpen] = useState(false);

  const visiblePackage = selectedPackage ?? result?.packages[0] ?? null;
  const estimatedTotal = useMemo(() => visiblePackage?.estimatedTotal ?? 0, [visiblePackage]);

  async function submitAuth() {
    setError('');
    try {
      const response = authMode === 'login'
        ? await login(authForm.email, authForm.password)
        : await register(authForm.name, authForm.email, authForm.password);
      setSession(response);
      setNotice(`Welcome ${response.user.name}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  async function runSearch(customMessage = message, searchFilters = filters) {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const activeSession = session ?? await login('faisal@example.com', 'password123');
      if (!session) setSession(activeSession);
      const response = await searchTravel(activeSession.token, customMessage, searchFilters);
      setResult(response);
      setSelectedPackage(response.packages[0] ?? null);
      setFilters(response.aiPlan.filters);
      setNotice('Atlas created your trip search from your message. Demo results only. Real booking requires travel API integration.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  function applyQuickAction(action: typeof quickActions[number]) {
    if ('href' in action) {
      window.location.hash = action.href;
      return;
    }
    const nextFilters = { ...filters, ...action.patch };
    setFilters(nextFilters);
    setMessage(action.message);
    runSearch(action.message, nextFilters);
  }

  function updateHeroFilter(key: keyof SearchFilters, value: string | number | boolean) {
    setFilters({ ...filters, [key]: value });
  }

  async function handleSaveTrip() {
    if (!session || !visiblePackage) return;
    await saveTrip(session.token, {
      name: visiblePackage.title,
      destination: filters.destination ?? 'Trip',
      estimatedTotal: visiblePackage.estimatedTotal,
      planJson: JSON.stringify(visiblePackage)
    });
    setNotice('Trip saved to your dashboard.');
    loadDashboard();
  }

  async function handleBookingRequest() {
    if (!session || !visiblePackage) return;
    await createBookingRequest(session.token, {
      destination: filters.destination,
      estimatedTotal: visiblePackage.estimatedTotal,
      travelerName: session.user.name,
      email: session.user.email,
      detailsJson: JSON.stringify(visiblePackage)
    });
    setNotice('Mock booking request created. No real payment was charged.');
  }

  async function loadDashboard() {
    if (!session) return;
    const [savedTrips, recentSearches] = await Promise.all([getSavedTrips(session.token), getRecentSearches(session.token)]);
    setDashboard({ savedTrips, recentSearches });
  }

  async function loadAdmin() {
    if (!session) return;
    try {
      setAdmin(await getAdminOverview(session.token));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin access failed');
    }
  }

  useEffect(() => {
    if (session) loadDashboard();
  }, [session]);

  return (
    <div className="min-h-screen bg-[#f7fafb] text-ink">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-5 py-5">
          <div className="flex items-center gap-4">
            <div className="brand-mark"><Compass size={30} /></div>
            <div>
              <div className="flex items-center gap-2 text-4xl font-black leading-none tracking-tight text-slate-950">
                Atlas <Sparkles size={18} className="text-sea" />
              </div>
              <div className="mt-1 text-base font-semibold text-slate-500">Smart travel. Better journeys.</div>
            </div>
          </div>
          <nav className="hidden items-center gap-8 xl:flex">
            <a className="nav-item" href="#flights"><Plane size={19} /> Flights</a>
            <a className="nav-item" href="#hotels"><Hotel size={19} /> Hotels</a>
            <a className="nav-item" href="#packages"><Gift size={19} /> Packages</a>
            <a className="nav-item" href="#dashboard"><Save size={19} /> My Trips</a>
            <a className="nav-item" href="#deals"><Tag size={19} /> Deals</a>
            <a className="nav-item" href="#admin"><Compass size={19} /> Explore</a>
          </nav>
          <div className="hidden items-center gap-5 lg:flex">
            <div className="language-shell">
              <button className="language-button" onClick={() => setLanguageOpen(!languageOpen)} aria-expanded={languageOpen}>
                <Globe2 size={19} />
                <span>{selectedLanguage.name}</span>
                <ChevronDown size={16} />
              </button>
              {languageOpen && (
                <div className="language-menu">
                  {languages.map(language => (
                    <button
                      key={language.code}
                      className="language-option"
                      onClick={() => {
                        setSelectedLanguage(language);
                        setLanguageOpen(false);
                      }}
                    >
                      <span className="language-flag">{language.flag}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-black text-slate-900">{language.nativeName}</span>
                        <span className="block truncate text-xs font-semibold text-slate-500">{language.name}</span>
                      </span>
                      {selectedLanguage.code === language.code && <Check size={17} className="ml-auto text-sea" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button className="profile-button" onClick={submitAuth}>
              <span className="profile-avatar">{session?.user.name?.slice(0, 2).toUpperCase() ?? 'FM'}</span>
              <span className="hidden font-bold sm:inline">{session ? session.user.name : 'Faisal Mayar'}</span>
              <ChevronDown size={17} />
            </button>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <div className="language-shell">
              <button className="language-button compact-language-button" onClick={() => setLanguageOpen(!languageOpen)} aria-expanded={languageOpen}>
                <Globe2 size={18} />
                <span>{selectedLanguage.code.toUpperCase()}</span>
              </button>
              {languageOpen && (
                <div className="language-menu mobile-language-menu">
                  {languages.map(language => (
                    <button
                      key={language.code}
                      className="language-option"
                      onClick={() => {
                        setSelectedLanguage(language);
                        setLanguageOpen(false);
                      }}
                    >
                      <span className="language-flag">{language.flag}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-black text-slate-900">{language.nativeName}</span>
                        <span className="block truncate text-xs font-semibold text-slate-500">{language.name}</span>
                      </span>
                      {selectedLanguage.code === language.code && <Check size={17} className="ml-auto text-sea" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button className="profile-button" onClick={submitAuth}>
              <span className="profile-avatar">{session?.user.name?.slice(0, 2).toUpperCase() ?? 'FM'}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1480px] px-5">
          <div className="atlas-hero">
            <div className="hero-content">
              <h1 className="max-w-xl text-6xl font-black leading-[.98] tracking-tight text-slate-950 md:text-7xl">
                Your journey, perfected.
              </h1>
              <p className="mt-7 max-w-xl text-xl font-medium leading-9 text-slate-700">
                Find the best flights, hotels, and travel packages with smart recommendations and real-time-ready deals.
              </p>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                <button className="btn-primary hero-main-button" onClick={() => runSearch()}>
                  <Plane size={20} /> Search Flights
                </button>
                <button className="btn-secondary hero-alt-button" onClick={() => applyQuickAction(quickActions[2])}>
                  <Gift size={20} /> Explore Packages
                </button>
              </div>
            </div>

            <section id="search" className="booking-card">
              <div className="ai-primary-search">
                <div className="ai-primary-heading">
                  <span className="ai-primary-icon"><Bot size={18} /></span>
                  <div>
                    <h2>AI Travel Search</h2>
                    <p>Describe your whole trip. Atlas will fill flights, hotels, dates, travelers, and package filters.</p>
                  </div>
                </div>
                <div className="ai-primary-control">
                  <textarea
                    value={message}
                    onChange={event => setMessage(event.target.value)}
                    placeholder="Tell Atlas your trip plan... for example: Austin to Dubai, July 10-25, hotel for 10 nights, 2 travelers"
                  />
                  <button className="btn-primary ai-primary-button" onClick={() => runSearch()} disabled={loading}>
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                    Search with AI
                  </button>
                </div>
              </div>

              <div className="booking-tabs">
                <button className="booking-tab booking-tab-active"><Plane size={18} /> Flights</button>
                <a className="booking-tab" href="#hotels"><Hotel size={18} /> Hotels</a>
                <a className="booking-tab" href="#packages"><Gift size={18} /> Packages</a>
                <span className="ai-badge"><Bot size={14} /> Smart filters</span>
              </div>

              <div className="route-grid">
                <BookingInput eyebrow="From" value={filters.departureCity ?? ''} icon={<MapPin size={20} />} onChange={value => updateHeroFilter('departureCity', value)} featured />
                <BookingInput eyebrow="To" value={filters.destination ?? ''} icon={<MapPin size={20} />} onChange={value => updateHeroFilter('destination', value)} featured />
              </div>
              <div className="booking-grid">
                <BookingInput eyebrow="Depart" type="date" value={filters.departureDate ?? ''} icon={<CalendarDays size={18} />} onChange={value => updateHeroFilter('departureDate', value)} />
                <BookingInput eyebrow="Return" type="date" value={filters.returnDate ?? ''} icon={<CalendarDays size={18} />} onChange={value => updateHeroFilter('returnDate', value)} />
                <BookingInput eyebrow="Travelers" type="number" value={filters.passengers ?? 1} icon={<User size={18} />} onChange={value => updateHeroFilter('passengers', Number(value))} />
                <button className="search-square" onClick={() => runSearch()} disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <Search size={25} />}
                </button>
              </div>

              <div className="booking-options">
                <label className="compact-toggle">
                  <input type="checkbox" checked={filters.cabinClass === 'Economy'} onChange={() => updateHeroFilter('cabinClass', filters.cabinClass === 'Economy' ? 'Business' : 'Economy')} />
                  <span>{filters.cabinClass ?? 'Economy'}</span>
                  <ChevronDown size={14} />
                </label>
                <label className="compact-toggle">
                  <input type="checkbox" checked={Boolean(filters.directOnly)} onChange={event => updateHeroFilter('directOnly', event.target.checked)} />
                  <span>Direct flights only</span>
                </label>
                <span className="demo-note-inline">Demo results only. Real booking requires travel API integration.</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="popular-search-label">Popular searches:</span>
                {prompts.map(prompt => (
                  <button key={prompt} className="chip" onClick={() => { setMessage(prompt); runSearch(prompt); }}>{prompt}</button>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-900">
                Demo results only. Real booking requires travel API integration.
              </div>
              {loading && <div className="loading-card mt-4"><Loader2 className="animate-spin text-sea" size={18} /> Checking flights, hotels, packages, budget fit, and booking suggestions...</div>}
              {notice && <div className="success mt-4">{notice}</div>}
              {error && <div className="error mt-4">{error}</div>}
            </section>
          </div>
        </section>

        <section className="mx-auto max-w-[1480px] px-5">
          <div className="trust-strip">
            <TrustItem icon={<Brain />} title="AI-Powered Search" text="Smart results tailored to your needs" />
            <TrustItem icon={<ShieldCheck />} title="Secure Booking" text="Your data is safe with us" />
            <TrustItem icon={<Tag />} title="Best Price Guarantee" text="We find the best deals for you" />
            <TrustItem icon={<CheckCircle2 />} title="24/7 Support" text="We're here anytime you need us" />
          </div>
        </section>

        <section className="mx-auto max-w-[1480px] px-5 py-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black tracking-tight text-slate-950 md:text-3xl">Popular destinations</h2>
            <a className="inline-flex items-center gap-2 text-sm font-black text-sea" href="#hotels">View all <ChevronRight size={18} /></a>
          </div>
          <div className="destination-row">
            {popularDestinations.map(destination => (
              <DestinationCard key={destination.city} {...destination} />
            ))}
          </div>
        </section>

        <section id="deals" className="mx-auto max-w-[1480px] px-5 pb-8">
          <div className="deals-banner">
            <div className="flex items-center gap-5">
              <div className="deals-icon"><Gift size={24} /></div>
              <div>
                <h3 className="font-black text-sea">Special deals for your next adventure</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">Save more with exclusive mock offers</p>
              </div>
            </div>
            <button className="btn-primary">Explore Deals <ChevronRight size={18} /></button>
          </div>
        </section>

        <section className="section">
          <div className="grid gap-4 lg:grid-cols-3">
            <SmartCard icon={<Sparkles />} title="Smarter than basic search" text="The assistant explains tradeoffs, asks missing questions, ranks by AI fit, and combines flight, hotel, and experiences into one package." />
            <SmartCard icon={<CalendarDays />} title="Follow-up questions" text="Missing date, destination, passengers, or budget becomes a clear prompt instead of a failed search." />
            <SmartCard icon={<MapPin />} title="Trip intelligence" text="Future-ready service layer for OpenAI, Amadeus, Expedia/RapidAPI, Booking APIs, maps, weather, and visa rules." />
          </div>
        </section>

        {result && (
          <section className="section">
            <div className="panel">
              <SectionTitle icon={<Bot />} title="Atlas trip summary" subtitle="Structured filters, follow-up questions, tips, warnings, and booking suggestions from the mock AI engine." />
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-900">
                Mock inventory is shown for demo only. Real flight booking requires real travel API integration.
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <h3 className="font-black">Structured filters</h3>
                  <p className="mt-2 text-sm text-slate-600">{result.aiPlan.filters.departureCity ?? 'Any'} to {result.aiPlan.filters.destination ?? 'Need destination'} · {result.aiPlan.filters.departureDate ?? 'Need date'} · {result.aiPlan.filters.passengers ?? 1} traveler(s) · {result.aiPlan.filters.cabinClass}</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-4">
                  <h3 className="font-black">Follow-ups</h3>
                  {result.aiPlan.followUps.length ? result.aiPlan.followUps.map(q => <p key={q.field} className="mt-2 text-sm text-slate-700">{q.question}</p>) : <p className="mt-2 text-sm text-slate-700">All required search fields are ready.</p>}
                </div>
                <div className="rounded-lg bg-teal-50 p-4">
                  <h3 className="font-black">Booking suggestions</h3>
                  {result.aiPlan.smartTips.slice(0, 3).map(tip => <p key={tip} className="mt-2 text-sm text-slate-700">{tip}</p>)}
                </div>
              </div>
            </div>
          </section>
        )}

        <section id="flights" className="section">
          <SectionTitle icon={<Plane />} title="Flight search" subtitle="Round trip, one-way, passengers, cabin, direct-only, and smart sorting. Demo inventory only." />
          <div className="panel">
            <FilterGrid filters={filters} setFilters={setFilters} />
            <ResultGrid emptyText="Run an AI search to see ranked flight options.">
              {result?.flights.map(flight => (
                <article className="result-card" key={flight.id}>
                  <div>
                    <div className="flex items-center gap-2 text-lg font-black">{flight.airline} <span className="pill">{flight.aiScore}% AI fit</span></div>
                    <p className="text-sm text-slate-500">{flight.flightNumber} · {flight.fromCity} to {flight.toCity} · {flight.duration} · {flight.stops === 0 ? 'Direct' : `${flight.stops} stop`}</p>
                    <div className="mt-3 flex flex-wrap gap-2">{flight.highlights.map(h => <span className="chip" key={h}>{h}</span>)}</div>
                  </div>
                  <div className="text-right">
                    <div className="price">${flight.price.toLocaleString()}</div>
                    <button className="btn-secondary mt-2">Select flight</button>
                  </div>
                </article>
              ))}
            </ResultGrid>
          </div>
        </section>

        <section id="hotels" className="section">
          <SectionTitle icon={<Hotel />} title="Hotel search" subtitle="Location, dates, guests, rooms, stars, budget, and amenities." />
          <div className="panel">
            <AmenityPicker filters={filters} setFilters={setFilters} />
            <ResultGrid emptyText="Run an AI search to see matching hotels.">
              {result?.hotels.map(hotel => (
                <article className="result-card" key={hotel.id}>
                  <div>
                    <div className="flex items-center gap-2 text-lg font-black">{hotel.name} <span className="pill">{hotel.aiScore}% AI fit</span></div>
                    <p className="text-sm text-slate-500">{hotel.location} · {hotel.stars} stars · {hotel.rating} guest rating</p>
                    <div className="mt-3 flex flex-wrap gap-2">{hotel.amenities.map(a => <span className="chip" key={a}>{a}</span>)}</div>
                  </div>
                  <div className="text-right">
                    <div className="price">${hotel.nightlyRate}/night</div>
                    <button className="btn-secondary mt-2">Select hotel</button>
                  </div>
                </article>
              ))}
            </ResultGrid>
          </div>
        </section>

        <section id="packages" className="section">
          <SectionTitle icon={<Building2 />} title="Trip package builder" subtitle="Combine flight, hotel, and experiences into one AI-ranked plan." />
          <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
            <div className="panel">
              {result?.packages.length ? result.packages.map(pkg => (
                <button key={pkg.id} className={`package-option ${visiblePackage?.id === pkg.id ? 'package-active' : ''}`} onClick={() => setSelectedPackage(pkg)}>
                  <span>
                    <b>{pkg.title}</b>
                    <small>{pkg.reasons.join(' · ')}</small>
                  </span>
                  <span className="price">${pkg.estimatedTotal.toLocaleString()}</span>
                </button>
              )) : <EmptyState text="Search first, then Atlas will build packages from mock flights and hotels." />}
            </div>
            <div className="panel">
              <h3 className="text-xl font-black">Selected package</h3>
              {visiblePackage ? (
                <>
                  <p className="mt-2 text-slate-600">{visiblePackage.flight.airline} + {visiblePackage.hotel.name}</p>
                  <div className="my-5 rounded-lg bg-teal-50 p-4">
                    <div className="text-sm font-bold text-sea">Estimated total</div>
                    <div className="text-4xl font-black">${estimatedTotal.toLocaleString()}</div>
                  </div>
                  <button className="btn-primary w-full" onClick={handleSaveTrip}><Save size={18} /> Save trip</button>
                </>
              ) : <EmptyState text="No package selected yet." />}
            </div>
          </div>
        </section>

        <section id="booking" className="section">
          <SectionTitle icon={<CreditCard />} title="Booking flow mockup" subtitle="UI only: no real payment, no real ticket, no real booking yet." />
          <div className="grid gap-4 lg:grid-cols-5">
            {['Select flight', 'Select hotel', 'Review trip', 'Traveler details', 'Payment + confirmation'].map((step, index) => <div className="step-card" key={step}>{index + 1}. {step}</div>)}
          </div>
          <div className="panel mt-4 grid gap-4 lg:grid-cols-4">
            <input className="input" placeholder="Traveler full name" defaultValue={session?.user.name ?? ''} />
            <input className="input" placeholder="Email" defaultValue={session?.user.email ?? ''} />
            <input className="input" placeholder="Mock card number" defaultValue="4242 4242 4242 4242" />
            <button className="btn-primary" onClick={handleBookingRequest}><CheckCircle2 size={18} /> Confirm mock trip</button>
          </div>
        </section>

        <section id="dashboard" className="section">
          <SectionTitle icon={<User />} title="User dashboard" subtitle="Saved trips, recent searches, favorites, and profile settings." />
          <div className="grid gap-4 lg:grid-cols-4">
            <DashboardCard title="Saved trips" value={dashboard.savedTrips.length} detail="Trips saved from package builder" />
            <DashboardCard title="Recent searches" value={dashboard.recentSearches.length} detail="AI searches stored by user" />
            <DashboardCard title="Favorite hotels/flights" value={3} detail="Mock favorites ready for API expansion" />
            <DashboardCard title="Profile" value={session?.user.name ?? 'Guest'} detail="Preferences and traveler details" />
          </div>
        </section>

        <section id="admin" className="section">
          <div className="panel bg-slate-950 text-white">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <SectionTitle icon={<ShieldCheck />} title="Admin dashboard" subtitle="View users, searches, saved trips, and booking requests." dark />
              <button className="btn-secondary" onClick={loadAdmin}>Load admin data</button>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-4">
              <DashboardCard title="Users" value={admin?.metrics?.totalUsers ?? 0} detail="Registered accounts" dark />
              <DashboardCard title="Searches" value={admin?.metrics?.totalSearches ?? 0} detail="AI travel searches" dark />
              <DashboardCard title="Saved trips" value={admin?.metrics?.totalSavedTrips ?? 0} detail="Stored packages" dark />
              <DashboardCard title="Booking requests" value={admin?.metrics?.totalBookingRequests ?? 0} detail="Mock checkout submissions" dark />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="panel">
            <h2 className="text-2xl font-black">Demo login</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              {authMode === 'register' && <input className="input" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Name" />}
              <input className="input" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="Email" />
              <input className="input" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Password" type="password" />
              <button className="btn-primary" onClick={submitAuth}>{authMode === 'login' ? 'Login' : 'Register'}</button>
            </div>
            <button className="mt-3 text-sm font-bold text-sea" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              Switch to {authMode === 'login' ? 'register' : 'login'}
            </button>
            <p className="mt-2 text-sm text-slate-500">Admin demo: admin@atlas.local / admin123</p>
          </div>
        </section>
      </main>
    </div>
  );
}

function BookingInput({ eyebrow, value, icon, onChange, type = 'text', featured }: { eyebrow: string; value: string | number; icon: ReactNode; onChange: (value: string) => void; type?: string; featured?: boolean }) {
  return (
    <div className={featured ? 'trip-field trip-field-featured' : 'trip-field'}>
      <div className="text-slate-400">{icon}</div>
      <div>
        <div className="text-xs font-bold text-slate-400">{eyebrow}</div>
        <input className="trip-input" type={type} value={value} onChange={event => onChange(event.target.value)} />
      </div>
    </div>
  );
}

function TrustItem({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <article className="trust-item">
      <div className="trust-icon">{icon}</div>
      <div>
        <h3 className="font-black text-slate-950">{title}</h3>
        <p className="mt-1 text-sm font-medium leading-6 text-slate-500">{text}</p>
      </div>
    </article>
  );
}

function DestinationCard({ city, country, price, image }: { city: string; country: string; price: string; image: string }) {
  return (
    <article className="destination-card" style={{ backgroundImage: `linear-gradient(180deg, rgba(2, 6, 23, 0) 30%, rgba(2, 6, 23, .76) 100%), url(${image})` }}>
      <button className="favorite-button" aria-label={`Save ${city}`}>
        <Heart size={18} />
      </button>
      <div className="destination-meta">
        <h3 className="text-xl font-black text-white">{city}</h3>
        <div className="mt-1 flex items-end justify-between gap-3 text-white">
          <p className="font-medium text-white/90">{country}</p>
          <p className="whitespace-nowrap font-black">from {price}</p>
        </div>
      </div>
    </article>
  );
}

function SectionTitle({ icon, title, subtitle, dark }: { icon: ReactNode; title: string; subtitle: string; dark?: boolean }) {
  return <div className="mb-4 flex items-start gap-3"><div className={`grid h-11 w-11 place-items-center rounded-lg ${dark ? 'bg-white/10 text-white' : 'bg-teal-50 text-sea'}`}>{icon}</div><div><h2 className="text-3xl font-black">{title}</h2><p className={dark ? 'text-slate-300' : 'text-slate-500'}>{subtitle}</p></div></div>;
}

function SmartCard({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <article className="panel"><div className="mb-3 text-sea">{icon}</div><h3 className="text-xl font-black">{title}</h3><p className="mt-2 text-slate-600">{text}</p></article>;
}

function HomeFeatureCard({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <article className="home-feature-card">
      <div className="home-feature-icon">{icon}</div>
      <h3 className="mt-4 text-lg font-black">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </article>
  );
}

function FilterGrid({ filters, setFilters }: { filters: SearchFilters; setFilters: (filters: SearchFilters) => void }) {
  const update = (key: keyof SearchFilters, value: string | number | boolean) => setFilters({ ...filters, [key]: value });
  return <div className="grid gap-3 md:grid-cols-4">
    <Field label="From city" value={filters.departureCity} onChange={v => update('departureCity', v)} />
    <Field label="To city" value={filters.destination} onChange={v => update('destination', v)} />
    <Field label="Departure date" type="date" value={filters.departureDate} onChange={v => update('departureDate', v)} />
    <Field label="Return date" type="date" value={filters.returnDate} onChange={v => update('returnDate', v)} />
    <Select label="Trip type" value={filters.tripType} options={['Round trip', 'One way']} onChange={v => update('tripType', v)} />
    <Field label="Passengers" type="number" value={filters.passengers} onChange={v => update('passengers', Number(v))} />
    <Select label="Cabin" value={filters.cabinClass} options={['Economy', 'Business', 'First']} onChange={v => update('cabinClass', v)} />
    <Select label="Sort by" value={filters.sortBy} options={['Best', 'Cheapest', 'Fastest']} onChange={v => update('sortBy', v)} />
    <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold"><input type="checkbox" checked={Boolean(filters.directOnly)} onChange={e => update('directOnly', e.target.checked)} /> Direct flights only</label>
  </div>;
}

function AmenityPicker({ filters, setFilters }: { filters: SearchFilters; setFilters: (filters: SearchFilters) => void }) {
  const amenities = ['WiFi', 'Breakfast', 'Parking', 'Airport shuttle', 'Pool'];
  const selected = filters.amenities ?? [];
  return <div className="mb-4 grid gap-3 md:grid-cols-4">
    <Field label="Hotel location" value={filters.hotelLocation} onChange={v => setFilters({ ...filters, hotelLocation: v })} />
    <Field label="Guests" type="number" value={filters.guests} onChange={v => setFilters({ ...filters, guests: Number(v) })} />
    <Field label="Rooms" type="number" value={filters.rooms} onChange={v => setFilters({ ...filters, rooms: Number(v) })} />
    <Select label="Star rating" value={`${filters.starRating ?? 4}`} options={['3', '4', '5']} onChange={v => setFilters({ ...filters, starRating: Number(v) })} />
    <div className="md:col-span-4 flex flex-wrap gap-2">{amenities.map(amenity => <button key={amenity} className={`chip ${selected.includes(amenity) ? 'chip-active' : ''}`} onClick={() => setFilters({ ...filters, amenities: selected.includes(amenity) ? selected.filter(a => a !== amenity) : [...selected, amenity] })}>{amenity}</button>)}</div>
  </div>;
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value?: string | number; onChange: (value: string) => void; type?: string }) {
  return <label className="text-xs font-black uppercase text-slate-500">{label}<input className="input mt-1" type={type} value={value ?? ''} onChange={e => onChange(e.target.value)} /></label>;
}

function Select({ label, value, options, onChange }: { label: string; value?: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="text-xs font-black uppercase text-slate-500">{label}<select className="input mt-1" value={value ?? options[0]} onChange={e => onChange(e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>;
}

function ResultGrid({ children, emptyText }: { children?: ReactNode; emptyText: string }) {
  return <div className="mt-4 space-y-3">{children ? children : <EmptyState text={emptyText} />}</div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center font-semibold text-slate-500">{text}</div>;
}

function DashboardCard({ title, value, detail, dark }: { title: string; value: string | number; detail: string; dark?: boolean }) {
  return <div className={dark ? 'rounded-lg border border-white/10 bg-white/5 p-4' : 'panel'}><div className={dark ? 'text-slate-300' : 'text-slate-500'}>{title}</div><div className="mt-1 text-3xl font-black">{value}</div><p className={dark ? 'mt-2 text-sm text-slate-400' : 'mt-2 text-sm text-slate-500'}>{detail}</p></div>;
}
