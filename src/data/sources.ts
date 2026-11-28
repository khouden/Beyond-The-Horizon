export type EvidenceKind =
  | "observation"
  | "geodetic"
  | "historical"
  | "reference";

export interface ScientificSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  topic:
    | "Earth Shape & Dimensions"
    | "Horizon Geometry"
    | "Eratosthenes"
    | "Lunar Eclipses"
    | "Rotation & Illumination"
    | "Stars & Latitude"
    | "Geographical Projections"
    | "Gravity";
  experiments: string[];
  kind: EvidenceKind;
  supports: string;
}

export const SCIENTIFIC_SOURCES: ScientificSource[] = [
  {
    id: "nasa-earth-facts",
    title: "Facts About Earth",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/earth/facts/",
    topic: "Earth Shape & Dimensions",
    experiments: ["earth-scale", "day-and-night", "gravity"],
    kind: "geodetic",
    supports:
      "Provides mean radius, equatorial diameter, circumference, orbital inclination, and solar day parameters used throughout the simulations.",
  },
  {
    id: "nasa-earth-moon-numbers",
    title: "Moon: By the Numbers",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/moon/by-the-numbers/",
    topic: "Earth Shape & Dimensions",
    experiments: ["lunar-eclipse", "earth-scale"],
    kind: "geodetic",
    supports:
      "Provides comparative Earth and Moon dimensions, orbital inclination (~5.145°), and distance ratios referenced in the lunar eclipse model.",
  },
  {
    id: "noaa-earth-round",
    title: "Is the Earth round?",
    publisher: "NOAA National Ocean Service",
    url: "https://oceanservice.noaa.gov/facts/earth-round.html",
    topic: "Earth Shape & Dimensions",
    experiments: ["earth-scale", "horizon", "gravity"],
    kind: "observation",
    supports:
      "Explains why Earth is approximately an oblate spheroid rather than a mathematically perfect sphere, with equatorial bulging due to rotation.",
  },
  {
    id: "noaa-figure-of-earth",
    title: "The Figure of the Earth",
    publisher: "NOAA Geodesy Tutorial",
    url: "https://oceanservice.noaa.gov/education/tutorial_geodesy/geo03_figure.html",
    topic: "Earth Shape & Dimensions",
    experiments: ["earth-scale", "flight-routes", "gravity"],
    kind: "geodetic",
    supports:
      "Documents reference ellipsoids (equatorial vs. polar radii) and geoid deviations used in modern geodesy.",
  },
  {
    id: "sdsu-horizon",
    title: "Distance to the Horizon",
    publisher: "San Diego State University (Andrew T. Young)",
    url: "https://aty.sdsu.edu/explain/atmos_refr/horizon.html",
    topic: "Horizon Geometry",
    experiments: ["horizon"],
    kind: "reference",
    supports:
      "Derives geometric horizon distance, dip angle, and how standard atmospheric refraction alters apparent horizon distance and distant object visibility.",
  },
  {
    id: "cern-eratosthenes",
    title: "Calculating Earth's Circumference",
    publisher: "Science in School (CERN / EIROforum)",
    url: "https://scienceinschool.web.cern.ch/article/2023/calculating-earths-circumference/",
    topic: "Eratosthenes",
    experiments: ["eratosthenes"],
    kind: "historical",
    supports:
      "Details the classroom methodology for measuring Earth's circumference from solar noon shadow angles across separated latitudes.",
  },
  {
    id: "ea-eratosthenes",
    title: "Eratosthenes Experiment",
    publisher: "Ellinogermaniki Agogi",
    url: "https://eratosthenes.ea.gr/eratosthenes/",
    topic: "Eratosthenes",
    experiments: ["eratosthenes"],
    kind: "historical",
    supports:
      "Summarizes the historical Alexandria–Syene measurement and international school replication protocol.",
  },
  {
    id: "nasa-moon-eclipses",
    title: "Eclipses and the Moon",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/Moon/eclipses/",
    topic: "Lunar Eclipses",
    experiments: ["lunar-eclipse"],
    kind: "observation",
    supports:
      "Explains penumbral, partial, and total lunar eclipses, umbra/penumbra shadow geometry, and Rayleigh scattering producing the coppery red total phase.",
  },
  {
    id: "nasa-eclipse-geometry",
    title: "Why Do Eclipses Happen?",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/eclipses/geometry/",
    topic: "Lunar Eclipses",
    experiments: ["lunar-eclipse"],
    kind: "reference",
    supports:
      "Explains why the Moon's ~5° orbital tilt prevents lunar eclipses from occurring every full moon.",
  },
  {
    id: "nasa-reference-systems",
    title: "Basics of Space Flight: Reference Systems",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/",
    topic: "Rotation & Illumination",
    experiments: ["day-and-night", "stars-and-latitude"],
    kind: "reference",
    supports:
      "Defines latitude, longitude, axial tilt, celestial poles, and Earth's rotation reference frames.",
  },
  {
    id: "nasa-north-star",
    title: "What Is the North Star and How Do You Find It?",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/solar-system/skywatching/what-is-the-north-star-and-how-do-you-find-it/",
    topic: "Stars & Latitude",
    experiments: ["stars-and-latitude"],
    kind: "observation",
    supports:
      "Describes Polaris's close alignment near the north celestial pole and how to locate it using the Big Dipper without instruments.",
  },
  {
    id: "noaa-latitude",
    title: "What Is Latitude?",
    publisher: "NOAA National Ocean Service",
    url: "https://oceanservice.noaa.gov/facts/latitude.html",
    topic: "Stars & Latitude",
    experiments: ["stars-and-latitude", "day-and-night"],
    kind: "geodetic",
    supports:
      "Connects geographic latitude to horizon-based astronomical measurements and parallel circles on Earth.",
  },
  {
    id: "usgs-projections-faq",
    title: "How Are Different Map Projections Used?",
    publisher: "U.S. Geological Survey (USGS)",
    url: "https://www.usgs.gov/faqs/how-are-different-map-projections-used",
    topic: "Geographical Projections",
    experiments: ["flight-routes"],
    kind: "reference",
    supports:
      "Explains why every flat map projection distorts area, shape, distance, or direction when flattening a curved planetary surface.",
  },
  {
    id: "usgs-snyder-manual",
    title: "Map Projections: A Working Manual",
    publisher: "U.S. Geological Survey (John P. Snyder)",
    url: "https://www.usgs.gov/educational-resources/map-projections-working-manual",
    topic: "Geographical Projections",
    experiments: ["flight-routes"],
    kind: "reference",
    supports:
      "Provides mathematical formulations for Mercator, Equirectangular, Orthographic, and Azimuthal Equidistant projections.",
  },
  {
    id: "nasa-forces",
    title: "Forces in the Universe",
    publisher: "NASA Science",
    url: "https://science.nasa.gov/universe/overview/forces/",
    topic: "Gravity",
    experiments: ["gravity"],
    kind: "reference",
    supports:
      "Explains Newtonian universal gravitation and radial attraction toward centers of planetary mass.",
  },
  {
    id: "noaa-geodesy",
    title: "Geodesy Overview",
    publisher: "NOAA National Ocean Service",
    url: "https://oceanservice.noaa.gov/geodesy/",
    topic: "Gravity",
    experiments: ["gravity", "flight-routes"],
    kind: "geodetic",
    supports:
      "Documents how local gravity variations, Earth's rotation, and mass distribution define the physical vertical and geoid.",
  },
];

export function getSourcesForExperiment(slug: string): ScientificSource[] {
  return SCIENTIFIC_SOURCES.filter((src) => src.experiments.includes(slug));
}
