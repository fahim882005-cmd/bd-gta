import  as THREE from 'three';
import { WORLD_SIZE, WORLD_HALF, MAJOR_ROADS, MINOR_ROADS, DISTRICTS, LANDMARKS } from '.world.js';
import { SIDE_MISSIONS } from '.missions.js';


  Dual Map & GPS Navigation System
  1. Live Zoomed HUD Mini-Map (Dhaka Radar) centered on player
  2. Interactive Full-Screen 5.76 km² Dhaka City Map with District Boundaries,
     Buriganga River, Hatirjheel Lake, Bridges, Landmarks, Shops, Story & Side Markers,
     and Click-to-Place Custom GPS Waypoints with 3D World Beacon.
 
export class MapSystem {
  constructor(minimapCanvas, fullmapCanvas, infoEl, world, graphics, physics) {
    this.minimapCanvas = minimapCanvas;
    this.miniCtx = minimapCanvas  minimapCanvas.getContext('2d')  null;

    this.fullmapCanvas = fullmapCanvas;
    this.fullCtx = fullmapCanvas  fullmapCanvas.getContext('2d')  null;
    this.infoEl = infoEl;

    this.world = world;
    this.graphics = graphics;
    this.physics = physics;

    this.customWaypoint = null;  { x, z }
    this.onWaypointChanged = null;

     3D purple GPS pillar for custom map pins
    this.customBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 2.2, 48, 12, 1, true),
      new THREE.MeshBasicMaterial({ color 0xc084fc, transparent true, opacity 0.3, depthWrite false })
    );
    beam.position.y = 24;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.0, 0.25, 8, 20),
      new THREE.MeshBasicMaterial({ color 0xd8b4fe })
    );
    ring.rotation.x = Math.PI  2;
    ring.position.y = 0.5;
    this.customBeacon.add(beam, ring);
    this.customBeacon.visible = false;
    this.graphics.scene.add(this.customBeacon);

    this._bindFullMapInteractions();
  }

  _bindFullMapInteractions() {
    if (!this.fullmapCanvas) return;

    const canvasToWorld = (evt) = {
      const rect = this.fullmapCanvas.getBoundingClientRect();
      const nx = (evt.clientX - rect.left)  rect.width;
      const nz = (evt.clientY - rect.top)  rect.height;
      return {
        x Math.max(-WORLD_HALF + 20, Math.min(WORLD_HALF - 20, nx  WORLD_SIZE - WORLD_HALF)),
        z Math.max(-WORLD_HALF + 20, Math.min(WORLD_HALF - 20, nz  WORLD_SIZE - WORLD_HALF))
      };
    };

    this.fullmapCanvas.addEventListener('mousemove', (evt) = {
      if (!this.infoEl) return;
      const wp = canvasToWorld(evt);
      const dist = this.world.getDistrictAt(wp.x, wp.z);
      const nearLm = this.world.getNearestLandmark(wp.x, wp.z);
      const lmLine = nearLm.distance  120  `brbLandmarkb ${nearLm.landmark.name} (${nearLm.landmark.bn})`  '';
      this.infoEl.innerHTML =
        `bDistrictb ${dist.name} (${dist.bn})${lmLine}` +
        `brbCoordsb X ${Math.round(wp.x)}m, Z ${Math.round(wp.z)}m` +
        `brspan style=color#c084fc;Click to set custom GPS waypointspan`;
    });

    this.fullmapCanvas.addEventListener('click', (evt) = {
      const wp = canvasToWorld(evt);
      this.setCustomWaypoint(wp.x, wp.z);
    });
  }

  setCustomWaypoint(x, z) {
    this.customWaypoint = { x, z };
    const y = this.physics.getGroundHeight(x, z, 0);
    this.customBeacon.position.set(x, y, z);
    this.customBeacon.visible = true;
    if (this.onWaypointChanged) this.onWaypointChanged(this.customWaypoint);
  }

  clearCustomWaypoint() {
    this.customWaypoint = null;
    this.customBeacon.visible = false;
    if (this.onWaypointChanged) this.onWaypointChanged(null);
  }

  update(player, elapsedSec) {
    if (this.customWaypoint) {
      const d = Math.hypot(player.x - this.customWaypoint.x, player.z - this.customWaypoint.z);
      if (d  16) {
        this.clearCustomWaypoint();
      } else {
        const pulse = 1 + Math.sin(elapsedSec  4.5)  0.1;
        this.customBeacon.scale.set(pulse, 1, pulse);
      }
    }
  }

  _drawPlayerArrow(ctx, cx, cy, yaw, size = 7) {
    const angle = Math.atan2(Math.cos(yaw), Math.sin(yaw));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#06130f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(size  1.25, 0);
    ctx.lineTo(-size  0.85, -size  0.72);
    ctx.lineTo(-size  0.45, 0);
    ctx.lineTo(-size  0.85, size  0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  renderMinimap(player, missionSystem, vehicles) {
    if (!this.miniCtx) return;
    const ctx = this.miniCtx;
    const W = this.minimapCanvas.width;
    const H = this.minimapCanvas.height;
    const cx = W  2;
    const cy = H  2;
     Show ~520m x 520m neighborhood radar around player
    const scale = W  520;

    const toMini = (wx, wz) = ({
      x cx + (wx - player.x)  scale,
      y cy + (wz - player.z)  scale
    });

     Background
    ctx.fillStyle = '#11221d';
    ctx.fillRect(0, 0, W, H);

     Park patches
    ctx.fillStyle = '#1d4d32';
    const parks = [
      { x 45, z 145, w 230, d 210 },
      { x -375, z -245, w 210, d 190 },
      { x -420, z 75, w 170, d 160 }
    ];
    parks.forEach((p) = {
      const tl = toMini(p.x - p.w  2, p.z - p.d  2);
      ctx.fillRect(tl.x, tl.y, p.w  scale, p.d  scale);
    });

     Water bodies (Buriganga River & Hatirjheel Lake)
    ctx.fillStyle = '#13576b';
    const buri = toMini(-WORLD_HALF, 852);
    ctx.fillRect(buri.x, buri.y, WORLD_SIZE  scale, 176  scale);

    const hatir = toMini(178, -242);
    ctx.fillRect(hatir.x, hatir.y, 384  scale, 264  scale);

     Minor roads
    ctx.strokeStyle = 'rgba(130, 148, 142, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i  MINOR_ROADS.length; i++) {
      const r = MINOR_ROADS[i];
      const vx = cx + (r - player.x)  scale;
      if (vx  -5 && vx  W + 5) {
        ctx.moveTo(vx, 0);
        ctx.lineTo(vx, H);
      }
      if (r  840  r  1040) {
        const hz = cy + (r - player.z)  scale;
        if (hz  -5 && hz  H + 5) {
          ctx.moveTo(0, hz);
          ctx.lineTo(W, hz);
        }
      }
    }
    ctx.stroke();

     Major arterials & bridges
    ctx.strokeStyle = '#5a666b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i  MAJOR_ROADS.length; i++) {
      const r = MAJOR_ROADS[i];
      const vx = cx + (r - player.x)  scale;
      if (vx  -10 && vx  W + 10) {
        ctx.moveTo(vx, 0);
        ctx.lineTo(vx, H);
      }
      if (r !== 900) {
        const hz = cy + (r - player.z)  scale;
        if (hz  -10 && hz  H + 10) {
          ctx.moveTo(0, hz);
          ctx.lineTo(W, hz);
        }
      }
    }
    ctx.stroke();

     Nearby vehicles subtle dots
    if (vehicles) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
      for (let i = 0; i  vehicles.length; i++) {
        const v = vehicles[i];
        if (!v  !v.mesh.visible  v.isPlayerControlled) continue;
        const p = toMini(v.x, v.z);
        if (p.x = 0 && p.x = W && p.y = 0 && p.y = H) {
          ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
        }
      }
    }

     Shops (orange)
    ctx.fillStyle = '#fb923c';
    for (let i = 0; i  this.world.shops.length; i++) {
      const s = this.world.shops[i];
      const p = toMini(s.x, s.z);
      if (p.x = -4 && p.x = W + 4 && p.y = -4 && p.y = H + 4) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI  2);
        ctx.fill();
      }
    }

     Landmarks (emerald)
    ctx.fillStyle = '#34d399';
    for (let i = 0; i  LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      const p = toMini(lm.x, lm.z);
      if (p.x = -4 && p.x = W + 4 && p.y = -4 && p.y = H + 4) {
        ctx.fillRect(p.x - 2.8, p.y - 2.8, 5.6, 5.6);
      }
    }

     Active Objective or Next Story Marker + GPS Navigation Line
    const activeObj = missionSystem.getActiveObjectivePosition();
    const nextMain = !activeObj  missionSystem.getNextMainMission()  null;
    const navTarget = activeObj  (this.customWaypoint  { ...this.customWaypoint, isCustom true }  null)  (nextMain  { ...nextMain.startPos, isStoryStart true }  null);

    if (navTarget) {
      const tp = toMini(navTarget.x, navTarget.z);
      const color = navTarget.isCustom  '#c084fc'  navTarget.isStoryStart  '#ff4b5c'  '#f5b942';

       Dashed GPS line
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tp.x, tp.y);
      ctx.stroke();
      ctx.restore();

       Clamp icon to radar edge so player always knows direction across 5.76 km²
      const clampedX = Math.max(9, Math.min(W - 9, tp.x));
      const clampedY = Math.max(9, Math.min(H - 9, tp.y));
      ctx.fillStyle = color;
      ctx.strokeStyle = '#07110e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(clampedX, clampedY, 5, 0, Math.PI  2);
      ctx.fill();
      ctx.stroke();
    }

     Player Arrow
    this._drawPlayerArrow(ctx, cx, cy, player.yaw, 6.8);
  }

  renderFullMap(player, missionSystem) {
    if (!this.fullCtx) return;
    const ctx = this.fullCtx;
    const W = this.fullmapCanvas.width;
    const H = this.fullmapCanvas.height;

    const toMap = (wx, wz) = ({
      x ((wx + WORLD_HALF)  WORLD_SIZE)  W,
      y ((wz + WORLD_HALF)  WORLD_SIZE)  H
    });

    ctx.fillStyle = '#0d1b16';
    ctx.fillRect(0, 0, W, H);

     1. Draw all 18 Dhaka District zones
    for (let i = 0; i  DISTRICTS.length; i++) {
      const d = DISTRICTS[i];
      const tl = toMap(d.minX, d.minZ);
      const br = toMap(d.maxX, d.maxZ);
      ctx.fillStyle = `${d.color}28`;
      ctx.strokeStyle = `${d.color}70`;
      ctx.lineWidth = 1;
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
    }

     2. Water Bodies (Buriganga River & Hatirjheel Lake)
    ctx.fillStyle = '#115e75';
    const b1 = toMap(-WORLD_HALF, 852);
    const b2 = toMap(WORLD_HALF, 1028);
    ctx.fillRect(b1.x, b1.y, b2.x - b1.x, b2.y - b1.y);

    const h1 = toMap(178, -242);
    const h2 = toMap(562, 22);
    ctx.fillRect(h1.x, h1.y, h2.x - h1.x, h2.y - h1.y);

     3. Minor Roads
    ctx.strokeStyle = 'rgba(180, 195, 190, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i  MINOR_ROADS.length; i++) {
      const r = MINOR_ROADS[i];
      const px = ((r + WORLD_HALF)  WORLD_SIZE)  W;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
      if (r  840  r  1040) {
        const py = ((r + WORLD_HALF)  WORLD_SIZE)  H;
        ctx.moveTo(0, py);
        ctx.lineTo(W, py);
      }
    }
    ctx.stroke();

     4. Major Roads, Bridges & Central Flyover
    ctx.strokeStyle = '#73828a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i  MAJOR_ROADS.length; i++) {
      const r = MAJOR_ROADS[i];
      const px = ((r + WORLD_HALF)  WORLD_SIZE)  W;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
      if (r !== 900) {
        const py = ((r + WORLD_HALF)  WORLD_SIZE)  H;
        ctx.moveTo(0, py);
        ctx.lineTo(W, py);
      }
    }
    ctx.stroke();

     Highlight Elevated Flyover along x=0
    const fl1 = toMap(0, -740);
    const fl2 = toMap(0, -160);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fl1.x, fl1.y);
    ctx.lineTo(fl2.x, fl2.y);
    ctx.stroke();

     5. District Labels
    ctx.font = 'bold 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i  DISTRICTS.length; i++) {
      const d = DISTRICTS[i];
      const c = toMap((d.minX + d.maxX)  2, (d.minZ + d.maxZ)  2);
      ctx.fillStyle = 'rgba(240, 250, 246, 0.85)';
      ctx.fillText(d.name.toUpperCase(), c.x, c.y);
    }

     6. Street Shops (orange dots)
    ctx.fillStyle = '#fb923c';
    for (let i = 0; i  this.world.shops.length; i++) {
      const s = this.world.shops[i];
      const p = toMap(s.x, s.z);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI  2);
      ctx.fill();
    }

     7. Side Mission Start Icons (sky blue dots)
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i  SIDE_MISSIONS.length; i++) {
      const sm = SIDE_MISSIONS[i];
      if (!sm.startPos) continue;
      const p = toMap(sm.startPos.x, sm.startPos.z);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.4, 0, Math.PI  2);
      ctx.fill();
    }

     8. 13 Dhaka Landmarks (emerald squares)
    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#07110e';
    ctx.lineWidth = 1;
    for (let i = 0; i  LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      const p = toMap(lm.x, lm.z);
      ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
      ctx.strokeRect(p.x - 4, p.y - 4, 8, 8);
    }

     9. Next Main Story Start Beacon (crimson)
    const nextMain = missionSystem.getNextMainMission();
    if (nextMain && nextMain.startPos) {
      const p = toMap(nextMain.startPos.x, nextMain.startPos.z);
      ctx.fillStyle = '#ff4b5c';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI  2);
      ctx.fill();
      ctx.stroke();
    }

     10. Custom GPS Waypoint (purple)
    const playerPt = toMap(player.x, player.z);
    if (this.customWaypoint) {
      const cp = toMap(this.customWaypoint.x, this.customWaypoint.z);
      ctx.save();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(playerPt.x, playerPt.y);
      ctx.lineTo(cp.x, cp.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#c084fc';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 6, 0, Math.PI  2);
      ctx.fill();
      ctx.stroke();
    }

     11. Active Objective Beacon (gold)
    const activeObj = missionSystem.getActiveObjectivePosition();
    if (activeObj) {
      const op = toMap(activeObj.x, activeObj.z);
      ctx.save();
      ctx.strokeStyle = '#f5b942';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(playerPt.x, playerPt.y);
      ctx.lineTo(op.x, op.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f5b942';
      ctx.strokeStyle = '#07110e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(op.x, op.y, 6.5, 0, Math.PI  2);
      ctx.fill();
      ctx.stroke();
    }

     12. Player Arrow
    this._drawPlayerArrow(ctx, playerPt.x, playerPt.y, player.yaw, 8.5);
  }
}