import * as THREE from 'three';
import { MAJOR_ROADS } from './world.js';

/**
 * Populated Dhaka Pedestrian & Street-Life NPC System
 * 13 Distinct Bangladeshi Archetypes:
 * Men, Women (Salwar Kameez), Children, Elders, Students, Office Workers,
 * Shopkeepers, Street Vendors, Rickshaw Drivers, Tea Stall Customers,
 * Police Officers, Security Guards, and Construction Workers.
 * Distance-recycled object pool for lively streets across 5.76 km² at smooth FPS.
 */

const NPC_ROLES = [
  { id: 'male', label: 'Pedestrian', scale: 1.0, speed: 2.1, tops: [0x2563eb, 0x0f766e, 0xd97706, 0x475569], bottoms: [0x1e293b, 0x334155, 0x44403c], accessory: 'none' },
  { id: 'female', label: 'Pedestrian (Salwar Kameez)', scale: 0.94, speed: 1.95, tops: [0xe11d48, 0x9333ea, 0x059669, 0xea580c, 0x0284c7], bottoms: [0xf1f5f9, 0xfef3c7, 0xfce7f3], accessory: 'orna' },
  { id: 'child', label: 'Child', scale: 0.72, speed: 2.5, tops: [0xf59e0b, 0x38bdf8, 0xec4899, 0x22c55e], bottoms: [0x1e3a8a, 0x374151], accessory: 'none' },
  { id: 'elder', label: 'Elder', scale: 0.96, speed: 1.35, tops: [0xf8fafc, 0xe2e8f0, 0xfef3c7], bottoms: [0x15803d, 0x1e40af, 0xf8fafc], accessory: 'tupi' },
  { id: 'student', label: 'Student', scale: 0.95, speed: 2.35, tops: [0xf8fafc, 0xbae6fd], bottoms: [0x1e3a8a, 0x0f172a], accessory: 'backpack' },
  { id: 'office_worker', label: 'Office Worker', scale: 1.02, speed: 2.3, tops: [0xe0f2fe, 0xf1f5f9, 0xcbd5e1], bottoms: [0x111827, 0x1e293b], accessory: 'briefcase' },
  { id: 'shopkeeper', label: 'Shopkeeper', scale: 1.0, speed: 1.2, tops: [0x15803d, 0xb45309, 0x4f46e5], bottoms: [0x1f2937, 0x3f6212], accessory: 'none' },
  { id: 'tea_customer', label: 'Tea Stall Customer', scale: 1.0, speed: 1.5, tops: [0x0d9488, 0x6366f1, 0xdc2626], bottoms: [0x334155, 0x1f2937], accessory: 'none' },
  { id: 'rickshaw_driver', label: 'Rickshaw Driver', scale: 0.98, speed: 2.0, tops: [0xfef08a, 0x60a5fa, 0x4ade80], bottoms: [0x1e3a8a, 0x14532d], accessory: 'gamcha' },
  { id: 'street_vendor', label: 'Street Vendor', scale: 0.99, speed: 1.4, tops: [0xd97706, 0x047857, 0x7c2d12], bottoms: [0x374151, 0x1e293b], accessory: 'cap' },
  { id: 'police_officer', label: 'DMP Police Officer', scale: 1.04, speed: 2.2, tops: [0x1e3a8a], bottoms: [0x0f172a], accessory: 'police_cap' },
  { id: 'security_guard', label: 'Security Guard', scale: 1.02, speed: 1.7, tops: [0x78716c, 0x1e40af], bottoms: [0x1c1917], accessory: 'cap' },
  { id: 'construction_worker', label: 'Construction Worker', scale: 1.03, speed: 1.9, tops: [0xf97316, 0xeab308], bottoms: [0x374151], accessory: 'helmet' }
];

const SKIN_TONES = [0xd4a373, 0xc68e68, 0xb57c58, 0x9c6644, 0x8d5b3c];
const DENSITY_LIMITS = { low: 30, medium: 54, high: 80 };

export class NPCManager {
  constructor(graphics, physics, world) {
    this.graphics = graphics;
    this.physics = physics;
    this.world = world;

    this.group = new THREE.Group();
    this.graphics.scene.add(this.group);

    this.density = 'medium';
    this.targetCount = DENSITY_LIMITS.medium;
    this.npcs = [];

    this._initSharedGeometries();
  }

  _initSharedGeometries() {
    this.geoTorso = this.graphics.getGeometry('npc_torso', () => new THREE.BoxGeometry(0.48, 0.66, 0.26));
    this.geoHead = this.graphics.getGeometry('npc_head', () => new THREE.BoxGeometry(0.28, 0.3, 0.28));
    this.geoArm = this.graphics.getGeometry('npc_arm', () => new THREE.BoxGeometry(0.14, 0.56, 0.14));
    this.geoLeg = this.graphics.getGeometry('npc_leg', () => new THREE.BoxGeometry(0.18, 0.72, 0.18));
    this.geoHat = this.graphics.getGeometry('npc_hat', () => new THREE.CylinderGeometry(0.17, 0.18, 0.12, 8));
    this.geoPack = this.graphics.getGeometry('npc_pack', () => new THREE.BoxGeometry(0.32, 0.4, 0.14));
    this.geoScarf = this.graphics.getGeometry('npc_scarf', () => new THREE.BoxGeometry(0.52, 0.14, 0.3));
  }

  setDensity(level) {
    this.density = level || 'medium';
    this.targetCount = DENSITY_LIMITS[this.density] || DENSITY_LIMITS.medium;
    while (this.npcs.length > this.targetCount) {
      const npc = this.npcs.pop();
      this.group.remove(npc.mesh);
    }
  }

  _createNPCMesh(role) {
    const g = new THREE.Group();
    const skinHex = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
    const topHex = role.tops[Math.floor(Math.random() * role.tops.length)];
    const botHex = role.bottoms[Math.floor(Math.random() * role.bottoms.length)];

    const skinMat = this.graphics.getMaterial(`skin_${skinHex}`, () => new THREE.MeshLambertMaterial({ color: skinHex }));
    const topMat = this.graphics.getMaterial(`top_${topHex}`, () => new THREE.MeshLambertMaterial({ color: topHex }));
    const botMat = this.graphics.getMaterial(`bot_${botHex}`, () => new THREE.MeshLambertMaterial({ color: botHex }));
    const hairMat = this.graphics.getMaterial('npc_hair', () => new THREE.MeshLambertMaterial({ color: 0x171717 }));

    const torso = new THREE.Mesh(this.geoTorso, topMat);
    torso.position.y = 1.1;
    g.add(torso);

    const head = new THREE.Mesh(this.geoHead, skinMat);
    head.position.y = 1.58;
    g.add(head);

    const hair = new THREE.Mesh(this.geoHat, hairMat);
    hair.scale.set(0.95, 0.65, 0.95);
    hair.position.y = 1.72;
    g.add(hair);

    // Role-specific cultural & occupational accessories
    if (role.accessory === 'backpack') {
      const p = new THREE.Mesh(this.geoPack, this.graphics.getMaterial('acc_pack', () => new THREE.MeshLambertMaterial({ color: 0x1e293b })));
      p.position.set(0, 1.12, -0.18);
      g.add(p);
    } else if (role.accessory === 'gamcha') {
      const s = new THREE.Mesh(this.geoScarf, this.graphics.getMaterial('acc_gamcha', () => new THREE.MeshLambertMaterial({ color: 0xdc2626 })));
      s.position.set(0, 1.4, 0);
      g.add(s);
    } else if (role.accessory === 'orna') {
      const s = new THREE.Mesh(this.geoScarf, this.graphics.getMaterial('acc_orna', () => new THREE.MeshLambertMaterial({ color: 0xfef08a })));
      s.position.set(0, 1.32, 0.02);
      g.add(s);
    } else if (role.accessory === 'helmet') {
      const h = new THREE.Mesh(this.geoHat, this.graphics.getMaterial('acc_helmet', () => new THREE.MeshLambertMaterial({ color: 0xfacc15 })));
      h.position.y = 1.76;
      g.add(h);
    } else if (role.accessory === 'police_cap') {
      const h = new THREE.Mesh(this.geoHat, this.graphics.getMaterial('acc_pc', () => new THREE.MeshLambertMaterial({ color: 0x0f172a })));
      h.position.y = 1.76;
      g.add(h);
    } else if (role.accessory === 'tupi') {
      const h = new THREE.Mesh(this.geoHat, this.graphics.getMaterial('acc_tupi', () => new THREE.MeshLambertMaterial({ color: 0xffffff })));
      h.position.y = 1.75;
      g.add(h);
    } else if (role.accessory === 'briefcase') {
      const b = new THREE.Mesh(this.geoPack, this.graphics.getMaterial('acc_bc', () => new THREE.MeshLambertMaterial({ color: 0x451a03 })));
      b.scale.set(0.45, 0.7, 1.4);
      b.position.set(0.38, 0.65, 0.05);
      g.add(b);
    }

    const leftArm = new THREE.Mesh(this.geoArm, topMat);
    leftArm.position.set(-0.32, 1.1, 0);
    g.add(leftArm);

    const rightArm = new THREE.Mesh(this.geoArm, topMat);
    rightArm.position.set(0.32, 1.1, 0);
    g.add(rightArm);

    const leftLeg = new THREE.Mesh(this.geoLeg, botMat);
    leftLeg.position.set(-0.13, 0.4, 0);
    g.add(leftLeg);

    const rightLeg = new THREE.Mesh(this.geoLeg, botMat);
    rightLeg.position.set(0.13, 0.4, 0);
    g.add(rightLeg);

    g.scale.setScalar(role.scale);
    return { mesh: g, leftArm, rightArm, leftLeg, rightLeg };
  }

  _pickSpawnPosition(playerX, playerZ, role) {
    // Anchor shopkeepers & tea customers near actual interactive Dhaka shops when nearby
    if ((role.id === 'shopkeeper' || role.id === 'tea_customer' || role.id === 'street_vendor') && Math.random() < 0.65) {
      const nearShops = this.world.shops.filter((s) => Math.hypot(s.x - playerX, s.z - playerZ) < 180);
      if (nearShops.length > 0) {
        const s = nearShops[Math.floor(Math.random() * nearShops.length)];
        const ox = s.interactX + (Math.random() - 0.5) * 9;
        const oz = s.interactZ + (Math.random() - 0.5) * 6;
        if (!this.physics.isPointBlocked(ox, oz, 0.7)) {
          return { x: ox, z: oz, state: role.id === 'tea_customer' ? 'group_talk' : 'shop_idle' };
        }
      }
    }

    // Otherwise spawn on sidewalks along nearby major Dhaka streets
    for (let attempt = 0; attempt < 10; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 28 + Math.random() * 120;
      let sx = playerX + Math.cos(angle) * dist;
      let sz = playerZ + Math.sin(angle) * dist;

      // Snap near nearest major road sidewalk edge (~14m from centerline)
      const nearestX = MAJOR_ROADS.reduce((best, r) => (Math.abs(r - sx) < Math.abs(best - sx) ? r : best), 0);
      const nearestZ = MAJOR_ROADS.reduce((best, r) => (r !== 900 && Math.abs(r - sz) < Math.abs(best - sz) ? r : best), 0);

      if (Math.abs(nearestX - sx) < Math.abs(nearestZ - sz)) {
        sx = nearestX + (Math.random() < 0.5 ? 14.5 : -14.5);
      } else {
        sz = nearestZ + (Math.random() < 0.5 ? 14.5 : -14.5);
      }

      if (Math.abs(sx) > 1150 || Math.abs(sz) > 1150) continue;
      if (this.physics.isWater(sx, sz) || this.physics.isPointBlocked(sx, sz, 0.8)) continue;

      const roll = Math.random();
      const state = roll < 0.68 ? 'walk' : (roll < 0.86 ? 'group_talk' : 'wait_bus');
      return { x: sx, z: sz, state };
    }
    return null;
  }

  _spawnNPC(playerX, playerZ) {
    const district = this.world.getDistrictAt(playerX, playerZ);
    let role = NPC_ROLES[Math.floor(Math.random() * NPC_ROLES.length)];

    // District-authentic crowd weighting
    if (district.id === 'university' && Math.random() < 0.45) {
      role = NPC_ROLES[4]; // Student
    } else if ((district.id === 'motijheel' || district.id === 'gulshan') && Math.random() < 0.4) {
      role = Math.random() < 0.65 ? NPC_ROLES[5] : NPC_ROLES[11]; // Office worker / Security
    } else if ((district.id === 'old_dhaka' || district.id === 'new_market') && Math.random() < 0.4) {
      role = Math.random() < 0.5 ? NPC_ROLES[6] : NPC_ROLES[9]; // Shopkeeper / Vendor
    } else if (district.id === 'industrial' && Math.random() < 0.45) {
      role = NPC_ROLES[12]; // Construction worker
    }

    const pos = this._pickSpawnPosition(playerX, playerZ, role);
    if (!pos) return;

    const parts = this._createNPCMesh(role);
    const y = this.physics.getGroundHeight(pos.x, pos.z, 0);
    parts.mesh.position.set(pos.x, y, pos.z);
    this.group.add(parts.mesh);

    const cardinals = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    const yaw = cardinals[Math.floor(Math.random() * cardinals.length)];

    this.npcs.push({
      role,
      ...parts,
      x: pos.x,
      y,
      z: pos.z,
      yaw,
      state: pos.state, // 'walk' | 'group_talk' | 'wait_bus' | 'shop_idle'
      stateTimer: 4 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2
    });
  }

  update(dt, playerX, playerZ, nearbyVehicles) {
    // Spawn incrementally up to target density
    if (this.npcs.length < this.targetCount) {
      this._spawnNPC(playerX, playerZ);
    }

    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i];
      const distPlayer = Math.hypot(n.x - playerX, n.z - playerZ);

      // Recycle distant NPCs back around player's active neighborhood
      if (distPlayer > 175) {
        const pos = this._pickSpawnPosition(playerX, playerZ, n.role);
        if (pos) {
          n.x = pos.x;
          n.z = pos.z;
          n.y = this.physics.getGroundHeight(n.x, n.z, 0);
          n.state = pos.state;
          n.mesh.position.set(n.x, n.y, n.z);
        }
        continue;
      }

      n.stateTimer -= dt;
      if (n.stateTimer <= 0) {
        n.stateTimer = 5 + Math.random() * 10;
        if (n.state === 'walk') {
          if (Math.random() < 0.35) {
            n.yaw += (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2);
          } else if (Math.random() < 0.25) {
            n.state = 'group_talk';
          }
        } else if (n.state !== 'shop_idle' && Math.random() < 0.55) {
          n.state = 'walk';
        }
      }

      let moving = false;
      if (n.state === 'walk') {
        // Vehicle avoidance: pause/step back if a moving vehicle is close ahead
        let vehicleNear = false;
        const fx = Math.sin(n.yaw);
        const fz = Math.cos(n.yaw);

        if (nearbyVehicles) {
          for (let vIdx = 0; vIdx < nearbyVehicles.length; vIdx++) {
            const v = nearbyVehicles[vIdx];
            if (!v || !v.mesh.visible) continue;
            const dx = v.x - n.x;
            const dz = v.z - n.z;
            if (dx * dx + dz * dz < (v.radius + 3.2) * (v.radius + 3.2)) {
              vehicleNear = true;
              // Step away gently from oncoming vehicle
              const d = Math.max(0.1, Math.hypot(dx, dz));
              n.x -= (dx / d) * 1.4 * dt;
              n.z -= (dz / d) * 1.4 * dt;
              break;
            }
          }
        }

        if (!vehicleNear) {
          const spd = n.role.speed;
          const nextX = n.x + fx * spd * dt;
          const nextZ = n.z + fz * spd * dt;
          const res = this.physics.resolveCircleCollision(nextX, nextZ, 0.45, n.y);
          n.x = res.x;
          n.z = res.z;
          if (res.hit) {
            n.yaw += Math.PI * 0.5 + (Math.random() - 0.5) * 0.6;
          }
          moving = true;
        }
      }

      n.y = this.physics.getGroundHeight(n.x, n.z, n.y);
      n.mesh.position.set(n.x, n.y, n.z);
      n.mesh.rotation.y = n.yaw;

      // Distance-based animation update (skip limb matrix tweaks beyond 95m)
      if (distPlayer < 95) {
        if (moving) {
          n.phase += dt * n.role.speed * 3.6;
          const swing = Math.sin(n.phase) * 0.55;
          n.leftLeg.rotation.x = swing;
          n.rightLeg.rotation.x = -swing;
          n.leftArm.rotation.x = -swing * 0.7;
          n.rightArm.rotation.x = swing * 0.7;
        } else {
          n.phase += dt * 2.4;
          n.leftLeg.rotation.x = 0;
          n.rightLeg.rotation.x = 0;
          // Conversational hand gesture for talking/shopkeeper NPCs
          const gest = (n.state === 'group_talk' || n.state === 'shop_idle') ? Math.sin(n.phase) * 0.25 : 0.04;
          n.leftArm.rotation.x = gest;
          n.rightArm.rotation.x = -gest;
        }
      }
    }
  }
}