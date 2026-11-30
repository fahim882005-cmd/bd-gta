/* =========================================================
   BANGLADESHI GTA — Vehicles, Procedural Canvas Sprites,
   Arcade Driving Physics & Left-Lane Dhaka Traffic AI
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = BDGTA.Config;
  const Utils = BDGTA.Utils;

  let nextVehicleId = 1;

  const Vehicles = {
    list: [],
    spriteCache: {},
    roadIndex: {
      verticals: [],
      horizontals: []
    },

    async init(reportProgress) {
      this.list = [];
      this.spriteCache = {};
      nextVehicleId = 1;

      this.roadIndex.verticals = Config.ROAD_NETWORK.verticals;
      this.roadIndex.horizontals = Config.ROAD_NETWORK.horizontals;

      // 1. Pre-bake crisp procedural offscreen sprites for every vehicle & color variant
      const vehicleKeys = Object.keys(Config.VEHICLES);
      for (let i = 0; i < vehicleKeys.length; i++) {
        const key = vehicleKeys[i];
        const spec = Config.VEHICLES[key];
        for (let c = 0; c < spec.colors.length; c++) {
          const color = spec.colors[c];
          const cacheKey = key + "_" + color;
          this.spriteCache[cacheKey] = this._bakeVehicleSprite(spec, color);
        }

        const pct = Math.round(70 + ((i + 1) / vehicleKeys.length) * 9);
        reportProgress(pct, Config.LOADING_STAGES.VEHICLES);
        await Utils.nextFrame();
      }

      // 2. Spawn starter vehicles right around Shahbagh so player can drive immediately
      this._spawnStarterVehicles();
      reportProgress(82, Config.LOADING_STAGES.VEHICLES);
      await Utils.nextFrame();

      // 3. Populate AI traffic across Dhaka's 12 districts
      this._spawnCityTraffic();
      reportProgress(86, Config.LOADING_STAGES.VEHICLES);
      await Utils.nextFrame();
    },

    _spawnStarterVehicles() {
      const sp = Config.PLAYER_SPAWN;
      const starters = [
        { type: "rickshaw", x: sp.x + 88, y: sp.y - 24, angle: Math.PI },
        { type: "cng", x: sp.x - 105, y: sp.y + 42, angle: 0 },
        { type: "car", x: sp.x + 150, y: sp.y + 52, angle: -Math.PI / 2 },
        { type: "motorcycle", x: sp.x - 52, y: sp.y - 68, angle: Math.PI / 2 },
        { type: "bus", x: 1824, y: 2630, angle: -Math.PI / 2 },
        { type: "truck", x: 1620, y: 2374, angle: 0 }
      ];

      for (let i = 0; i < starters.length; i++) {
        const s = starters[i];
        const v = this.createVehicle(s.type, s.x, s.y, s.angle, null);
        if (v) {
          BDGTA.World.resolveCircleCollision(v);
        }
      }
    },

    _spawnCityTraffic() {
      const target = Config.TRAFFIC_COUNT;
      let attempts = 0;
      const maxAttempts = target * 10;

      while (this.list.length < target + 6 && attempts < maxAttempts) {
        attempts++;
        const isVert = Math.random() < 0.5;
        const pool = isVert ? this.roadIndex.verticals : this.roadIndex.horizontals;
        const road = Utils.pickRandom(pool);

        // Pick a position along the road segment away from exact endpoints
        const t = Utils.randRange(0.08, 0.92);
        const span = road.max - road.min;
        const along = road.min + span * t;
        const dir = Math.random() < 0.5 ? 1 : -1;

        // Bangladesh drives on the LEFT side of the road
        const laneOffset = Math.min(22, road.width * 0.24);
        let x, y, angle;

        if (isVert) {
          // Going South (+Y): left lane is +X; Going North (-Y): left lane is -X
          x = road.pos + (dir > 0 ? laneOffset : -laneOffset);
          y = along;
          angle = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          // Going East (+X): left lane is -Y; Going West (-X): left lane is +Y
          x = along;
          y = road.pos + (dir > 0 ? -laneOffset : laneOffset);
          angle = dir > 0 ? 0 : Math.PI;
        }

        const district = Utils.getDistrictAt(x, y);
        const type = this._pickVehicleTypeForContext(district.id, road.type);
        const spec = Config.VEHICLES[type];
        const checkRadius = Math.max(spec.length, spec.width) * 0.65;

        if (!BDGTA.World.isSpotClear(x, y, checkRadius * 0.6)) continue;
        if (Utils.dist(x, y, Config.PLAYER_SPAWN.x, Config.PLAYER_SPAWN.y) < 180) continue;
        if (this._isSpotOccupiedByVehicle(x, y, checkRadius + 55)) continue;

        const v = this.createVehicle(type, x, y, angle, "ai");
        if (v) {
          v.ai = {
            axis: isVert ? "v" : "h",
            road: road,
            dir: dir,
            laneOffset: laneOffset,
            cruiseRatio: Utils.randRange(0.45, 0.72),
            turnCooldown: Utils.randRange(1.0, 3.0),
            stuckTimer: 0
          };
          v.speed = v.spec.maxSpeed * v.ai.cruiseRatio * 0.6;
        }
      }
    },

    _pickVehicleTypeForContext(districtId, roadType) {
      const keys = Object.keys(Config.VEHICLES);
      let totalWeight = 0;
      const weights = [];

      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const spec = Config.VEHICLES[key];

        // Keep buses and heavy trucks off narrow Old Dhaka alleys
        if (roadType === "narrow" && (key === "bus" || key === "truck")) {
          weights.push(0);
          continue;
        }

        let w = spec.spawnWeight;
        if (spec.preferredDistricts && spec.preferredDistricts.indexOf(districtId) !== -1) {
          w *= 2.1;
        }
        if (roadType === "narrow" && (key === "rickshaw" || key === "cycle_rickshaw" || key === "bicycle")) {
          w *= 2.4;
        }
        weights.push(w);
        totalWeight += w;
      }

      let r = Math.random() * totalWeight;
      for (let i = 0; i < keys.length; i++) {
        r -= weights[i];
        if (r <= 0) return keys[i];
      }
      return "cng";
    },

    _isSpotOccupiedByVehicle(x, y, minDist) {
      const minDistSq = minDist * minDist;
      for (let i = 0; i < this.list.length; i++) {
        const other = this.list[i];
        if (Utils.distSq(x, y, other.x, other.y) < minDistSq) {
          return true;
        }
      }
      return false;
    },

    createVehicle(type, x, y, angle, driver) {
      const spec = Config.VEHICLES[type];
      if (!spec) return null;

      const color = Utils.pickRandom(spec.colors);
      const cacheKey = type + "_" + color;
      const sprite = this.spriteCache[cacheKey] || this._bakeVehicleSprite(spec, color);

      const vehicle = {
        id: nextVehicleId++,
        type: type,
        spec: spec,
        color: color,
        sprite: sprite,
        x: x,
        y: y,
        angle: angle || 0,
        vx: 0,
        vy: 0,
        speed: 0,
        radius: Math.max(spec.width * 0.56, spec.length * 0.34),
        driver: driver || null,
        braking: false,
        honkTimer: 0,
        honkPulse: 0,
        ai: null
      };

      this.list.push(vehicle);
      return vehicle;
    },

    findNearestVehicle(x, y, maxRange) {
      let best = null;
      let bestDistSq = maxRange * maxRange;

      for (let i = 0; i < this.list.length; i++) {
        const v = this.list[i];
        const d2 = Utils.distSq(x, y, v.x, v.y);
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          best = v;
        }
      }
      return best;
    },

    triggerHorn(vehicle) {
      if (!vehicle) return;
      vehicle.honkPulse = 0.45;
      BDGTA.Audio.playHorn(vehicle.spec.hornType);

      if (BDGTA.Entities && BDGTA.Entities.alertPedestrians) {
        const alertRadius = vehicle.spec.hornType === "hydraulic" ? 240 : 175;
        BDGTA.Entities.alertPedestrians(vehicle.x, vehicle.y, alertRadius);
      }
    },

    update(dt, input, player) {
      const World = BDGTA.World;

      for (let i = 0; i < this.list.length; i++) {
        const v = this.list[i];

        if (v.honkPulse > 0) {
          v.honkPulse = Math.max(0, v.honkPulse - dt);
        }

        if (v.driver === "player") {
          this._updatePlayerVehicle(v, input, dt);
        } else if (v.driver === "ai") {
          this._updateAIVehicle(v, dt, player);
        } else {
          // Coast unmanned vehicle cleanly to a stop
          v.braking = false;
          v.vx *= Math.pow(0.08, dt);
          v.vy *= Math.pow(0.08, dt);
          v.speed *= Math.pow(0.08, dt);
          if (Math.abs(v.speed) < 2) {
            v.vx = 0;
            v.vy = 0;
            v.speed = 0;
          }
          v.x += v.vx * dt;
          v.y += v.vy * dt;
        }

        // Resolve against Dhaka buildings, water, roundabouts, and borders
        const prevSpeed = Math.hypot(v.vx, v.vy);
        if (World.resolveCircleCollision(v)) {
          if (v.driver === "player" && prevSpeed > 45) {
            BDGTA.Audio.playCollision(Utils.clamp(prevSpeed / v.spec.maxSpeed, 0.2, 1.0));
          }
          v.vx *= -0.22;
          v.vy *= -0.22;
          v.speed *= -0.25;
          if (v.driver === "ai" && v.ai) {
            v.ai.stuckTimer += dt * 4;
          }
        }
      }

      // Resolve vehicle-to-vehicle collisions
      this._resolveVehiclePairCollisions();
    },

    _updatePlayerVehicle(v, input, dt) {
      const spec = v.spec;
      const throttle = (input.up ? 1 : 0) - (input.down ? 1 : 0);
      const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const handbrake = !!input.brake;

      const forwardX = Math.cos(v.angle);
      const forwardY = Math.sin(v.angle);
      const rightX = -forwardY;
      const rightY = forwardX;

      // Project velocity onto vehicle forward & lateral axes for crisp arcade drift feel
      let forwardSpeed = v.vx * forwardX + v.vy * forwardY;
      let lateralSpeed = v.vx * rightX + v.vy * rightY;

      v.braking = handbrake || (throttle < 0 && forwardSpeed > 18);

      if (handbrake) {
        const brakeDelta = spec.brakeForce * 1.35 * dt;
        if (Math.abs(forwardSpeed) <= brakeDelta) {
          forwardSpeed = 0;
        } else {
          forwardSpeed -= Math.sign(forwardSpeed) * brakeDelta;
        }
      } else if (throttle > 0) {
        forwardSpeed += spec.accel * dt;
      } else if (throttle < 0) {
        if (forwardSpeed > 12) {
          forwardSpeed -= spec.brakeForce * dt;
        } else {
          forwardSpeed -= spec.accel * 0.65 * dt;
        }
      } else {
        const drag = spec.friction * dt;
        if (Math.abs(forwardSpeed) <= drag) {
          forwardSpeed = 0;
        } else {
          forwardSpeed -= Math.sign(forwardSpeed) * drag;
        }
      }

      forwardSpeed = Utils.clamp(forwardSpeed, -spec.reverseSpeed, spec.maxSpeed);

      // Speed-scaled steering (responsive at mid-speed, impossible to spin in place)
      const speedAbs = Math.abs(forwardSpeed);
      if (speedAbs > 4 && steer !== 0) {
        const steerScale = Utils.clamp(speedAbs / 90, 0.25, 1.0);
        const reverseSign = forwardSpeed >= 0 ? 1 : -1;
        const driftBoost = handbrake ? 1.32 : 1.0;
        v.angle = Utils.normalizeAngle(
          v.angle + steer * spec.turnRate * steerScale * driftBoost * reverseSign * dt
        );
      }

      // Lateral grip damping (less grip during handbrake = fun GTA corner drift)
      const grip = handbrake ? 0.94 : Math.pow(1 - spec.driftFactor, dt * 8);
      lateralSpeed *= handbrake ? Math.pow(grip, dt * 60) : grip;

      const newForwardX = Math.cos(v.angle);
      const newForwardY = Math.sin(v.angle);
      const newRightX = -newForwardY;
      const newRightY = newForwardX;

      v.vx = newForwardX * forwardSpeed + newRightX * lateralSpeed;
      v.vy = newForwardY * forwardSpeed + newRightY * lateralSpeed;
      v.speed = forwardSpeed;

      v.x += v.vx * dt;
      v.y += v.vy * dt;
    },

    _updateAIVehicle(v, dt, player) {
      const ai = v.ai;
      if (!ai || !ai.road) {
        v.driver = null;
        return;
      }

      const spec = v.spec;
      ai.turnCooldown = Math.max(0, ai.turnCooldown - dt);

      // 1. Check for road endpoints and reverse cleanly onto the opposite lane
      const road = ai.road;
      const endMargin = 54;
      if (ai.axis === "v") {
        if (ai.dir > 0 && v.y >= road.max - endMargin) {
          ai.dir = -1;
          ai.turnCooldown = 1.6;
        } else if (ai.dir < 0 && v.y <= road.min + endMargin) {
          ai.dir = 1;
          ai.turnCooldown = 1.6;
        }
      } else {
        if (ai.dir > 0 && v.x >= road.max - endMargin) {
          ai.dir = -1;
          ai.turnCooldown = 1.6;
        } else if (ai.dir < 0 && v.x <= road.min + endMargin) {
          ai.dir = 1;
          ai.turnCooldown = 1.6;
        }
      }

      // 2. Check intersections to optionally turn onto a perpendicular Dhaka road
      if (ai.turnCooldown <= 0) {
        this._tryAIIntersectionTurn(v, ai);
      }

      // 3. Calculate target heading & gentle lane-centering offset (left-hand drive)
      const laneOffset = Math.min(22, ai.road.width * 0.24);
      let targetAngle;
      let laneError = 0;

      if (ai.axis === "v") {
        targetAngle = ai.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        const desiredX = ai.road.pos + (ai.dir > 0 ? laneOffset : -laneOffset);
        laneError = (desiredX - v.x) * (ai.dir > 0 ? -1 : 1);
      } else {
        targetAngle = ai.dir > 0 ? 0 : Math.PI;
        const desiredY = ai.road.pos + (ai.dir > 0 ? -laneOffset : laneOffset);
        laneError = (desiredY - v.y) * (ai.dir > 0 ? 1 : -1);
      }

      const steerCorrection = Utils.clamp(laneError * 0.015, -0.55, 0.55);
      const desiredHeading = Utils.normalizeAngle(targetAngle + steerCorrection);
      const angleDelta = Utils.angleDiff(v.angle, desiredHeading);
      v.angle = Utils.normalizeAngle(
        v.angle + Utils.clamp(angleDelta, -spec.turnRate * dt, spec.turnRate * dt)
      );

      // 4. Obstacle awareness: slow down for vehicles or player directly ahead
      let targetSpeed = spec.maxSpeed * ai.cruiseRatio;
      const fwdX = Math.cos(v.angle);
      const fwdY = Math.sin(v.angle);
      const lookAhead = v.spec.length * 1.4 + 48;

      let blockedAhead = false;

      // Check player on foot ahead
      if (player && !player.vehicle) {
        const dx = player.x - v.x;
        const dy = player.y - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < lookAhead && dist > 1) {
          const dot = (dx * fwdX + dy * fwdY) / dist;
          if (dot > 0.78) {
            blockedAhead = true;
          }
        }
      }

      // Check other vehicles ahead
      if (!blockedAhead) {
        for (let i = 0; i < this.list.length; i++) {
          const other = this.list[i];
          if (other === v) continue;
          const dx = other.x - v.x;
          const dy = other.y - v.y;
          const d2 = dx * dx + dy * dy;
          const checkDist = lookAhead + other.radius;
          if (d2 < checkDist * checkDist && d2 > 1) {
            const dist = Math.sqrt(d2);
            const dot = (dx * fwdX + dy * fwdY) / dist;
            if (dot > 0.76) {
              const perp = Math.abs(dx * -fwdY + dy * fwdX);
              if (perp < v.spec.width * 0.75 + other.spec.width * 0.55) {
                blockedAhead = true;
                break;
              }
            }
          }
        }
      }

      if (blockedAhead) {
        targetSpeed = 0;
        v.braking = v.speed > 15;
        ai.stuckTimer += dt;
      } else {
        v.braking = false;
        ai.stuckTimer = Math.max(0, ai.stuckTimer - dt * 2);
      }

      // Unstick safeguard if traffic jams at an intersection
      if (ai.stuckTimer > 4.2) {
        ai.dir *= -1;
        ai.stuckTimer = 0;
        ai.turnCooldown = 2.0;
      }

      // Smooth acceleration / deceleration
      if (v.speed < targetSpeed) {
        v.speed = Math.min(targetSpeed, v.speed + spec.accel * 0.65 * dt);
      } else {
        v.speed = Math.max(targetSpeed, v.speed - spec.brakeForce * 0.85 * dt);
      }

      v.vx = Math.cos(v.angle) * v.speed;
      v.vy = Math.sin(v.angle) * v.speed;
      v.x += v.vx * dt;
      v.y += v.vy * dt;
    },

    _tryAIIntersectionTurn(v, ai) {
      const crossRoads = ai.axis === "v" ? this.roadIndex.horizontals : this.roadIndex.verticals;
      const isHeavy = v.type === "bus" || v.type === "truck";

      for (let i = 0; i < crossRoads.length; i++) {
        const cross = crossRoads[i];
        if (isHeavy && cross.type === "narrow") continue;

        if (ai.axis === "v") {
          const withinX = v.x >= cross.min - 35 && v.x <= cross.max + 35;
          if (withinX && Math.abs(v.y - cross.pos) < 26) {
            ai.turnCooldown = 2.2;
            if (Math.random() < 0.36) {
              const canEast = v.x < cross.max - 120;
              const canWest = v.x > cross.min + 120;
              if (!canEast && !canWest) return;
              ai.axis = "h";
              ai.road = cross;
              ai.dir = canEast && canWest ? (Math.random() < 0.5 ? 1 : -1) : canEast ? 1 : -1;
            }
            return;
          }
        } else {
          const withinY = v.y >= cross.min - 35 && v.y <= cross.max + 35;
          if (withinY && Math.abs(v.x - cross.pos) < 26) {
            ai.turnCooldown = 2.2;
            if (Math.random() < 0.36) {
              const canSouth = v.y < cross.max - 120;
              const canNorth = v.y > cross.min + 120;
              if (!canSouth && !canNorth) return;
              ai.axis = "v";
              ai.road = cross;
              ai.dir = canSouth && canNorth ? (Math.random() < 0.5 ? 1 : -1) : canSouth ? 1 : -1;
            }
            return;
          }
        }
      }
    },

    _resolveVehiclePairCollisions() {
      const n = this.list.length;
      for (let i = 0; i < n; i++) {
        const a = this.list[i];
        for (let j = i + 1; j < n; j++) {
          const b = this.list[j];
          const minDist = a.radius + b.radius;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;

          if (d2 >= minDist * minDist || d2 < 0.0001) continue;

          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const overlap = minDist - d;

          const totalMass = a.spec.mass + b.spec.mass;
          const aShare = b.spec.mass / totalMass;
          const bShare = a.spec.mass / totalMass;

          a.x -= nx * overlap * aShare;
          a.y -= ny * overlap * aShare;
          b.x += nx * overlap * bShare;
          b.y += ny * overlap * bShare;

          // Impulse along collision normal
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal < 0) {
            const impact = Math.abs(velAlongNormal);
            const restitution = 0.28;
            const impulse = (-(1 + restitution) * velAlongNormal) / (1 / a.spec.mass + 1 / b.spec.mass);

            a.vx -= (impulse / a.spec.mass) * nx;
            a.vy -= (impulse / a.spec.mass) * ny;
            b.vx += (impulse / b.spec.mass) * nx;
            b.vy += (impulse / b.spec.mass) * ny;

            a.speed *= 0.65;
            b.speed *= 0.65;

            if ((a.driver === "player" || b.driver === "player") && impact > 36) {
              BDGTA.Audio.playCollision(Utils.clamp(impact / 260, 0.18, 1.0));
            }
          }
        }
      }
    },

    // Procedural Top-Down Sprite Baker (vehicle faces RIGHT / +X)
    _bakeVehicleSprite(spec, color) {
      const pad = 12;
      const cw = spec.length + pad * 2;
      const ch = spec.width + pad * 2;
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");

      const cx = cw / 2;
      const cy = ch / 2;
      const L = spec.length;
      const W = spec.width;

      ctx.save();
      ctx.translate(cx, cy);

      if (spec.id === "rickshaw" || spec.id === "cycle_rickshaw") {
        this._drawRickshawSprite(ctx, L, W, color, spec.hoodAccent, spec.id === "cycle_rickshaw");
      } else if (spec.id === "bicycle") {
        this._drawBicycleSprite(ctx, L, W, color);
      } else if (spec.id === "cng") {
        this._drawCNGSprite(ctx, L, W, color);
      } else if (spec.id === "laguna") {
        this._drawLagunaSprite(ctx, L, W, color);
      } else if (spec.id === "bus") {
        this._drawBusSprite(ctx, L, W, color, spec.hoodAccent);
      } else if (spec.id === "truck") {
        this._drawTruckSprite(ctx, L, W, color, spec.hoodAccent);
      } else if (spec.id === "motorcycle") {
        this._drawMotorcycleSprite(ctx, L, W, color);
      } else {
        this._drawCarSprite(ctx, L, W, color);
      }

      ctx.restore();
      return canvas;
    },

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },

    _drawRickshawSprite(ctx, L, W, color, accent, isCycleStyle) {
      // Rear wheels
      ctx.fillStyle = "#1a1d21";
      ctx.fillRect(-L * 0.44, -W * 0.52, 12, 3);
      ctx.fillRect(-L * 0.44, W * 0.52 - 3, 12, 3);
      // Front bicycle wheel
      ctx.fillRect(L * 0.24, -1.5, 11, 3);

      // Steel bicycle frame & handlebars
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(L * 0.34, 0);
      ctx.moveTo(L * 0.24, -6);
      ctx.lineTo(L * 0.24, 6);
      ctx.stroke();

      // Puller seat
      ctx.fillStyle = "#2b2d42";
      ctx.beginPath();
      ctx.ellipse(L * 0.08, 0, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Passenger cabin floor
      ctx.fillStyle = "#3b2f2f";
      this._roundRect(ctx, -L * 0.45, -W * 0.44, L * 0.48, W * 0.88, 4);
      ctx.fill();

      // Iconic colorful Dhaka Rickshaw Canopy / Hood
      ctx.fillStyle = color;
      this._roundRect(ctx, -L * 0.48, -W * 0.46, L * 0.34, W * 0.92, 5);
      ctx.fill();

      // Decorative Bangladeshi Rickshaw Art stripes on hood
      ctx.fillStyle = accent;
      ctx.fillRect(-L * 0.44, -W * 0.36, 4, W * 0.72);
      ctx.fillStyle = isCycleStyle ? "#06d6a0" : "#ffffff";
      ctx.fillRect(-L * 0.34, -W * 0.42, 3, W * 0.84);

      // Outline
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 1;
      this._roundRect(ctx, -L * 0.48, -W * 0.46, L * 0.34, W * 0.92, 5);
      ctx.stroke();
    },

    _drawBicycleSprite(ctx, L, W, color) {
      // Wheels
      ctx.fillStyle = "#181c20";
      ctx.fillRect(-L * 0.48, -1.6, 10, 3.2);
      ctx.fillRect(L * 0.16, -1.6, 10, 3.2);

      // Frame
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-L * 0.36, 0);
      ctx.lineTo(L * 0.32, 0);
      ctx.stroke();

      // Handlebars
      ctx.strokeStyle = "#d1d5db";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(L * 0.22, -W * 0.46);
      ctx.lineTo(L * 0.22, W * 0.46);
      ctx.stroke();

      // Saddle
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.ellipse(-L * 0.1, 0, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    },

    _drawCNGSprite(ctx, L, W, color) {
      // Iconic Green Dhaka CNG Auto-Rickshaw teardrop silhouette
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-L * 0.48, -W * 0.45);
      ctx.lineTo(L * 0.22, -W * 0.45);
      ctx.quadraticCurveTo(L * 0.5, -W * 0.32, L * 0.5, 0);
      ctx.quadraticCurveTo(L * 0.5, W * 0.32, L * 0.22, W * 0.45);
      ctx.lineTo(-L * 0.48, W * 0.45);
      ctx.closePath();
      ctx.fill();

      // Dark canvas roof & metal cage border
      ctx.fillStyle = "#1e2629";
      this._roundRect(ctx, -L * 0.42, -W * 0.38, L * 0.62, W * 0.76, 4);
      ctx.fill();

      // Roof ribs
      ctx.strokeStyle = "#364147";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-L * 0.14, -W * 0.36);
      ctx.lineTo(-L * 0.14, W * 0.36);
      ctx.stroke();

      // Front windshield
      ctx.fillStyle = "#8ecae6";
      this._roundRect(ctx, L * 0.22, -W * 0.32, 7, W * 0.64, 2);
      ctx.fill();

      // Yellow safety bumper strip + headlight
      ctx.fillStyle = "#ffd60a";
      ctx.fillRect(L * 0.45, -4, 3, 8);
      ctx.fillStyle = "#ef233c";
      ctx.fillRect(-L * 0.48, -W * 0.36, 2.5, 4);
      ctx.fillRect(-L * 0.48, W * 0.36 - 4, 2.5, 4);
    },

    _drawLagunaSprite(ctx, L, W, color) {
      // Main body
      ctx.fillStyle = color;
      this._roundRect(ctx, -L * 0.48, -W * 0.46, L * 0.96, W * 0.92, 4);
      ctx.fill();

      // Front cab windshield
      ctx.fillStyle = "#90dbf4";
      this._roundRect(ctx, L * 0.22, -W * 0.38, 9, W * 0.76, 2);
      ctx.fill();

      // Covered rear passenger canopy
      ctx.fillStyle = "#dce3e8";
      this._roundRect(ctx, -L * 0.45, -W * 0.42, L * 0.62, W * 0.84, 3);
      ctx.fill();

      // Canopy crossbars
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-L * 0.24, -W * 0.4);
      ctx.lineTo(-L * 0.24, W * 0.4);
      ctx.moveTo(-L * 0.03, -W * 0.4);
      ctx.lineTo(-L * 0.03, W * 0.4);
      ctx.stroke();

      // Headlights & taillights
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(L * 0.45, -W * 0.36, 3, 5);
      ctx.fillRect(L * 0.45, W * 0.36 - 5, 3, 5);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(-L * 0.48, -W * 0.36, 2.5, 5);
      ctx.fillRect(-L * 0.48, W * 0.36 - 5, 2.5, 5);
    },

    _drawBusSprite(ctx, L, W, color, accent) {
      // Long Dhaka City Bus chassis
      ctx.fillStyle = color;
      this._roundRect(ctx, -L * 0.49, -W * 0.47, L * 0.98, W * 0.94, 5);
      ctx.fill();

      // Roof deck
      ctx.fillStyle = "#e9ecef";
      this._roundRect(ctx, -L * 0.42, -W * 0.38, L * 0.8, W * 0.76, 3);
      ctx.fill();

      // Bold commuter livery stripes along roof sides
      ctx.fillStyle = accent;
      ctx.fillRect(-L * 0.44, -W * 0.45, L * 0.88, 3);
      ctx.fillRect(-L * 0.44, W * 0.45 - 3, L * 0.88, 3);

      // Roof AC / ventilation hatches
      ctx.fillStyle = "#ced4da";
      ctx.strokeStyle = "#868e96";
      ctx.lineWidth = 1;
      for (let rx = -L * 0.28; rx <= L * 0.2; rx += L * 0.22) {
        ctx.fillRect(rx, -W * 0.22, 13, W * 0.44);
        ctx.strokeRect(rx, -W * 0.22, 13, W * 0.44);
      }

      // Front & rear windshields
      ctx.fillStyle = "#74c0fc";
      this._roundRect(ctx, L * 0.39, -W * 0.4, 7, W * 0.8, 2);
      ctx.fill();
      ctx.fillStyle = "#495057";
      ctx.fillRect(-L * 0.47, -W * 0.34, 4, W * 0.68);

      // Headlights & brake lights
      ctx.fillStyle = "#fff3bf";
      ctx.fillRect(L * 0.47, -W * 0.38, 3, 6);
      ctx.fillRect(L * 0.47, W * 0.38 - 6, 3, 6);
      ctx.fillStyle = "#fa5252";
      ctx.fillRect(-L * 0.49, -W * 0.38, 3, 6);
      ctx.fillRect(-L * 0.49, W * 0.38 - 6, 3, 6);
    },

    _drawTruckSprite(ctx, L, W, color, accent) {
      // Rear wooden/painted cargo bed
      ctx.fillStyle = "#5c3d2e";
      this._roundRect(ctx, -L * 0.49, -W * 0.47, L * 0.68, W * 0.94, 3);
      ctx.fill();

      // Colorful Bangladeshi truck-art side rails & cargo tarp
      ctx.fillStyle = "#2b4c7e";
      ctx.fillRect(-L * 0.44, -W * 0.39, L * 0.58, W * 0.78);
      ctx.fillStyle = accent;
      ctx.fillRect(-L * 0.47, -W * 0.47, L * 0.64, 3.5);
      ctx.fillRect(-L * 0.47, W * 0.47 - 3.5, L * 0.64, 3.5);

      // Cargo rib straps
      ctx.strokeStyle = "#f8f9fa";
      ctx.lineWidth = 1.4;
      for (let x = -L * 0.36; x <= L * 0.08; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, -W * 0.42);
        ctx.lineTo(x, W * 0.42);
        ctx.stroke();
      }

      // Front decorated cab
      ctx.fillStyle = color;
      this._roundRect(ctx, L * 0.21, -W * 0.44, L * 0.28, W * 0.88, 4);
      ctx.fill();

      // Cab windshield & bright roof trim
      ctx.fillStyle = "#a5d8ff";
      ctx.fillRect(L * 0.37, -W * 0.36, 7, W * 0.72);
      ctx.fillStyle = accent;
      ctx.fillRect(L * 0.24, -W * 0.34, 8, W * 0.68);

      // Headlights & brake lights
      ctx.fillStyle = "#fff3bf";
      ctx.fillRect(L * 0.47, -W * 0.36, 3, 6);
      ctx.fillRect(L * 0.47, W * 0.36 - 6, 3, 6);
      ctx.fillStyle = "#e03131";
      ctx.fillRect(-L * 0.49, -W * 0.36, 3, 6);
      ctx.fillRect(-L * 0.49, W * 0.36 - 6, 3, 6);
    },

    _drawCarSprite(ctx, L, W, color) {
      // Main sedan body
      ctx.fillStyle = color;
      this._roundRect(ctx, -L * 0.48, -W * 0.46, L * 0.96, W * 0.92, 6);
      ctx.fill();

      // Subtle body contour
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cabin roof & glass
      ctx.fillStyle = "#263238";
      this._roundRect(ctx, -L * 0.28, -W * 0.37, L * 0.54, W * 0.74, 4);
      ctx.fill();

      // Roof panel matching body color
      ctx.fillStyle = color;
      this._roundRect(ctx, -L * 0.16, -W * 0.33, L * 0.28, W * 0.66, 3);
      ctx.fill();

      // Front windshield highlight
      ctx.fillStyle = "#90caf9";
      ctx.fillRect(L * 0.14, -W * 0.34, 7, W * 0.68);

      // Headlights & taillights
      ctx.fillStyle = "#fff9c4";
      ctx.fillRect(L * 0.44, -W * 0.37, 3.5, 5.5);
      ctx.fillRect(L * 0.44, W * 0.37 - 5.5, 3.5, 5.5);
      ctx.fillStyle = "#ef233c";
      ctx.fillRect(-L * 0.48, -W * 0.37, 3, 5.5);
      ctx.fillRect(-L * 0.48, W * 0.37 - 5.5, 3, 5.5);
    },

    _drawMotorcycleSprite(ctx, L, W, color) {
      // Tires
      ctx.fillStyle = "#111317";
      ctx.fillRect(-L * 0.48, -2.6, 10, 5.2);
      ctx.fillRect(L * 0.18, -2.6, 10, 5.2);

      // Seat & rear tail
      ctx.fillStyle = "#212529";
      this._roundRect(ctx, -L * 0.34, -4, L * 0.42, 8, 3);
      ctx.fill();

      // Fuel tank
      ctx.fillStyle = color;
      this._roundRect(ctx, L * 0.02, -4.8, 10, 9.6, 3);
      ctx.fill();

      // Handlebars & headlight
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(L * 0.24, -W * 0.48);
      ctx.lineTo(L * 0.24, W * 0.48);
      ctx.stroke();

      ctx.fillStyle = "#fff3bf";
      ctx.beginPath();
      ctx.arc(L * 0.42, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  BDGTA.Vehicles = Vehicles;
})(window.BDGTA);