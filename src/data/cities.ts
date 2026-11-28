export interface CityData {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  timeZone: string;
  region: "Africa" | "Europe" | "Asia" | "Americas" | "Oceania" | "Polar";
}

export const CITIES: CityData[] = [
  {
    id: "agadir",
    name: "Agadir",
    country: "Morocco",
    lat: 30.4278,
    lon: -9.5981,
    timeZone: "Africa/Casablanca",
    region: "Africa",
  },
  {
    id: "london",
    name: "London",
    country: "United Kingdom",
    lat: 51.5072,
    lon: -0.1276,
    timeZone: "Europe/London",
    region: "Europe",
  },
  {
    id: "new-york",
    name: "New York",
    country: "United States",
    lat: 40.7128,
    lon: -74.006,
    timeZone: "America/New_York",
    region: "Americas",
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    lat: 35.6762,
    lon: 139.6503,
    timeZone: "Asia/Tokyo",
    region: "Asia",
  },
  {
    id: "sydney",
    name: "Sydney",
    country: "Australia",
    lat: -33.8688,
    lon: 151.2093,
    timeZone: "Australia/Sydney",
    region: "Oceania",
  },
  {
    id: "cape-town",
    name: "Cape Town",
    country: "South Africa",
    lat: -33.9249,
    lon: 18.4241,
    timeZone: "Africa/Johannesburg",
    region: "Africa",
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    lat: 1.3521,
    lon: 103.8198,
    timeZone: "Asia/Singapore",
    region: "Asia",
  },
  {
    id: "oslo",
    name: "Oslo",
    country: "Norway",
    lat: 59.9139,
    lon: 10.7522,
    timeZone: "Europe/Oslo",
    region: "Europe",
  },
  {
    id: "buenos-aires",
    name: "Buenos Aires",
    country: "Argentina",
    lat: -34.6037,
    lon: -58.3816,
    timeZone: "America/Argentina/Buenos_Aires",
    region: "Americas",
  },
  {
    id: "santiago",
    name: "Santiago",
    country: "Chile",
    lat: -33.4489,
    lon: -70.6693,
    timeZone: "America/Santiago",
    region: "Americas",
  },
  {
    id: "johannesburg",
    name: "Johannesburg",
    country: "South Africa",
    lat: -26.2041,
    lon: 28.0473,
    timeZone: "Africa/Johannesburg",
    region: "Africa",
  },
  {
    id: "perth",
    name: "Perth",
    country: "Australia",
    lat: -31.9505,
    lon: 115.8605,
    timeZone: "Australia/Perth",
    region: "Oceania",
  },
  {
    id: "los-angeles",
    name: "Los Angeles",
    country: "United States",
    lat: 34.0522,
    lon: -118.2437,
    timeZone: "America/Los_Angeles",
    region: "Americas",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    lat: 25.2048,
    lon: 55.2708,
    timeZone: "Asia/Dubai",
    region: "Asia",
  },
  {
    id: "alexandria",
    name: "Alexandria",
    country: "Egypt",
    lat: 31.2001,
    lon: 29.9187,
    timeZone: "Africa/Cairo",
    region: "Africa",
  },
  {
    id: "aswan",
    name: "Aswan (Syene)",
    country: "Egypt",
    lat: 24.0889,
    lon: 32.8998,
    timeZone: "Africa/Cairo",
    region: "Africa",
  },
];

export const CITY_BY_ID: Record<string, CityData> = Object.fromEntries(
  CITIES.map((city) => [city.id, city])
);
