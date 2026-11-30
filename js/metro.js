import * as THREE from 'three';
import { MAJOR_ROADS } from './world.js';

/**
 * Playable Dhaka Metro Rail (MRT Line 6) System
 * - 2.7 km elevated concrete viaduct with overhead 1500V DC catenary masts & painted pillars
 * - 5 recognizable stations (Uttara North, Mirpur 10, Farmgate, Dhaka University, Motijheel)
 * - Articulated 6-car silver/green/red train with autopilot station stops AND full player control
 */

export const VIADUCT_HEIGHT = 14.5;

export const MRT6_ROUTE = [
  { x: -300, z: -960 }, // 0: Uttara North end
  { x: -300, z: -600 }, // 1: Turn West toward Mirpur
  { x: -600, z: -600 }, // 2: Mirpur 10 junction
  { x: -600, z: -300 }, // 3: Agargaon turn East
  { x: -300, z: -300 }, // 4: Bijoy Sarani turn South
  { x: -300, z: 300 },  // 5: New Market / Nilkhet turn East
  { x: 540, z: 300 }    // 6: Motijheel terminal
];

export const MRT6_STATIONS = [
  {
    id: 'mrt_uttara_north',
    name: 'Uttara North Metro Station',
    shortName: 'Uttara North',
    bn: 'উত্তরা উত্তর মেট্রো স্টেশন',
    s: 30,
    x: -300,
    z: -930,
    axis: 'NS',
    gateX: -284.5,
    gateZ: -930
  },
  {
    id: 'mrt_mirpur_10',
    name: 'Mirpur 10 Metro Station',
    shortName: 'Mirpur 10',
    bn: 'মিরপুর ১০ মেট্রো স্টেশন',
    s: 750,
    x: -600,
    z: -510,
    axis: 'NS',
    gateX: -584.5,
    gateZ: -510
  },
  {
    id: 'mrt_farmgate',
    name: 'Farmgate Metro Station',
    shortName: 'Farmgate',
    bn: 'ফার্মগেট মেট্রো স্টেশন',
    s: 1380,
    x: -300,
    z: -180,
    axis: 'NS',
    gateX: -284.5,
    gateZ: -180
  },
  {
    id: 'mrt_dhaka_university',
    name: 'Dhaka University Metro Station',
    shortName: 'Dhaka University',
    bn: 'ঢাকা বিশ্ববিদ্যালয় মেট্রো স্টেশন',
    s: 2105,
    x: -55,
    z: 300,
    axis: 'EW',
    gateX: -55,
    gateZ: 315.5
  },
  {
    id: 'mrt_motijheel',
    name: 'Motijheel Metro Station',
    shortName: 'Motijheel',
    bn: 'মতিঝিল মেট্রো স্টেশন',
    s: 2640,
    x: 480,
    z: 300,
    axis: 'EW',
    gateX: 480,
    gateZ: 315.5
  }
];

export class MetroSystem {
  constructor(graphics, physics) {
    this.graphics = graphics;
    this.physics = physics;
    this.scene = graphics.scene;

    this.root = new THREE.Group();
    this.scene.add(this.root);

    // Precompute route segment lengths
    this.segments = [];
    this.totalLength = 0;
    for (let i = 0; i < MRT6_ROUTE.length - 1; i++) {
      const a = MRT6_ROUTE[i];
      const b = MRT6_ROUTE[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      this.segments.push({ a, b, len, startS: this.totalLength, endS: this.totalLength + len });
      this.totalLength += len;
    }

    // Train runtime state (starts near Dhaka University Station)
    this.trainS = 2020;
    this.speed = 14.0; // m/s (+ toward Motijheel, - toward Uttara North)
    this.maxSpeed = 27.8; // 100 km/h real MRT-6 top speed
    this.autoDir = 1;
    this.dwellTimer = 0;
    this.lastStoppedStationId = null;

    this.playerOnBoard = false;
    this.trainPos = { x: -55, y: VIADUCT_HEIGHT + 1.2, z: 300, yaw: Math.PI / 2 };

    // Virtual HUD vehicle object so existing speedometer works seamlessly
    this.hudVehicleProxy = {
      type: 'mrt6_train',
      hp: 100,
      maxHp: 100,
      spec: {
        name: 'Dhaka Metro Rail (MRT-6)',
        category: 'MRT-6'
      },
      getSpeedKmh: () => Math.round(Math.abs(this.speed) * 3.6)
    };

    this.cars = [];
    this.gateBeacons = [];
    this._camPos = new THREE.Vector3();
    this._camLook = new THREE.Vector3();

    this._buildViaductAndPillars();
    this._buildStations();
    this._buildTrain();
    this._updateTrainTransforms();
  }

  sampleTrack(s) {
    const clamped = Math.max(0, Math.min(this.totalLength, s));
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      if (clamped <= seg.endS || i === this.segments.length - 1) {
        const t = seg.len > 0 ? (clamped - seg.startS) / seg.len : 0;
        const x = seg.a.x + (seg.b.x - seg.a.x) * t;
        const z = seg.a.z + (seg.b.z - seg.a.z) * t;
        const yaw = Math.atan2(seg.b.x - seg.a.x, seg.b.z - seg.a.z);
        return { x, y: VIADUCT_HEIGHT, z, yaw };
      }
    }
    return { x: -55, y: VIADUCT_HEIGHT, z: 300, yaw: Math.PI / 2 };
  }

  _isNearMajorIntersection(x, z) {
    for (let i = 0; i < MAJOR_ROADS.length; i++) {
      for (let j = 0; j < MAJOR_ROADS.length; j++) {
        if (Math.hypot(x - MAJOR_ROADS[i], z - MAJOR_ROADS[j]) < 24) {
          return true;
        }
      }
    }
    return false;
  }

  _buildViaductAndPillars() {
    const concreteMat = new THREE.MeshLambertMaterial({ color: 0xb7bec4 });
    const parapetMat = new THREE.MeshLambertMaterial({ color: 0xd5dce0 });
    const railMat = new THREE.MeshLambertMaterial({ color: 0x3b4248 });
    const mastMat = new THREE.MeshLambertMaterial({ color: 0x525d66 });
    const artPalette = [0x006a4e, 0xf42a41, 0xf5b942, 0x0284c7];

    const pillarGeo = new THREE.BoxGeometry(2.1, VIADUCT_HEIGHT - 1.2, 2.1);
    const capGeo = new THREE.BoxGeometry(8.6, 1.1, 2.6);
    const artBandGeo = new THREE.BoxGeometry(2.2, 2.4, 2.2);
    const mastGeo = new THREE.BoxGeometry(0.24, 4.6, 0.24);
    const armGeo = new THREE.BoxGeometry(7.2, 0.22, 0.22);

    this.segments.forEach((seg, segIdx) => {
      const cx = (seg.a.x + seg.b.x) / 2;
      const cz = (seg.a.z + seg.b.z) / 2;
      const yaw = Math.atan2(seg.b.x - seg.a.x, seg.b.z - seg.a.z);

      const segGroup = new THREE.Group();
      segGroup.position.set(cx, 0, cz);
      segGroup.rotation.y = yaw;

      // Elevated concrete box-girder deck
      const deck = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.5, seg.len + 9.4), concreteMat);
      deck.position.set(0, VIADUCT_HEIGHT - 0.75, 0);
      deck.receiveShadow = true;
      segGroup.add(deck);

      // Left & right sound-barrier parapets
      [-4.45, 4.45].forEach((side) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, seg.len + 9.4), parapetMat);
        wall.position.set(side, VIADUCT_HEIGHT + 0.62, 0);
        segGroup.add(wall);
      });

      // Twin steel running rails
      [-1.0, 1.0].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, seg.len + 8), railMat);
        rail.position.set(rx, VIADUCT_HEIGHT + 0.08, 0);
        segGroup.add(rail);
      });

      // Support piers + Dhaka pillar murals + overhead catenary portals every 42m
      const half = seg.len / 2;
      let pCount = 0;
      for (let localZ = -half + 18; localZ < half - 14; localZ += 42) {
        const worldX = cx + Math.sin(yaw) * localZ;
        const worldZ = cz + Math.cos(yaw) * localZ;

        // Overhead 1500V DC catenary portal on deck
        [-4.1, 4.1].forEach((mx) => {
          const mast = new THREE.Mesh(mastGeo, mastMat);
          mast.position.set(mx, VIADUCT_HEIGHT + 2.3, localZ);
          segGroup.add(mast);
        });
        const crossArm = new THREE.Mesh(armGeo, mastMat);
        crossArm.position.set(0, VIADUCT_HEIGHT + 4.4, localZ);
        segGroup.add(crossArm);

        // Skip placing ground pier inside intersections or flyover span (x=0)
        if (this._isNearMajorIntersection(worldX, worldZ)) continue;

        const pier = new THREE.Mesh(pillarGeo, concreteMat);
        pier.position.set(0, (VIADUCT_HEIGHT - 1.2) / 2, localZ);
        segGroup.add(pier);

        const cap = new THREE.Mesh(capGeo, concreteMat);
        cap.position.set(0, VIADUCT_HEIGHT - 1.75, localZ);
        segGroup.add(cap);

        // Vibrant Dhaka Metro pillar street-art band
        const artMat = this.graphics.getMaterial(
          `mrt_art_${(pCount + segIdx) % artPalette.length}`,
          () => new THREE.MeshLambertMaterial({ color: artPalette[(pCount + segIdx) % artPalette.length] })
        );
        const band = new THREE.Mesh(artBandGeo, artMat);
        band.position.set(0, 3.2, localZ);
        segGroup.add(band);

        // Collider along center median (leaves left/right traffic lanes completely clear)
        this.physics.addBoxCollider(worldX - 1.2, worldX + 1.2, worldZ - 1.2, worldZ + 1.2, VIADUCT_HEIGHT, 'static');
        pCount++;
      }

      this.root.add(segGroup);
    });
  }

  _buildStations() {
    const concourseMat = new THREE.MeshLambertMaterial({ color: 0xe6ecef });
    const greenRoofMat = new THREE.MeshLambertMaterial({ color: 0x006a4e });
    const redTrimMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x1e4e68 });
    const stairMat = new THREE.MeshLambertMaterial({ color: 0x9aa4ad });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 });

    MRT6_STATIONS.forEach((st) => {
      const g = new THREE.Group();
      g.position.set(st.x, 0, st.z);
      if (st.axis === 'EW') {
        g.rotation.y = Math.PI / 2;
      }

      // Elevated concourse & twin platforms spanning 66m along track
      const concourse = new THREE.Mesh(new THREE.BoxGeometry(19.5, 4.2, 66), concourseMat);
      concourse.position.set(0, VIADUCT_HEIGHT - 2.6, 0);
      g.add(concourse);

      // Glass side facades
      [-9.8, 9.8].forEach((sx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 56), glassMat);
        win.position.set(sx, VIADUCT_HEIGHT + 2.4, 0);
        g.add(win);
      });

      // Signature Dhaka Metro Green & Red Canopy Roof
      const roofMain = new THREE.Mesh(new THREE.BoxGeometry(22.5, 1.1, 70), greenRoofMat);
      roofMain.position.set(0, VIADUCT_HEIGHT + 5.4, 0);
      g.add(roofMain);

      const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(22.9, 0.5, 70.4), redTrimMat);
      roofStripe.position.set(0, VIADUCT_HEIGHT + 4.7, 0);
      g.add(roofStripe);

      // Station Bangla + English Signboards on both exterior faces
      const signTex = this.graphics.createSignTexture(st.bn, `${st.shortName.toUpperCase()} • MRT LINE-6`, '#005a42');
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      [-11.3, 11.3].forEach((sx) => {
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.0, 15.5), signMat);
        board.position.set(sx, VIADUCT_HEIGHT + 2.2, 0);
        g.add(board);
      });

      // Sidewalk Entry Escalator / Ticket Gate Tower on the +X (local) side
      const entryTower = new THREE.Mesh(new THREE.BoxGeometry(5.2, VIADUCT_HEIGHT - 1.0, 10.5), stairMat);
      entryTower.position.set(14.5, (VIADUCT_HEIGHT - 1.0) / 2, 0);
      g.add(entryTower);

      const bridgeLink = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.8, 7.0), concourseMat);
      bridgeLink.position.set(11.0, VIADUCT_HEIGHT - 2.2, 0);
      g.add(bridgeLink);

      // Street-level MRT Pass Entry Sign
      const gateSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 1.8, 7.6),
        new THREE.MeshBasicMaterial({
          map: this.graphics.createSignTexture('মেট্রোরেল প্রবেশ (MRT-6)', 'PRESS [E] TO BOARD TRAIN', '#006a4e')
        })
      );
      gateSign.position.set(17.2, 4.2, 0);
      g.add(gateSign);

      this.root.add(g);

      // Glowing emerald street-level boarding ring at exact gateX/gateZ
      const beacon = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 8, 22), ringMat);
      beacon.rotation.x = Math.PI / 2;
      beacon.position.set(st.gateX, 0.28, st.gateZ);
      this.root.add(beacon);
      this.gateBeacons.push(beacon);

      // Register entry tower collider slightly behind the boarding ring
      if (st.axis === 'NS') {
        this.physics.addBoxCollider(st.x + 12.2, st.x + 15.6, st.z - 5.0, st.z + 5.0, VIADUCT_HEIGHT, 'static');
      } else {
        this.physics.addBoxCollider(st.x - 5.0, st.x + 5.0, st.z + 12.2, st.z + 15.6, VIADUCT_HEIGHT, 'static');
      }
    });
  }

  _buildTrain() {
    const silverMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const greenStripeMat = new THREE.MeshLambertMaterial({ color: 0x007a5a });
    const redStripeMat = new THREE.MeshLambertMaterial({ color: 0xe11d48 });
    const darkGlassMat = new THREE.MeshLambertMaterial({ color: 0x162938 });
    const roofAcMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    const carCount = 6;
    for (let i = 0; i < carCount; i++) {
      const car = new THREE.Group();
      const isEndCar = i === 0 || i === carCount - 1;

      // Coach body (11.5m long)
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.95, 3.15, 11.4), silverMat);
      body.position.y = 1.95;
      car.add(body);

      // Iconic Red & Green Bangladesh MRT-6 Livery Stripes
      const gStripe = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.42, 11.44), greenStripeMat);
      gStripe.position.y = 1.15;
      car.add(gStripe);

      const rStripe = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.24, 11.46), redStripeMat);
      rStripe.position.y = 1.48;
      car.add(rStripe);

      // Panoramic tinted passenger windows
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.95, 9.6), darkGlassMat);
      win.position.y = 2.38;
      car.add(win);

      // Dual rooftop air-conditioning units per coach
      [-2.8, 2.8].forEach((az) => {
        const ac = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 2.6), roofAcMat);
        ac.position.set(0, 3.7, az);
        car.add(ac);
      });

      // Bogies / undercarriage
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 9.8), darkGlassMat);
      bogie.position.y = 0.35;
      car.add(bogie);

      // Aerodynamic nose & cab headlights on lead & tail cars
      if (isEndCar) {
        const zSign = i === 0 ? 1 : -1;
        const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.22), darkGlassMat);
        cabGlass.position.set(0, 2.35, zSign * 5.72);
        car.add(cabGlass);

        [-0.95, 0.95].forEach((hx) => {
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.14), headLightMat);
          hl.position.set(hx, 1.25, zSign * 5.74);
          car.add(hl);
        });
      }

      this.root.add(car);
      this.cars.push(car);
    }
  }

  _updateTrainTransforms() {
    const carSpacing = 12.1;
    const halfSpan = ((this.cars.length - 1) * carSpacing) / 2;

    for (let i = 0; i < this.cars.length; i++) {
      // Car 0 is front (+s direction), Car 5 is rear (-s direction)
      const carS = Math.max(8, Math.min(this.totalLength - 8, this.trainS + halfSpan - i * carSpacing));
      const p = this.sampleTrack(carS);
      const pAhead = this.sampleTrack(Math.min(this.totalLength, carS + 3.0));
      const pBehind = this.sampleTrack(Math.max(0, carS - 3.0));
      const smoothYaw = Math.atan2(pAhead.x - pBehind.x, pAhead.z - pBehind.z);

      this.cars[i].position.set(p.x, p.y + 0.12, p.z);
      this.cars[i].rotation.y = smoothYaw;

      if (i === 0) {
        this.trainPos = { x: p.x, y: p.y + 1.8, z: p.z, yaw: smoothYaw };
      }
    }
  }

  getNearestStationGate(x, z, maxRange = 8.5) {
    let best = null;
    let bestDist = maxRange;
    for (let i = 0; i < MRT6_STATIONS.length; i++) {
      const st = MRT6_STATIONS[i];
      const d = Math.hypot(x - st.gateX, z - st.gateZ);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best;
  }

  getNearestStationToTrain() {
    let best = MRT6_STATIONS[0];
    let bestDiff = Infinity;
    for (let i = 0; i < MRT6_STATIONS.length; i++) {
      const diff = Math.abs(this.trainS - MRT6_STATIONS[i].s);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = MRT6_STATIONS[i];
      }
    }
    return { station: best, distAlongTrack: bestDiff };
  }

  boardAtStation(station, player, controls) {
    this.playerOnBoard = true;
    // Bring express train smoothly into the boarding station if it's far away
    if (Math.abs(this.trainS - station.s) > 45) {
      this.trainS = station.s;
      this.speed = 0;
    } else {
      this.speed = 0;
    }
    this._updateTrainTransforms();

    player.mesh.visible = false;
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.x = this.trainPos.x;
    player.y = this.trainPos.y;
    player.z = this.trainPos.z;
    player.yaw = this.trainPos.yaw;

    controls.yaw = this.trainPos.yaw + Math.PI;
    controls.pitch = 0.28;
    this._camPos.copy(this.graphics.camera.position);
    this._camLook.set(this.trainPos.x, this.trainPos.y, this.trainPos.z);
  }

  disembark(player) {
    if (!this.playerOnBoard) return null;
    const { station } = this.getNearestStationToTrain();

    this.playerOnBoard = false;
    this.speed = 0;
    this.dwellTimer = 3.0;
    this.lastStoppedStationId = station.id;

    // Place player cleanly at the station's street-level concourse exit
    const groundY = this.physics.getGroundHeight(station.gateX, station.gateZ, 0);
    player.setPosition(station.gateX, groundY, station.gateZ, 0);
    player.mesh.visible = true;
    return station;
  }

  update(dt, player, controls, elapsedSec) {
    // Pulse street-level station boarding rings
    const pulse = 1 + Math.sin(elapsedSec * 4.5) * 0.1;
    for (let i = 0; i < this.gateBeacons.length; i++) {
      this.gateBeacons[i].scale.set(pulse, pulse, 1);
    }

    const minS = 30;
    const maxS = this.totalLength - 30;

    if (this.playerOnBoard) {
      const input = controls.getMoveInput();

      // Player operates the 6-car MRT-6 train along the elevated track
      if (input.forward > 0) {
        this.speed += 10.5 * dt; // Toward Motijheel
      } else if (input.forward < 0) {
        this.speed -= 10.5 * dt; // Toward Uttara North
      } else {
        const drag = Math.min(Math.abs(this.speed), 2.4 * dt);
        this.speed -= Math.sign(this.speed) * drag;
      }

      if (input.handbrake) {
        const brk = Math.min(Math.abs(this.speed), 20.0 * dt);
        this.speed -= Math.sign(this.speed) * brk;
      }

      this.speed = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.speed));
      this.trainS += this.speed * dt;

      if (this.trainS <= minS) {
        this.trainS = minS;
        this.speed = Math.max(0, this.speed);
      } else if (this.trainS >= maxS) {
        this.trainS = maxS;
        this.speed = Math.min(0, this.speed);
      }

      this._updateTrainTransforms();

      // Sync player coordinates with lead coach (enables map, HUD & missions!)
      player.x = this.trainPos.x;
      player.y = this.trainPos.y;
      player.z = this.trainPos.z;
      player.yaw = this.trainPos.yaw;
      player.grounded = true;
      player.isMoving = Math.abs(this.speed) > 0.3;

      this._updateMetroCamera(dt, player, controls);
    } else {
      // Automatic commuter timetable mode stopping briefly at all 5 stations
      if (this.dwellTimer > 0) {
        this.dwellTimer -= dt;
        this.speed = 0;
      } else {
        const targetSpd = this.autoDir * 19.5; // ~70 km/h cruise
        this.speed += (targetSpd - this.speed) * Math.min(1, dt * 2.2);
        this.trainS += this.speed * dt;

        if (this.trainS >= maxS) {
          this.trainS = maxS;
          this.autoDir = -1;
          this.dwellTimer = 4.0;
        } else if (this.trainS <= minS) {
          this.trainS = minS;
          this.autoDir = 1;
          this.dwellTimer = 4.0;
        } else {
          // Stop cleanly at intermediate stations
          for (let i = 0; i < MRT6_STATIONS.length; i++) {
            const st = MRT6_STATIONS[i];
            if (Math.abs(this.trainS - st.s) < 2.2 && this.lastStoppedStationId !== st.id) {
              this.lastStoppedStationId = st.id;
              this.dwellTimer = 4.0;
              this.speed = 0;
              break;
            }
          }
        }
      }
      this._updateTrainTransforms();
    }
  }

  _updateMetroCamera(dt, player, controls) {
    const distTable = [20, 28, 38];
    const camDist = distTable[player.cameraMode] || 28;
    const horiz = camDist * Math.cos(controls.pitch);
    const vert = camDist * Math.sin(controls.pitch);

    const desiredX = this.trainPos.x + Math.sin(controls.yaw) * horiz;
    const desiredZ = this.trainPos.z + Math.cos(controls.yaw) * horiz;
    const desiredY = Math.max(VIADUCT_HEIGHT + 3.0, this.trainPos.y + 3.5 + vert);

    const targetPos = new THREE.Vector3(desiredX, desiredY, desiredZ);
    const targetLook = new THREE.Vector3(this.trainPos.x, this.trainPos.y + 1.2, this.trainPos.z);

    this._camPos.lerp(targetPos, Math.min(1, dt * 9));
    this._camLook.lerp(targetLook, Math.min(1, dt * 11));

    this.graphics.camera.position.copy(this._camPos);
    this.graphics.camera.lookAt(this._camLook);
  }
}