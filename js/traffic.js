import * as THREE from 'three';
import { MAJOR_ROADS } from './world.js';
import { Vehicle } from './vehicle.js';

/**
 * Intelligent Left-Hand Dhaka Traffic Simulation
 * Object-pooled AI vehicles that follow major Dhaka arterials, obey traffic signals,
 * turn at intersections, space safely behind other vehicles/player, and recycle smoothly
 * around the player across all 5.76 km² without memory growth.
 */

const TRAFFIC_MIX = [
  'cng', 'cng', 'cng',
  'cycle_rickshaw', 'cycle_rickshaw', 'motor_rickshaw',
  'easy_bike', 'easy_bike',
  'city_bus', 'double_decker', 'minibus',
  'sedan', 'sedan', 'hatchback', 'suv',
  'motorcycle', 'motorcycle',
  'pickup', 'delivery_van', 'cargo_truck',
  'electric_car', 'police_car', 'ambulance'
];

const DENSITY_COUNTS = {
  low: 20,
  medium: 34,
  high: 50
};

export class TrafficSystem {
  constructor(graphics, physics, world, vehicleManager) {
    this.graphics = graphics;
    this.physics = physics;
    this.world = world;
    this.vehicleManager = vehicleManager;

    this.group = new THREE.Group();
    this.graphics.scene.add(this.group);

    this.density = 'medium';
    this.targetCount = DENSITY_COUNTS.medium;
    this.agents = []; // { vehicle, axis, dir, laneCoord, cruiseSpeed, turnCooldown }
    this.vehicles = []; // Quick flat array for collision / vehicle stealing
  }

  setDensity(level) {
    this.density = level || 'medium';
    this.targetCount = DENSITY_COUNTS[this.density] || DENSITY_COUNTS.medium;

    // Trim excess immediately if downgraded
    while (this.agents.length > this.targetCount) {
      const a = this.agents.pop();
      this.group.remove(a.vehicle.mesh);
    }
    this._syncVehicleArray();
  }

  _syncVehicleArray() {
    this.vehicles.length = 0;
    for (let i = 0; i < this.agents.length; i++) {
      this.vehicles.push(this.agents[i].vehicle);
    }
  }

  detachVehicleForPlayer(vehicle) {
    const idx = this.agents.findIndex((a) => a.vehicle === vehicle);
    if (idx === -1) return false;
    this.agents.splice(idx, 1);
    this.group.remove(vehicle.mesh);
    vehicle.isTraffic = false;
    this.vehicleManager.adoptVehicle(vehicle);
    this._syncVehicleArray();
    return true;
  }

  _pickSpawnNear(playerX, playerZ) {
    // Pick a major road near the player (110m..270m ring) so streets stay populated seamlessly
    for (let attempt = 0; attempt < 12; attempt++) {
      const axis = Math.random() < 0.55 ? 'NS' : 'EW';
      const dir = Math.random() < 0.5 ? 1 : -1;
      const laneOffset = 5.4;

      if (axis === 'NS') {
        // Choose nearest 2-3 major NS roads
        const candidates = MAJOR_ROADS.filter((rx) => Math.abs(rx - playerX) < 340);
        const roadX = candidates.length > 0
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : MAJOR_ROADS[Math.floor(Math.random() * MAJOR_ROADS.length)];
        // Bangladesh drives on the LEFT: going +Z (south) uses east side? Wait: facing +Z, left is +X! Facing -Z, left is -X!
        const x = roadX + (dir > 0 ? laneOffset : -laneOffset);
        const z = playerZ + (Math.random() < 0.5 ? 1 : -1) * (95 + Math.random() * 175);
        if (z < -1120 || z > 1120) continue;
        if (this.physics.isWater(x, z)) continue;
        return { axis, dir, roadCoord: roadX, x, z, yaw: dir > 0 ? 0 : Math.PI };
      } else {
        const validEW = MAJOR_ROADS.filter((rz) => rz !== 900 && Math.abs(rz - playerZ) < 340);
        const roadZ = validEW.length > 0
          ? validEW[Math.floor(Math.random() * validEW.length)]
          : 0;
        // Facing +X (east), left is -Z. Facing -X (west), left is +Z.
        const z = roadZ + (dir > 0 ? -laneOffset : laneOffset);
        const x = playerX + (Math.random() < 0.5 ? 1 : -1) * (95 + Math.random() * 175);
        if (x < -1120 || x > 1120) continue;
        if (this.physics.isWater(x, z)) continue;
        return { axis, dir, roadCoord: roadZ, x, z, yaw: dir > 0 ? Math.PI / 2 : -Math.PI / 2 };
      }
    }
    return null;
  }

  _spawnAgentNear(playerX, playerZ) {
    const sp = this._pickSpawnNear(playerX, playerZ);
    if (!sp) return;

    const district = this.world.getDistrictAt(sp.x, sp.z);
    let type = TRAFFIC_MIX[Math.floor(Math.random() * TRAFFIC_MIX.length)];
    // District-authentic traffic flavoring
    if (district.id === 'gulshan' || district.id === 'banani') {
      if (Math.random() < 0.45) type = Math.random() < 0.5 ? 'suv' : 'luxury_sedan';
    } else if (district.id === 'old_dhaka' || district.id === 'lalbagh') {
      if (Math.random() < 0.5) type = Math.random() < 0.5 ? 'cycle_rickshaw' : 'cng';
    } else if (district.id === 'industrial') {
      if (Math.random() < 0.45) type = Math.random() < 0.5 ? 'cargo_truck' : 'pickup';
    }

    const v = new Vehicle(type, this.graphics, sp.x, sp.z, sp.yaw);
    v.isTraffic = true;
    v.y = this.physics.getGroundHeight(v.x, v.z, 0);
    this.group.add(v.mesh);

    const cruise = Math.min(v.spec.maxSpeed * 0.58, 7 + Math.random() * 9.5);
    this.agents.push({
      vehicle: v,
      axis: sp.axis,
      dir: sp.dir,
      roadCoord: sp.roadCoord,
      cruiseSpeed: cruise,
      turnCooldown: 2.0
    });
    this._syncVehicleArray();
  }

  _recycleAgent(agent, playerX, playerZ) {
    const sp = this._pickSpawnNear(playerX, playerZ);
    if (!sp) return;
    agent.axis = sp.axis;
    agent.dir = sp.dir;
    agent.roadCoord = sp.roadCoord;
    agent.vehicle.x = sp.x;
    agent.vehicle.z = sp.z;
    agent.vehicle.yaw = sp.yaw;
    agent.vehicle.speed = agent.cruiseSpeed * 0.6;
    agent.vehicle.y = this.physics.getGroundHeight(sp.x, sp.z, 0);
    agent.turnCooldown = 2.5;
  }

  update(dt, nightFactor, playerX, playerZ, playerVehicle, elapsedSec) {
    // District traffic scaling
    const district = this.world.getDistrictAt(playerX, playerZ);
    const effectiveMax = Math.max(12, Math.round(this.targetCount * (0.7 + district.trafficDensity * 0.35)));

    // Spawn incrementally (max 1 per frame to eliminate hitching)
    if (this.agents.length < effectiveMax) {
      this._spawnAgentNear(playerX, playerZ);
    }

    const laneOffset = 5.4;

    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      const v = a.vehicle;
      if (a.turnCooldown > 0) a.turnCooldown -= dt;

      // Recycle vehicles that drifted too far from player
      const distPlayer = Math.hypot(v.x - playerX, v.z - playerZ);
      if (distPlayer > 330 || Math.abs(v.x) > 1160 || Math.abs(v.z) > 1160) {
        this._recycleAgent(a, playerX, playerZ);
        continue;
      }

      const fx = Math.sin(v.yaw);
      const fz = Math.cos(v.yaw);

      // 1. Check Traffic Signal ahead
      let mustStop = false;
      const lookX = v.x + fx * 18;
      const lookZ = v.z + fz * 18;
      if (this.world.isSignalRedForAxis(lookX, lookZ, a.axis)) {
        // Stop just before the intersection box, not inside it
        if (!this.world.isSignalRedForAxis(v.x, v.z, a.axis)) {
          mustStop = true;
        }
      }

      // 2. Check Player or Player's Vehicle ahead
      if (!mustStop) {
        const px = playerVehicle ? playerVehicle.x : playerX;
        const pz = playerVehicle ? playerVehicle.z : playerZ;
        const toPX = px - v.x;
        const toPZ = pz - v.z;
        const forwardDot = toPX * fx + toPZ * fz;
        const sideDot = Math.abs(toPX * fz - toPZ * fx);
        if (forwardDot > 0 && forwardDot < v.radius + 11.5 && sideDot < v.radius + 2.4) {
          mustStop = true;
        }
      }

      // 3. Vehicle Spacing / Collision Avoidance against other AI traffic
      if (!mustStop) {
        for (let j = 0; j < this.agents.length; j++) {
          if (i === j) continue;
          const o = this.agents[j].vehicle;
          const dx = o.x - v.x;
          const dz = o.z - v.z;
          const distSq = dx * dx + dz * dz;
          if (distSq > 440) continue;
          const fDot = dx * fx + dz * fz;
          const sDot = Math.abs(dx * fz - dz * fx);
          if (fDot > 0 && fDot < v.radius + o.radius + 7.5 && sDot < 3.0) {
            mustStop = true;
            break;
          }
        }
      }

      // Smooth accelerate / brake
      const targetSpd = mustStop ? 0 : a.cruiseSpeed;
      if (v.speed < targetSpd) {
        v.speed = Math.min(targetSpd, v.speed + 6.5 * dt);
      } else {
        v.speed = Math.max(targetSpd, v.speed - 14.0 * dt);
      }

      // Advance along lane
      v.x += fx * v.speed * dt;
      v.z += fz * v.speed * dt;

      // Intersection turning logic at major road crossings
      if (a.turnCooldown <= 0 && v.speed > 1.5) {
        if (a.axis === 'NS') {
          for (let r = 0; r < MAJOR_ROADS.length; r++) {
            const rz = MAJOR_ROADS[r];
            if (rz === 900) continue;
            if (Math.abs(v.z - rz) < 3.5) {
              if (Math.random() < 0.34 && !(a.roadCoord === 300 && rz === 0)) {
                const newDir = Math.random() < 0.5 ? 1 : -1;
                a.axis = 'EW';
                a.dir = newDir;
                a.roadCoord = rz;
                v.z = rz + (newDir > 0 ? -laneOffset : laneOffset);
                v.yaw = newDir > 0 ? Math.PI / 2 : -Math.PI / 2;
              }
              a.turnCooldown = 4.0;
              break;
            }
          }
        } else {
          for (let r = 0; r < MAJOR_ROADS.length; r++) {
            const rx = MAJOR_ROADS[r];
            if (Math.abs(v.x - rx) < 3.5) {
              if (Math.random() < 0.36) {
                const newDir = Math.random() < 0.5 ? 1 : -1;
                a.axis = 'NS';
                a.dir = newDir;
                a.roadCoord = rx;
                v.x = rx + (newDir > 0 ? laneOffset : -laneOffset);
                v.yaw = newDir > 0 ? 0 : Math.PI;
              }
              a.turnCooldown = 4.0;
              break;
            }
          }
        }
      }

      // Keep out of water if straying
      if (this.physics.isWater(v.x, v.z)) {
        this._recycleAgent(a, playerX, playerZ);
        continue;
      }

      const groundY = this.physics.getGroundHeight(v.x, v.z, v.y);
      v.y += (groundY - v.y) * Math.min(1, dt * 12);

      v.setNightLights(nightFactor);
      v.updateVisuals(dt, elapsedSec);
    }
  }
}