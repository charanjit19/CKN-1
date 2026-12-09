// ============================================================================
// ROBOFIESTA '26 — ORGANIZER DATA & PLACEHOLDER CONFIGURATION
// Organizers: Update any field marked [PLACEHOLDER] or [TBC] before publishing.
// ============================================================================

window.ROBOFIESTA_DATA = {
  fest: {
    name: "ROBOFIESTA",
    edition: "'26",
    tagline: "National Robotics, Autonomous Systems & Hardware Build Fest",
    datesDisplay: "Feb 19–21, 2027",
    datesIsPlaceholder: true,
    openingIso: "2027-02-19T09:00:00+05:30",
    venueName: "Central Tech Arena & Robotics Pavilion",
    venueCampus: "Main Engineering Campus, Block C [PLACEHOLDER: Campus & City]",
    totalPrizePool: "₹2,93,000+",
    helplinePhone: "+91 90000 00000 [Placeholder]",
    helplineHours: "Mon–Sat, 9:30 AM – 6:30 PM IST",
    email: "desk@robofiesta.example.edu [Placeholder]",
    organizerDemoUser: "admin@robofiesta",
    organizerDemoPass: "robo2026"
  },

  tracks: [
    { id: "all", label: "All Events", badge: "All", color: "#0F172A", image: "assets/event-robowars.jpg" },
    { id: "Combat", label: "RoboWars", badge: "Combat", color: "#E11D48", image: "assets/event-robowars.jpg" },
    { id: "Autonomous", label: "Line & Maze", badge: "Auto", color: "#0284C7", image: "assets/event-linefollower.jpg" },
    { id: "Aerial", label: "Drone Prix", badge: "Aerial", color: "#7C3AED", image: "assets/event-drone.jpg" },
    { id: "AI & Software", label: "AI Vision", badge: "AI Lab", color: "#059669", image: "assets/event-aivision.jpg" },
    { id: "Sports", label: "RoboSoccer", badge: "Sports", color: "#EA580C", image: "assets/event-robosoccer.jpg" },
    { id: "CAD & Arm", label: "Mech Arm", badge: "Kinematics", color: "#2563EB", image: "assets/event-arm.jpg" },
    { id: "Workshops", label: "Workshops", badge: "Labs", color: "#D97706", image: "assets/kit-arduino.jpg" }
  ],

  events: [
    {
      id: "robowars-15kg",
      maxSlots: 24,
      kind: "competition",
      proArena: true,
      spotlightOrder: 1,
      title: "RoboWars 15kg Clash",
      shortTag: "15kg Full-Combat Steel Cage",
      brandMark: "ARENA-X",
      category: "Combat",
      prizeHeadline: "Prize ₹50,000",
      prizeBreakdown: ["1st: ₹30,000 + Trophy", "2nd: ₹15,000", "3rd: ₹5,000 (Best Design)"],
      teamMin: 2,
      teamMax: 5,
      teamLabel: "Teams of 2–5",
      day: "Day 2 & Day 3",
      venue: "Arena A — Polycarbonate Cage [Placeholder Hall]",
      entryFee: "₹600 / team [TBC]",
      image: "assets/event-robowars.jpg",
      accentColor: "#E11D48",
      summary: "High-torque kinetic drum, spinner, and wedge combat bots battle inside an enclosed polycarbonate arena over 3-minute rounds.",
      rules: [
        "Maximum bot weight is 15.0 kg including battery pack (1% scale tolerance).",
        "Dimensions must fit within a 600mm × 600mm × 500mm starting cube.",
        "Active weapons allowed; flame, liquid, EMP, and entanglement weapons are strictly banned.",
        "Fail-safe kill switch and LiPo-safe charging bag are mandatory during tech inspection.",
        "Knockout, immobilisation for 10 seconds, or judge damage/aggression score decides winners."
      ],
      contactName: "Vikram Rao [Placeholder Lead]",
      contactPhone: "+91 90000 11101 [Placeholder]",
      contactEmail: "combat@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "drone-prix",
      maxSlots: 28,
      kind: "competition",
      proArena: true,
      spotlightOrder: 2,
      title: "FPV Micro-Drone Prix",
      shortTag: "LED Gate Obstacle Sprint",
      brandMark: "SKYGRID",
      category: "Aerial",
      prizeHeadline: "Prize ₹35,000",
      prizeBreakdown: ["1st: ₹20,000", "2nd: ₹10,000", "3rd: ₹5,000"],
      teamMin: 1,
      teamMax: 3,
      teamLabel: "Teams of 1–3",
      day: "Day 2",
      venue: "Drone Net Cage — Courtyard [Placeholder]",
      entryFee: "₹400 / team [TBC]",
      image: "assets/event-drone.jpg",
      accentColor: "#7C3AED",
      summary: "Navigate a multi-elevation illuminated gate course in time-trial heats and 4-pilot knockouts inside our netted flight cage.",
      rules: [
        "Propeller guards are mandatory for all sub-250g micro and 3-inch cinewhoop classes.",
        "2.4GHz ELRS / Crossfire and 5.8GHz VTX capped at 25mW–100mW during heats.",
        "Each pilot gets 2 timed qualifier laps; top 8 advance to head-to-head brackets.",
        "Missing a gate incurs a 5-second penalty unless re-flown cleanly."
      ],
      contactName: "Ananya Sen [Placeholder Lead]",
      contactPhone: "+91 90000 11102 [Placeholder]",
      contactEmail: "aerial@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "mars-rover-trial",
      maxSlots: 20,
      kind: "competition",
      proArena: true,
      spotlightOrder: 3,
      title: "Terrain Rover Challenge",
      shortTag: "All-Terrain Sample Retrieval",
      brandMark: "ROVEROPS",
      category: "Autonomous",
      prizeHeadline: "Prize ₹40,000",
      prizeBreakdown: ["1st: ₹24,000", "2nd: ₹11,000", "3rd: ₹5,000"],
      teamMin: 3,
      teamMax: 5,
      teamLabel: "Teams of 3–5",
      day: "Day 3",
      venue: "Outdoor Basalt Pit [Placeholder]",
      entryFee: "₹500 / team [TBC]",
      image: "assets/event-rover.jpg",
      accentColor: "#0284C7",
      summary: "Build a rocker-bogie or tracked rover capable of climbing rubble slopes, reading AprilTags, and retrieving payload canisters.",
      rules: [
        "Maximum footprint 750mm × 650mm; onboard power only (up to 24V DC).",
        "Line-of-sight is blocked for finals — teams navigate via live telemetry/FPV feed.",
        "Bonus multiplier awarded for autonomous waypoint lock without manual joystick override."
      ],
      contactName: "Karthik Iyer [Placeholder Lead]",
      contactPhone: "+91 90000 11103 [Placeholder]",
      contactEmail: "rover@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "ai-vision-quest",
      maxSlots: 30,
      kind: "competition",
      proArena: true,
      spotlightOrder: 4,
      title: "VisionBot AI Challenge",
      shortTag: "Real-Time Object & Path Autonomy",
      brandMark: "NEURALBOT",
      category: "AI & Software",
      prizeHeadline: "Prize ₹30,000",
      prizeBreakdown: ["1st: ₹18,000", "2nd: ₹8,000", "3rd: ₹4,000"],
      teamMin: 2,
      teamMax: 4,
      teamLabel: "Teams of 2–4",
      day: "Day 2",
      venue: "AI Robotics Lab 1 [Placeholder]",
      entryFee: "₹350 / team [TBC]",
      image: "assets/event-aivision.jpg",
      accentColor: "#059669",
      summary: "Deploy edge computer-vision models on Raspberry Pi, Jetson, or depth-camera bots to classify targets and dodge dynamic obstacles.",
      rules: [
        "All inference must run locally on the bot without cloud API calls.",
        "Arena lighting is fixed at 450 lux; no external fiducial markers may be added by teams.",
        "Pre-trained open-source backbones are allowed if model weights are disclosed at check-in."
      ],
      contactName: "Sneha Verma [Placeholder Lead]",
      contactPhone: "+91 90000 11104 [Placeholder]",
      contactEmail: "vision@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "line-follower-pro",
      maxSlots: 40,
      kind: "competition",
      proArena: false,
      spotlightOrder: 5,
      title: "Velocity Line Follower",
      shortTag: "High-Speed PID & Grid Sprint",
      brandMark: "PID-RUSH",
      category: "Autonomous",
      prizeHeadline: "Prize ₹25,000",
      prizeBreakdown: ["1st: ₹15,000", "2nd: ₹7,000", "3rd: ₹3,000"],
      teamMin: 1,
      teamMax: 3,
      teamLabel: "Teams of 1–3",
      day: "Day 1",
      venue: "Tech Hall B — Track 1 [Placeholder]",
      entryFee: "₹250 / team [TBC]",
      image: "assets/event-linefollower.jpg",
      accentColor: "#0EA5E9",
      summary: "Razor-sharp PID tuning meets high-RPM N20 motors across acute hairpins, dashed gaps, and inverted white-on-black segments.",
      rules: [
        "Maximum bot dimensions: 220mm × 220mm; must be 100% autonomous.",
        "2-minute calibration window allowed before official timed run begins.",
        "Maximum 3 restarts per run; fastest clean checkpoint-to-finish time wins."
      ],
      contactName: "Rohan Deshmukh [Placeholder Lead]",
      contactPhone: "+91 90000 11105 [Placeholder]",
      contactEmail: "autonomy@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "robosoccer-cup",
      maxSlots: 24,
      kind: "competition",
      proArena: false,
      spotlightOrder: 6,
      title: "RoboSoccer 3v3 Cup",
      shortTag: "Omni-Wheel Striker League",
      brandMark: "TURFCUP",
      category: "Sports",
      prizeHeadline: "Prize ₹25,000",
      prizeBreakdown: ["1st: ₹15,000", "2nd: ₹7,000", "3rd: ₹3,000"],
      teamMin: 2,
      teamMax: 4,
      teamLabel: "Teams of 2–4",
      day: "Day 1 & Day 2",
      venue: "Turf Arena — Atrium [Placeholder]",
      entryFee: "₹350 / team [TBC]",
      image: "assets/event-robosoccer.jpg",
      accentColor: "#EA580C",
      summary: "Fast-paced 2-on-2 or 3-on-3 wireless bot soccer with spring-loaded kickers, holonomic drives, and sudden-death penalty shootouts.",
      rules: [
        "Weight limit 3.0 kg per bot; max size 250mm × 250mm.",
        "Ball-trapping grippers that enclose >30% of the ball circumference are disallowed.",
        "Two 3-minute halves per match; deliberate ramming without ball intent draws a yellow card."
      ],
      contactName: "Nikhil Joshi [Placeholder Lead]",
      contactPhone: "+91 90000 11106 [Placeholder]",
      contactEmail: "soccer@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "sumo-autonomous",
      maxSlots: 32,
      kind: "competition",
      proArena: false,
      spotlightOrder: 7,
      title: "Autonomous Sumo Dohyo",
      shortTag: "3kg Sensor-Guided Ring Push",
      brandMark: "DOHYO-3K",
      category: "Combat",
      prizeHeadline: "Prize ₹20,000",
      prizeBreakdown: ["1st: ₹12,000", "2nd: ₹5,000", "3rd: ₹3,000"],
      teamMin: 1,
      teamMax: 3,
      teamLabel: "Teams of 1–3",
      day: "Day 1",
      venue: "Arena B — Dohyo Ring [Placeholder]",
      entryFee: "₹250 / team [TBC]",
      image: "assets/event-sumo.jpg",
      accentColor: "#DC2626",
      summary: "Pure autonomous torque and ToF edge-detection on a 154cm matte-black ring. Stay inside the white border and push rivals out.",
      rules: [
        "Max weight 3.0 kg; footprint 200mm × 200mm (height unlimited).",
        "Mandatory 5-second start delay after referee triggers IR start module or button.",
        "Best-of-3 rounds per bout; no destructive spinning blades or suction fans >20N."
      ],
      contactName: "Vikram Rao [Placeholder Lead]",
      contactPhone: "+91 90000 11101 [Placeholder]",
      contactEmail: "sumo@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "arm-kinematics",
      maxSlots: 24,
      kind: "competition",
      proArena: false,
      spotlightOrder: 8,
      title: "6-Axis Arm Pick & Place",
      shortTag: "Inverse Kinematics Precision",
      brandMark: "MECH-ARM",
      category: "CAD & Arm",
      prizeHeadline: "Prize ₹20,000",
      prizeBreakdown: ["1st: ₹12,000", "2nd: ₹5,000", "3rd: ₹3,000"],
      teamMin: 1,
      teamMax: 3,
      teamLabel: "Teams of 1–3",
      day: "Day 2",
      venue: "Mechatronics Bay [Placeholder]",
      entryFee: "₹300 / team [TBC]",
      image: "assets/event-arm.jpg",
      accentColor: "#2563EB",
      summary: "Program or build a multi-DOF robotic manipulator to sort color-coded blocks onto elevated target slots within 4 minutes.",
      rules: [
        "Teams may bring custom 3D-printed arms or use the arena's standardized 6-DOF kit.",
        "Pre-programmed trajectories and camera-assisted inverse kinematics both eligible.",
        "Accuracy tolerance within ±3mm earns full placement bonus points."
      ],
      contactName: "Divya Kapoor [Placeholder Lead]",
      contactPhone: "+91 90000 11107 [Placeholder]",
      contactEmail: "kinematics@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "maze-micromouse",
      maxSlots: 36,
      kind: "competition",
      proArena: false,
      spotlightOrder: 9,
      title: "Micromouse Maze Sprint",
      shortTag: "Flood-Fill Shortest Path",
      brandMark: "FLOOD-X",
      category: "Autonomous",
      prizeHeadline: "Prize ₹18,000",
      prizeBreakdown: ["1st: ₹10,000", "2nd: ₹5,000", "3rd: ₹3,000"],
      teamMin: 1,
      teamMax: 2,
      teamLabel: "Teams of 1–2",
      day: "Day 1",
      venue: "Tech Hall B — Maze Grid [Placeholder]",
      entryFee: "₹200 / team [TBC]",
      image: "assets/event-linefollower.jpg",
      accentColor: "#0891B2",
      summary: "Pocket-sized autonomous mice map a 16×16 wooden labyrinth using flood-fill algorithms and execute a blistering speed run to center.",
      rules: [
        "Standard 180mm × 180mm cell maze with 50mm high walls.",
        "Mouse footprint must fit comfortably inside 160mm × 160mm.",
        "Total 7-minute session includes mapping runs and fastest speed-run record."
      ],
      contactName: "Rohan Deshmukh [Placeholder Lead]",
      contactPhone: "+91 90000 11105 [Placeholder]",
      contactEmail: "maze@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "robo-hackathon",
      maxSlots: 30,
      kind: "competition",
      proArena: false,
      spotlightOrder: 10,
      title: "24-Hr Embedded Buildathon",
      shortTag: "Hardware + Firmware Prototype",
      brandMark: "FORGE-24",
      category: "AI & Software",
      prizeHeadline: "Prize ₹30,000",
      prizeBreakdown: ["1st: ₹18,000", "2nd: ₹8,000", "3rd: ₹4,000"],
      teamMin: 2,
      teamMax: 4,
      teamLabel: "Teams of 2–4",
      day: "Day 1 & Day 2",
      venue: "Innovation Hub [Placeholder]",
      entryFee: "₹400 / team [TBC]",
      image: "assets/kit-arduino.jpg",
      accentColor: "#4F46E5",
      summary: "Overnight hardware-meets-software sprint solving real-world campus automation, assistive robotics, or agritech sensor challenges.",
      rules: [
        "Problem statements unveiled at Opening Keynote on Day 1 at 10:30 AM.",
        "MCU boards, sensors, and 3D-printer queue access provided on-site [TBC].",
        "Working live prototype + 3-minute pitch required for final jury scoring."
      ],
      contactName: "Sneha Verma [Placeholder Lead]",
      contactPhone: "+91 90000 11104 [Placeholder]",
      contactEmail: "buildathon@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "ws-bot-kit",
      maxSlots: 40,
      kind: "workshop",
      proArena: false,
      spotlightOrder: 0,
      title: "Build Your 1st 2WD Bot",
      shortTag: "Take-Home Hardware Kit",
      brandMark: "STARTER LAB",
      category: "Workshops",
      prizeHeadline: "₹799 Kit Fee [TBC]",
      prizeBreakdown: ["Includes 2WD Chassis + MCU + Ultrasonic Sensor", "Certificate of Completion"],
      teamMin: 1,
      teamMax: 2,
      teamLabel: "1–2 per kit",
      day: "Day 1",
      venue: "Workshop Lab 1 [Placeholder]",
      entryFee: "₹799 / kit [TBC]",
      image: "assets/kit-arduino.jpg",
      accentColor: "#D97706",
      summary: "Zero-experience friendly! Wire motor drivers, flash obstacle-avoidance firmware, and race your own robot by afternoon.",
      rules: [
        "Bring a laptop with USB-A/USB-C port; drivers provided offline.",
        "All soldering-free jumper components and screwdrivers supplied at benches.",
        "Limited to 40 bench seats — pre-registration recommended."
      ],
      contactName: "Arjun Nair [Placeholder Mentor]",
      contactPhone: "+91 90000 11108 [Placeholder]",
      contactEmail: "workshops@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "ws-ros2",
      maxSlots: 45,
      kind: "workshop",
      proArena: false,
      spotlightOrder: 0,
      title: "ROS2 & SLAM Navigation",
      shortTag: "Gazebo Sim + LiDAR Mapping",
      brandMark: "AUTONOMY LAB",
      category: "Workshops",
      prizeHeadline: "Free w/ Fest Pass",
      prizeBreakdown: ["3-Hour Intensive Lab", "Digital Certificate + Repo Starter"],
      teamMin: 1,
      teamMax: 1,
      teamLabel: "Individual",
      day: "Day 2",
      venue: "Compute Lab 2 [Placeholder]",
      entryFee: "Free w/ Pass [TBC]",
      image: "assets/event-rover.jpg",
      accentColor: "#0284C7",
      summary: "Hands-on walkthrough of ROS2 Humble topics, URDF bot modeling, and live 2D LiDAR SLAM inside simulated indoor corridors.",
      rules: [
        "Ubuntu 22.04 VM or Docker image provided on USB drives at check-in.",
        "Basic Python or C++ familiarity helpful."
      ],
      contactName: "Karthik Iyer [Placeholder Mentor]",
      contactPhone: "+91 90000 11103 [Placeholder]",
      contactEmail: "workshops@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "ws-fpv-build",
      maxSlots: 35,
      kind: "workshop",
      proArena: false,
      spotlightOrder: 0,
      title: "FPV Drone Tuning Clinic",
      shortTag: "Betaflight PID & Safety",
      brandMark: "FLIGHT LAB",
      category: "Workshops",
      prizeHeadline: "Free w/ Fest Pass",
      prizeBreakdown: ["Live Simulator Practice", "ESC & LiPo Care Guide"],
      teamMin: 1,
      teamMax: 1,
      teamLabel: "Individual",
      day: "Day 1",
      venue: "Drone Net Cage [Placeholder]",
      entryFee: "Free w/ Pass [TBC]",
      image: "assets/event-drone.jpg",
      accentColor: "#7C3AED",
      summary: "Learn brushless thrust-to-weight ratios, Betaflight blackbox log reading, and safe LiPo handling from varsity drone pilots.",
      rules: [
        "Open to all registered fest attendees; simulator controllers available on-site.",
        "Safety goggles provided for live bench hover demonstrations."
      ],
      contactName: "Ananya Sen [Placeholder Mentor]",
      contactPhone: "+91 90000 11102 [Placeholder]",
      contactEmail: "workshops@robofiesta.example.edu [Placeholder]"
    },
    {
      id: "ws-edge-ai",
      maxSlots: 40,
      kind: "workshop",
      proArena: false,
      spotlightOrder: 0,
      title: "Edge Vision on TinyML",
      shortTag: "On-Device Camera Inference",
      brandMark: "VISION LAB",
      category: "Workshops",
      prizeHeadline: "Free w/ Fest Pass",
      prizeBreakdown: ["Quantized Model Export", "Live Bot Demo"],
      teamMin: 1,
      teamMax: 2,
      teamLabel: "1–2 per bench",
      day: "Day 3",
      venue: "AI Robotics Lab 1 [Placeholder]",
      entryFee: "Free w/ Pass [TBC]",
      image: "assets/event-aivision.jpg",
      accentColor: "#059669",
      summary: "Train and quantize a compact object detector to run at 25+ FPS on low-power microcontrollers and single-board computers.",
      rules: [
        "Bring your own laptop; sample datasets provided locally.",
        "Includes Q&A for VisionBot AI Challenge teams."
      ],
      contactName: "Sneha Verma [Placeholder Mentor]",
      contactPhone: "+91 90000 11104 [Placeholder]",
      contactEmail: "workshops@robofiesta.example.edu [Placeholder]"
    }
  ],

  highlights: [
    {
      eventId: "robowars-15kg",
      titleLine1: "HEAVYWEIGHT",
      titleLine2: "CLASH",
      tagline: "15kg kinetic drums inside armored steel",
      image: "assets/event-robowars.jpg",
      underlineColor: "#22D3EE"
    },
    {
      eventId: "drone-prix",
      titleLine1: "NIGHT DRONE",
      titleLine2: "PRIX",
      tagline: "High-speed FPV gates under neon lights",
      image: "assets/event-drone.jpg",
      underlineColor: "#4ADE80"
    },
    {
      eventId: "ai-vision-quest",
      titleLine1: "SWARM",
      titleLine2: "VISION",
      tagline: "Zero-cloud neural edge autonomy",
      image: "assets/event-aivision.jpg",
      underlineColor: "#38BDF8"
    },
    {
      eventId: "sumo-autonomous",
      titleLine1: "DOHYO",
      titleLine2: "SHOWDOWN",
      tagline: "Pure autonomous torque on the ring",
      image: "assets/event-sumo.jpg",
      underlineColor: "#FB7185"
    },
    {
      eventId: "mars-rover-trial",
      titleLine1: "ROVER",
      titleLine2: "EXPEDITION",
      tagline: "Basalt slopes & payload retrieval",
      image: "assets/event-rover.jpg",
      underlineColor: "#34D399"
    }
  ],

  exploreCircles: [
    { label: "Schedule", target: "#schedule-section", image: "assets/event-linefollower.jpg" },
    { label: "Pro Arena", target: "#pro-arena-section", image: "assets/event-robowars.jpg" },
    { label: "Workshops", target: "#workshops-section", image: "assets/kit-arduino.jpg" },
    { label: "Register", target: "#register-section", image: "assets/event-arm.jpg" },
    { label: "Sponsors", target: "#sponsors-section", image: "assets/event-rover.jpg" },
    { label: "FAQ", target: "#faq-section", image: "assets/event-aivision.jpg" },
    { label: "Contact", target: "#contact-section", image: "assets/event-robosoccer.jpg" },
    { label: "Organizer DB", action: "open-organizer", image: "assets/event-drone.jpg" }
  ],

  schedule: {
    day1: {
      label: "Day 1 • Feb 19",
      subtitle: "Check-in, Autonomy Qualifiers & Buildathon Kickoff [Placeholder Dates]",
      items: [
        { time: "08:30 AM", title: "Team Check-In & Bot Weigh-In", venue: "Main Pavilion Desk", round: "Registration", eventId: null },
        { time: "10:00 AM", title: "Opening Keynote & Arena Safety Briefing", venue: "Central Auditorium", round: "Keynote", eventId: null },
        { time: "10:30 AM", title: "24-Hr Embedded Buildathon Kickoff", venue: "Innovation Hub", round: "Sprint Start", eventId: "robo-hackathon" },
        { time: "11:30 AM", title: "Velocity Line Follower — Time Trials", venue: "Tech Hall B", round: "Qualifiers", eventId: "line-follower-pro" },
        { time: "01:30 PM", title: "Build Your 1st 2WD Bot (Hands-on)", venue: "Workshop Lab 1", round: "Workshop", eventId: "ws-bot-kit" },
        { time: "02:30 PM", title: "Autonomous Sumo Dohyo — Group Bouts", venue: "Arena B", round: "Qualifiers & Finals", eventId: "sumo-autonomous" },
        { time: "04:00 PM", title: "Micromouse Maze Sprint", venue: "Tech Hall B", round: "Finals", eventId: "maze-micromouse" },
        { time: "05:30 PM", title: "FPV Drone Tuning Clinic", venue: "Drone Net Cage", round: "Workshop", eventId: "ws-fpv-build" }
      ]
    },
    day2: {
      label: "Day 2 • Feb 20",
      subtitle: "Pro Arena Prelims, Drone Prix & RoboSoccer [Placeholder Dates]",
      items: [
        { time: "09:30 AM", title: "RoboWars 15kg — Round of 16", venue: "Arena A Cage", round: "Knockouts", eventId: "robowars-15kg" },
        { time: "11:00 AM", title: "VisionBot AI Challenge — Arena Runs", venue: "AI Robotics Lab 1", round: "Finals", eventId: "ai-vision-quest" },
        { time: "12:30 PM", title: "24-Hr Embedded Buildathon — Jury Pitch", venue: "Innovation Hub", round: "Finals", eventId: "robo-hackathon" },
        { time: "02:00 PM", title: "ROS2 & SLAM Navigation Lab", venue: "Compute Lab 2", round: "Workshop", eventId: "ws-ros2" },
        { time: "03:00 PM", title: "6-Axis Arm Pick & Place", venue: "Mechatronics Bay", round: "Finals", eventId: "arm-kinematics" },
        { time: "04:30 PM", title: "RoboSoccer 3v3 Cup — Semis & Final", venue: "Turf Arena", round: "Finals", eventId: "robosoccer-cup" },
        { time: "06:30 PM", title: "Night FPV Micro-Drone Prix", venue: "Drone Net Cage", round: "Finals", eventId: "drone-prix" }
      ]
    },
    day3: {
      label: "Day 3 • Feb 21",
      subtitle: "Grand Finals, Rover Trials & Valedictory [Placeholder Dates]",
      items: [
        { time: "09:30 AM", title: "Terrain Rover Challenge — Field Runs", venue: "Outdoor Basalt Pit", round: "Finals", eventId: "mars-rover-trial" },
        { time: "11:30 AM", title: "Edge Vision on TinyML Workshop", venue: "AI Robotics Lab 1", round: "Workshop", eventId: "ws-edge-ai" },
        { time: "02:00 PM", title: "RoboWars 15kg — Semis & Grand Final", venue: "Arena A Cage", round: "Championship", eventId: "robowars-15kg" },
        { time: "04:30 PM", title: "Awards Ceremony & Prize Distribution", venue: "Central Auditorium", round: "Closing", eventId: null }
      ]
    }
  },

  sponsors: [
    { tier: "Title Sponsor [Placeholder]", name: "VoltCore Robotics", role: "Official Arena Power Partner", code: "VC", color: "#2563EB" },
    { tier: "Hardware Partner [Placeholder]", name: "ServoForge Labs", role: "Actuators & Motor Controllers", code: "SF", color: "#E11D48" },
    { tier: "Aerial Partner [Placeholder]", name: "AeroGrid Systems", role: "Drone Cage & Telemetry Sponsor", code: "AG", color: "#7C3AED" },
    { tier: "AI Compute Partner [Placeholder]", name: "TensorEdge Foundry", role: "Edge Vision Kits & Jury", code: "TE", color: "#059669" },
    { tier: "Tooling Partner [Placeholder]", name: "CircuitCraft India", role: "PCB & Soldering Bench Support", code: "CC", color: "#EA580C" },
    { tier: "Campus Host [Placeholder]", name: "Apex Robotics Society", role: "Organizing Student Chapter", code: "AR", color: "#0F172A" }
  ],

  faqs: [
    {
      q: "Who can participate in RoboFiesta '26?",
      a: "Students from any recognized college, university, or polytechnic—as well as independent hardware hobbyists—can register. Valid student/government ID is checked at the pavilion desk [Placeholder Policy]."
    },
    {
      q: "Can one team register for multiple competitions?",
      a: "Yes! You can select multiple competitions in a single registration form. Check the Day-by-Day Schedule so your qualifier slots don't overlap."
    },
    {
      q: "How does team size validation work during registration?",
      a: "Each event specifies its minimum and maximum team size (e.g., 2–5 for RoboWars, 1–3 for Line Follower). The registration form automatically validates your team size against the events you pick."
    },
    {
      q: "What battery and wireless safety rules apply?",
      a: "LiPo packs above 6S require pre-approval. Every combat and rover bot must have an accessible external kill switch and use LiPo fire-safe bags during pit charging."
    },
    {
      q: "Are hardware kits or power outlets provided at the venue?",
      a: "230V AC pit charging stations, workbenches, and shared soldering stations are provided. Teams must bring their own robots and spares unless attending the Build Your 1st 2WD Bot workshop."
    },
    {
      q: "How do organizers view saved registrations?",
      a: "Click 'Organizer Portal' in the top utility bar (or footer) and enter the organizer passkey (demo: robo2026) to view, filter, update check-in status, or export the live registration database as CSV."
    }
  ]
};
