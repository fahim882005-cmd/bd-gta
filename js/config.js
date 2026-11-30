/* =========================================================
   BANGLADESHI GTA — Core Configuration, Dhaka Districts,
   Road Network, Vehicle Specs & Shared Utilities
   ========================================================= */
window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = {
    WORLD_WIDTH: 4800,
    WORLD_HEIGHT: 4800,
    RIVER_Y: 4380, // Buriganga River northern shoreline
    MAX_DT: 0.05,
    CULL_MARGIN: 240,

    // Initial player spawn (Shahbagh central corridor)
    PLAYER_SPAWN: {
      x: 1910,
      y: 2470
    },

    // Entity counts tuned for smooth 60 FPS on entry-level laptops
    TRAFFIC_COUNT: 46,
    PEDESTRIAN_COUNT: 68,
    BOAT_COUNT: 14,

    // Player walking specs
    PLAYER: {
      radius: 11,
      walkSpeed: 135,
      sprintSpeed: 185,
      enterRange: 64
    },

    // Exact loading screen status labels
    LOADING_STAGES: {
      ENV: "Loading city environment...",
      BUILDINGS: "Loading buildings and roads...",
      VEHICLES: "Loading vehicles...",
      ASSETS: "Loading game assets..."
    },

    // 12 Iconic Dhaka Districts laid out on a 4x3 geographic grid (1200x1600 each)
    DISTRICTS: [
      {
        id: "dhanmondi",
        name: "Dhanmondi",
        subtitle: "Lakeside Residential Blocks",
        x: 0,
        y: 0,
        w: 1200,
        h: 1600,
        groundColor: "#4f6b4b",
        sidewalkColor: "#8c918b",
        minimapColor: "#3c5f42",
        buildingDensity: 0.72,
        buildingPalette: ["#d7cfc2", "#c8bcae", "#b9c4be", "#dfd5c5", "#b7a999"],
        treeDensity: 0.85,
        landmark: { type: "dhanmondi_lake", name: "Dhanmondi Lake", x: 640, y: 740 }
      },
      {
        id: "karwan_bazar",
        name: "Karwan Bazar",
        subtitle: "Wholesale Market & Commercial Hub",
        x: 1200,
        y: 0,
        w: 1200,
        h: 1600,
        groundColor: "#5c5d56",
        sidewalkColor: "#898780",
        minimapColor: "#57584f",
        buildingDensity: 0.84,
        buildingPalette: ["#a9a69f", "#8f989d", "#bca992", "#9e9489", "#7b8a92"],
        treeDensity: 0.25,
        landmark: { type: "karwan_market", name: "Karwan Wholesale Market", x: 1800, y: 880 }
      },
      {
        id: "ramna_park",
        name: "Ramna Park",
        subtitle: "Green Sanctuary & Walking Trails",
        x: 2400,
        y: 0,
        w: 1200,
        h: 1600,
        groundColor: "#3b6e3f",
        sidewalkColor: "#7e8b76",
        minimapColor: "#2c6b39",
        buildingDensity: 0.08,
        buildingPalette: ["#c7c1b4", "#b5ae9f"],
        treeDensity: 1.0,
        landmark: { type: "ramna_park", name: "Ramna Park & Pond", x: 3000, y: 860 }
      },
      {
        id: "hatirjheel",
        name: "Hatirjheel",
        subtitle: "Scenic Urban Lake & Overpass Bridges",
        x: 3600,
        y: 0,
        w: 1200,
        h: 1600,
        groundColor: "#466552",
        sidewalkColor: "#8d9699",
        minimapColor: "#286475",
        buildingDensity: 0.35,
        buildingPalette: ["#b8c4cc", "#cdd4d8", "#9eb1bd", "#d2cdc4"],
        treeDensity: 0.65,
        landmark: { type: "hatirjheel_lake", name: "Hatirjheel Lake", x: 4160, y: 860 }
      },
      {
        id: "new_market",
        name: "New Market",
        subtitle: "Bustling Shopping Blocks",
        x: 0,
        y: 1600,
        w: 1200,
        h: 1600,
        groundColor: "#635e56",
        sidewalkColor: "#979187",
        minimapColor: "#6e5c4d",
        buildingDensity: 0.88,
        buildingPalette: ["#d6b892", "#c89c78", "#d2c3a8", "#b98e72", "#c6b7a4"],
        treeDensity: 0.2,
        landmark: { type: "new_market_bazaar", name: "Dhaka New Market", x: 640, y: 2400 }
      },
      {
        id: "shahbagh",
        name: "Shahbagh",
        subtitle: "Cultural Crossroads & Roundabout",
        x: 1200,
        y: 1600,
        w: 1200,
        h: 1600,
        groundColor: "#546353",
        sidewalkColor: "#92948e",
        minimapColor: "#4b5e4d",
        buildingDensity: 0.6,
        buildingPalette: ["#d5c8b4", "#c5b59f", "#aeb8b2", "#cbbca8", "#b99c87"],
        treeDensity: 0.6,
        landmark: { type: "shahbagh_circle", name: "Shahbagh Square", x: 1800, y: 2400 }
      },
      {
        id: "gulistan",
        name: "Gulistan",
        subtitle: "Busy Transit Hub & Bus Junction",
        x: 2400,
        y: 1600,
        w: 1200,
        h: 1600,
        groundColor: "#5d5c58",
        sidewalkColor: "#8a8a86",
        minimapColor: "#5d5a52",
        buildingDensity: 0.85,
        buildingPalette: ["#9d9f9c", "#b5a898", "#8c9398", "#c2b6a4", "#7e858c"],
        treeDensity: 0.18,
        landmark: { type: "gulistan_terminal", name: "Gulistan Zero Point", x: 3000, y: 2400 }
      },
      {
        id: "motijheel",
        name: "Motijheel",
        subtitle: "Financial District & Office Towers",
        x: 3600,
        y: 1600,
        w: 1200,
        h: 1600,
        groundColor: "#50575e",
        sidewalkColor: "#9098a0",
        minimapColor: "#455364",
        buildingDensity: 0.82,
        buildingPalette: ["#70889e", "#8fa4b8", "#5f7589", "#a9bac7", "#53687a"],
        treeDensity: 0.28,
        landmark: { type: "motijheel_towers", name: "Shapla Chattar", x: 4120, y: 2400 }
      },
      {
        id: "lalbagh_fort",
        name: "Lalbagh Fort",
        subtitle: "Historic Red-Brick Mughal Fort",
        x: 0,
        y: 3200,
        w: 1200,
        h: 1600,
        groundColor: "#546449",
        sidewalkColor: "#8f8377",
        minimapColor: "#7a4437",
        buildingDensity: 0.42,
        buildingPalette: ["#a85c49", "#b9735d", "#9c6b58", "#c59e83"],
        treeDensity: 0.6,
        landmark: { type: "lalbagh_fort", name: "Lalbagh Fort", x: 640, y: 3730 }
      },
      {
        id: "old_dhaka",
        name: "Old Dhaka (Puran Dhaka)",
        subtitle: "Narrow Lanes & Heritage Bazaars",
        x: 1200,
        y: 3200,
        w: 1200,
        h: 1600,
        groundColor: "#695d52",
        sidewalkColor: "#8c8175",
        minimapColor: "#6e5544",
        buildingDensity: 0.96,
        buildingPalette: ["#b88d6f", "#a8765c", "#c9a88a", "#9c7c68", "#8f6754"],
        treeDensity: 0.12,
        landmark: { type: "old_dhaka_chawk", name: "Chawk Bazar Lanes", x: 1800, y: 3730 }
      },
      {
        id: "ahsan_manzil",
        name: "Ahsan Manzil",
        subtitle: "The Pink Palace by the Buriganga",
        x: 2400,
        y: 3200,
        w: 1200,
        h: 1600,
        groundColor: "#5a6350",
        sidewalkColor: "#9c8d84",
        minimapColor: "#9c4d66",
        buildingDensity: 0.46,
        buildingPalette: ["#c79e8d", "#b58d7f", "#d4b4a3", "#a8877c"],
        treeDensity: 0.5,
        landmark: { type: "ahsan_manzil", name: "Ahsan Manzil Palace", x: 3000, y: 3920 }
      },
      {
        id: "sadarghat",
        name: "Sadarghat",
        subtitle: "Buriganga Launch Terminal & Riverport",
        x: 3600,
        y: 3200,
        w: 1200,
        h: 1600,
        groundColor: "#5f5d56",
        sidewalkColor: "#8c8980",
        minimapColor: "#4d616b",
        buildingDensity: 0.68,
        buildingPalette: ["#9ea3a6", "#b29c84", "#899499", "#c2b098"],
        treeDensity: 0.15,
        landmark: { type: "sadarghat_ghat", name: "Sadarghat Launch Ghat", x: 4120, y: 4320 }
      }
    ],

    // Connected Dhaka road graph used by both Map Generator and Traffic AI
    ROAD_NETWORK: {
      verticals: [
        { id: "v_west_ring", pos: 160, min: 160, max: 4260, width: 92, type: "arterial" },
        { id: "v_mirpur", pos: 1200, min: 160, max: 4260, width: 112, type: "arterial" },
        { id: "v_central", pos: 2400, min: 160, max: 4260, width: 112, type: "arterial" },
        { id: "v_vip", pos: 3600, min: 160, max: 4260, width: 112, type: "arterial" },
        { id: "v_east_ring", pos: 4640, min: 160, max: 4260, width: 92, type: "arterial" },

        { id: "v_dhanmondi_nm", pos: 680, min: 160, max: 3200, width: 76, type: "secondary" },
        { id: "v_shahbagh_spine", pos: 1800, min: 160, max: 3200, width: 88, type: "secondary" },
        { id: "v_old_dhaka_lane", pos: 1800, min: 3200, max: 4260, width: 54, type: "narrow" },
        { id: "v_gulistan_spine", pos: 3000, min: 1600, max: 3560, width: 84, type: "secondary" },
        { id: "v_hatirjheel_bridge", pos: 4120, min: 160, max: 1600, width: 84, type: "bridge" },
        { id: "v_motijheel_ave", pos: 4120, min: 1600, max: 4260, width: 92, type: "secondary" }
      ],
      horizontals: [
        { id: "h_north_ring", pos: 160, min: 160, max: 4640, width: 92, type: "arterial" },
        { id: "h_panthapath", pos: 1600, min: 160, max: 4640, width: 112, type: "arterial" },
        { id: "h_old_dhaka_ring", pos: 3200, min: 160, max: 4640, width: 112, type: "arterial" },
        { id: "h_riverside", pos: 4260, min: 160, max: 4640, width: 96, type: "arterial" },

        { id: "h_dhanmondi_karwan", pos: 880, min: 160, max: 2400, width: 76, type: "secondary" },
        { id: "h_hatirjheel_bridge", pos: 880, min: 3600, max: 4640, width: 82, type: "bridge" },
        { id: "h_central_cross", pos: 2400, min: 160, max: 4640, width: 92, type: "secondary" },
        { id: "h_old_dhaka_bazaar", pos: 3730, min: 1200, max: 2400, width: 52, type: "narrow" },
        { id: "h_sadarghat_lane", pos: 3730, min: 3600, max: 4640, width: 72, type: "secondary" }
      ]
    },

    // Complete Bangladeshi Vehicle Roster (9 Distinct Classes)
    VEHICLES: {
      rickshaw: {
        id: "rickshaw",
        name: "Dhaka Rickshaw",
        width: 24,
        length: 44,
        maxSpeed: 175,
        reverseSpeed: 65,
        accel: 165,
        brakeForce: 290,
        friction: 110,
        turnRate: 3.1,
        driftFactor: 0.92,
        mass: 0.7,
        audioType: "pedal",
        hornType: "bell",
        colors: ["#e63946", "#1d7874", "#f4a261", "#9b2226", "#2a9d8f"],
        hoodAccent: "#f5b700",
        spawnWeight: 18,
        preferredDistricts: ["old_dhaka", "dhanmondi", "new_market", "lalbagh_fort", "ahsan_manzil"]
      },
      cycle_rickshaw: {
        id: "cycle_rickshaw",
        name: "Cycle Rickshaw",
        width: 22,
        length: 42,
        maxSpeed: 185,
        reverseSpeed: 70,
        accel: 175,
        brakeForce: 300,
        friction: 105,
        turnRate: 3.25,
        driftFactor: 0.93,
        mass: 0.65,
        audioType: "pedal",
        hornType: "bell",
        colors: ["#219ebc", "#fb8500", "#8338ec", "#d62828", "#3a86ff"],
        hoodAccent: "#ffea00",
        spawnWeight: 12,
        preferredDistricts: ["old_dhaka", "new_market", "shahbagh", "dhanmondi"]
      },
      bicycle: {
        id: "bicycle",
        name: "Bicycle",
        width: 14,
        length: 30,
        maxSpeed: 200,
        reverseSpeed: 60,
        accel: 210,
        brakeForce: 330,
        friction: 95,
        turnRate: 3.7,
        driftFactor: 0.95,
        mass: 0.35,
        audioType: "pedal",
        hornType: "bell",
        colors: ["#1e293b", "#0f766e", "#b91c1c", "#1d4ed8", "#475569"],
        hoodAccent: "#e2e8f0",
        spawnWeight: 8,
        preferredDistricts: ["dhanmondi", "ramna_park", "shahbagh", "hatirjheel"]
      },
      cng: {
        id: "cng",
        name: "Green CNG Auto",
        width: 26,
        length: 46,
        maxSpeed: 285,
        reverseSpeed: 100,
        accel: 270,
        brakeForce: 360,
        friction: 120,
        turnRate: 3.05,
        driftFactor: 0.87,
        mass: 1.0,
        audioType: "cng",
        hornType: "cng",
        colors: ["#14804a", "#178f52", "#0f703f"],
        hoodAccent: "#1c2226",
        spawnWeight: 18,
        preferredDistricts: ["shahbagh", "karwan_bazar", "new_market", "hatirjheel", "motijheel"]
      },
      laguna: {
        id: "laguna",
        name: "Local Laguna",
        width: 30,
        length: 58,
        maxSpeed: 295,
        reverseSpeed: 105,
        accel: 235,
        brakeForce: 320,
        friction: 115,
        turnRate: 2.55,
        driftFactor: 0.86,
        mass: 1.7,
        audioType: "small_engine",
        hornType: "car",
        colors: ["#1d6fa5", "#2d7d46", "#c46210", "#3b5998"],
        hoodAccent: "#f1f5f9",
        spawnWeight: 10,
        preferredDistricts: ["gulistan", "karwan_bazar", "new_market", "sadarghat"]
      },
      bus: {
        id: "bus",
        name: "Dhaka City Bus",
        width: 38,
        length: 96,
        maxSpeed: 265,
        reverseSpeed: 90,
        accel: 160,
        brakeForce: 265,
        friction: 100,
        turnRate: 1.85,
        driftFactor: 0.9,
        mass: 4.5,
        audioType: "heavy_diesel",
        hornType: "hydraulic",
        colors: ["#c92a2a", "#1864ab", "#2b8a3e", "#d9480f", "#0b7285"],
        hoodAccent: "#ffd43b",
        spawnWeight: 12,
        preferredDistricts: ["gulistan", "shahbagh", "motijheel", "karwan_bazar"]
      },
      truck: {
        id: "truck",
        name: "Bangladeshi Truck",
        width: 38,
        length: 86,
        maxSpeed: 245,
        reverseSpeed: 85,
        accel: 145,
        brakeForce: 250,
        friction: 105,
        turnRate: 1.75,
        driftFactor: 0.9,
        mass: 5.0,
        audioType: "heavy_diesel",
        hornType: "hydraulic",
        colors: ["#d9381e", "#1c7ed6", "#2f9e44", "#e67700"],
        hoodAccent: "#ffe066",
        spawnWeight: 9,
        preferredDistricts: ["karwan_bazar", "sadarghat", "gulistan", "old_dhaka"]
      },
      car: {
        id: "car",
        name: "Private Sedan",
        width: 30,
        length: 60,
        maxSpeed: 370,
        reverseSpeed: 130,
        accel: 320,
        brakeForce: 420,
        friction: 125,
        turnRate: 2.7,
        driftFactor: 0.84,
        mass: 1.6,
        audioType: "car",
        hornType: "car",
        colors: ["#e9ecef", "#ced4da", "#343a40", "#1c4b82", "#7c2d12", "#495057"],
        hoodAccent: "#adb5bd",
        spawnWeight: 14,
        preferredDistricts: ["dhanmondi", "motijheel", "hatirjheel", "shahbagh"]
      },
      motorcycle: {
        id: "motorcycle",
        name: "Motorcycle",
        width: 16,
        length: 34,
        maxSpeed: 395,
        reverseSpeed: 80,
        accel: 390,
        brakeForce: 450,
        friction: 115,
        turnRate: 3.45,
        driftFactor: 0.88,
        mass: 0.6,
        audioType: "moto",
        hornType: "car",
        colors: ["#e03131", "#1971c2", "#212529", "#2f9e44", "#f08c00"],
        hoodAccent: "#dee2e6",
        spawnWeight: 11,
        preferredDistricts: ["hatirjheel", "dhanmondi", "motijheel", "shahbagh", "karwan_bazar"]
      }
    },

    // Input key mappings
    KEYS: {
      UP: ["KeyW", "ArrowUp"],
      DOWN: ["KeyS", "ArrowDown"],
      LEFT: ["KeyA", "ArrowLeft"],
      RIGHT: ["KeyD", "ArrowRight"],
      INTERACT: ["KeyE", "KeyF"],
      BRAKE: ["Space"],
      HORN: ["KeyH"],
      MAP: ["KeyM"],
      PAUSE: ["KeyP", "Escape"]
    }
  };

  // Shared math, geometry, and lookup helpers
  const Utils = {
    clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    },

    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    dist(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    },

    distSq(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      return dx * dx + dy * dy;
    },

    normalizeAngle(angle) {
      while (angle > Math.PI) angle -= Math.PI * 2;
      while (angle < -Math.PI) angle += Math.PI * 2;
      return angle;
    },

    angleDiff(a, b) {
      return Utils.normalizeAngle(b - a);
    },

    randRange(min, max) {
      return min + Math.random() * (max - min);
    },

    randInt(min, max) {
      return Math.floor(min + Math.random() * (max - min + 1));
    },

    pickRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    // Deterministic pseudo-random generator for consistent city layout across runs
    createSeededRandom(seed) {
      let state = seed >>> 0;
      return function () {
        state = (1664525 * state + 1013904223) >>> 0;
        return state / 4294967296;
      };
    },

    rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
      return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
    },

    circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
      const closestX = Utils.clamp(cx, rx, rx + rw);
      const closestY = Utils.clamp(cy, ry, ry + rh);
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy < cr * cr;
    },

    // Push a circle smoothly outside an axis-aligned rectangle
    resolveCircleRect(entity, rx, ry, rw, rh) {
      const closestX = Utils.clamp(entity.x, rx, rx + rw);
      const closestY = Utils.clamp(entity.y, ry, ry + rh);
      let dx = entity.x - closestX;
      let dy = entity.y - closestY;
      const d2 = dx * dx + dy * dy;

      if (d2 >= entity.radius * entity.radius) {
        return false;
      }

      if (d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const overlap = entity.radius - d;
        entity.x += (dx / d) * overlap;
        entity.y += (dy / d) * overlap;
      } else {
        // Center is inside the rect; push toward nearest edge
        const leftPen = entity.x - rx;
        const rightPen = rx + rw - entity.x;
        const topPen = entity.y - ry;
        const bottomPen = ry + rh - entity.y;
        const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
        if (minPen === leftPen) entity.x = rx - entity.radius;
        else if (minPen === rightPen) entity.x = rx + rw + entity.radius;
        else if (minPen === topPen) entity.y = ry - entity.radius;
        else entity.y = ry + rh + entity.radius;
      }
      return true;
    },

    getDistrictAt(x, y) {
      const cx = Utils.clamp(x, 0, Config.WORLD_WIDTH - 1);
      const cy = Utils.clamp(y, 0, Config.WORLD_HEIGHT - 1);
      for (let i = 0; i < Config.DISTRICTS.length; i++) {
        const d = Config.DISTRICTS[i];
        if (cx >= d.x && cx < d.x + d.w && cy >= d.y && cy < d.y + d.h) {
          return d;
        }
      }
      return Config.DISTRICTS[5]; // Fallback: Shahbagh
    },

    // Yield control to the browser so real-progress loading bar renders smoothly
    nextFrame() {
      return new Promise((resolve) => {
        if (typeof requestAnimationFrame === "function") {
          requestAnimationFrame(() => resolve());
        } else {
          setTimeout(resolve, 0);
        }
      });
    }
  };

  BDGTA.Config = Config;
  BDGTA.Utils = Utils;
})(window.BDGTA);