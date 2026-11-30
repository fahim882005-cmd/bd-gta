/* =========================================================
   BANGLADESHI GTA — Dhaka Open-World City Generator
   12 Districts, Iconic Landmarks, Buriganga River & Lakes,
   Spatial Hash Grid, and Pre-Baked Minimap Buffer
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = BDGTA.Config;
  const Utils = BDGTA.Utils;

  const CELL_SIZE = 240;

  const World = {
    width: Config.WORLD_WIDTH,
    height: Config.WORLD_HEIGHT,
    roads: [],
    sidewalks: [],
    bridges: [],
    waterBodies: [],
    roundabouts: [],
    parks: [],
    landmarks: [],
    buildings: [],
    trees: [],
    boats: [],
    decor: [],

    // Spatial hash map for O(1) collision & viewport queries
    spatialGrid: null,
    gridCols: 0,
    gridRows: 0,

    // Pre-rendered static map buffer for high-FPS Minimap & Full Map
    mapBuffer: null,
    mapBufferSize: 600,

    // Chunked async city generation with authentic progress callbacks
    async generate(reportProgress) {
      const rand = Utils.createSeededRandom(19711216);

      this.roads = [];
      this.sidewalks = [];
      this.bridges = [];
      this.waterBodies = [];
      this.roundabouts = [];
      this.parks = [];
      this.landmarks = [];
      this.buildings = [];
      this.trees = [];
      this.boats = [];
      this.decor = [];

      this.gridCols = Math.ceil(this.width / CELL_SIZE);
      this.gridRows = Math.ceil(this.height / CELL_SIZE);
      this.spatialGrid = new Array(this.gridCols * this.gridRows);
      for (let i = 0; i < this.spatialGrid.length; i++) {
        this.spatialGrid[i] = [];
      }

      // STAGE 1: City environment (Water, Parks, Roundabouts, Riverboats) -> 0% to 22%
      reportProgress(4, Config.LOADING_STAGES.ENV);
      await Utils.nextFrame();

      this._buildWaterAndParks();
      reportProgress(12, Config.LOADING_STAGES.ENV);
      await Utils.nextFrame();

      this._buildRiverBoats(rand);
      reportProgress(20, Config.LOADING_STAGES.ENV);
      await Utils.nextFrame();

      // STAGE 2: Roads, Bridges, Landmarks & Buildings -> 22% to 66%
      reportProgress(24, Config.LOADING_STAGES.BUILDINGS);
      await Utils.nextFrame();

      this._buildRoadGeometry();
      this._buildIconicLandmarks();
      reportProgress(34, Config.LOADING_STAGES.BUILDINGS);
      await Utils.nextFrame();

      // Generate buildings district-by-district in chunks so progress bar moves genuinely
      const totalDistricts = Config.DISTRICTS.length;
      for (let i = 0; i < totalDistricts; i++) {
        const district = Config.DISTRICTS[i];
        this._populateDistrictBuildings(district, rand);
        this._populateDistrictTrees(district, rand);

        const pct = Math.round(34 + ((i + 1) / totalDistricts) * 28);
        reportProgress(pct, Config.LOADING_STAGES.BUILDINGS);
        await Utils.nextFrame();
      }

      // Index all solid colliders into the spatial hash grid
      this._indexSpatialGrid();
      reportProgress(65, Config.LOADING_STAGES.BUILDINGS);
      await Utils.nextFrame();

      // Bake static map overview canvas once (reused by Minimap & Full Map)
      this._bakeStaticMapBuffer();
      reportProgress(70, Config.LOADING_STAGES.VEHICLES);
      await Utils.nextFrame();
    },

    _buildWaterAndParks() {
      // 1. Buriganga River along entire southern edge (Lalbagh -> Old Dhaka -> Ahsan Manzil -> Sadarghat)
      this.waterBodies.push({
        id: "buriganga_river",
        name: "Buriganga River",
        x: 0,
        y: Config.RIVER_Y,
        w: this.width,
        h: this.height - Config.RIVER_Y,
        color: "#1b5e82",
        shoreColor: "#3b474d"
      });

      // 2. Dhanmondi Lake (winding north-south lake in west Dhanmondi)
      this.waterBodies.push({
        id: "dhanmondi_lake_n",
        name: "Dhanmondi Lake",
        x: 290,
        y: 300,
        w: 230,
        h: 490,
        color: "#22759e",
        shoreColor: "#637d5b"
      });
      this.waterBodies.push({
        id: "dhanmondi_lake_mid",
        name: "Dhanmondi Lake",
        x: 330,
        y: 740,
        w: 170,
        h: 270,
        color: "#22759e",
        shoreColor: "#637d5b"
      });
      this.waterBodies.push({
        id: "dhanmondi_lake_s",
        name: "Dhanmondi Lake",
        x: 280,
        y: 970,
        w: 240,
        h: 460,
        color: "#22759e",
        shoreColor: "#637d5b"
      });

      // 3. Ramna Park Pond (inside Ramna Park)
      this.waterBodies.push({
        id: "ramna_pond",
        name: "Ramna Pond",
        x: 2780,
        y: 660,
        w: 440,
        h: 340,
        color: "#247d96",
        shoreColor: "#4f7c4a"
      });

      // 4. Hatirjheel Lake (scenic multi-basin lake crossed by two overpass bridges)
      this.waterBodies.push({
        id: "hatirjheel_west",
        name: "Hatirjheel Lake",
        x: 3730,
        y: 340,
        w: 790,
        h: 1080,
        color: "#1e6e94",
        shoreColor: "#5c7a6b"
      });

      // Green Park Zones
      this.parks.push(
        {
          id: "ramna_green",
          x: 2500,
          y: 250,
          w: 1000,
          h: 1240,
          color: "#36733b",
          pathColor: "#c2b79b"
        },
        {
          id: "dhanmondi_promenade",
          x: 240,
          y: 250,
          w: 340,
          h: 1230,
          color: "#437544",
          pathColor: "#b8b09a"
        },
        {
          id: "hatirjheel_green",
          x: 3680,
          y: 250,
          w: 890,
          h: 1250,
          color: "#3d6e4c",
          pathColor: "#aeb5b0"
        }
      );

      // Major Dhaka Roundabouts
      this.roundabouts.push(
        {
          id: "shahbagh_circle",
          name: "Shahbagh Square",
          x: 1800,
          y: 2400,
          outerRadius: 96,
          islandRadius: 42,
          accent: "#e63946"
        },
        {
          id: "gulistan_zero",
          name: "Gulistan Zero Point",
          x: 3000,
          y: 2400,
          outerRadius: 88,
          islandRadius: 34,
          accent: "#f5b700"
        },
        {
          id: "shapla_chattar",
          name: "Shapla Chattar",
          x: 4120,
          y: 2400,
          outerRadius: 92,
          islandRadius: 40,
          accent: "#f8fafc"
        }
      );
    },

    _buildRoadGeometry() {
      const verts = Config.ROAD_NETWORK.verticals;
      const horizs = Config.ROAD_NETWORK.horizontals;
      const swPad = 18;

      for (let i = 0; i < verts.length; i++) {
        const v = verts[i];
        const rx = v.pos - v.width / 2;
        const ry = v.min - v.width / 2;
        const rw = v.width;
        const rh = v.max - v.min + v.width;

        this.roads.push({
          id: v.id,
          orientation: "v",
          x: rx,
          y: ry,
          w: rw,
          h: rh,
          roadWidth: v.width,
          type: v.type
        });

        this.sidewalks.push({
          x: rx - swPad,
          y: ry - swPad,
          w: rw + swPad * 2,
          h: rh + swPad * 2
        });
      }

      for (let i = 0; i < horizs.length; i++) {
        const h = horizs[i];
        const rx = h.min - h.width / 2;
        const ry = h.pos - h.width / 2;
        const rw = h.max - h.min + h.width;
        const rh = h.width;

        this.roads.push({
          id: h.id,
          orientation: "h",
          x: rx,
          y: ry,
          w: rw,
          h: rh,
          roadWidth: h.width,
          type: h.type
        });

        this.sidewalks.push({
          x: rx - swPad,
          y: ry - swPad,
          w: rw + swPad * 2,
          h: rh + swPad * 2
        });
      }

      // Explicit Bridge Spans (override water collision so vehicles & player cross smoothly)
      this.bridges.push(
        // Hatirjheel North-South Overpass Bridge
        {
          id: "hatirjheel_ns_bridge",
          x: 4120 - 48,
          y: 310,
          w: 96,
          h: 1140,
          orientation: "v",
          archColor: "#e2e8f0"
        },
        // Hatirjheel East-West Overpass Bridge
        {
          id: "hatirjheel_ew_bridge",
          x: 3700,
          y: 880 - 46,
          w: 850,
          h: 92,
          orientation: "h",
          archColor: "#e2e8f0"
        },
        // Dhanmondi Lake Bridge on Road 880
        {
          id: "dhanmondi_lake_bridge",
          x: 270,
          y: 880 - 44,
          w: 280,
          h: 88,
          orientation: "h",
          archColor: "#d6ccb8"
        }
      );
    },

    _buildIconicLandmarks() {
      // 1. Lalbagh Fort (SW District: x 250..1080, y 3310..4130)
      // Mughal red-brick perimeter wall with South and East open gates so player can explore inside
      this.landmarks.push({
        id: "lalbagh_fort_ground",
        type: "lalbagh_fort",
        name: "Lalbagh Fort",
        x: 260,
        y: 3320,
        w: 820,
        h: 800
      });

      const fortWallColor = "#9e4736";
      const fortRoofColor = "#7c3326";
      // North wall
      this._addBuilding(260, 3320, 820, 36, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      // West wall
      this._addBuilding(260, 3356, 36, 764, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      // South wall (split for wide Southern Mughal Gate)
      this._addBuilding(260, 4084, 320, 36, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      this._addBuilding(760, 4084, 320, 36, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      // East wall (split for Eastern Gate)
      this._addBuilding(1044, 3356, 36, 290, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      this._addBuilding(1044, 3810, 36, 310, fortWallColor, fortRoofColor, "fort_wall", "lalbagh_fort");
      // Central Pari Bibi Tomb
      this._addBuilding(590, 3630, 160, 160, "#b85c48", "#d68c72", "dome_tomb", "lalbagh_fort");
      // Diwan-i-Aam Pavilion
      this._addBuilding(830, 3530, 130, 85, "#a94f3d", "#87382a", "heritage", "lalbagh_fort");

      // 2. Ahsan Manzil — Iconic Pink Palace overlooking Buriganga River
      this.landmarks.push({
        id: "ahsan_manzil_ground",
        type: "ahsan_manzil",
        name: "Ahsan Manzil",
        x: 2540,
        y: 3650,
        w: 920,
        h: 500
      });
      // Main Pink Palace Wing
      this._addBuilding(2740, 3750, 520, 150, "#d96b88", "#b94b69", "pink_palace", "ahsan_manzil");
      // West & East Side Pavilions
      this._addBuilding(2640, 3780, 95, 110, "#cf607e", "#aa415e", "heritage", "ahsan_manzil");
      this._addBuilding(3265, 3780, 95, 110, "#cf607e", "#aa415e", "heritage", "ahsan_manzil");

      // 3. Sadarghat Launch Terminal & Pontoons extending into Buriganga River
      this.landmarks.push({
        id: "sadarghat_terminal",
        type: "sadarghat_ghat",
        name: "Sadarghat Launch Terminal",
        x: 3740,
        y: 4160,
        w: 780,
        h: 310
      });
      // Terminal Building (north of riverside road)
      this._addBuilding(3800, 4050, 260, 120, "#6c7a89", "#4f5b66", "terminal", "sadarghat");
      this._addBuilding(4180, 4050, 260, 120, "#7f8c8d", "#5c6869", "terminal", "sadarghat");
      // Wooden/Steel Floating Pontoons (walkable bridges into water)
      this.bridges.push(
        { id: "sadarghat_ghat_1", x: 3860, y: 4310, w: 66, h: 145, orientation: "v", archColor: "#7f684e" },
        { id: "sadarghat_ghat_2", x: 4090, y: 4310, w: 72, h: 155, orientation: "v", archColor: "#7f684e" },
        { id: "sadarghat_ghat_3", x: 4320, y: 4310, w: 66, h: 145, orientation: "v", archColor: "#7f684e" }
      );

      // 4. Dhaka New Market Courtyard Complex (x 250..600, y 1750..2260)
      this.landmarks.push({
        id: "new_market_plaza",
        type: "new_market_bazaar",
        name: "Dhaka New Market",
        x: 245,
        y: 1740,
        w: 360,
        h: 540
      });
      this._addBuilding(255, 1750, 340, 75, "#d8a46c", "#b8824c", "market", "new_market");
      this._addBuilding(255, 2195, 340, 75, "#d8a46c", "#b8824c", "market", "new_market");
      this._addBuilding(255, 1825, 75, 370, "#cf985e", "#ad7842", "market", "new_market");
      this._addBuilding(520, 1825, 75, 370, "#cf985e", "#ad7842", "market", "new_market");

      // 5. Karwan Bazar Wholesale Market Sheds
      this.landmarks.push({
        id: "karwan_sheds",
        type: "karwan_market",
        name: "Karwan Bazar Market",
        x: 1320,
        y: 1000,
        w: 400,
        h: 480
      });
      this._addBuilding(1340, 1020, 165, 200, "#7f8f99", "#526570", "tin_shed", "karwan_bazar");
      this._addBuilding(1535, 1020, 165, 200, "#8f9d9e", "#596a6b", "tin_shed", "karwan_bazar");
      this._addBuilding(1340, 1255, 360, 175, "#9c8d7b", "#6e6152", "tin_shed", "karwan_bazar");

      // 6. Motijheel Iconic High-Rise Financial Towers around Shapla Chattar
      this.landmarks.push({
        id: "motijheel_hub",
        type: "motijheel_towers",
        name: "Motijheel Financial Hub",
        x: 3720,
        y: 1740,
        w: 820,
        h: 1300
      });
      this._addBuilding(3760, 1780, 220, 210, "#4e6e8a", "#2f4a61", "highrise", "motijheel");
      this._addBuilding(4240, 1780, 240, 220, "#5c7d99", "#38556e", "highrise", "motijheel");
      this._addBuilding(3760, 2600, 230, 240, "#47657d", "#294154", "highrise", "motijheel");
      this._addBuilding(4240, 2620, 230, 230, "#6485a1", "#3e5c75", "highrise", "motijheel");

      // 7. Gulistan Bus Terminal Bay Zone
      this.landmarks.push({
        id: "gulistan_bays",
        type: "gulistan_terminal",
        name: "Gulistan Bus Stand",
        x: 2540,
        y: 1760,
        w: 360,
        h: 480
      });
      this._addBuilding(2560, 1780, 310, 125, "#828c94", "#5c646b", "terminal", "gulistan");

      // 8. Ramna Park Landmark Anchor (Monument & Trails)
      this.landmarks.push({
        id: "ramna_sanctuary",
        type: "ramna_park",
        name: "Ramna Park",
        x: 2520,
        y: 280,
        w: 960,
        h: 1200
      });

      // 9. Hatirjheel Lakeside Amphitheater
      this.landmarks.push({
        id: "hatirjheel_amphitheater",
        type: "hatirjheel_lake",
        name: "Hatirjheel Promenade",
        x: 3740,
        y: 340,
        w: 780,
        h: 1080
      });

      // 10. Old Dhaka Chawk Bazar Heritage Cluster
      this.landmarks.push({
        id: "old_dhaka_bazaar",
        type: "old_dhaka_chawk",
        name: "Puran Dhaka Chawk",
        x: 1300,
        y: 3320,
        w: 980,
        h: 820
      });

      // 11. Dhanmondi Rabindra Sarobar Plaza
      this.landmarks.push({
        id: "dhanmondi_sarobar",
        type: "dhanmondi_lake",
        name: "Rabindra Sarobar",
        x: 530,
        y: 480,
        w: 100,
        h: 240
      });

      // 12. Shahbagh Cultural Museum Block
      this.landmarks.push({
        id: "shahbagh_museum",
        type: "shahbagh_circle",
        name: "National Museum Plaza",
        x: 1320,
        y: 1760,
        w: 370,
        h: 460
      });
      this._addBuilding(1355, 1810, 290, 170, "#d4c4ae", "#a89882", "civic", "shahbagh");
    },

    _addBuilding(x, y, w, h, color, roofColor, style, districtId) {
      this.buildings.push({
        x,
        y,
        w,
        h,
        color,
        roofColor,
        style,
        districtId,
        heightFactor: style === "highrise" ? 2.1 : style === "civic" || style === "pink_palace" ? 1.5 : 1.0
      });
    },

    _populateDistrictBuildings(district, rand) {
      // Skip dense building fill in Ramna Park
      if (district.id === "ramna_park") return;

      const isOldDhaka = district.id === "old_dhaka";
      const isMotijheel = district.id === "motijheel";
      const isNewMarket = district.id === "new_market";

      const stepX = isOldDhaka ? 96 : isMotijheel ? 175 : 138;
      const stepY = isOldDhaka ? 96 : isMotijheel ? 175 : 138;
      const maxY = Math.min(district.y + district.h - 40, Config.RIVER_Y - 170);

      for (let gx = district.x + 40; gx < district.x + district.w - 70; gx += stepX) {
        for (let gy = district.y + 40; gy < maxY; gy += stepY) {
          if (rand() > district.buildingDensity) continue;

          const bw = isOldDhaka
            ? Math.round(58 + rand() * 32)
            : isMotijheel
            ? Math.round(105 + rand() * 52)
            : Math.round(74 + rand() * 48);

          const bh = isOldDhaka
            ? Math.round(58 + rand() * 34)
            : isMotijheel
            ? Math.round(105 + rand() * 52)
            : Math.round(74 + rand() * 46);

          const bx = Math.round(gx + rand() * 14);
          const by = Math.round(gy + rand() * 14);

          if (!this._canPlaceBuilding(bx, by, bw, bh, district.id)) continue;

          const baseColor = district.buildingPalette[Math.floor(rand() * district.buildingPalette.length)];
          const roofColor = this._darkenHex(baseColor, 0.78);
          let style = "standard";

          if (isMotijheel && rand() < 0.68) style = "highrise";
          else if (isOldDhaka) style = rand() < 0.55 ? "heritage" : "tin_shed";
          else if (isNewMarket) style = "market";
          else if (district.id === "karwan_bazar" && rand() < 0.45) style = "tin_shed";

          this._addBuilding(bx, by, bw, bh, baseColor, roofColor, style, district.id);
        }
      }
    },

    _canPlaceBuilding(x, y, w, h, districtId) {
      const margin = 22;

      // Stay well inside world boundaries and north of Buriganga River
      if (x < 30 || y < 30 || x + w > this.width - 30 || y + h > Config.RIVER_Y - 155) {
        return false;
      }

      // Keep Player Spawn area completely clear
      const sp = Config.PLAYER_SPAWN;
      if (Utils.rectsOverlap(x - 20, y - 20, w + 40, h + 40, sp.x - 85, sp.y - 85, 170, 170)) {
        return false;
      }

      // Keep Lalbagh Fort interior and Ahsan Manzil grounds clear of random buildings
      if (districtId === "lalbagh_fort") {
        if (Utils.rectsOverlap(x, y, w, h, 220, 3280, 900, 880)) return false;
      }
      if (districtId === "ahsan_manzil") {
        if (Utils.rectsOverlap(x, y, w, h, 2500, 3620, 980, 580)) return false;
      }
      if (districtId === "new_market") {
        if (Utils.rectsOverlap(x, y, w, h, 235, 1730, 380, 560)) return false;
      }
      if (districtId === "gulistan") {
        if (Utils.rectsOverlap(x, y, w, h, 2520, 1740, 390, 520)) return false;
      }

      // Avoid sidewalks & roads
      for (let i = 0; i < this.sidewalks.length; i++) {
        const s = this.sidewalks[i];
        if (Utils.rectsOverlap(x - 10, y - 10, w + 20, h + 20, s.x, s.y, s.w, s.h)) {
          return false;
        }
      }

      // Avoid roundabouts
      for (let i = 0; i < this.roundabouts.length; i++) {
        const r = this.roundabouts[i];
        const rr = r.outerRadius + 46;
        if (Utils.circleRectCollide(r.x, r.y, rr, x, y, w, h)) {
          return false;
        }
      }

      // Avoid water bodies and parks
      for (let i = 0; i < this.waterBodies.length; i++) {
        const wb = this.waterBodies[i];
        if (Utils.rectsOverlap(x - 28, y - 28, w + 56, h + 56, wb.x, wb.y, wb.w, wb.h)) {
          return false;
        }
      }
      for (let i = 0; i < this.parks.length; i++) {
        const pk = this.parks[i];
        if (Utils.rectsOverlap(x - 14, y - 14, w + 28, h + 28, pk.x, pk.y, pk.w, pk.h)) {
          return false;
        }
      }

      // Avoid overlapping existing buildings
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        if (Utils.rectsOverlap(x - margin, y - margin, w + margin * 2, h + margin * 2, b.x, b.y, b.w, b.h)) {
          return false;
        }
      }

      return true;
    },

    _populateDistrictTrees(district, rand) {
      const targetCount = Math.round(district.treeDensity * (district.id === "ramna_park" ? 75 : 26));
      let placed = 0;
      let attempts = 0;
      const maxAttempts = targetCount * 6;

      while (placed < targetCount && attempts < maxAttempts) {
        attempts++;
        const tx = district.x + 50 + rand() * (district.w - 100);
        const ty = district.y + 50 + rand() * (Math.min(district.h, Config.RIVER_Y - district.y - 160) - 80);
        const radius = 14 + rand() * 14;

        if (ty > Config.RIVER_Y - 120) continue;
        if (Utils.dist(tx, ty, Config.PLAYER_SPAWN.x, Config.PLAYER_SPAWN.y) < 95) continue;
        if (this.isPointInWater(tx, ty)) continue;
        if (this._isNearRoad(tx, ty, radius + 16)) continue;

        let blocked = false;
        for (let i = 0; i < this.buildings.length; i++) {
          const b = this.buildings[i];
          if (Utils.circleRectCollide(tx, ty, radius + 10, b.x, b.y, b.w, b.h)) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;

        this.trees.push({
          x: tx,
          y: ty,
          radius,
          shade: rand() < 0.5 ? "#2d6a36" : "#3a7d44",
          highlight: "#519956"
        });
        placed++;
      }
    },

    _buildRiverBoats(rand) {
      // Iconic Sadarghat multi-deck passenger launches docked & cruising on the Buriganga
      const dockedPositions = [
        { x: 3825, y: 4465, dir: 0, docked: true, type: "launch", color: "#f1f5f9", accent: "#1d4ed8" },
        { x: 4055, y: 4475, dir: 0, docked: true, type: "launch", color: "#f8fafc", accent: "#dc2626" },
        { x: 4285, y: 4465, dir: 0, docked: true, type: "launch", color: "#eef2f6", accent: "#047857" }
      ];

      for (let i = 0; i < dockedPositions.length; i++) {
        const d = dockedPositions[i];
        this.boats.push({
          x: d.x,
          y: d.y,
          length: 112,
          width: 34,
          angle: -Math.PI / 2,
          speed: 0,
          docked: true,
          type: d.type,
          color: d.color,
          accent: d.accent
        });
      }

      // Drifting river launches and wooden Nouka boats along the Buriganga
      for (let i = 0; i < Config.BOAT_COUNT; i++) {
        const isLaunch = i < 4;
        const movingRight = rand() < 0.5;
        this.boats.push({
          x: rand() * this.width,
          y: Config.RIVER_Y + (isLaunch ? 190 + rand() * 140 : 75 + rand() * 270),
          length: isLaunch ? 98 : 38 + rand() * 14,
          width: isLaunch ? 28 : 13,
          angle: movingRight ? 0 : Math.PI,
          speed: isLaunch ? 24 + rand() * 14 : 16 + rand() * 16,
          docked: false,
          type: isLaunch ? "launch" : "nouka",
          color: isLaunch ? "#f8fafc" : "#6b4423",
          accent: isLaunch ? (i % 2 === 0 ? "#0f766e" : "#b91c1c") : "#c27d38"
        });
      }
    },

    _indexSpatialGrid() {
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        const minCol = Utils.clamp(Math.floor(b.x / CELL_SIZE), 0, this.gridCols - 1);
        const maxCol = Utils.clamp(Math.floor((b.x + b.w) / CELL_SIZE), 0, this.gridCols - 1);
        const minRow = Utils.clamp(Math.floor(b.y / CELL_SIZE), 0, this.gridRows - 1);
        const maxRow = Utils.clamp(Math.floor((b.y + b.h) / CELL_SIZE), 0, this.gridRows - 1);

        for (let r = minRow; r <= maxRow; r++) {
          for (let c = minCol; c <= maxCol; c++) {
            this.spatialGrid[r * this.gridCols + c].push(b);
          }
        }
      }
    },

    _bakeStaticMapBuffer() {
      const size = this.mapBufferSize;
      const scale = size / this.width;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      // 1. District ground blocks
      for (let i = 0; i < Config.DISTRICTS.length; i++) {
        const d = Config.DISTRICTS[i];
        ctx.fillStyle = d.minimapColor;
        ctx.fillRect(d.x * scale, d.y * scale, d.w * scale + 1, d.h * scale + 1);
      }

      // 2. Parks
      for (let i = 0; i < this.parks.length; i++) {
        const pk = this.parks[i];
        ctx.fillStyle = "#2b7a3f";
        ctx.fillRect(pk.x * scale, pk.y * scale, pk.w * scale, pk.h * scale);
      }

      // 3. Water bodies
      for (let i = 0; i < this.waterBodies.length; i++) {
        const wb = this.waterBodies[i];
        ctx.fillStyle = "#1d70a2";
        ctx.fillRect(wb.x * scale, wb.y * scale, wb.w * scale, wb.h * scale);
      }

      // 4. Buildings footprint tint
      ctx.fillStyle = "rgba(18, 24, 30, 0.36)";
      for (let i = 0; i < this.buildings.length; i++) {
        const b = this.buildings[i];
        ctx.fillRect(b.x * scale, b.y * scale, Math.max(1.5, b.w * scale), Math.max(1.5, b.h * scale));
      }

      // 5. Roads
      ctx.fillStyle = "#5c6670";
      for (let i = 0; i < this.roads.length; i++) {
        const r = this.roads[i];
        ctx.fillRect(r.x * scale, r.y * scale, r.w * scale, r.h * scale);
      }

      // 6. Bridges
      ctx.fillStyle = "#9aa6b2";
      for (let i = 0; i < this.bridges.length; i++) {
        const br = this.bridges[i];
        ctx.fillRect(br.x * scale, br.y * scale, br.w * scale, br.h * scale);
      }

      // 7. Landmark golden markers
      ctx.fillStyle = "#f5b700";
      for (let i = 0; i < Config.DISTRICTS.length; i++) {
        const lm = Config.DISTRICTS[i].landmark;
        if (!lm) continue;
        ctx.beginPath();
        ctx.arc(lm.x * scale, lm.y * scale, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      this.mapBuffer = canvas;
    },

    update(dt) {
      // Gently animate moving launches and wooden boats on the Buriganga River
      for (let i = 0; i < this.boats.length; i++) {
        const boat = this.boats[i];
        if (boat.docked) continue;
        boat.x += Math.cos(boat.angle) * boat.speed * dt;
        if (boat.x > this.width + 130) boat.x = -120;
        if (boat.x < -130) boat.x = this.width + 120;
      }
    },

    _isNearRoad(x, y, pad) {
      for (let i = 0; i < this.sidewalks.length; i++) {
        const s = this.sidewalks[i];
        if (
          x >= s.x - pad &&
          x <= s.x + s.w + pad &&
          y >= s.y - pad &&
          y <= s.y + s.h + pad
        ) {
          return true;
        }
      }
      return false;
    },

    isPointOnBridge(x, y) {
      for (let i = 0; i < this.bridges.length; i++) {
        const br = this.bridges[i];
        if (x >= br.x && x <= br.x + br.w && y >= br.y && y <= br.y + br.h) {
          return true;
        }
      }
      return false;
    },

    isPointInWater(x, y) {
      if (this.isPointOnBridge(x, y)) return false;
      for (let i = 0; i < this.waterBodies.length; i++) {
        const wb = this.waterBodies[i];
        if (x >= wb.x && x <= wb.x + wb.w && y >= wb.y && y <= wb.y + wb.h) {
          return true;
        }
      }
      return false;
    },

    isPointOnRoad(x, y) {
      for (let i = 0; i < this.roads.length; i++) {
        const r = this.roads[i];
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          return true;
        }
      }
      return false;
    },

    // Fast O(1) spatial hash collision resolution against buildings, roundabouts, water & world edges
    resolveCircleCollision(entity) {
      let collided = false;
      const r = entity.radius;

      // 1. World boundaries
      if (entity.x < r + 24) {
        entity.x = r + 24;
        collided = true;
      } else if (entity.x > this.width - r - 24) {
        entity.x = this.width - r - 24;
        collided = true;
      }

      if (entity.y < r + 24) {
        entity.y = r + 24;
        collided = true;
      } else if (entity.y > this.height - r - 24) {
        entity.y = this.height - r - 24;
        collided = true;
      }

      // 2. Nearby buildings via spatial hash grid
      const minCol = Utils.clamp(Math.floor((entity.x - r) / CELL_SIZE), 0, this.gridCols - 1);
      const maxCol = Utils.clamp(Math.floor((entity.x + r) / CELL_SIZE), 0, this.gridCols - 1);
      const minRow = Utils.clamp(Math.floor((entity.y - r) / CELL_SIZE), 0, this.gridRows - 1);
      const maxRow = Utils.clamp(Math.floor((entity.y + r) / CELL_SIZE), 0, this.gridRows - 1);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          const cell = this.spatialGrid[row * this.gridCols + col];
          for (let i = 0; i < cell.length; i++) {
            const b = cell[i];
            if (Utils.resolveCircleRect(entity, b.x, b.y, b.w, b.h)) {
              collided = true;
            }
          }
        }
      }

      // 3. Roundabout center islands
      for (let i = 0; i < this.roundabouts.length; i++) {
        const rb = this.roundabouts[i];
        const dx = entity.x - rb.x;
        const dy = entity.y - rb.y;
        const minDist = r + rb.islandRadius;
        const d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const push = minDist - d;
          entity.x += (dx / d) * push;
          entity.y += (dy / d) * push;
          collided = true;
        }
      }

      // 4. Water boundaries (unless crossing a bridge or Sadarghat jetty)
      if (!this.isPointOnBridge(entity.x, entity.y)) {
        for (let i = 0; i < this.waterBodies.length; i++) {
          const wb = this.waterBodies[i];
          if (Utils.resolveCircleRect(entity, wb.x, wb.y, wb.w, wb.h)) {
            collided = true;
          }
        }
      }

      return collided;
    },

    // Check if an arbitrary spot is safe for spawning/exiting
    isSpotClear(x, y, radius) {
      if (x < 40 || y < 40 || x > this.width - 40 || y > Config.RIVER_Y - 30) return false;
      if (this.isPointInWater(x, y)) return false;

      const minCol = Utils.clamp(Math.floor((x - radius) / CELL_SIZE), 0, this.gridCols - 1);
      const maxCol = Utils.clamp(Math.floor((x + radius) / CELL_SIZE), 0, this.gridCols - 1);
      const minRow = Utils.clamp(Math.floor((y - radius) / CELL_SIZE), 0, this.gridRows - 1);
      const maxRow = Utils.clamp(Math.floor((y + radius) / CELL_SIZE), 0, this.gridRows - 1);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          const cell = this.spatialGrid[row * this.gridCols + col];
          for (let i = 0; i < cell.length; i++) {
            const b = cell[i];
            if (Utils.circleRectCollide(x, y, radius, b.x, b.y, b.w, b.h)) {
              return false;
            }
          }
        }
      }
      return true;
    },

    _darkenHex(hex, factor) {
      const clean = hex.replace("#", "");
      const num = parseInt(clean, 16);
      const r = Math.max(0, Math.floor(((num >> 16) & 255) * factor));
      const g = Math.max(0, Math.floor(((num >> 8) & 255) * factor));
      const b = Math.max(0, Math.floor((num & 255) * factor));
      return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
  };

  BDGTA.World = World;
})(window.BDGTA);