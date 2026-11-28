export interface StarEntry {
  id: string;
  name: string;
  constellation: string;
  /** J2000 Right Ascension in hours (0..24) */
  raHours: number;
  /** J2000 Declination in degrees (-90..+90) */
  decDeg: number;
  /** Apparent visual magnitude */
  magnitude: number;
  isPoleReference?: "north" | "south";
}

export interface ConstellationLines {
  id: string;
  name: string;
  hemisphere: "north" | "equatorial" | "south";
  edges: [string, string][];
}

/**
 * Verified J2000 equatorial coordinates for recognizable reference stars
 * across northern, equatorial, and southern celestial hemispheres.
 */
export const STARS: StarEntry[] = [
  {
    id: "polaris",
    name: "Polaris",
    constellation: "Ursa Minor",
    raHours: 2.5303,
    decDeg: 89.2641,
    magnitude: 1.98,
    isPoleReference: "north",
  },
  {
    id: "sigma-oct",
    name: "Sigma Octantis",
    constellation: "Octans",
    raHours: 21.146,
    decDeg: -88.956,
    magnitude: 5.47,
    isPoleReference: "south",
  },
  // Big Dipper (Ursa Major asterism)
  { id: "dubhe", name: "Dubhe", constellation: "Ursa Major", raHours: 11.0621, decDeg: 61.751, magnitude: 1.79 },
  { id: "merak", name: "Merak", constellation: "Ursa Major", raHours: 11.0307, decDeg: 56.3824, magnitude: 2.37 },
  { id: "phecda", name: "Phecda", constellation: "Ursa Major", raHours: 11.8972, decDeg: 53.6948, magnitude: 2.44 },
  { id: "megrez", name: "Megrez", constellation: "Ursa Major", raHours: 12.257, decDeg: 57.0326, magnitude: 3.31 },
  { id: "alioth", name: "Alioth", constellation: "Ursa Major", raHours: 12.9005, decDeg: 55.9598, magnitude: 1.77 },
  { id: "mizar", name: "Mizar", constellation: "Ursa Major", raHours: 13.3987, decDeg: 54.9254, magnitude: 2.27 },
  { id: "alkaid", name: "Alkaid", constellation: "Ursa Major", raHours: 13.7923, decDeg: 49.3133, magnitude: 1.86 },

  // Cassiopeia
  { id: "caph", name: "Caph", constellation: "Cassiopeia", raHours: 0.1529, decDeg: 59.1498, magnitude: 2.27 },
  { id: "schedar", name: "Schedar", constellation: "Cassiopeia", raHours: 0.6751, decDeg: 56.5373, magnitude: 2.23 },
  { id: "gamma-cas", name: "Navi", constellation: "Cassiopeia", raHours: 0.9451, decDeg: 60.7167, magnitude: 2.47 },
  { id: "ruchbah", name: "Ruchbah", constellation: "Cassiopeia", raHours: 1.4303, decDeg: 60.2353, magnitude: 2.68 },
  { id: "segin", name: "Segin", constellation: "Cassiopeia", raHours: 1.9066, decDeg: 63.6701, magnitude: 3.37 },

  // Orion (Equatorial)
  { id: "betelgeuse", name: "Betelgeuse", constellation: "Orion", raHours: 5.9195, decDeg: 7.4071, magnitude: 0.5 },
  { id: "bellatrix", name: "Bellatrix", constellation: "Orion", raHours: 5.4188, decDeg: 6.3497, magnitude: 1.64 },
  { id: "mintaka", name: "Mintaka", constellation: "Orion", raHours: 5.5334, decDeg: -0.2991, magnitude: 2.23 },
  { id: "alnilam", name: "Alnilam", constellation: "Orion", raHours: 5.6036, decDeg: -1.2019, magnitude: 1.69 },
  { id: "alnitak", name: "Alnitak", constellation: "Orion", raHours: 5.6793, decDeg: -1.9426, magnitude: 1.77 },
  { id: "saiph", name: "Saiph", constellation: "Orion", raHours: 5.7959, decDeg: -9.6696, magnitude: 2.09 },
  { id: "rigel", name: "Rigel", constellation: "Orion", raHours: 5.2423, decDeg: -8.2016, magnitude: 0.13 },

  // Crux (Southern Cross)
  { id: "acrux", name: "Acrux", constellation: "Crux", raHours: 12.4433, decDeg: -63.0991, magnitude: 0.76 },
  { id: "mimosa", name: "Mimosa", constellation: "Crux", raHours: 12.7953, decDeg: -59.6888, magnitude: 1.25 },
  { id: "gacrux", name: "Gacrux", constellation: "Crux", raHours: 12.5194, decDeg: -57.1132, magnitude: 1.63 },
  { id: "imai", name: "Imai", constellation: "Crux", raHours: 12.2524, decDeg: -58.7489, magnitude: 2.8 },

  // Major bright stars across hemispheres
  { id: "vega", name: "Vega", constellation: "Lyra", raHours: 18.6156, decDeg: 38.7837, magnitude: 0.03 },
  { id: "arcturus", name: "Arcturus", constellation: "Boötes", raHours: 14.261, decDeg: 19.1824, magnitude: -0.05 },
  { id: "sirius", name: "Sirius", constellation: "Canis Major", raHours: 6.7525, decDeg: -16.7161, magnitude: -1.46 },
  { id: "canopus", name: "Canopus", constellation: "Carina", raHours: 6.3992, decDeg: -52.6957, magnitude: -0.74 },
  { id: "alpha-cen", name: "Rigil Kentaurus", constellation: "Centaurus", raHours: 14.6601, decDeg: -60.8339, magnitude: -0.01 },
  { id: "achernar", name: "Achernar", constellation: "Eridanus", raHours: 1.6286, decDeg: -57.2367, magnitude: 0.46 },
];

export const CONSTELLATIONS: ConstellationLines[] = [
  {
    id: "ursa-major",
    name: "Big Dipper (Ursa Major)",
    hemisphere: "north",
    edges: [
      ["dubhe", "merak"],
      ["merak", "phecda"],
      ["phecda", "megrez"],
      ["megrez", "dubhe"],
      ["megrez", "alioth"],
      ["alioth", "mizar"],
      ["mizar", "alkaid"],
    ],
  },
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    hemisphere: "north",
    edges: [
      ["caph", "schedar"],
      ["schedar", "gamma-cas"],
      ["gamma-cas", "ruchbah"],
      ["ruchbah", "segin"],
    ],
  },
  {
    id: "orion",
    name: "Orion",
    hemisphere: "equatorial",
    edges: [
      ["betelgeuse", "bellatrix"],
      ["bellatrix", "mintaka"],
      ["mintaka", "alnilam"],
      ["alnilam", "alnitak"],
      ["alnitak", "betelgeuse"],
      ["mintaka", "rigel"],
      ["alnitak", "saiph"],
      ["rigel", "saiph"],
    ],
  },
  {
    id: "crux",
    name: "Crux (Southern Cross)",
    hemisphere: "south",
    edges: [
      ["gacrux", "acrux"],
      ["imai", "mimosa"],
    ],
  },
];
