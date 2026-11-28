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
  shortDescription: string;
  category: "Geometry" | "Optics & Horizon" | "Astronomy" | "Geodesy" | "Physics";
  estimatedMinutes: number;
  keyDiscovery: string;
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
    connectionToOtherEvidence: string;
  };
  guidedSteps: GuidedStepContent[];
}

export const EXPERIMENTS: ExperimentMeta[] = [
  {
    number: "01",
    slug: "earth-scale",
    title: "Why does Earth look flat?",
    question: "How can something curved appear perfectly flat?",
    shortDescription:
      "Zoom continuously across six orders of magnitude—from an entire 12,742 km planet down to a single human standing on its surface.",
    category: "Geometry",
    estimatedMinutes: 4,
    keyDiscovery:
      "Earth's surface looks locally flat at human scale because Earth's 6,371 km radius is millions of times larger than a person.",
    observations: {
      realObservations: [
        "Standing in an open field or along a calm shoreline, the ground appears flat to the unaided eye.",
        "High-altitude weather balloons and orbital spacecraft reveal a curved limb only when viewing hundreds to thousands of kilometers of Earth simultaneously.",
      ],
      modelPredictions: [
        "Across a 1 km tangent baseline on a sphere of radius 6,371 km, the surface drops by only 7.85 cm.",
        "Across a 5 m human-scale frame, the deviation from a straight tangent line is less than 0.002 mm—far below visual perception.",
      ],
    },
    tryItYourself: {
      title: "Compare curvature on an everyday sphere",
      instructions: [
        "Take a smooth basketball or large exercise ball and look at it from arm's length—its curvature is unmistakable.",
        "Place a tiny 0.1 mm speck of dust on the surface and imagine standing on that speck. Across a strip 1,000 times smaller than the ball's radius, the surface drop is less than one millionth of the radius.",
        "On Earth (radius 6,371,000 m), a 1.7 m person is nearly 3.75 million times smaller than the planet's radius.",
      ],
    },
    conclusion: {
      demonstrates:
        "A curved surface of planetary radius naturally approximates a flat plane over short human-scale distances.",
      consistentWithSphere:
        "The mathematical tangent drop h ≈ x² / (2R) explains why everyday experience gives no obvious visual cue of curvature while wide-field views do.",
      cannotEstablishAlone:
        "Local flatness alone does not prove whether Earth is curved or truly infinite and flat—other geometric and astronomical measurements are required to measure R.",
      connectionToOtherEvidence:
        "Experiments 02 and 03 show how curvature becomes measurable once baselines span kilometers (horizons) or hundreds of kilometers (solar shadows).",
    },
    guidedSteps: [
      {
        id: "planet",
        title: "Planetary scale (12,742 km)",
        description:
          "From space, Earth's entire circular cross-section fits inside the frame. Curvature is immediately obvious because the field of view spans the full diameter.",
        highlightElement: "Full Earth cross-section",
      },
      {
        id: "regional",
        title: "Regional scale (500 km)",
        description:
          "Zooming to 500 km across, the surface still curves gently beneath the tangent reference line, dropping nearly 4.9 km at the edges of a 500 km chord.",
        highlightElement: "Chord sagitta and tangent drop",
      },
      {
        id: "city",
        title: "City scale (50 km)",
        description:
          "At 50 km width, buildings become faintly visible near the center while the tangent line and Earth's surface nearly merge.",
        highlightElement: "Tangent reference line",
      },
      {
        id: "human",
        title: "Human scale (5 m)",
        description:
          "At 5 m across, a person stands comfortably in view. The geometric deviation from flat across this entire frame is about 0.0005 millimeters—visually indistinguishable from a straight line.",
        highlightElement: "Human silhouette & scale bar",
      },
    ],
  },
  {
    number: "02",
    slug: "horizon",
    title: "Ships beyond the horizon",
    question: "Why does the bottom of a distant ship disappear first?",
    shortDescription:
      "Compare a synchronized side-view ray diagram and observer telescope perspective as a ship sails past the geometric horizon.",
    category: "Optics & Horizon",
    estimatedMinutes: 5,
    keyDiscovery:
      "Raising your eye level pushes the geometric horizon farther away; beyond it, curvature hides a ship's hull before its upper mast.",
    observations: {
      realObservations: [
        "When watching large vessels or distant coastal islands across calm water, the waterline and lower hull disappear first while superstructures and masts remain visible.",
        "Climbing to a higher cliff, pier, or upper deck immediately brings part of the previously hidden hull back into view.",
        "Zooming in with binoculars or a telescope enlarges the visible upper structure without restoring the geometrically occluded lower hull.",
      ],
      modelPredictions: [
        "From an eye height of 1.7 m without atmospheric refraction, the geometric horizon lies at approximately 4.65 km.",
        "At 20 km distance for a 1.7 m observer, roughly 18.5 m of the lower ship is geometrically hidden below the tangent line of sight.",
      ],
    },
    tryItYourself: {
      title: "Two-elevation shoreline observation",
      instructions: [
        "Visit a wide lake or calm ocean coast where a distant ship, lighthouse, or island sits near the horizon.",
        "Observe first from near water level (crouching or sitting near the shore) and note where the waterline meets the horizon.",
        "Immediately climb to an elevated promenade, pier, or bluff 10–30 m higher and look again with binoculars: the horizon recedes and lower features reappear.",
      ],
    },
    conclusion: {
      demonstrates:
        "An opaque curved surface creates a tangent line of sight that blocks lower portions of objects beyond the horizon distance.",
      consistentWithSphere:
        "Both the height-dependent horizon distance d ≈ √(2Rh) and bottom-up occlusion match spherical geometry, unlike pure perspective shrinkage on a flat plane.",
      cannotEstablishAlone:
        "Real ocean viewing is affected by atmospheric refraction, waves, and haze, which shift apparent horizon distances slightly compared with vacuum geometry.",
      connectionToOtherEvidence:
        "Horizon geometry uses the same planetary radius R ≈ 6,371 km that explains local flatness in Experiment 01 and shadow angles in Experiment 03.",
    },
    guidedSteps: [
      {
        id: "before-horizon",
        title: "Inside the horizon",
        description:
          "While the ship is closer than the observer's tangent horizon distance, the entire hull and mast sit above the line of sight.",
        highlightElement: "Full ship above tangent ray",
      },
      {
        id: "crossing-horizon",
        title: "Reaching the horizon point",
        description:
          "At the tangent distance (about 4.65 km for a 1.7 m eye height), the waterline touches the exact geometric horizon.",
        highlightElement: "Horizon tangent point",
      },
      {
        id: "hull-down",
        title: "Bottom-up occlusion",
        description:
          "Beyond the horizon, Earth's curved water surface rises between the observer and the lower hull. Optical zoom enlarges the upper mast, but cannot look through water.",
        highlightElement: "Hidden hull height H",
      },
      {
        id: "climb-higher",
        title: "Raising observer elevation",
        description:
          "Increasing observer height shifts the tangent point outward, revealing parts of the ship that were hidden from sea level.",
        highlightElement: "Extended line of sight",
      },
    ],
  },
  {
    number: "03",
    slug: "eratosthenes",
    title: "Measuring Earth with shadows",
    question: "Can two sticks reveal the size of a planet?",
    shortDescription:
      "Recreate Eratosthenes' classic solar-noon shadow experiment across two latitudes and test your own measurements.",
    category: "Geometry",
    estimatedMinutes: 5,
    keyDiscovery:
      "Systematic differences in simultaneous solar noon shadow angles across north–south distances yield Earth's ~40,000 km circumference.",
    observations: {
      realObservations: [
        "At local solar noon on the June solstice in Aswan (near the Tropic of Cancer), vertical objects cast virtually no shadow.",
        "At the same time in Alexandria roughly 800 km to the north, a vertical gnomon casts a measurable shadow angled about 7.2° from the vertical.",
      ],
      modelPredictions: [
        "Assuming parallel rays from a very distant Sun, the difference in shadow angles Δθ equals the central angle between the two cities at Earth's center.",
        "With D = 800 km and Δθ = 7.2°, C = 360° × 800 / 7.2° = 40,000 km—within ~0.2% of the modern meridional circumference (40,008 km).",
      ],
    },
    tryItYourself: {
      title: "Classroom two-school shadow measurement",
      instructions: [
        "Partner with another observer or school at a different latitude (ideally several hundred kilometers north or south).",
        "Place a straight vertical stick on level ground using a plumb line or carpenter's level and measure its exact height.",
        "Measure the shadow length at exact local solar noon (when the shadow points due north/south and reaches its shortest length) and compute θ = arctan(shadow / height).",
      ],
      safetyNote: "Never look directly at the Sun while aligning sticks or measuring shadows.",
    },
    conclusion: {
      demonstrates:
        "Parallel sunlight striking a curved surface produces solar zenith angles that change linearly with meridional arc distance.",
      consistentWithSphere:
        "Across three or more latitudes simultaneously, shadow angles follow Δθ = D / R—matching spherical geometry across the whole meridian.",
      cannotEstablishAlone:
        "Two shadow measurements alone can also be algebraically matched by a flat plane with a nearby Sun; adding a third latitude distinguishes the two models.",
      connectionToOtherEvidence:
        "The radius derived from solar shadows (~6,366–6,371 km) matches the radius inferred from horizons (Experiment 02) and celestial pole altitudes (Experiment 06).",
    },
    guidedSteps: [
      {
        id: "parallel-rays",
        title: "Parallel rays from a distant Sun",
        description:
          "Because the Sun is ~150 million km away, sunlight arriving across Earth is nearly parallel. On a flat surface, identical vertical sticks would cast identical shadows.",
        highlightElement: "Parallel sunlight rays",
      },
      {
        id: "two-locations",
        title: "Syene and Alexandria",
        description:
          "In Syene, noon solstice sunlight shines straight down a vertical well. In Alexandria to the north, the local vertical tilts by ~7.2° relative to the incoming rays.",
        highlightElement: "Stick shadows at both cities",
      },
      {
        id: "central-angle",
        title: "Geometry at Earth's center",
        description:
          "By alternate interior angles on parallel rays, the 7.2° shadow angle difference equals the central angle separating the two cities inside Earth.",
        highlightElement: "Central angle arc Δθ",
      },
      {
        id: "circumference",
        title: "Scaling to the full circle",
        description:
          "Since 7.2° is 1/50th of a full 360° circle, multiplying the ~800 km surface distance by 50 yields ~40,000 km.",
        highlightElement: "Full Earth circumference arc",
      },
    ],
  },
  {
    number: "04",
    slug: "lunar-eclipse",
    title: "Earth's shadow on the Moon",
    question: "Why is Earth's shadow curved during lunar eclipses?",
    shortDescription:
      "Orbit the Moon through Earth's penumbra and umbra in 3D and compare the shadow cast by a sphere versus a flat circular disk.",
    category: "Astronomy",
    estimatedMinutes: 5,
    keyDiscovery:
      "Every lunar eclipse casts a circular shadow regardless of Earth's rotation angle—consistent with a sphere, not a thin flat disk.",
    observations: {
      realObservations: [
        "During partial lunar eclipses, Earth's dark umbral boundary sweeping across the bright lunar face is consistently a circular arc.",
        "Lunar eclipses occur at different times of night and different Earth orientations, yet the shadow silhouette remains circular rather than elliptical or line-shaped.",
        "During totality, the Moon turns coppery red instead of vanishing completely because Earth's atmosphere refracts and scatters sunlight into the umbra.",
      ],
      modelPredictions: [
        "Because the Moon's orbit is tilted ~5.145° to the ecliptic, most full moons pass north or south of Earth's shadow cone.",
        "Only when full moon coincides near an orbital node does the Moon cross Earth's penumbra and umbra.",
      ],
    },
    tryItYourself: {
      title: "Sphere vs. disk shadow test with a flashlight",
      instructions: [
        "In a dimly lit room, shine a single bright flashlight onto a smooth wall from several meters away.",
        "Hold a ball (sphere) in the beam and rotate it at every angle: the shadow remains a circle.",
        "Replace the ball with a flat coaster or coin (disk) and tilt it: only when face-on is the shadow circular; tilted orientations cast ovals or thin lines.",
      ],
    },
    conclusion: {
      demonstrates:
        "Lunar eclipses occur when Earth passes directly between the Sun and Moon, projecting Earth's umbral shadow onto the lunar surface.",
      consistentWithSphere:
        "A sphere is the only 3D solid that casts a circular cross-sectional shadow from every rotational orientation.",
      cannotEstablishAlone:
        "A single lunar eclipse occurring directly overhead could resemble a disk facing the Sun; it is the consistency of circular shadows across many orientations that favors a sphere.",
      connectionToOtherEvidence:
        "Aristotle noted circular eclipse shadows alongside changing star altitudes (Experiment 06) as independent proofs of Earth's sphericity.",
    },
    guidedSteps: [
      {
        id: "alignment",
        title: "Sun–Earth–Moon alignment",
        description:
          "During a full moon, the Moon sits on the side of Earth opposite the Sun. Note that object sizes and distances are exaggerated here so the cones remain readable.",
        highlightElement: "Sun, Earth, and Moon alignment",
      },
      {
        id: "penumbra",
        title: "Entering the penumbra",
        description:
          "In the outer penumbral cone, Earth blocks only part of the Sun's disk, causing a subtle shading across the Moon.",
        highlightElement: "Penumbral cone",
      },
      {
        id: "partial-umbra",
        title: "Curved umbral edge",
        description:
          "As the Moon enters the dark central umbra, Earth's curved boundary slices cleanly across the lunar disk.",
        highlightElement: "Umbra intersection on Moon close-up",
      },
      {
        id: "sphere-vs-disk",
        title: "Why a sphere beats a disk",
        description:
          "Compare the shadow silhouettes below: rotating a sphere always casts a circle, whereas tilting a flat disk stretches its shadow into an ellipse or thin line.",
        highlightElement: "Sphere vs. disk comparison",
      },
    ],
  },
  {
    number: "05",
    slug: "day-and-night",
    title: "Day, night and time zones",
    question: "Why is it daytime in one country and nighttime in another?",
    shortDescription:
      "Rotate a sunlit 3D Earth across UTC hours and seasons to compare solar elevation, terminators, local solar time, and civil time zones.",
    category: "Astronomy",
    estimatedMinutes: 5,
    keyDiscovery:
      "Earth's rotation on a ~23.4° tilted axis exposes half the globe to sunlight at once, producing synchronized day, night, and seasonal day-length cycles.",
    observations: {
      realObservations: [
        "When it is midday in London or Agadir, it is night in Tokyo and early morning in New York.",
        "Live daylight maps and international phone calls confirm that sunset sweeps smoothly westward at ~15° of longitude per hour.",
        "In June, northern high-latitude cities such as Oslo experience nearly 19 hours of daylight while polar regions see 24-hour sun; in December the pattern reverses.",
      ],
      modelPredictions: [
        "Illumination follows the geometric dot product n · s between a city's outward surface normal n and the unit Sun direction s.",
        "The day–night terminator forms a great circle where n · s = 0, tilted seasonally by ±23.44°.",
      ],
    },
    tryItYourself: {
      title: "Check sunlight across longitudes",
      instructions: [
        "Look up live public webcams or call a friend in a city 6–9 hours ahead or behind your longitude.",
        "Compare the Sun's direction and altitude in both locations at the exact same UTC instant.",
        "Note how civil time zones follow political boundaries, whereas true solar noon tracks longitude continuously.",
      ],
    },
    conclusion: {
      demonstrates:
        "A rotating spherical Earth illuminated by distant parallel sunlight simultaneously explains global time differences, sunsets, and seasons.",
      consistentWithSphere:
        "The great-circle terminator and the polar day/night inversion between Northern and Southern Hemispheres follow directly from axial tilt on a globe.",
      cannotEstablishAlone:
        "Civil clock times are human conventions; the physical evidence comes from comparing solar elevation and daylight duration across latitudes and longitudes.",
      connectionToOtherEvidence:
        "Solar elevation across latitudes connects directly to Eratosthenes' noon shadow measurements (Experiment 03) and star positions (Experiment 06).",
    },
    guidedSteps: [
      {
        id: "half-lit",
        title: "One sunlit hemisphere",
        description:
          "At every instant, distant sunlight illuminates half of the spherical Earth (where n · s > 0) while the opposite hemisphere lies in shadow.",
        highlightElement: "Day–night terminator",
      },
      {
        id: "rotation-time",
        title: "Rotation creates local solar time",
        description:
          "As Earth rotates eastward 15° per hour, solar noon sweeps steadily westward across Agadir, London, New York, and Tokyo.",
        highlightElement: "Subsolar meridian & city markers",
      },
      {
        id: "equinox",
        title: "Equinox symmetry",
        description:
          "Near March 20 and September 22, the terminator passes straight through both poles, giving ~12 hours of daylight everywhere on Earth.",
        highlightElement: "Polar terminator alignment",
      },
      {
        id: "solstice",
        title: "Solstice & polar day/night",
        description:
          "Earth's 23.4° axial tilt tips the North Pole toward the Sun in June (midnight sun in the Arctic, polar night in Antarctica) and reverses in December.",
        highlightElement: "Tilted axis & polar circles",
      },
    ],
  },
  {
    number: "06",
    slug: "stars-and-latitude",
    title: "Stars and latitude",
    question: "Why do we see different stars from different places on Earth?",
    shortDescription:
      "Travel from the North Pole to the South Pole and watch how the altitude of celestial poles and visible constellations transform.",
    category: "Astronomy",
    estimatedMinutes: 5,
    keyDiscovery:
      "The altitude of the celestial pole matches your geographic latitude—rising 1° for every ~111 km traveled poleward.",
    observations: {
      realObservations: [
        "Travelers moving north see Polaris climb steadily higher above the northern horizon, while southern constellations disappear below the southern horizon.",
        "South of the Equator, Polaris vanishes completely and observers navigate by southern constellations like Crux (the Southern Cross) circling the south celestial pole.",
        "In the Northern Hemisphere facing north, stars appear to circle counter-clockwise around the north celestial pole; facing south in the Southern Hemisphere, they appear to circle clockwise around the south celestial pole.",
      ],
      modelPredictions: [
        "On a sphere, an observer's local horizon tilts by their latitude angle φ relative to Earth's equatorial plane.",
        "Consequently, the north celestial pole stands at altitude h ≈ φ in the Northern Hemisphere, and the south celestial pole stands at |φ| in the Southern Hemisphere.",
      ],
    },
    tryItYourself: {
      title: "Estimate your latitude with the Big Dipper",
      instructions: [
        "On a clear dark night in the Northern Hemisphere, locate the Big Dipper (Ursa Major) and follow the two outer 'pointer' stars of its bowl (Merak to Dubhe) about five times their separation to Polaris.",
        "Hold a fist at arm's length (~10° per fist) or use a simple inclinometer straw + protractor to estimate Polaris's angle above a level horizon.",
        "Compare that angle against your known geographic latitude—it matches within roughly one degree.",
      ],
    },
    conclusion: {
      demonstrates:
        "Because observers at different latitudes stand on differently tilted tangent planes, their local horizons cut the celestial sphere at different angles.",
      consistentWithSphere:
        "A 1° shift in pole altitude per ~111 km of north–south travel directly measures the constant curvature of Earth's meridians.",
      cannotEstablishAlone:
        "Stellar altitude measures meridian curvature; longitudinal rotation and southern sky continuity are confirmed together with Experiments 05 and 07.",
      connectionToOtherEvidence:
        "Historically, navigators used Polaris altitude together with noon solar angles (Experiment 03) to establish spherical latitude.",
    },
    guidedSteps: [
      {
        id: "north-pole",
        title: "At the North Pole (+90°)",
        description:
          "Your local horizon lies parallel to the equator. The north celestial pole sits directly overhead at 90°, and no southern-hemisphere stars ever rise.",
        highlightElement: "Overhead north celestial pole",
      },
      {
        id: "mid-north",
        title: "Mid-northern latitudes (London / Agadir)",
        description:
          "Traveling south tilts your horizon plane forward. Polaris drops toward the northern horizon to match your latitude (~51.5° in London, ~30.4° in Agadir).",
        highlightElement: "Pole altitude arc ≈ latitude",
      },
      {
        id: "equator",
        title: "At the Equator (0°)",
        description:
          "Both celestial poles sit right on opposite horizons (north and south). Over 24 hours, nearly the entire sky—both northern and southern constellations—becomes visible.",
        highlightElement: "Poles on opposite horizons",
      },
      {
        id: "southern-sky",
        title: "Southern Hemisphere (Cape Town / Sydney)",
        description:
          "Polaris drops below the northern horizon. Looking south, Crux and the south celestial pole rise to |latitude|, rotating clockwise around the south pole.",
        highlightElement: "Crux & south celestial pole",
      },
    ],
  },
  {
    number: "07",
    slug: "flight-routes",
    title: "Flight routes and circumnavigation",
    question: "Why do the shortest flight routes look curved on a flat map?",
    shortDescription:
      "Compare great-circle arcs, rhumb lines, 2D map projections, and a calibrated azimuthal flat-disk model across global routes.",
    category: "Geodesy",
    estimatedMinutes: 6,
    keyDiscovery:
      "Shortest paths on Earth follow spherical great circles; flat maps stretch distances—especially in the Southern Hemisphere—producing curved arcs.",
    observations: {
      realObservations: [
        "Great-circle routes between North America and East Asia pass near the Arctic rather than straight across the mid-Pacific as Mercator maps suggest.",
        "Southern Hemisphere routes such as Sydney–Santiago or Johannesburg–Perth cover ~11,360 km and ~8,310 km respectively, matching spherical geodesy rather than stretched flat-disk chords.",
      ],
      modelPredictions: [
        "Spherical Haversine distances match real geodetic surface distances within ~0.5% (the tiny difference being Earth's slight oblate flattening).",
        "A North-Pole-centered Azimuthal Equidistant flat-disk model calibrated to meridional distance over-predicts Sydney–Santiago by more than double.",
      ],
    },
    tryItYourself: {
      title: "Measure shortest paths on a physical globe",
      instructions: [
        "Take a physical classroom globe and stretch a piece of string tightly between New York and Tokyo, or Sydney and Santiago.",
        "Notice the taut string follows a great circle—often passing surprisingly far north or south compared with a flat wall map.",
        "Plot the cities the string crosses onto a flat Mercator map: the straight path on the sphere bends into a dramatic curve on paper.",
      ],
    },
    conclusion: {
      demonstrates:
        "Any flat map of a curved planet must distort distances, areas, or directions; great-circle geodesics appear curved only because the paper is flat.",
      consistentWithSphere:
        "Both northern polar routes and trans-southern ocean distances obey spherical trigonometry across all longitudes.",
      cannotEstablishAlone:
        "Map projection software assumes a globe; real validation comes from comparing model predictions against independently surveyed geodetic distances and travel measurements.",
      connectionToOtherEvidence:
        "Confirms global longitudinal closure and connects directly to time zones (Experiment 05) and planetary dimensions (Experiment 01).",
    },
    guidedSteps: [
      {
        id: "mercator-illusion",
        title: "The flat-map illusion",
        description:
          "On a Mercator map, a straight line (rhumb line) keeps a constant compass bearing, not the shortest distance. Real great-circle routes bend toward the nearest pole.",
        highlightElement: "Great circle vs. rhumb line",
      },
      {
        id: "northern-arc",
        title: "New York → Tokyo via the Arctic",
        description:
          "On the 3D globe, the taut shortest path between New York and Tokyo skims Alaska and northern Canada—appearing dramatically arched on a 2D map.",
        highlightElement: "3D globe great-circle arc",
      },
      {
        id: "southern-test",
        title: "Southern Hemisphere distance test",
        description:
          "Compare Sydney → Santiago on the globe (~11,360 km) versus a North-Pole-centered flat-disk hypothesis, which stretches southern longitudes far beyond physical distance.",
        highlightElement: "Flat-disk vs. globe distance",
      },
      {
        id: "projection-switch",
        title: "Switching map projections",
        description:
          "Switch to Orthographic or Azimuthal Equidistant projections to see how different mathematical flattenings preserve different properties while distorting others.",
        highlightElement: "Map projection switcher",
      },
    ],
  },
  {
    number: "08",
    slug: "gravity",
    title: "Gravity and the meaning of down",
    question: "Why don't people on the opposite side of Earth fall off?",
    shortDescription:
      "Place observers anywhere around Earth, drop objects under radial gravity, and rotate into their local horizon frame.",
    category: "Physics",
    estimatedMinutes: 4,
    keyDiscovery:
      "'Down' is not a universal cosmic direction—it is the local direction of gravitational pull toward Earth's center.",
    observations: {
      realObservations: [
        "Plumb lines everywhere on Earth hang perpendicular to calm water surfaces, regardless of hemisphere.",
        "People in New Zealand, Argentina, Morocco, and Norway all feel weight pulling steadily toward the ground beneath their feet.",
        "High-precision gravimeters show g ≈ 9.81 m/s² near sea level and slightly lower values on high mountains and at the equator.",
      ],
      modelPredictions: [
        "Under Newtonian gravitation g = GM / r², acceleration always points radially inward toward Earth's center of mass.",
        "At an altitude equal to one Earth radius above the surface (r = 2R), gravitational acceleration drops to one-quarter (~2.45 m/s²) of its surface value.",
      ],
    },
    tryItYourself: {
      title: "Plumb line and level water check",
      instructions: [
        "Tie a small weight to a string to make a simple plumb bob and hold it still beside a clear glass of water.",
        "Notice the string hangs strictly perpendicular to the calm horizontal water surface—defining 'vertical' and 'horizontal' locally.",
        "Every observer around the globe sees the same local perpendicular relationship because gravity pulls toward Earth's center.",
      ],
    },
    conclusion: {
      demonstrates:
        "Gravity organizes directions locally around Earth's center of mass rather than pulling everything toward the bottom of a cosmic room.",
      consistentWithSphere:
        "Radial gravity explains how oceans, atmosphere, and people remain bound evenly across all latitudes without anyone hanging 'upside down'.",
      cannotEstablishAlone:
        "Gravity alone explains why a massive body pulls inward into a hydrostatic spheroid, while geometric experiments (02, 03, 06, 07) directly measure Earth's shape and radius.",
      connectionToOtherEvidence:
        "Explains why the local horizon in Experiments 01, 02, and 06 always sits perpendicular to the plumb line at every point on Earth.",
    },
    guidedSteps: [
      {
        id: "cosmic-myth",
        title: "No universal 'bottom'",
        description:
          "Space has no floor. Arrows pointing straight down on a flat diagram confuse screen orientation with physical gravity.",
        highlightElement: "Global observer orientations",
      },
      {
        id: "radial-pull",
        title: "Gravity points inward",
        description:
          "In a spherically symmetric model, Newtonian gravity pulls every mass radially toward Earth's center—defining local 'down' at every latitude.",
        highlightElement: "Radial gravity vectors",
      },
      {
        id: "drop-test",
        title: "Dropping an object anywhere",
        description:
          "Release the test sphere at any position around Earth: it accelerates strictly along the radial vector toward the center and stops at the local surface.",
        highlightElement: "Falling object trajectory",
      },
      {
        id: "local-frame",
        title: "Switching to local perspective",
        description:
          "Rotate the camera into the observer's own reference frame: the tangent horizon becomes flat horizontal ground, and gravity points straight down.",
        highlightElement: "Local horizontal tangent frame",
      },
    ],
  },
];

export const EXPERIMENT_BY_SLUG: Record<string, ExperimentMeta> = Object.fromEntries(
  EXPERIMENTS.map((exp) => [exp.slug, exp])
);
