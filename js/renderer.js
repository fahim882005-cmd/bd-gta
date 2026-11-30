/* =========================================================
   BANGLADESHI GTA — Viewport-Culled 2D Canvas Renderer,
   Smooth Camera, Minimap & Full Dhaka City Map
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = BDGTA.Config;
  const Utils = BDGTA.Utils;

  const Renderer = {
    canvas: null,
    ctx: null,
    minimapCanvas: null,
    minimapCtx: null,
    fullMapCanvas: null,
    fullMapCtx: null,

    dpr: 1,
    viewW: 1280,
    viewH: 720,
    time: 0,

    camera: {
      x: Config.PLAYER_SPAWN.x,
      y: Config.PLAYER_SPAWN.y
    },

    init() {
      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas.getContext("2d", { alpha: false });

      this.minimapCanvas = document.getElementById("minimapCanvas");
      this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext("2d") : null;

      this.fullMapCanvas = document.getElementById("fullMapCanvas");
      this.fullMapCtx = this.fullMapCanvas ? this.fullMapCanvas.getContext("2d") : null;

      this.camera.x = Config.PLAYER_SPAWN.x;
      this.camera.y = Config.PLAYER_SPAWN.y;

      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = Math.max(320, window.innerWidth);
      this.viewH = Math.max(240, window.innerHeight);

      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    updateCamera(dt, player, snap) {
      if (!player) return;

      let targetX = player.x;
      let targetY = player.y;

      // Subtle forward look-ahead when driving so Dhaka intersections are easier to read
      if (player.vehicle) {
        const lookScale = 0.28;
        targetX += player.vehicle.vx * lookScale;
        targetY += player.vehicle.vy * lookScale;
      }

      const halfW = this.viewW * 0.5;
      const halfH = this.viewH * 0.5;

      if (Config.WORLD_WIDTH > this.viewW) {
        targetX = Utils.clamp(targetX, halfW, Config.WORLD_WIDTH - halfW);
      } else {
        targetX = Config.WORLD_WIDTH * 0.5;
      }

      if (Config.WORLD_HEIGHT > this.viewH) {
        targetY = Utils.clamp(targetY, halfH, Config.WORLD_HEIGHT - halfH);
      } else {
        targetY = Config.WORLD_HEIGHT * 0.5;
      }

      if (snap) {
        this.camera.x = targetX;
        this.camera.y = targetY;
      } else {
        const smooth = 1 - Math.exp(-8.5 * dt);
        this.camera.x = Utils.lerp(this.camera.x, targetX, smooth);
        this.camera.y = Utils.lerp(this.camera.y, targetY, smooth);
      }
    },

    render(dt) {
      this.time += dt;
      const ctx = this.ctx;
      const World = BDGTA.World;
      const Entities = BDGTA.Entities;
      const Vehicles = BDGTA.Vehicles;

      if (!ctx || !World) return;

      const camLeft = this.camera.x - this.viewW * 0.5;
      const camTop = this.camera.y - this.viewH * 0.5;
      const margin = Config.CULL_MARGIN;
      const cull = {
        left: camLeft - margin,
        top: camTop - margin,
        right: camLeft + this.viewW + margin,
        bottom: camTop + this.viewH + margin
      };

      // Clear background
      ctx.fillStyle = "#1a1f24";
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      ctx.save();
      ctx.translate(-Math.round(camLeft), -Math.round(camTop));

      // 1. District Ground Blocks (Viewport Culled)
      this._drawDistrictGrounds(ctx, cull);

      // 2. Parks & Walking Trails
      this._drawParks(ctx, World.parks, cull);

      // 3. Water Bodies (Buriganga River, Dhanmondi Lake, Ramna Pond, Hatirjheel)
      this._drawWater(ctx, World.waterBodies, cull);

      // 4. River Launches & Wooden Nouka Boats
      this._drawBoats(ctx, World.boats, cull);

      // 5. Landmark Ground Courtyards & Plazas
      this._drawLandmarkGrounds(ctx, World.landmarks, cull);

      // 6. Sidewalks & Roads
      this._drawSidewalksAndRoads(ctx, World, cull);

      // 7. Dhaka Roundabouts (Shahbagh, Gulistan, Shapla Chattar)
      this._drawRoundabouts(ctx, World.roundabouts, cull);

      // 8. Overpass Bridges & Sadarghat Pontoons
      this._drawBridges(ctx, World.bridges, cull);

      // 9. Pedestrians & Player (when on foot)
      this._drawPedestrians(ctx, Entities.pedestrians, cull);
      if (Entities.player && !Entities.player.vehicle) {
        this._drawCharacter(ctx, Entities.player, true);
      }

      // 10. Vehicles (Procedural Sprites, Brake Glows, Horn Rings)
      this._drawVehicles(ctx, Vehicles.list, Entities.player, cull);

      // 11. Buildings & Historic Architecture
      this._drawBuildings(ctx, World.buildings, cull);

      // 12. Tree Canopies (Drawn above ground/characters for depth)
      this._drawTrees(ctx, World.trees, cull);

      // 13. Subtle On-Map Landmark Titles
      this._drawLandmarkLabels(ctx, cull);

      ctx.restore();

      // 14. Corner Live Minimap
      if (Entities.player) {
        this.renderMinimap(Entities.player, Vehicles.list);
      }
    },

    _inViewRect(x, y, w, h, cull) {
      return x + w >= cull.left && x <= cull.right && y + h >= cull.top && y <= cull.bottom;
    },

    _inViewCircle(x, y, r, cull) {
      return x + r >= cull.left && x - r <= cull.right && y + r >= cull.top && y - r <= cull.bottom;
    },

    _drawDistrictGrounds(ctx, cull) {
      const districts = Config.DISTRICTS;
      for (let i = 0; i < districts.length; i++) {
        const d = districts[i];
        if (!this._inViewRect(d.x, d.y, d.w, d.h, cull)) continue;
        ctx.fillStyle = d.groundColor;
        ctx.fillRect(d.x, d.y, d.w + 1, d.h + 1);
      }
    },

    _drawParks(ctx, parks, cull) {
      for (let i = 0; i < parks.length; i++) {
        const pk = parks[i];
        if (!this._inViewRect(pk.x, pk.y, pk.w, pk.h, cull)) continue;

        ctx.fillStyle = pk.color;
        ctx.fillRect(pk.x, pk.y, pk.w, pk.h);

        // Walking loop trails inside parks (especially Ramna Park)
        ctx.strokeStyle = pk.pathColor;
        ctx.lineWidth = 10;
        ctx.strokeRect(pk.x + 36, pk.y + 36, pk.w - 72, pk.h - 72);

        if (pk.id === "ramna_green") {
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(pk.x + pk.w * 0.5, pk.y + 36);
          ctx.lineTo(pk.x + pk.w * 0.5, pk.y + pk.h - 36);
          ctx.moveTo(pk.x + 36, pk.y + pk.h * 0.5);
          ctx.lineTo(pk.x + pk.w - 36, pk.y + pk.h * 0.5);
          ctx.stroke();
        }
      }
    },

    _drawWater(ctx, waterBodies, cull) {
      const rippleShift = (this.time * 22) % 64;

      for (let i = 0; i < waterBodies.length; i++) {
        const wb = waterBodies[i];
        if (!this._inViewRect(wb.x, wb.y, wb.w, wb.h, cull)) continue;

        // Embankment / shoreline rim
        ctx.fillStyle = wb.shoreColor;
        ctx.fillRect(wb.x - 10, wb.y - 10, wb.w + 20, wb.h + 20);

        // Deep water fill
        ctx.fillStyle = wb.color;
        ctx.fillRect(wb.x, wb.y, wb.w, wb.h);

        // Subtle animated water ripples strictly inside visible intersection
        const startX = Math.max(wb.x + 12, Math.floor(cull.left / 64) * 64);
        const endX = Math.min(wb.x + wb.w - 24, cull.right);
        const startY = Math.max(wb.y + 18, Math.floor(cull.top / 48) * 48);
        const endY = Math.min(wb.y + wb.h - 14, cull.bottom);

        ctx.strokeStyle = "rgba(180, 230, 255, 0.16)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let wy = startY; wy <= endY; wy += 48) {
          const offset = ((wy / 48) % 2 === 0 ? rippleShift : -rippleShift) * 0.6;
          for (let wx = startX; wx <= endX; wx += 96) {
            const rx = wx + offset;
            if (rx >= wb.x + 8 && rx + 26 <= wb.x + wb.w - 8) {
              ctx.moveTo(rx, wy);
              ctx.lineTo(rx + 24, wy);
            }
          }
        }
        ctx.stroke();
      }
    },

    _drawBoats(ctx, boats, cull) {
      for (let i = 0; i < boats.length; i++) {
        const b = boats[i];
        if (!this._inViewCircle(b.x, b.y, b.length, cull)) continue;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        const L = b.length;
        const W = b.width;

        // Soft wake behind moving river craft
        if (!b.docked && b.speed > 1) {
          ctx.strokeStyle = "rgba(215, 243, 255, 0.28)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-L * 0.5, -W * 0.25);
          ctx.lineTo(-L * 0.5 - 26, -W * 0.55);
          ctx.moveTo(-L * 0.5, W * 0.25);
          ctx.lineTo(-L * 0.5 - 26, W * 0.55);
          ctx.stroke();
        }

        if (b.type === "launch") {
          // Multi-deck Sadarghat Passenger Launch
          ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
          ctx.fillRect(-L * 0.48 + 4, -W * 0.46 + 4, L * 0.96, W * 0.92);

          // Hull
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(-L * 0.5, -W * 0.44);
          ctx.lineTo(L * 0.34, -W * 0.44);
          ctx.quadraticCurveTo(L * 0.54, 0, L * 0.34, W * 0.44);
          ctx.lineTo(-L * 0.5, W * 0.44);
          ctx.closePath();
          ctx.fill();

          // Upper passenger deck & bridge cabin
          ctx.fillStyle = b.accent;
          ctx.fillRect(-L * 0.42, -W * 0.36, L * 0.7, W * 0.72);

          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(-L * 0.34, -W * 0.28, L * 0.52, W * 0.56);

          // Captain bridge cabin
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(L * 0.16, -W * 0.24, 12, W * 0.48);
        } else {
          // Traditional Bangladeshi wooden Nouka boat
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(-L * 0.5, 0);
          ctx.quadraticCurveTo(0, -W * 0.65, L * 0.5, 0);
          ctx.quadraticCurveTo(0, W * 0.65, -L * 0.5, 0);
          ctx.fill();

          // Bamboo chhoi (arched canopy)
          ctx.fillStyle = b.accent;
          ctx.fillRect(-L * 0.18, -W * 0.34, L * 0.36, W * 0.68);
        }

        ctx.restore();
      }
    },

    _drawLandmarkGrounds(ctx, landmarks, cull) {
      for (let i = 0; i < landmarks.length; i++) {
        const lm = landmarks[i];
        if (!this._inViewRect(lm.x, lm.y, lm.w, lm.h, cull)) continue;

        if (lm.type === "lalbagh_fort") {
          // Mughal manicured garden lawn & symmetrical brick walkways
          ctx.fillStyle = "#487342";
          ctx.fillRect(lm.x + 28, lm.y + 28, lm.w - 56, lm.h - 56);

          ctx.fillStyle = "#b37b62";
          ctx.fillRect(lm.x + lm.w * 0.5 - 18, lm.y + 36, 36, lm.h - 72);
          ctx.fillRect(lm.x + 36, lm.y + lm.h * 0.5 - 18, lm.w - 72, 36);

          // Small Mughal reflecting water tank inside Lalbagh courtyard
          ctx.fillStyle = "#2b7fa3";
          ctx.fillRect(lm.x + 120, lm.y + 120, 140, 110);
          ctx.strokeStyle = "#b87a60";
          ctx.lineWidth = 4;
          ctx.strokeRect(lm.x + 120, lm.y + 120, 140, 110);
        } else if (lm.type === "ahsan_manzil") {
          // Formal riverside courtyard lawn & grand front staircase leading toward Buriganga
          ctx.fillStyle = "#4f7c4c";
          ctx.fillRect(lm.x, lm.y, lm.w, lm.h);

          // Courtyard paved plaza
          ctx.fillStyle = "#d9cfc5";
          ctx.fillRect(lm.x + 160, lm.y + 240, lm.w - 320, 220);

          // Grand wide steps extending south from the Pink Palace
          ctx.fillStyle = "#e6b8c4";
          ctx.fillRect(2940, 3900, 120, 62);
          ctx.strokeStyle = "#b94b69";
          ctx.lineWidth = 2;
          for (let sy = 3910; sy <= 3954; sy += 10) {
            ctx.beginPath();
            ctx.moveTo(2940, sy);
            ctx.lineTo(3060, sy);
            ctx.stroke();
          }
        } else if (lm.type === "new_market_bazaar") {
          // Iconic New Market inner courtyard garden
          ctx.fillStyle = "#a39887";
          ctx.fillRect(lm.x, lm.y, lm.w, lm.h);
          ctx.fillStyle = "#4d7d4b";
          ctx.fillRect(lm.x + 100, lm.y + 120, lm.w - 200, lm.h - 240);
        } else if (lm.type === "gulistan_terminal") {
          // Concrete bus bay tarmac with lane markings
          ctx.fillStyle = "#4d5257";
          ctx.fillRect(lm.x, lm.y, lm.w, lm.h);
          ctx.strokeStyle = "#f5b700";
          ctx.lineWidth = 2;
          for (let bx = lm.x + 40; bx < lm.x + lm.w - 30; bx += 64) {
            ctx.beginPath();
            ctx.moveTo(bx, lm.y + 165);
            ctx.lineTo(bx, lm.y + 280);
            ctx.stroke();
          }
        } else if (lm.type === "sadarghat_ghat") {
          // Concrete riverside quay apron
          ctx.fillStyle = "#6c7073";
          ctx.fillRect(lm.x, lm.y, lm.w, 165);
        }
      }
    },

    _drawSidewalksAndRoads(ctx, World, cull) {
      // 1. Sidewalks
      ctx.fillStyle = "#8a8f94";
      for (let i = 0; i < World.sidewalks.length; i++) {
        const s = World.sidewalks[i];
        if (!this._inViewRect(s.x, s.y, s.w, s.h, cull)) continue;
        ctx.fillRect(s.x, s.y, s.w, s.h);
      }

      // 2. Road Asphalt
      for (let i = 0; i < World.roads.length; i++) {
        const r = World.roads[i];
        if (!this._inViewRect(r.x, r.y, r.w, r.h, cull)) continue;

        ctx.fillStyle = r.type === "narrow" ? "#474642" : "#30363d";
        ctx.fillRect(r.x, r.y, r.w, r.h);

        // Edge curb lines
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      }

      // 3. Road Center Lane Dashes
      ctx.save();
      ctx.strokeStyle = "rgba(245, 200, 75, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([18, 20]);

      for (let i = 0; i < World.roads.length; i++) {
        const r = World.roads[i];
        if (r.type === "narrow") continue;
        if (!this._inViewRect(r.x, r.y, r.w, r.h, cull)) continue;

        ctx.beginPath();
        if (r.orientation === "v") {
          const cx = r.x + r.w * 0.5;
          const y1 = Math.max(r.y + 24, cull.top);
          const y2 = Math.min(r.y + r.h - 24, cull.bottom);
          ctx.moveTo(cx, y1);
          ctx.lineTo(cx, y2);
        } else {
          const cy = r.y + r.h * 0.5;
          const x1 = Math.max(r.x + 24, cull.left);
          const x2 = Math.min(r.x + r.w - 24, cull.right);
          ctx.moveTo(x1, cy);
          ctx.lineTo(x2, cy);
        }
        ctx.stroke();
      }
      ctx.restore();
    },

    _drawRoundabouts(ctx, roundabouts, cull) {
      for (let i = 0; i < roundabouts.length; i++) {
        const rb = roundabouts[i];
        if (!this._inViewCircle(rb.x, rb.y, rb.outerRadius + 20, cull)) continue;

        // Circular asphalt plaza
        ctx.fillStyle = "#30363d";
        ctx.beginPath();
        ctx.arc(rb.x, rb.y, rb.outerRadius, 0, Math.PI * 2);
        ctx.fill();

        // Dashed circular lane guide
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 12]);
        ctx.beginPath();
        ctx.arc(rb.x, rb.y, (rb.outerRadius + rb.islandRadius) * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Central raised roundabout island
        ctx.fillStyle = "#2f7040";
        ctx.beginPath();
        ctx.arc(rb.x, rb.y, rb.islandRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 4;
        ctx.stroke();

        // Iconic central monument emblem (e.g., Shapla water lily at Motijheel)
        if (rb.id === "shapla_chattar") {
          ctx.fillStyle = "#f8fafc";
          for (let p = 0; p < 8; p++) {
            const a = (p / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(
              rb.x + Math.cos(a) * 14,
              rb.y + Math.sin(a) * 14,
              10,
              5,
              a,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.fillStyle = "#f5b700";
          ctx.beginPath();
          ctx.arc(rb.x, rb.y, 7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = rb.accent;
          ctx.beginPath();
          ctx.arc(rb.x, rb.y, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },

    _drawBridges(ctx, bridges, cull) {
      for (let i = 0; i < bridges.length; i++) {
        const br = bridges[i];
        if (!this._inViewRect(br.x, br.y, br.w, br.h, cull)) continue;

        const isGhat = br.id.indexOf("sadarghat_ghat") === 0;

        // Bridge shadow over water
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(br.x + 8, br.y + 8, br.w, br.h);

        // Deck surface
        ctx.fillStyle = isGhat ? "#736353" : "#3a424c";
        ctx.fillRect(br.x, br.y, br.w, br.h);

        // Side guardrails / Hatirjheel signature bright arch ribs
        ctx.fillStyle = br.archColor;
        if (br.orientation === "v") {
          ctx.fillRect(br.x, br.y, 6, br.h);
          ctx.fillRect(br.x + br.w - 6, br.y, 6, br.h);

          if (!isGhat) {
            ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
            for (let y = br.y + 60; y < br.y + br.h - 40; y += 110) {
              ctx.fillRect(br.x - 4, y, br.w + 8, 5);
            }
          } else {
            // Wooden pontoon planks
            ctx.strokeStyle = "rgba(30, 20, 10, 0.35)";
            ctx.lineWidth = 2;
            for (let y = br.y + 12; y < br.y + br.h; y += 14) {
              ctx.beginPath();
              ctx.moveTo(br.x + 6, y);
              ctx.lineTo(br.x + br.w - 6, y);
              ctx.stroke();
            }
          }
        } else {
          ctx.fillRect(br.x, br.y, br.w, 6);
          ctx.fillRect(br.x, br.y + br.h - 6, br.w, 6);

          ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
          for (let x = br.x + 60; x < br.x + br.w - 40; x += 110) {
            ctx.fillRect(x, br.y - 4, 5, br.h + 8);
          }
        }
      }
    },

    _drawBuildings(ctx, buildings, cull) {
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        if (!this._inViewRect(b.x, b.y, b.w + 22, b.h + 22, cull)) continue;

        const shadowOffset = Math.round(7 * (b.heightFactor || 1));

        // Ground drop shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
        ctx.fillRect(b.x + shadowOffset, b.y + shadowOffset, b.w, b.h);

        // Main wall footprint
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        // Roof inset
        const inset = Math.min(10, Math.min(b.w, b.h) * 0.14);
        ctx.fillStyle = b.roofColor;
        ctx.fillRect(b.x + inset, b.y + inset, b.w - inset * 2, b.h - inset * 2);

        // Architectural roof details tailored to Dhaka styles
        if (b.style === "pink_palace") {
          // Ahsan Manzil iconic central dome & classical portico
          const cx = b.x + b.w * 0.5;
          const cy = b.y + b.h * 0.5;
          ctx.fillStyle = "#f2c6d2";
          ctx.fillRect(cx - 58, b.y + 10, 116, b.h - 20);
          ctx.fillStyle = "#e87a98";
          ctx.beginPath();
          ctx.arc(cx, cy, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#fff1f5";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = "#fff5f7";
          ctx.beginPath();
          ctx.arc(cx, cy, 12, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.style === "dome_tomb") {
          // Lalbagh Fort Pari Bibi Tomb octagonal dome
          const cx = b.x + b.w * 0.5;
          const cy = b.y + b.h * 0.5;
          ctx.fillStyle = "#e8d5c4";
          ctx.beginPath();
          ctx.arc(cx, cy, Math.min(b.w, b.h) * 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#7c3326";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = "#d4a359";
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.style === "highrise") {
          // Motijheel glass office towers with rooftop AC blocks & skylight grid
          ctx.strokeStyle = "rgba(186, 224, 255, 0.28)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(b.x + inset + 6, b.y + inset + 6, b.w - (inset + 6) * 2, b.h - (inset + 6) * 2);
          ctx.fillStyle = "#223342";
          ctx.fillRect(b.x + b.w * 0.25, b.y + b.h * 0.25, b.w * 0.22, b.h * 0.22);
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(b.x + b.w * 0.58, b.y + b.h * 0.52, b.w * 0.18, b.h * 0.18);
        } else if (b.style === "tin_shed") {
          // Corrugated tin market roof ridges (Karwan Bazar / Old Dhaka)
          ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
          ctx.lineWidth = 1.5;
          for (let ry = b.y + inset + 8; ry < b.y + b.h - inset - 4; ry += 10) {
            ctx.beginPath();
            ctx.moveTo(b.x + inset, ry);
            ctx.lineTo(b.x + b.w - inset, ry);
            ctx.stroke();
          }
        } else if (b.style === "market") {
          // New Market colorful shop awning stripes
          ctx.fillStyle = "#e63946";
          ctx.fillRect(b.x + inset, b.y + b.h - inset - 5, b.w - inset * 2, 5);
          ctx.fillStyle = "#f5b700";
          ctx.fillRect(b.x + inset, b.y + inset, b.w - inset * 2, 4);
        } else if (b.style === "standard" || b.style === "heritage") {
          // Signature Dhaka rooftop water tank (black/blue cylinder)
          if (b.w > 64 && b.h > 64) {
            ctx.fillStyle = "#1e293b";
            ctx.beginPath();
            ctx.arc(b.x + b.w - inset - 11, b.y + inset + 11, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#475569";
            ctx.fillRect(b.x + inset + 6, b.y + inset + 6, 16, 12);
          }
        }

        // Crisp architectural roof outline
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
      }
    },

    _drawVehicles(ctx, vehicles, player, cull) {
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        const drawR = Math.max(v.spec.length, v.spec.width) + 24;
        if (!this._inViewCircle(v.x, v.y, drawR, cull)) continue;

        ctx.save();
        ctx.translate(v.x, v.y);

        // Highlight ring on closest enterable vehicle when player is on foot
        if (player && !player.vehicle && player.nearestVehicle === v) {
          const pulse = 1 + Math.sin(this.time * 7) * 0.08;
          ctx.strokeStyle = "rgba(245, 183, 0, 0.85)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, (v.spec.length * 0.58) * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Visual sound-wave ring when honking / ringing rickshaw bell
        if (v.honkPulse > 0) {
          const progress = 1 - v.honkPulse / 0.45;
          ctx.strokeStyle = "rgba(255, 224, 102, " + (0.75 * (1 - progress)).toFixed(2) + ")";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, v.radius + progress * 58, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.rotate(v.angle);

        // Ground shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(-v.spec.length * 0.46 + 4, -v.spec.width * 0.44 + 4, v.spec.length * 0.92, v.spec.width * 0.88);

        // Cached procedural vehicle sprite
        if (v.sprite) {
          ctx.drawImage(v.sprite, -v.sprite.width * 0.5, -v.sprite.height * 0.5);
        }

        // Dynamic brake light glow
        if (v.braking) {
          ctx.fillStyle = "rgba(255, 45, 65, 0.72)";
          ctx.beginPath();
          ctx.arc(-v.spec.length * 0.48, -v.spec.width * 0.3, 4.5, 0, Math.PI * 2);
          ctx.arc(-v.spec.length * 0.48, v.spec.width * 0.3, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    },

    _drawPedestrians(ctx, pedestrians, cull) {
      for (let i = 0; i < pedestrians.length; i++) {
        const npc = pedestrians[i];
        if (!this._inViewCircle(npc.x, npc.y, 18, cull)) continue;
        this._drawCharacter(ctx, npc, false);
      }
    },

    _drawCharacter(ctx, c, isPlayer) {
      const stride = Math.sin(c.walkPhase || 0) * (c.speed > 5 ? 3.5 : 0);

      ctx.save();
      ctx.translate(c.x, c.y);

      // Subtle green beacon ring under player so they are always easy to track in Dhaka crowds
      if (isPlayer) {
        ctx.strokeStyle = "rgba(18, 184, 134, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.rotate(c.angle);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(2, 3, c.radius * 0.9, c.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated feet
      ctx.fillStyle = c.pantsColor;
      ctx.fillRect(-3 + stride, -5.5, 6, 3.2);
      ctx.fillRect(-3 - stride, 2.3, 6, 3.2);

      // Shoulders / Shirt
      ctx.fillStyle = c.shirtColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head & Hair
      ctx.fillStyle = c.skinColor;
      ctx.beginPath();
      ctx.arc(2, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.arc(0.4, 0, 4.6, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();

      ctx.restore();
    },

    _drawTrees(ctx, trees, cull) {
      for (let i = 0; i < trees.length; i++) {
        const t = trees[i];
        if (!this._inViewCircle(t.x, t.y, t.radius + 10, cull)) continue;

        // Canopy shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        ctx.beginPath();
        ctx.arc(t.x + 6, t.y + 6, t.radius, 0, Math.PI * 2);
        ctx.fill();

        // Main foliage
        ctx.fillStyle = t.shade;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit top cluster
        ctx.fillStyle = t.highlight;
        ctx.beginPath();
        ctx.arc(t.x - t.radius * 0.22, t.y - t.radius * 0.22, t.radius * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    _drawLandmarkLabels(ctx, cull) {
      ctx.save();
      ctx.font = "700 12px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < Config.DISTRICTS.length; i++) {
        const lm = Config.DISTRICTS[i].landmark;
        if (!lm) continue;
        if (!this._inViewCircle(lm.x, lm.y, 120, cull)) continue;

        const textWidth = ctx.measureText(lm.name).width;
        ctx.fillStyle = "rgba(12, 16, 22, 0.72)";
        ctx.fillRect(lm.x - textWidth * 0.5 - 8, lm.y - 11, textWidth + 16, 22);

        ctx.strokeStyle = "rgba(245, 183, 0, 0.65)";
        ctx.lineWidth = 1;
        ctx.strokeRect(lm.x - textWidth * 0.5 - 8, lm.y - 11, textWidth + 16, 22);

        ctx.fillStyle = "#fef3c7";
        ctx.fillText(lm.name, lm.x, lm.y);
      }

      ctx.restore();
    },

    renderMinimap(player, vehicles) {
      const mCtx = this.minimapCtx;
      const World = BDGTA.World;
      if (!mCtx || !World || !World.mapBuffer) return;

      const size = this.minimapCanvas.width;
      const bufSize = World.mapBufferSize;
      const worldToBuf = bufSize / World.width;

      // Show a zoomed-in 1500x1500 world window centered around the player
      const viewWorldSpan = 1650;
      const srcSpan = viewWorldSpan * worldToBuf;
      let srcX = player.x * worldToBuf - srcSpan * 0.5;
      let srcY = player.y * worldToBuf - srcSpan * 0.5;
      srcX = Utils.clamp(srcX, 0, bufSize - srcSpan);
      srcY = Utils.clamp(srcY, 0, bufSize - srcSpan);

      mCtx.clearRect(0, 0, size, size);
      mCtx.drawImage(World.mapBuffer, srcX, srcY, srcSpan, srcSpan, 0, 0, size, size);

      const scale = size / viewWorldSpan;
      const originWorldX = srcX / worldToBuf;
      const originWorldY = srcY / worldToBuf;

      // Nearby vehicles on minimap
      mCtx.fillStyle = "rgba(255, 255, 255, 0.65)";
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        const mx = (v.x - originWorldX) * scale;
        const my = (v.y - originWorldY) * scale;
        if (mx < 0 || my < 0 || mx > size || my > size) continue;
        mCtx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      }

      // Player directional arrow
      const px = (player.x - originWorldX) * scale;
      const py = (player.y - originWorldY) * scale;

      mCtx.save();
      mCtx.translate(px, py);
      mCtx.rotate(player.angle);
      mCtx.fillStyle = "#ff3b52";
      mCtx.strokeStyle = "#ffffff";
      mCtx.lineWidth = 1.5;
      mCtx.beginPath();
      mCtx.moveTo(7, 0);
      mCtx.lineTo(-5, -4.8);
      mCtx.lineTo(-2.5, 0);
      mCtx.lineTo(-5, 4.8);
      mCtx.closePath();
      mCtx.fill();
      mCtx.stroke();
      mCtx.restore();
    },

    renderFullMap(player) {
      const fCtx = this.fullMapCtx;
      const World = BDGTA.World;
      if (!fCtx || !World || !World.mapBuffer) return;

      const size = this.fullMapCanvas.width;
      const scale = size / World.width;

      fCtx.clearRect(0, 0, size, size);
      fCtx.drawImage(World.mapBuffer, 0, 0, size, size);

      // District grid borders & crisp readable district labels
      fCtx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      fCtx.lineWidth = 1;
      fCtx.font = "700 11px Segoe UI, system-ui, sans-serif";
      fCtx.textAlign = "center";
      fCtx.textBaseline = "middle";

      for (let i = 0; i < Config.DISTRICTS.length; i++) {
        const d = Config.DISTRICTS[i];
        const rx = d.x * scale;
        const ry = d.y * scale;
        const rw = d.w * scale;
        const rh = d.h * scale;
        fCtx.strokeRect(rx, ry, rw, rh);

        const labelX = rx + rw * 0.5;
        const labelY = ry + (d.y >= 3200 ? rh * 0.34 : rh * 0.5);
        const labelText = d.id === "old_dhaka" ? "Old Dhaka" : d.name;

        fCtx.fillStyle = "rgba(10, 14, 18, 0.72)";
        const tw = fCtx.measureText(labelText).width;
        fCtx.fillRect(labelX - tw * 0.5 - 5, labelY - 8, tw + 10, 16);

        fCtx.fillStyle = "#f8fafc";
        fCtx.fillText(labelText, labelX, labelY);
      }

      // Buriganga River label
      fCtx.fillStyle = "#bae6fd";
      fCtx.font = "italic 700 11px Segoe UI, system-ui, sans-serif";
      fCtx.fillText("Buriganga River", size * 0.5, (Config.RIVER_Y + 210) * scale);

      // Live Player Marker
      if (player) {
        const px = player.x * scale;
        const py = player.y * scale;

        fCtx.fillStyle = "rgba(255, 59, 82, 0.28)";
        fCtx.beginPath();
        fCtx.arc(px, py, 13, 0, Math.PI * 2);
        fCtx.fill();

        fCtx.save();
        fCtx.translate(px, py);
        fCtx.rotate(player.angle);
        fCtx.fillStyle = "#ff3b52";
        fCtx.strokeStyle = "#ffffff";
        fCtx.lineWidth = 2;
        fCtx.beginPath();
        fCtx.moveTo(8, 0);
        fCtx.lineTo(-5.5, -5.2);
        fCtx.lineTo(-3, 0);
        fCtx.lineTo(-5.5, 5.2);
        fCtx.closePath();
        fCtx.fill();
        fCtx.stroke();
        fCtx.restore();
      }
    }
  };

  BDGTA.Renderer = Renderer;
})(window.BDGTA);