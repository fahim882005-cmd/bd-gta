import * as THREE from 'three';
import { MAJOR_ROADS } from './world.js';

/**
 * Complete 36-Vehicle Procedural Fleet & Drivable Physics System
 * Categories: Traditional Bangladeshi (10), Modern & Commercial (12),
 * Emergency & Public Service (6), Additional GTA-Style Categories (8).
 */

export const VEHICLE_CATALOG = {
  // === A. Traditional Bangladeshi Vehicles (10) ===
  cycle_rickshaw: {
    name: 'Traditional Cycle Rickshaw',
    category: 'Traditional',
    bodyStyle: 'rickshaw',
    color: 0xd93829,
    accent: 0x0b8a5a,
    width: 1.35, height: 1.85, length: 2.65,
    maxSpeed: 8.5, accel: 6.0, brake: 12.0, steerRate: 2.35, weight: 0.45, hp: 70
  },
  motor_rickshaw: {
    name: 'Motorized Rickshaw',
    category: 'Traditional',
    bodyStyle: 'rickshaw',
    color: 0x1976d2,
    accent: 0xf5b942,
    width: 1.4, height: 1.9, length: 2.75,
    maxSpeed: 13.5, accel: 8.5, brake: 14.0, steerRate: 2.25, weight: 0.55, hp: 80
  },
  cng: {
    name: 'CNG Auto-Rickshaw',
    category: 'Traditional',
    bodyStyle: 'cng',
    color: 0x0c7a4b,
    accent: 0xf5c518,
    width: 1.55, height: 1.9, length: 2.9,
    maxSpeed: 19.5, accel: 11.5, brake: 16.0, steerRate: 2.4, weight: 0.85, hp: 90
  },
  easy_bike: {
    name: 'Battery Easy Bike',
    category: 'Traditional',
    bodyStyle: 'easy_bike',
    color: 0x0284c7,
    accent: 0xf97316,
    width: 1.5, height: 1.95, length: 3.1,
    maxSpeed: 14.5, accel: 9.0, brake: 14.0, steerRate: 2.2, weight: 0.75, hp: 85
  },
  bicycle: {
    name: 'City Bicycle',
    category: 'Traditional',
    bodyStyle: 'bike',
    color: 0x2563eb,
    accent: 0xd1d5db,
    width: 0.7, height: 1.2, length: 1.85,
    maxSpeed: 10.5, accel: 7.5, brake: 15.0, steerRate: 2.8, weight: 0.25, hp: 50
  },
  city_bus: {
    name: 'Dhaka Local City Bus',
    category: 'Bus',
    bodyStyle: 'bus',
    color: 0x1e8e5a,
    accent: 0xf5b942,
    width: 2.6, height: 3.2, length: 9.6,
    maxSpeed: 21.0, accel: 6.5, brake: 13.0, steerRate: 1.25, weight: 4.5, hp: 160
  },
  double_decker: {
    name: 'BRTC Double-Decker Bus',
    category: 'Bus',
    bodyStyle: 'double_decker',
    color: 0xc81e2b,
    accent: 0xf8fafc,
    width: 2.65, height: 4.5, length: 10.2,
    maxSpeed: 19.5, accel: 5.8, brake: 12.0, steerRate: 1.15, weight: 5.5, hp: 185
  },
  minibus: {
    name: 'Dhaka Minibus / Leguna',
    category: 'Bus',
    bodyStyle: 'van',
    color: 0x0f766e,
    accent: 0xfef08a,
    width: 2.1, height: 2.5, length: 5.6,
    maxSpeed: 23.0, accel: 9.5, brake: 15.5, steerRate: 1.7, weight: 2.1, hp: 120
  },
  school_bus: {
    name: 'Dhaka School Bus',
    category: 'Bus',
    bodyStyle: 'bus',
    color: 0xeab308,
    accent: 0x1e293b,
    width: 2.5, height: 3.0, length: 8.6,
    maxSpeed: 20.5, accel: 6.8, brake: 13.5, steerRate: 1.32, weight: 4.0, hp: 155
  },
  intercity_coach: {
    name: 'Intercity AC Coach',
    category: 'Bus',
    bodyStyle: 'bus',
    color: 0x1d4ed8,
    accent: 0xe2e8f0,
    width: 2.65, height: 3.6, length: 10.8,
    maxSpeed: 26.5, accel: 7.4, brake: 14.5, steerRate: 1.2, weight: 5.0, hp: 175
  },

  // === B. Modern Private & Commercial Vehicles (12) ===
  sedan: {
    name: 'City Sedan',
    category: 'Modern',
    bodyStyle: 'sedan',
    color: 0xdbe2e8,
    accent: 0x334155,
    width: 1.95, height: 1.5, length: 4.5,
    maxSpeed: 31.0, accel: 13.5, brake: 22.0, steerRate: 2.0, weight: 1.4, hp: 110
  },
  hatchback: {
    name: 'Urban Hatchback',
    category: 'Modern',
    bodyStyle: 'hatchback',
    color: 0xe11d48,
    accent: 0x1f2937,
    width: 1.85, height: 1.5, length: 3.9,
    maxSpeed: 29.0, accel: 14.0, brake: 23.0, steerRate: 2.25, weight: 1.15, hp: 100
  },
  suv: {
    name: 'Dhaka Cruiser SUV',
    category: 'Modern',
    bodyStyle: 'suv',
    color: 0x263238,
    accent: 0x90a4ae,
    width: 2.15, height: 1.95, length: 4.9,
    maxSpeed: 32.0, accel: 12.8, brake: 20.0, steerRate: 1.85, weight: 2.1, hp: 140
  },
  luxury_sedan: {
    name: 'Gulshan Executive Sedan',
    category: 'Modern',
    bodyStyle: 'sedan',
    color: 0x111827,
    accent: 0xd4af37,
    width: 2.05, height: 1.48, length: 4.95,
    maxSpeed: 36.0, accel: 16.0, brake: 25.0, steerRate: 2.05, weight: 1.65, hp: 125
  },
  sports_car: {
    name: 'Bengal GT Sports',
    category: 'Sports',
    bodyStyle: 'sports',
    color: 0xdc2626,
    accent: 0x111827,
    width: 2.05, height: 1.25, length: 4.55,
    maxSpeed: 44.0, accel: 21.5, brake: 30.0, steerRate: 2.35, weight: 1.35, hp: 115
  },
  supercar: {
    name: 'Padma Hyper V10',
    category: 'Sports',
    bodyStyle: 'supercar',
    color: 0xf59e0b,
    accent: 0x0f172a,
    width: 2.12, height: 1.15, length: 4.65,
    maxSpeed: 52.0, accel: 26.0, brake: 34.0, steerRate: 2.5, weight: 1.3, hp: 110
  },
  electric_car: {
    name: 'Eco Compact EV',
    category: 'Modern',
    bodyStyle: 'hatchback',
    color: 0x14b8a6,
    accent: 0xe2e8f0,
    width: 1.88, height: 1.52, length: 4.1,
    maxSpeed: 33.0, accel: 18.5, brake: 24.0, steerRate: 2.15, weight: 1.45, hp: 110
  },
  tesla_ev: {
    name: 'Volt S Electric Fastback',
    category: 'Sports',
    bodyStyle: 'sports',
    color: 0xf1f5f9,
    accent: 0x0ea5e9,
    width: 2.02, height: 1.4, length: 4.75,
    maxSpeed: 46.0, accel: 25.5, brake: 31.0, steerRate: 2.25, weight: 1.7, hp: 125
  },
  pickup: {
    name: 'Utility Pickup Truck',
    category: 'Commercial',
    bodyStyle: 'pickup',
    color: 0x3b82f6,
    accent: 0x1e293b,
    width: 2.1, height: 1.9, length: 5.2,
    maxSpeed: 28.5, accel: 11.2, brake: 18.0, steerRate: 1.75, weight: 2.2, hp: 145
  },
  delivery_van: {
    name: 'Dhaka Express Delivery Van',
    category: 'Commercial',
    bodyStyle: 'van',
    color: 0xf8fafc,
    accent: 0x006a4e,
    width: 2.1, height: 2.35, length: 5.3,
    maxSpeed: 26.0, accel: 10.5, brake: 17.5, steerRate: 1.72, weight: 2.3, hp: 135
  },
  cargo_truck: {
    name: 'Bangladeshi Cargo Truck',
    category: 'Heavy',
    bodyStyle: 'truck',
    color: 0x15803d,
    accent: 0xeab308,
    width: 2.55, height: 3.3, length: 8.2,
    maxSpeed: 22.0, accel: 6.8, brake: 13.5, steerRate: 1.3, weight: 4.8, hp: 180
  },
  container_truck: {
    name: 'Port Container Truck',
    category: 'Heavy',
    bodyStyle: 'container',
    color: 0x1e3a8a,
    accent: 0xb91c1c,
    width: 2.65, height: 3.7, length: 11.4,
    maxSpeed: 20.5, accel: 5.5, brake: 11.5, steerRate: 1.08, weight: 6.5, hp: 220
  },

  // === C. Emergency & Public Service Vehicles (6) ===
  ambulance: {
    name: 'Dhaka Medical Ambulance',
    category: 'Emergency',
    bodyStyle: 'van',
    color: 0xffffff,
    accent: 0xdc2626,
    emergency: true,
    width: 2.15, height: 2.45, length: 5.6,
    maxSpeed: 34.0, accel: 14.5, brake: 22.0, steerRate: 1.9, weight: 2.3, hp: 150
  },
  police_car: {
    name: 'DMP Police Cruiser',
    category: 'Emergency',
    bodyStyle: 'sedan',
    color: 0x0f172a,
    accent: 0xf8fafc,
    emergency: true,
    width: 2.02, height: 1.56, length: 4.7,
    maxSpeed: 40.0, accel: 19.0, brake: 28.0, steerRate: 2.25, weight: 1.65, hp: 150
  },
  police_moto: {
    name: 'Traffic Police Motorcycle',
    category: 'Emergency',
    bodyStyle: 'moto',
    color: 0x1e3a8a,
    accent: 0xffffff,
    emergency: true,
    width: 0.85, height: 1.25, length: 2.2,
    maxSpeed: 41.0, accel: 22.0, brake: 27.0, steerRate: 2.85, weight: 0.5, hp: 85
  },
  fire_truck: {
    name: 'Bangladesh Fire Service Truck',
    category: 'Emergency',
    bodyStyle: 'truck',
    color: 0xb91c1c,
    accent: 0xfef08a,
    emergency: true,
    width: 2.6, height: 3.4, length: 9.2,
    maxSpeed: 26.0, accel: 8.5, brake: 15.0, steerRate: 1.25, weight: 5.6, hp: 220
  },
  rescue_vehicle: {
    name: 'Rapid Rescue Van',
    category: 'Emergency',
    bodyStyle: 'suv',
    color: 0xea580c,
    accent: 0xf8fafc,
    emergency: true,
    width: 2.2, height: 2.15, length: 5.2,
    maxSpeed: 33.5, accel: 14.0, brake: 21.0, steerRate: 1.85, weight: 2.4, hp: 165
  },
  security_patrol: {
    name: 'City Security Patrol SUV',
    category: 'Emergency',
    bodyStyle: 'suv',
    color: 0x1e293b,
    accent: 0x38bdf8,
    emergency: true,
    width: 2.12, height: 1.9, length: 4.85,
    maxSpeed: 35.0, accel: 15.5, brake: 22.5, steerRate: 1.95, weight: 2.0, hp: 150
  },

  // === D. Additional GTA-Style Vehicle Categories (8) ===
  muscle_car: {
    name: 'Sundarban V8 Muscle',
    category: 'Sports',
    bodyStyle: 'muscle',
    color: 0x7c2d12,
    accent: 0xf59e0b,
    width: 2.08, height: 1.38, length: 4.85,
    maxSpeed: 42.0, accel: 20.5, brake: 26.0, steerRate: 2.1, weight: 1.7, hp: 135
  },
  offroad_suv: {
    name: 'Hill Tracts 4x4 Off-Roader',
    category: 'Modern',
    bodyStyle: 'suv',
    color: 0x3f6212,
    accent: 0x1f2937,
    width: 2.25, height: 2.15, length: 4.9,
    maxSpeed: 33.0, accel: 14.5, brake: 20.5, steerRate: 1.95, weight: 2.3, hp: 165
  },
  motorcycle: {
    name: 'Dhaka Street Motorcycle',
    category: 'Motorcycle',
    bodyStyle: 'moto',
    color: 0x111827,
    accent: 0xef4444,
    width: 0.85, height: 1.2, length: 2.15,
    maxSpeed: 38.0, accel: 21.0, brake: 26.0, steerRate: 2.9, weight: 0.45, hp: 75
  },
  dirt_bike: {
    name: 'Trail Dirt Bike',
    category: 'Motorcycle',
    bodyStyle: 'moto',
    color: 0x16a34a,
    accent: 0xfacc15,
    width: 0.82, height: 1.28, length: 2.15,
    maxSpeed: 36.5, accel: 22.5, brake: 26.0, steerRate: 3.1, weight: 0.4, hp: 75
  },
  racing_moto: {
    name: 'Apex 1000R Superbike',
    category: 'Motorcycle',
    bodyStyle: 'moto',
    color: 0x2563eb,
    accent: 0x38bdf8,
    width: 0.88, height: 1.18, length: 2.22,
    maxSpeed: 49.0, accel: 27.5, brake: 32.0, steerRate: 2.95, weight: 0.48, hp: 75
  },
  heavy_truck: {
    name: 'Heavy Construction Tipper',
    category: 'Heavy',
    bodyStyle: 'truck',
    color: 0xd97706,
    accent: 0x374151,
    width: 2.6, height: 3.3, length: 8.6,
    maxSpeed: 21.0, accel: 6.2, brake: 12.5, steerRate: 1.22, weight: 5.4, hp: 210
  },
  utility_vehicle: {
    name: 'City Corporation Utility Truck',
    category: 'Commercial',
    bodyStyle: 'pickup',
    color: 0x059669,
    accent: 0xfde047,
    width: 2.15, height: 2.05, length: 5.4,
    maxSpeed: 26.5, accel: 10.5, brake: 18.0, steerRate: 1.72, weight: 2.35, hp: 155
  },
  luxury_sports: {
    name: 'Royal Bengal Grand Tourer',
    category: 'Sports',
    bodyStyle: 'supercar',
    color: 0x4c1d95,
    accent: 0xf5b942,
    width: 2.1, height: 1.22, length: 4.7,
    maxSpeed: 48.0, accel: 24.0, brake: 32.0, steerRate: 2.4, weight: 1.45, hp: 125
  }
};

export const ALL_VEHICLE_TYPES = Object.keys(VEHICLE_CATALOG);

export class Vehicle {
  constructor(typeKey, graphics, x = 0, z = 0, yaw = 0, customColor = null) {
    this.type = VEHICLE_CATALOG[typeKey] ? typeKey : 'sedan';
    this.spec = VEHICLE_CATALOG[this.type];
    this.graphics = graphics;

    this.x = x;
    this.y = 0;
    this.z = z;
    this.yaw = yaw;
    this.speed = 0;
    this.steerAngle = 0;

    this.maxHp = this.spec.hp || 100;
    this.hp = this.maxHp;
    this.radius = Math.max(this.spec.width, this.spec.length) * 0.42;

    this.isPlayerControlled = false;
    this.isTraffic = false;
    this.isMissionVehicle = false;
    this.collisionCount = 0;
    this._collisionCooldown = 0;

    this.wheels = [];
    this.headlightMats = [];
    this.emergencyLights = [];

    this.mesh = this._buildProceduralModel(customColor ?? this.spec.color, this.spec.accent);
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.yaw;
  }

  _buildProceduralModel(bodyHex, accentHex) {
    const g = new THREE.Group();
    const s = this.spec;

    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyHex });
    const accentMat = new THREE.MeshLambertMaterial({ color: accentHex });
    const glassMat = this.graphics.getMaterial('veh_glass', () => new THREE.MeshLambertMaterial({ color: 0x203545 }));
    const tireMat = this.graphics.getMaterial('veh_tire', () => new THREE.MeshLambertMaterial({ color: 0x1a1d21 }));
    const rimMat = this.graphics.getMaterial('veh_rim', () => new THREE.MeshLambertMaterial({ color: 0x9aa4ad }));
    const chromeMat = this.graphics.getMaterial('veh_chrome', () => new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));

    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    this.headlightMats.push(hlMat);

    const addWheel = (wx, wy, wz, r = 0.36, thick = 0.24) => {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(
        this.graphics.getGeometry(`tire_${r.toFixed(2)}_${thick.toFixed(2)}`, () => new THREE.CylinderGeometry(r, r, thick, 10)),
        tireMat
      );
      tire.rotation.z = Math.PI / 2;
      wg.add(tire);

      const hub = new THREE.Mesh(
        this.graphics.getGeometry(`hub_${r.toFixed(2)}`, () => new THREE.CylinderGeometry(r * 0.55, r * 0.55, thick + 0.02, 8)),
        rimMat
      );
      hub.rotation.z = Math.PI / 2;
      wg.add(hub);

      wg.position.set(wx, wy, wz);
      g.add(wg);
      this.wheels.push(wg);
    };

    const style = s.bodyStyle;

    if (style === 'rickshaw') {
      // Bangladeshi Cycle / Motorized Rickshaw with decorative hood & 3 spoked wheels
      addWheel(0, 0.36, s.length * 0.4, 0.36, 0.1);
      addWheel(-s.width * 0.44, 0.38, -s.length * 0.32, 0.38, 0.1);
      addWheel(s.width * 0.44, 0.38, -s.length * 0.32, 0.38, 0.1);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, s.length * 0.78), chromeMat);
      frame.position.set(0, 0.48, 0.05);
      g.add(frame);

      // Driver seat & handlebars
      const dSeat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.45), tireMat);
      dSeat.position.set(0, 0.92, 0.45);
      g.add(dSeat);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6), chromeMat);
      stem.position.set(0, 0.9, 0.95);
      g.add(stem);

      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.06), chromeMat);
      bar.position.set(0, 1.25, 0.95);
      g.add(bar);

      // Passenger cabin box + colorful hood
      const seatBox = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.88, 0.65, 1.1), bodyMat);
      seatBox.position.set(0, 0.8, -0.55);
      seatBox.castShadow = true;
      g.add(seatBox);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.94, 0.78, 1.18), accentMat);
      hood.position.set(0, 1.48, -0.62);
      g.add(hood);

      const backArt = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.82, 0.45, 0.08), new THREE.MeshLambertMaterial({ color: 0xf5b942 }));
      backArt.position.set(0, 0.95, -1.14);
      g.add(backArt);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.12), hlMat);
      lamp.position.set(0, 1.12, 1.02);
      g.add(lamp);
    } else if (style === 'cng' || style === 'easy_bike') {
      // Iconic Green Dhaka CNG Auto-Rickshaw or Blue Easy Bike
      addWheel(0, 0.3, s.length * 0.38, 0.3, 0.18);
      addWheel(-s.width * 0.46, 0.32, -s.length * 0.34, 0.32, 0.2);
      addWheel(s.width * 0.46, 0.32, -s.length * 0.34, 0.32, 0.2);

      const lower = new THREE.Mesh(new THREE.BoxGeometry(s.width, 0.72, s.length * 0.92), bodyMat);
      lower.position.set(0, 0.65, -0.05);
      lower.castShadow = true;
      g.add(lower);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.84, 0.68, 0.12), glassMat);
      windshield.position.set(0, 1.32, s.length * 0.34);
      windshield.rotation.x = -0.22;
      g.add(windshield);

      // Support pillars
      [[-0.65, -1.1], [0.65, -1.1], [-0.65, 0.85], [0.65, 0.85]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.82, 0.09), bodyMat);
        p.position.set(px, 1.38, pz);
        g.add(p);
      });

      // Canopy roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(s.width * 1.02, 0.18, s.length * 0.88), accentMat);
      roof.position.set(0, 1.82, -0.08);
      g.add(roof);

      const steering = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.07), tireMat);
      steering.position.set(0, 1.1, 0.82);
      g.add(steering);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.12), hlMat);
      hl.position.set(0, 0.78, s.length * 0.44);
      g.add(hl);
    } else if (style === 'bike' || style === 'moto') {
      // Bicycle / Motorcycle / Superbike / Police Motorcycle
      const wr = style === 'bike' ? 0.35 : 0.36;
      const wt = style === 'bike' ? 0.09 : 0.18;
      addWheel(0, wr, s.length * 0.36, wr, wt);
      addWheel(0, wr, -s.length * 0.36, wr, wt);

      const body = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.55, 0.48, s.length * 0.64), bodyMat);
      body.position.set(0, 0.68, 0);
      body.castShadow = true;
      g.add(body);

      const fairing = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.62, 0.44, 0.55), accentMat);
      fairing.position.set(0, 0.92, s.length * 0.24);
      g.add(fairing);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.95, 0.06, 0.08), chromeMat);
      handle.position.set(0, 1.12, s.length * 0.24);
      g.add(handle);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), hlMat);
      hl.position.set(0, 0.95, s.length * 0.38);
      g.add(hl);
    } else if (style === 'bus' || style === 'double_decker') {
      // City Bus, School Bus, Intercity Coach, or Iconic Red BRTC Double-Decker
      const wRadius = 0.5;
      addWheel(-s.width * 0.48, wRadius, s.length * 0.33, wRadius, 0.32);
      addWheel(s.width * 0.48, wRadius, s.length * 0.33, wRadius, 0.32);
      addWheel(-s.width * 0.48, wRadius, -s.length * 0.33, wRadius, 0.32);
      addWheel(s.width * 0.48, wRadius, -s.length * 0.33, wRadius, 0.32);

      const bodyH = s.height - 0.55;
      const body = new THREE.Mesh(new THREE.BoxGeometry(s.width, bodyH, s.length), bodyMat);
      body.position.set(0, 0.55 + bodyH / 2, 0);
      body.castShadow = true;
      g.add(body);

      // Accent livery stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(s.width + 0.05, 0.38, s.length + 0.04), accentMat);
      stripe.position.set(0, 1.55, 0);
      g.add(stripe);

      // Lower deck windows
      const win1 = new THREE.Mesh(new THREE.BoxGeometry(s.width + 0.06, 0.85, s.length * 0.84), glassMat);
      win1.position.set(0, 2.25, 0.15);
      g.add(win1);

      // Front windshield
      const frontWin = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.88, 1.1, 0.1), glassMat);
      frontWin.position.set(0, 2.25, s.length * 0.502);
      g.add(frontWin);

      if (style === 'double_decker') {
        const win2 = new THREE.Mesh(new THREE.BoxGeometry(s.width + 0.06, 0.85, s.length * 0.86), glassMat);
        win2.position.set(0, 3.65, 0);
        g.add(win2);
        const frontWin2 = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.88, 0.9, 0.1), glassMat);
        frontWin2.position.set(0, 3.65, s.length * 0.502);
        g.add(frontWin2);
      }

      this._addLightsAndMirrors(g, s, hlMat, tlMat, chromeMat, 1.05);
    } else if (style === 'truck' || style === 'container') {
      // Cargo Truck, Fire Truck, Heavy Tipper, or Port Container Truck
      const wRadius = 0.48;
      addWheel(-s.width * 0.48, wRadius, s.length * 0.35, wRadius, 0.34);
      addWheel(s.width * 0.48, wRadius, s.length * 0.35, wRadius, 0.34);
      addWheel(-s.width * 0.48, wRadius, -s.length * 0.24, wRadius, 0.34);
      addWheel(s.width * 0.48, wRadius, -s.length * 0.24, wRadius, 0.34);
      if (style === 'container') {
        addWheel(-s.width * 0.48, wRadius, -s.length * 0.4, wRadius, 0.34);
        addWheel(s.width * 0.48, wRadius, -s.length * 0.4, wRadius, 0.34);
      }

      const cabLen = 2.6;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.94, 2.25, cabLen), bodyMat);
      cab.position.set(0, 1.65, s.length * 0.5 - cabLen * 0.5);
      cab.castShadow = true;
      g.add(cab);

      const cabWin = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.86, 0.85, 0.12), glassMat);
      cabWin.position.set(0, 2.1, s.length * 0.5 + 0.02);
      g.add(cabWin);

      const cargoLen = s.length - cabLen - 0.35;
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(s.width, s.height - 0.9, cargoLen), accentMat);
      cargo.position.set(0, 0.95 + (s.height - 0.9) / 2, -s.length * 0.5 + cargoLen * 0.5);
      cargo.castShadow = true;
      g.add(cargo);

      this._addLightsAndMirrors(g, s, hlMat, tlMat, chromeMat, 1.05);
    } else if (style === 'pickup') {
      // Pickup Truck / Utility Vehicle
      const wr = 0.42;
      addWheel(-s.width * 0.47, wr, s.length * 0.32, wr, 0.28);
      addWheel(s.width * 0.47, wr, s.length * 0.32, wr, 0.28);
      addWheel(-s.width * 0.47, wr, -s.length * 0.32, wr, 0.28);
      addWheel(s.width * 0.47, wr, -s.length * 0.32, wr, 0.28);

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(s.width, 0.72, s.length), bodyMat);
      chassis.position.set(0, 0.8, 0);
      chassis.castShadow = true;
      g.add(chassis);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.92, 0.82, s.length * 0.42), bodyMat);
      cab.position.set(0, 1.54, s.length * 0.08);
      g.add(cab);

      const glass = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.95, 0.58, s.length * 0.34), glassMat);
      glass.position.set(0, 1.56, s.length * 0.08);
      g.add(glass);

      const bed = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.86, 0.3, s.length * 0.38), accentMat);
      bed.position.set(0, 1.02, -s.length * 0.28);
      g.add(bed);

      this._addLightsAndMirrors(g, s, hlMat, tlMat, chromeMat, 0.9);
    } else {
      // Sedan, Hatchback, SUV, Van, Sports Car, Supercar, Muscle Car
      const wr = style === 'suv' || style === 'van' ? 0.42 : 0.36;
      const wt = style === 'sports' || style === 'supercar' ? 0.28 : 0.24;
      addWheel(-s.width * 0.47, wr, s.length * 0.31, wr, wt);
      addWheel(s.width * 0.47, wr, s.length * 0.31, wr, wt);
      addWheel(-s.width * 0.47, wr, -s.length * 0.31, wr, wt);
      addWheel(s.width * 0.47, wr, -s.length * 0.31, wr, wt);

      const baseH = style === 'supercar' || style === 'sports' ? 0.56 : style === 'van' ? 1.05 : 0.7;
      const lower = new THREE.Mesh(new THREE.BoxGeometry(s.width, baseH, s.length), bodyMat);
      lower.position.set(0, wr + baseH / 2 - 0.06, 0);
      lower.castShadow = true;
      g.add(lower);

      // Accent side skirt / racing stripe
      const trim = new THREE.Mesh(new THREE.BoxGeometry(s.width + 0.04, 0.16, s.length * 0.96), accentMat);
      trim.position.set(0, wr + 0.1, 0);
      g.add(trim);

      const cabLenFrac = style === 'van' ? 0.86 : style === 'suv' || style === 'hatchback' ? 0.64 : 0.5;
      const cabH = Math.max(0.45, s.height - (wr + baseH));
      const cabZ = style === 'van' ? 0.05 : style === 'sports' || style === 'supercar' ? -0.18 : -0.1;

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.88, cabH, s.length * cabLenFrac), bodyMat);
      cabin.position.set(0, wr + baseH + cabH / 2 - 0.08, cabZ);
      g.add(cabin);

      const windows = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.91, cabH * 0.72, s.length * cabLenFrac * 0.88), glassMat);
      windows.position.set(0, wr + baseH + cabH / 2 - 0.06, cabZ);
      g.add(windows);

      if (style === 'sports' || style === 'supercar' || style === 'muscle') {
        const spoiler = new THREE.Mesh(new THREE.BoxGeometry(s.width * 0.92, 0.1, 0.32), accentMat);
        spoiler.position.set(0, wr + baseH + 0.24, -s.length * 0.44);
        g.add(spoiler);
      }

      this._addLightsAndMirrors(g, s, hlMat, tlMat, chromeMat, wr + baseH * 0.52);
    }

    // Emergency roof lightbar (Ambulance, Police, Fire, Rescue, Security)
    if (s.emergency) {
      const redBarMat = new THREE.MeshBasicMaterial({ color: 0xff2a3b });
      const blueBarMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
      const barY = s.height + 0.08;
      const barZ = s.bodyStyle === 'truck' ? s.length * 0.35 : 0.15;

      const rLight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.24), redBarMat);
      rLight.position.set(-0.26, barY, barZ);
      g.add(rLight);

      const bLight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.24), blueBarMat);
      bLight.position.set(0.26, barY, barZ);
      g.add(bLight);

      this.emergencyLights.push({ red: redBarMat, blue: blueBarMat });
    }

    return g;
  }

  _addLightsAndMirrors(g, s, hlMat, tlMat, chromeMat, lightY) {
    // Headlights
    [-s.width * 0.34, s.width * 0.34].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), hlMat);
      hl.position.set(lx, lightY, s.length * 0.5 + 0.02);
      g.add(hl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.08), tlMat);
      tl.position.set(lx, lightY, -s.length * 0.5 - 0.02);
      g.add(tl);
    });

    // Side mirrors
    [-s.width * 0.54, s.width * 0.54].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), chromeMat);
      mirror.position.set(mx, lightY + 0.35, s.length * 0.18);
      g.add(mirror);
    });
  }

  getSpeedKmh() {
    return Math.round(Math.abs(this.speed) * 3.6);
  }

  repair() {
    this.hp = this.maxHp;
  }

  setNightLights(nightFactor) {
    const bright = nightFactor > 0.35;
    for (let i = 0; i < this.headlightMats.length; i++) {
      this.headlightMats[i].color.setHex(bright ? 0xfffce0 : 0xd6cdb0);
    }
  }

  updateVisuals(dt, elapsedSec) {
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.yaw;

    // Spin wheels proportionally to speed
    const wheelSpin = (this.speed * dt) / 0.38;
    for (let i = 0; i < this.wheels.length; i++) {
      this.wheels[i].rotation.x += wheelSpin;
    }

    // Flash emergency lightbars
    if (this.emergencyLights.length > 0) {
      const flash = Math.floor(elapsedSec * 7) % 2 === 0;
      for (let i = 0; i < this.emergencyLights.length; i++) {
        this.emergencyLights[i].red.color.setHex(flash ? 0xff2a3b : 0x450a0a);
        this.emergencyLights[i].blue.color.setHex(flash ? 0x0f172a : 0x38bdf8);
      }
    }
  }

  updatePlayerControl(dt, input, physics, audio, otherVehicles) {
    const s = this.spec;
    if (this._collisionCooldown > 0) this._collisionCooldown -= dt;

    // Acceleration / Braking / Reverse
    if (input.forward > 0) {
      this.speed += s.accel * dt;
    } else if (input.forward < 0) {
      if (this.speed > 0.5) {
        this.speed -= s.brake * dt;
      } else {
        this.speed -= s.accel * 0.55 * dt;
      }
    } else {
      // Natural rolling friction
      const drag = Math.min(Math.abs(this.speed), 5.2 * dt);
      this.speed -= Math.sign(this.speed) * drag;
    }

    // Handbrake slows vehicle firmly and tightens turn radius
    let turnBoost = 1.0;
    if (input.handbrake) {
      const hb = Math.min(Math.abs(this.speed), s.brake * 1.45 * dt);
      this.speed -= Math.sign(this.speed) * hb;
      turnBoost = 1.38;
    }

    // Clamp forward and reverse max speed
    const maxRev = -Math.min(11, s.maxSpeed * 0.42);
    this.speed = Math.max(maxRev, Math.min(s.maxSpeed, this.speed));

    // Steering scales smoothly with movement
    const speedFactor = Math.min(1, Math.abs(this.speed) / 4.0);
    const dirSign = this.speed >= 0 ? 1 : -1;
    if (input.right !== 0 && speedFactor > 0.04) {
      this.yaw -= input.right * s.steerRate * turnBoost * speedFactor * dirSign * dt;
    }

    const nextX = this.x + Math.sin(this.yaw) * this.speed * dt;
    const nextZ = this.z + Math.cos(this.yaw) * this.speed * dt;

    // Resolve building / boundary / river collisions
    const res = physics.resolveCircleCollision(nextX, nextZ, this.radius, this.y);
    this.x = res.x;
    this.z = res.z;

    if (res.hit && Math.abs(this.speed) > 4.2) {
      const impact = Math.abs(this.speed);
      this._registerImpact(impact, audio);
      this.speed *= -0.25;
    } else if (res.hit) {
      this.speed *= 0.2;
    }

    // Vehicle-to-vehicle bump physics
    if (otherVehicles) {
      for (let i = 0; i < otherVehicles.length; i++) {
        const other = otherVehicles[i];
        if (!other || other === this || !other.mesh.visible) continue;
        const dx = this.x - other.x;
        const dz = this.z - other.z;
        const minDist = this.radius + other.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq > 0.001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const overlap = minDist - dist;
          const nx = dx / dist;
          const nz = dz / dist;
          this.x += nx * overlap * 0.7;
          this.z += nz * overlap * 0.7;

          if (Math.abs(this.speed) > 5.0) {
            this._registerImpact(Math.abs(this.speed) * 0.85, audio);
            this.speed *= 0.45;
          } else {
            this.speed *= 0.6;
          }
        }
      }
    }

    // Smooth elevation adjustment for Buriganga bridges, Hatirjheel bridge & flyovers
    const targetY = physics.getGroundHeight(this.x, this.z, this.y);
    this.y += (targetY - this.y) * Math.min(1, dt * 14);
  }

  _registerImpact(speedMps, audio) {
    if (this._collisionCooldown > 0) return;
    this._collisionCooldown = 0.55;
    this.collisionCount += 1;
    const dmg = Math.max(2, Math.round((speedMps - 4) * 1.4 / Math.sqrt(this.spec.weight)));
    this.hp = Math.max(10, this.hp - dmg);
    if (audio) {
      audio.playCollision(Math.min(1, speedMps / 28));
    }
  }
}

/**
 * Manages All Parked, Spawned, and Mission Vehicles Across the 18 Dhaka Districts
 */
export class VehicleManager {
  constructor(graphics, physics) {
    this.graphics = graphics;
    this.physics = physics;
    this.scene = graphics.scene;
    this.vehicles = [];
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this._spawnInitialCityFleet();
  }

  spawnVehicle(typeKey, x, z, yaw = 0, isMission = false, customColor = null) {
    const v = new Vehicle(typeKey, this.graphics, x, z, yaw, customColor);
    v.y = this.physics.getGroundHeight(x, z, 0);
    v.isMissionVehicle = isMission;
    v.mesh.position.y = v.y;
    this.group.add(v.mesh);
    this.vehicles.push(v);
    return v;
  }

  adoptVehicle(vehicle) {
    if (!this.vehicles.includes(vehicle)) {
      this.group.add(vehicle.mesh);
      this.vehicles.push(vehicle);
    }
  }

  removeVehicle(vehicle) {
    const idx = this.vehicles.indexOf(vehicle);
    if (idx !== -1) {
      this.vehicles.splice(idx, 1);
      this.group.remove(vehicle.mesh);
    }
  }

  _spawnInitialCityFleet() {
    // Guaranteed nearby starter fleet around Dhaka University / Shaheed Minar / New Market
    const curatedSpawns = [
      // Starter University District & Shaheed Minar
      { type: 'cycle_rickshaw', x: -22, z: 318, yaw: 0 },
      { type: 'motor_rickshaw', x: -12, z: 332, yaw: Math.PI / 2 },
      { type: 'cng', x: -48, z: 295, yaw: 0 },
      { type: 'bicycle', x: -30, z: 308, yaw: 0.4 },
      { type: 'sedan', x: -10, z: 288, yaw: Math.PI },
      { type: 'motorcycle', x: -40, z: 336, yaw: -0.5 },
      { type: 'city_bus', x: 9, z: 260, yaw: 0 },

      // New Market & Dhanmondi
      { type: 'easy_bike', x: -312, z: 318, yaw: 0 },
      { type: 'hatchback', x: -312, z: 120, yaw: Math.PI },
      { type: 'suv', x: -288, z: 45, yaw: 0 },
      { type: 'school_bus', x: -312, z: -20, yaw: 0 },
      { type: 'electric_car', x: -288, z: 160, yaw: Math.PI },

      // Old Dhaka, Lalbagh & Sadarghat
      { type: 'cycle_rickshaw', x: -290, z: 612, yaw: Math.PI / 2 },
      { type: 'cng', x: -612, z: 560, yaw: 0 },
      { type: 'delivery_van', x: -12, z: 775, yaw: Math.PI / 2 },
      { type: 'cargo_truck', x: 90, z: 810, yaw: -Math.PI / 2 },
      { type: 'minibus', x: -180, z: 795, yaw: Math.PI / 2 },
      { type: 'pickup', x: -588, z: 460, yaw: 0 },

      // Motijheel Commercial Hub
      { type: 'double_decker', x: 588, z: 280, yaw: 0 },
      { type: 'luxury_sedan', x: 612, z: 340, yaw: Math.PI },
      { type: 'security_patrol', x: 588, z: 420, yaw: 0 },
      { type: 'intercity_coach', x: 612, z: 520, yaw: 0 },

      // Gulshan, Banani & Hatirjheel
      { type: 'supercar', x: 588, z: -560, yaw: 0 },
      { type: 'tesla_ev', x: 612, z: -480, yaw: Math.PI },
      { type: 'luxury_sports', x: 312, z: -570, yaw: 0 },
      { type: 'sports_car', x: 288, z: -265, yaw: Math.PI },
      { type: 'racing_moto', x: 288, z: -340, yaw: 0 },
      { type: 'muscle_car', x: 12, z: -450, yaw: Math.PI },

      // Farmgate & Karwan Bazar
      { type: 'ambulance', x: -288, z: -285, yaw: 0 },
      { type: 'police_car', x: -312, z: -260, yaw: Math.PI },
      { type: 'police_moto', x: -12, z: -180, yaw: 0 },
      { type: 'fire_truck', x: -12, z: -290, yaw: Math.PI / 2 },
      { type: 'rescue_vehicle', x: 12, z: -120, yaw: 0 },

      // Uttara, Bashundhara, Mirpur, Mohammadpur & Industrial South
      { type: 'offroad_suv', x: -288, z: -885, yaw: 0 },
      { type: 'dirt_bike', x: -888, z: -585, yaw: Math.PI / 2 },
      { type: 'utility_vehicle', x: 588, z: -885, yaw: 0 },
      { type: 'heavy_truck', x: -12, z: 1085, yaw: Math.PI / 2 },
      { type: 'container_truck', x: 290, z: 1095, yaw: -Math.PI / 2 }
    ];

    curatedSpawns.forEach((sp) => {
      this.spawnVehicle(sp.type, sp.x, sp.z, sp.yaw, false);
    });

    // Scatter additional variety along major roads so vehicles are always discoverable
    let idx = 0;
    for (let i = 0; i < MAJOR_ROADS.length; i++) {
      const rx = MAJOR_ROADS[i];
      for (let j = 0; j < MAJOR_ROADS.length; j++) {
        const rz = MAJOR_ROADS[j];
        if (rz === 900) continue;
        if (rx === 300 && rz === 0) continue;
        const type = ALL_VEHICLE_TYPES[idx % ALL_VEHICLE_TYPES.length];
        idx += 3;
        const px = rx + 9.5;
        const pz = rz + 32;
        if (!this.physics.isWater(px, pz) && !this.physics.isPointBlocked(px, pz, 2.5)) {
          this.spawnVehicle(type, px, pz, 0, false);
        }
      }
    }
  }

  findNearestVehicle(x, z, extraVehicles = [], maxRange = 5.4) {
    let best = null;
    let bestDist = maxRange;

    const checkList = (arr) => {
      for (let i = 0; i < arr.length; i++) {
        const v = arr[i];
        if (!v || !v.mesh.visible) continue;
        const d = Math.hypot(x - v.x, z - v.z) - v.radius * 0.45;
        if (d < bestDist) {
          bestDist = d;
          best = v;
        }
      }
    };

    checkList(this.vehicles);
    checkList(extraVehicles);
    return best;
  }

  update(dt, nightFactor, playerX, playerZ, elapsedSec) {
    const cullDistSq = 360 * 360;
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      const dx = v.x - playerX;
      const dz = v.z - playerZ;
      const visible = v.isPlayerControlled || v.isMissionVehicle || (dx * dx + dz * dz < cullDistSq);
      v.mesh.visible = visible;
      if (!visible) continue;

      v.setNightLights(nightFactor);
      v.updateVisuals(dt, elapsedSec);
    }
  }
}