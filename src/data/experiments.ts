export interface GuidedStepContent {
  id: string;
  title: string;
  description: string;
  highlightElement: string;
}

export interface ExperimentMeta {
  number: string;
  slug: string;
  title: string;
  question: string;
  instruction: string;
  challengePrompt: string;
  discoveryTitle: string;
  discoverySummary: string;
  accentColor: string;
  pastelBg: string;
  category: string;
  estimatedMinutes: number;
  observations: {
    realObservations: string[];
    modelPredictions: string[];
  };
  tryItYourself: {
    title: string;
    instructions: string[];
    safetyNote?: string;
  };
  conclusion: {
    demonstrates: string;
    consistentWithSphere: string;
    cannotEstablishAlone: string;
  };
}

export const EXPERIMENTS: ExperimentMeta[] = [
  {
    number: "01",
    slug: "earth-scale",
    title: "Earth is HUGE!",
    question: "Why does Earth look flat?",
    instruction: "Zoom out from a tiny human to see the whole planet.",
    challengePrompt: "Zoom out to space to see Earth's curve!",
    discoveryTitle: "Looks flat, doesn't it?",
    discoverySummary:
      "Earth is so gigantic compared to you that a tiny patch looks completely flat.",
    accentColor: "#4676F5",
    pastelBg: "#EEF5FF",
    category: "Scale",
    estimatedMinutes: 3,
    observations: {
      realObservations: [
        "From the ground, a calm beach or flat field looks straight to our eyes.",
        "From high-altitude balloons and spacecraft, the curved edge of Earth becomes clearly visible.",
      ],
      modelPredictions: [
        "Across 1 km, Earth curves downward by only 7.85 cm.",
        "Across a 5 m human-sized space, the curve is smaller than the width of a human hair.",
      ],
    },
    tryItYourself: {
      title: "Try it with a ball",
      instructions: [
        "Look closely at a basketball—its curve is easy to see.",
        "Now imagine being a microscopic ant standing on it: right beneath your feet, the surface looks flat!",
      ],
    },
    conclusion: {
      demonstrates:
        "Any giant sphere looks flat when you only see a tiny piece of it.",
      consistentWithSphere:
        "Because Earth's radius is 6,371 km, everyday human views show almost zero curve.",
      cannotEstablishAlone:
        "Local flatness alone doesn't measure Earth's size—other experiments measure the radius directly.",
    },
  },
  {
    number: "02",
    slug: "horizon",
    title: "Where did the ship go?",
    question: "Why does the bottom disappear first?",
    instruction: "Sail the boat past the horizon, then climb higher!",
    challengePrompt: "Make more than half the ship hide behind the ocean, then climb up!",
    discoveryTitle: "The bottom disappears first!",
    discoverySummary:
      "Earth's curved ocean blocks the bottom of the boat before the tall sail.",
    accentColor: "#56B5E9",
    pastelBg: "#EAF6FD",
    category: "Horizon",
    estimatedMinutes: 4,
    observations: {
      realObservations: [
        "As large ships sail far out to sea, the hull vanishes bottom-first while masts stay visible.",
        "Climbing a tall cliff or pier immediately lets you see farther and brings part of the hull back.",
      ],
      modelPredictions: [
        "From eye level (1.7 m), the horizon sits roughly 4.65 km away.",
        "Zooming with binoculars makes the top bigger, but cannot look through water in the way.",
      ],
    },
    tryItYourself: {
      title: "Two-height beach test",
      instructions: [
        "Watch a distant boat on a calm sea or large lake while sitting near the water.",
        "Stand up or climb stairs to a higher lookout: the horizon pushes farther out!",
      ],
    },
    conclusion: {
      demonstrates:
        "A curved surface creates a horizon edge that hides lower parts of faraway objects.",
      consistentWithSphere:
        "Both the horizon distance and bottom-up hiding match spherical geometry.",
      cannotEstablishAlone:
        "Real ocean air bends light slightly (refraction) and waves can add visual noise.",
    },
  },
  {
    number: "03",
    slug: "eratosthenes",
    title: "Two sticks, one planet.",
    question: "Can two sticks measure Earth?",
    instruction: "Move the sticks apart and watch their noon shadows!",
    challengePrompt: "Separate the sticks to estimate Earth's 40,000 km circumference!",
    discoveryTitle: "40,000 km!",
    discoverySummary:
      "Two sticks. One clever calculation using shadows and sunlight.",
    accentColor: "#E8A317",
    pastelBg: "#FFF8E6",
    category: "Shadows",
    estimatedMinutes: 4,
    observations: {
      realObservations: [
        "At noon on the June solstice in Aswan, vertical sticks cast almost no shadow.",
        "At the same time 800 km north in Alexandria, a vertical stick casts a 7.2° shadow.",
      ],
      modelPredictions: [
        "Parallel sunlight hitting a curved Earth makes shadow angles grow steadily as you move north.",
        "360° ÷ 7.2° × 800 km = 40,000 km—remarkably close to modern measurements (40,008 km).",
      ],
    },
    tryItYourself: {
      title: "Measure noon shadows with another school",
      instructions: [
        "Stand a straight 1 m stick upright on level ground at local solar noon.",
        "Compare your shadow angle with a friend living hundreds of kilometers north or south.",
      ],
      safetyNote: "Never look directly at the Sun while measuring shadows.",
    },
    conclusion: {
      demonstrates:
        "Sunlight hitting two places at different angles reveals how much the ground tilts between them.",
      consistentWithSphere:
        "Across three or more latitudes, shadow angles increase linearly with distance—just like a sphere.",
      cannotEstablishAlone:
        "Only two sticks can also be matched by a small nearby Sun over a flat surface; adding a 3rd city tests both ideas.",
    },
  },
  {
    number: "04",
    slug: "lunar-eclipse",
    title: "Earth's shadow.",
    question: "Why is Earth's shadow always round?",
    instruction: "Drag the Moon straight into Earth's shadow!",
    challengePrompt: "Create a total lunar eclipse and watch the Moon turn coppery red!",
    discoveryTitle: "A round shadow every time!",
    discoverySummary:
      "No matter which way Earth spins, its shadow on the Moon is always a circle.",
    accentColor: "#A78BFA",
    pastelBg: "#F4F0FF",
    category: "Eclipses",
    estimatedMinutes: 4,
    observations: {
      realObservations: [
        "During partial lunar eclipses, Earth's dark edge crossing the Moon is always curved like a circle.",
        "During totality, the Moon glows coppery red because Earth's atmosphere bends red sunlight into the shadow.",
      ],
      modelPredictions: [
        "The Moon's orbit is tilted ~5.1°, so most full moons pass above or below Earth's shadow.",
        "Only a sphere casts a circular shadow from every angle—try rotating the flat disk!",
      ],
    },
    tryItYourself: {
      title: "Flashlight shadow test",
      instructions: [
        "Shine a flashlight at a ball in a dark room: its shadow is always a circle.",
        "Now tilt a flat coin or coaster: its shadow turns into an oval or thin line!",
      ],
    },
    conclusion: {
      demonstrates:
        "Earth blocks sunlight during a lunar eclipse, casting its shadow onto the Moon.",
      consistentWithSphere:
        "Across many eclipses at different times and orientations, the shadow edge remains circular.",
      cannotEstablishAlone:
        "A single face-on eclipse couldn't tell a sphere from a face-on disk—repeated eclipses at different angles do.",
    },
  },
  {
    number: "05",
    slug: "day-and-night",
    title: "Chase the sunlight.",
    question: "Why is it sunny here and bedtime there?",
    instruction: "Spin the time slider and watch cities wake up and sleep!",
    challengePrompt: "Make it daytime in Tokyo, or find a city with 24-hour sunlight!",
    discoveryTitle: "Half lit, half in shadow!",
    discoverySummary:
      "As our round planet spins, sunlight sweeps across different countries one after another.",
    accentColor: "#FF9566",
    pastelBg: "#FFF2EC",
    category: "Day & Night",
    estimatedMinutes: 4,
    observations: {
      realObservations: [
        "When it is sunny lunchtime in London or Agadir, it is starry night in Tokyo.",
        "Near June, northern cities like Oslo get nearly 19+ hours of daylight and the Arctic gets midnight sun.",
      ],
      modelPredictions: [
        "Sunlight lights half the globe at once, separated by a giant circular day–night line.",
        "Earth's 23.4° tilt creates summer midnight sun at one pole and winter darkness at the other.",
      ],
    },
    tryItYourself: {
      title: "Call a friend far away",
      instructions: [
        "Check live sky webcams or message someone 6–9 time zones away.",
        "Compare where the Sun is in their sky at the exact same moment.",
      ],
    },
    conclusion: {
      demonstrates:
        "A spinning tilted globe explains time differences, sunsets, and seasons all together.",
      consistentWithSphere:
        "Daylight length changes smoothly with latitude and season just as spherical geometry predicts.",
      cannotEstablishAlone:
        "Clock time zones are human rules; the real evidence is the Sun's position in each city's sky.",
    },
  },
  {
    number: "06",
    slug: "stars-and-latitude",
    title: "Look at the stars.",
    question: "Why do stars change as you travel?",
    instruction: "Slide north or south to watch the night sky tilt!",
    challengePrompt: "Travel to Sydney or Cape Town and spot the Southern Cross!",
    discoveryTitle: "New skies appear as you travel!",
    discoverySummary:
      "Standing at different places on a round Earth aims your sky view in different directions.",
    accentColor: "#4676F5",
    pastelBg: "#EEF5FF",
    category: "Stars",
    estimatedMinutes: 4,
    observations: {
      realObservations: [
        "Travel north and Polaris (the North Star) climbs higher in the sky.",
        "Cross the Equator going south and Polaris disappears, while the Southern Cross rises into view.",
      ],
      modelPredictions: [
        "On a sphere, the North Celestial Pole sits at an angle roughly equal to your northern latitude.",
        "Polaris is ~0.74° from the exact pole, so it traces a tiny circle overhead.",
      ],
    },
    tryItYourself: {
      title: "Spot Polaris with the Big Dipper",
      instructions: [
        "In the Northern Hemisphere on a clear night, follow the two front stars of the Big Dipper's bowl to Polaris.",
        "Notice how high above the horizon it sits—that angle matches your latitude!",
      ],
    },
    conclusion: {
      demonstrates:
        "Travelers north and south stand on differently tilted ground, seeing different stars.",
      consistentWithSphere:
        "Each 111 km south drops Polaris by 1°, matching constant spherical curvature.",
      cannotEstablishAlone:
        "Star heights measure north–south curvature; east–west travel and routes complete the 3D picture.",
    },
  },
  {
    number: "07",
    slug: "flight-routes",
    title: "Fly around the world.",
    question: "Why do flight paths curve on flat maps?",
    instruction: "Pick two cities and tap Fly!",
    challengePrompt: "Fly between Sydney and Santiago and compare the flat map with the globe!",
    discoveryTitle: "Curved on paper, straight on the globe!",
    discoverySummary:
      "The shortest path across a sphere bends when you flatten Earth onto paper.",
    accentColor: "#65C995",
    pastelBg: "#ECF9F2",
    category: "Routes",
    estimatedMinutes: 5,
    observations: {
      realObservations: [
        "Flights from New York to Tokyo curve up near Alaska instead of crossing the middle of the map.",
        "Southern routes like Sydney to Santiago (~11,351 km) are much shorter than a North-Pole flat-disk map predicts.",
      ],
      modelPredictions: [
        "Shortest surface paths follow 'great circles' wrapped tightly around the sphere.",
        "Every flat world map stretches distances—especially far from its center.",
      ],
    },
    tryItYourself: {
      title: "The string-on-a-globe trick",
      instructions: [
        "Stretch a piece of string tightly between New York and Tokyo on a physical globe.",
        "Look at the countries it crosses—then trace that same path onto a flat wall map!",
      ],
    },
    conclusion: {
      demonstrates:
        "Great-circle paths are straight on a sphere and only look curved when squished onto flat paper.",
      consistentWithSphere:
        "Measured distances between southern continents match spherical trigonometry.",
      cannotEstablishAlone:
        "Map software draws on a globe model; real confirmation comes from actual surveyed travel distances.",
    },
  },
  {
    number: "08",
    slug: "gravity",
    title: "Which way is down?",
    question: "Why doesn't anyone fall off?",
    instruction: "Move our explorer around Earth and drop the apple!",
    challengePrompt: "Walk to the bottom of Earth, drop the apple, then tap 'See their view'!",
    discoveryTitle: "Down depends on where you stand!",
    discoverySummary:
      "There's no giant floor in space—gravity always pulls toward Earth's center.",
    accentColor: "#EC6B9A",
    pastelBg: "#FDF0F5",
    category: "Gravity",
    estimatedMinutes: 3,
    observations: {
      realObservations: [
        "Everywhere on Earth—Morocco, Norway, Australia, or Argentina—dropped objects fall straight toward the ground.",
        "Calm water always settles flat perpendicular to a hanging plumb line.",
      ],
      modelPredictions: [
        "Gravity pulls radially inward toward Earth's center with strength g = GM / r².",
        "Flip into any explorer's view and their ground feels flat while space spins around them.",
      ],
    },
    tryItYourself: {
      title: "Plumb line & water check",
      instructions: [
        "Hang a small key on a string next to a still glass of water.",
        "The string always forms a crisp 90° angle with the water—pointing toward Earth's center.",
      ],
    },
    conclusion: {
      demonstrates:
        "Gravity organizes 'up' and 'down' locally around Earth's center.",
      consistentWithSphere:
        "Oceans, air, and people stay evenly pulled onto every side of our round planet.",
      cannotEstablishAlone:
        "Gravity explains why massive planets pull into spheres; the other exhibits measure Earth's curved shape.",
    },
  },
];

export const EXPERIMENT_BY_SLUG: Record<string, ExperimentMeta> = Object.fromEntries(
  EXPERIMENTS.map((exp) => [exp.slug, exp])
);
