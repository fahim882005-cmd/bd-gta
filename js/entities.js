/* =========================================================
   BANGLADESHI GTA — Player Controller, Enter/Exit Vehicle
   Mechanics & Dhaka Pedestrian NPC AI
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = BDGTA.Config;
  const Utils = BDGTA.Utils;

  const PED_OUTFITS = [
    { top: "#e63946", bottom: "#1d3557" },
    { top: "#2a9d8f", bottom: "#264653" },
    { top: "#f4a261", bottom: "#3d405b" },
    { top: "#f8f9fa", bottom: "#343a40" },
    { top: "#7209b7", bottom: "#2b2d42" },
    { top: "#3a86ff", bottom: "#1e293b" },
    { top: "#e9c46a", bottom: "#264653" },
    { top: "#d90429", bottom: "#2b2d42" },
    { top: "#007f5f", bottom: "#1b4332" },
    { top: "#fb8500", bottom: "#023047" }
  ];

  const SKIN_TONES = ["#c68642", "#b97a45", "#d49b6a", "#a5693c"];

  const Entities = {
    player: null,
    pedestrians: [],
    toastCallback: null,

    async init(reportProgress) {
      this.pedestrians = [];
      this.resetPlayer();

      reportProgress(89, Config.LOADING_STAGES.ASSETS);
      await Utils.nextFrame();

      this._spawnPedestrians();
      reportProgress(94, Config.LOADING_STAGES.ASSETS);
      await Utils.nextFrame();
    },

    resetPlayer() {
      this.player = {
        x: Config.PLAYER_SPAWN.x,
        y: Config.PLAYER_SPAWN.y,
        angle: -Math.PI / 2,
        vx: 0,
        vy: 0,
        speed: 0,
        radius: Config.PLAYER.radius,
        vehicle: null,
        nearestVehicle: null,
        walkPhase: 0,
        shirtColor: "#007a5a",
        pantsColor: "#1f2937",
        skinColor: "#c68642"
      };
    },

    setToastCallback(fn) {
      this.toastCallback = fn;
    },

    _notify(msg) {
      if (typeof this.toastCallback === "function") {
        this.toastCallback(msg);
      }
    },

    _spawnPedestrians() {
      const World = BDGTA.World;
      const target = Config.PEDESTRIAN_COUNT;
      let attempts = 0;
      const maxAttempts = target * 14;

      // Extra weight on bustling Dhaka areas (New Market, Old Dhaka, Gulistan, Shahbagh, Ramna Park)
      const busyDistrictIds = ["old_dhaka", "new_market", "gulistan", "shahbagh", "ramna_park", "dhanmondi"];

      while (this.pedestrians.length < target && attempts < maxAttempts) {
        attempts++;

        let x, y;
        if (Math.random() < 0.72 && World.sidewalks.length > 0) {
          // Spawn along sidewalk edges so pedestrians stroll naturally beside streets
          const sw = Utils.pickRandom(World.sidewalks);
          const pickEdge = Math.random();
          if (sw.w > sw.h) {
            x = Utils.randRange(sw.x + 20, sw.x + sw.w - 20);
            y = pickEdge < 0.5 ? sw.y + 8 : sw.y + sw.h - 8;
          } else {
            x = pickEdge < 0.5 ? sw.x + 8 : sw.x + sw.w - 8;
            y = Utils.randRange(sw.y + 20, sw.y + sw.h - 20);
          }
        } else {
          // Spawn inside bustling districts or Ramna Park trails
          const dId = Utils.pickRandom(busyDistrictIds);
          const d = Config.DISTRICTS.find((item) => item.id === dId) || Config.DISTRICTS[5];
          x = Utils.randRange(d.x + 60, d.x + d.w - 60);
          y = Utils.randRange(d.y + 60, Math.min(d.y + d.h - 60, Config.RIVER_Y - 110));
        }

        if (!World.isSpotClear(x, y, 16)) continue;
        if (World.isPointOnRoad(x, y)) continue;
        if (Utils.dist(x, y, Config.PLAYER_SPAWN.x, Config.PLAYER_SPAWN.y) < 70) continue;

        this.pedestrians.push(this._createPedestrian(x, y));
      }
    },

    _createPedestrian(x, y) {
      const outfit = Utils.pickRandom(PED_OUTFITS);
      return {
        x: x,
        y: y,
        angle: Utils.randRange(-Math.PI, Math.PI),
        radius: 9.5,
        baseSpeed: Utils.randRange(38, 62),
        speed: 45,
        state: "walk",
        stateTimer: Utils.randRange(1.5, 5.0),
        fleeTimer: 0,
        walkPhase: Math.random() * Math.PI * 2,
        shirtColor: outfit.top,
        pantsColor: outfit.bottom,
        skinColor: Utils.pickRandom(SKIN_TONES)
      };
    },

    // Triggered when a vehicle honks nearby
    alertPedestrians(originX, originY, radius) {
      const rSq = radius * radius;
      for (let i = 0; i < this.pedestrians.length; i++) {
        const p = this.pedestrians[i];
        const dx = p.x - originX;
        const dy = p.y - originY;
        const d2 = dx * dx + dy * dy;
        if (d2 < rSq && d2 > 0.01) {
          p.state = "flee";
          p.fleeTimer = Utils.randRange(1.6, 2.8);
          p.angle = Math.atan2(dy, dx) + Utils.randRange(-0.35, 0.35);
        }
      }
    },

    // E or F: Enter nearest vehicle or exit current vehicle
    tryInteract() {
      const p = this.player;
      if (!p) return;

      if (p.vehicle) {
        this._exitVehicle(p);
      } else {
        this._enterNearestVehicle(p);
      }
    },

    _enterNearestVehicle(p) {
      const nearest = BDGTA.Vehicles.findNearestVehicle(p.x, p.y, Config.PLAYER.enterRange);
      if (!nearest) return;

      // If an AI driver is inside, eject them safely onto the street as a startled pedestrian
      if (nearest.driver === "ai") {
        const ejectAngle = nearest.angle - Math.PI / 2;
        const ex = nearest.x + Math.cos(ejectAngle) * (nearest.spec.width * 0.8 + 14);
        const ey = nearest.y + Math.sin(ejectAngle) * (nearest.spec.width * 0.8 + 14);
        if (BDGTA.World.isSpotClear(ex, ey, 12)) {
          const npc = this._createPedestrian(ex, ey);
          npc.state = "flee";
          npc.fleeTimer = 2.6;
          npc.angle = ejectAngle;
          this.pedestrians.push(npc);
          // Cap pedestrian population so hijacking never bloats memory
          if (this.pedestrians.length > Config.PEDESTRIAN_COUNT + 16) {
            this.pedestrians.shift();
          }
        }
      }

      nearest.driver = "player";
      nearest.ai = null;
      p.vehicle = nearest;
      p.nearestVehicle = null;
      p.x = nearest.x;
      p.y = nearest.y;
      p.angle = nearest.angle;

      BDGTA.Audio.playDoorClick();
      this._notify("Entered " + nearest.spec.name);
    },

    _exitVehicle(p) {
      const v = p.vehicle;
      const World = BDGTA.World;
      const offsetDist = v.spec.width * 0.55 + p.radius + 10;

      // Try Left side, Right side, Behind, Front in priority order
      const candidates = [
        v.angle - Math.PI / 2,
        v.angle + Math.PI / 2,
        v.angle + Math.PI,
        v.angle
      ];

      let exitX = v.x;
      let exitY = v.y;
      let found = false;

      for (let i = 0; i < candidates.length; i++) {
        const a = candidates[i];
        const dist = i < 2 ? offsetDist : v.spec.length * 0.55 + p.radius + 10;
        const cx = v.x + Math.cos(a) * dist;
        const cy = v.y + Math.sin(a) * dist;
        if (World.isSpotClear(cx, cy, p.radius + 2)) {
          exitX = cx;
          exitY = cy;
          found = true;
          break;
        }
      }

      if (!found) {
        exitX = v.x + Math.cos(v.angle - Math.PI / 2) * offsetDist;
        exitY = v.y + Math.sin(v.angle - Math.PI / 2) * offsetDist;
      }

      v.driver = null;
      p.vehicle = null;
      p.x = exitX;
      p.y = exitY;
      p.vx = 0;
      p.vy = 0;
      p.speed = 0;
      World.resolveCircleCollision(p);

      BDGTA.Audio.playDoorClick();
    },

    update(dt, input) {
      this._updatePlayer(dt, input);
      this._updatePedestrians(dt);
    },

    _updatePlayer(dt, input) {
      const p = this.player;
      if (!p) return;

      if (p.vehicle) {
        p.x = p.vehicle.x;
        p.y = p.vehicle.y;
        p.angle = p.vehicle.angle;
        p.speed = Math.hypot(p.vehicle.vx, p.vehicle.vy);
        p.nearestVehicle = null;
        return;
      }

      let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);

      if (moveX !== 0 || moveY !== 0) {
        const len = Math.hypot(moveX, moveY);
        moveX /= len;
        moveY /= len;

        const maxSpd = input.sprint ? Config.PLAYER.sprintSpeed : Config.PLAYER.walkSpeed;
        p.vx = moveX * maxSpd;
        p.vy = moveY * maxSpd;
        p.speed = maxSpd;

        const targetAngle = Math.atan2(moveY, moveX);
        const diff = Utils.angleDiff(p.angle, targetAngle);
        p.angle = Utils.normalizeAngle(p.angle + diff * Math.min(1, dt * 14));
        p.walkPhase += dt * (input.sprint ? 14 : 10);
      } else {
        p.vx = 0;
        p.vy = 0;
        p.speed = 0;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Collide against buildings, water, roundabouts
      BDGTA.World.resolveCircleCollision(p);

      // Push gently off parked or moving vehicles when on foot
      const vehicles = BDGTA.Vehicles.list;
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        const minDist = p.radius + v.radius * 0.88;
        const dx = p.x - v.x;
        const dy = p.y - v.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const push = minDist - d;
          p.x += (dx / d) * push;
          p.y += (dy / d) * push;
        }
      }

      // Update closest enterable vehicle for HUD prompt
      p.nearestVehicle = BDGTA.Vehicles.findNearestVehicle(p.x, p.y, Config.PLAYER.enterRange);
    },

    _updatePedestrians(dt) {
      const World = BDGTA.World;
      const vehicles = BDGTA.Vehicles.list;
      const player = this.player;

      for (let i = 0; i < this.pedestrians.length; i++) {
        const npc = this.pedestrians[i];

        // 1. Check for fast approaching vehicles to dodge/scatter
        for (let vIdx = 0; vIdx < vehicles.length; vIdx++) {
          const v = vehicles[vIdx];
          const vSpeed = Math.abs(v.speed);
          if (vSpeed < 30) continue;

          const dx = npc.x - v.x;
          const dy = npc.y - v.y;
          const d2 = dx * dx + dy * dy;
          const threatRange = v.radius + 68;

          if (d2 < threatRange * threatRange && d2 > 0.01) {
            const d = Math.sqrt(d2);
            npc.state = "flee";
            npc.fleeTimer = 1.4;
            npc.angle = Math.atan2(dy, dx);

            // Physical push out if vehicle brushes pedestrian
            const touchDist = npc.radius + v.radius * 0.85;
            if (d < touchDist) {
              const push = touchDist - d + 4;
              npc.x += (dx / d) * push;
              npc.y += (dy / d) * push;
              if (v.driver === "player" && vSpeed > 75) {
                BDGTA.Audio.playCollision(0.22);
              }
            }
            break;
          }
        }

        // 2. State movement
        if (npc.state === "flee") {
          npc.fleeTimer -= dt;
          npc.speed = npc.baseSpeed * 2.15;
          if (npc.fleeTimer <= 0) {
            npc.state = "walk";
            npc.stateTimer = Utils.randRange(1.5, 4.0);
          }
        } else {
          npc.stateTimer -= dt;
          npc.speed = npc.baseSpeed;
          if (npc.stateTimer <= 0) {
            npc.stateTimer = Utils.randRange(2.0, 5.5);
            npc.angle = Utils.normalizeAngle(npc.angle + Utils.randRange(-1.1, 1.1));
          }
        }

        const nextX = npc.x + Math.cos(npc.angle) * npc.speed * dt;
        const nextY = npc.y + Math.sin(npc.angle) * npc.speed * dt;

        // Encourage strolling pedestrians to stay off the middle of busy roadways
        if (npc.state === "walk" && World.isPointOnRoad(nextX, nextY) && !World.isPointOnRoad(npc.x, npc.y)) {
          npc.angle = Utils.normalizeAngle(npc.angle + Math.PI * 0.75 + Utils.randRange(-0.3, 0.3));
        } else {
          npc.x = nextX;
          npc.y = nextY;
          npc.walkPhase += dt * (npc.state === "flee" ? 13 : 6.5);
        }

        // Keep pedestrians away from buildings, water, and world boundaries
        if (World.resolveCircleCollision(npc)) {
          npc.angle = Utils.normalizeAngle(npc.angle + Math.PI * 0.7 + Utils.randRange(-0.4, 0.4));
        }

        // Gentle separation from player on foot
        if (player && !player.vehicle) {
          const dx = npc.x - player.x;
          const dy = npc.y - player.y;
          const minD = npc.radius + player.radius;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD * minD && d2 > 0.001) {
            const d = Math.sqrt(d2);
            npc.x += (dx / d) * (minD - d);
            npc.y += (dy / d) * (minD - d);
          }
        }
      }
    }
  };

  BDGTA.Entities = Entities;
})(window.BDGTA);