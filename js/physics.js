/**
 * Spatial-Hash Collision System & Elevated Surface (Bridges / Flyovers) Ground Solver
 * Supports dynamic addition/removal of sector colliders for seamless 5.76 km² streaming.
 */
export class PhysicsSystem {
  constructor(worldHalfSize = 1190) {
    this.worldHalfSize = worldHalfSize;
    this.cellSize = 40;
    this.grid = new Map();
    this.groupColliders = new Map(); // groupKey -> array of collider refs
    this.elevatedSurfaces = []; // { minX, maxX, minZ, maxZ, heightFn }
    this.waterZones = []; // { minX, maxX, minZ, maxZ }
  }

  _cellKey(cx, cz) {
    return `${cx},${cz}`;
  }

  addBoxCollider(minX, maxX, minZ, maxZ, maxY = 25, groupKey = 'static') {
    const collider = { minX, maxX, minZ, maxZ, maxY, groupKey };

    if (!this.groupColliders.has(groupKey)) {
      this.groupColliders.set(groupKey, []);
    }
    this.groupColliders.get(groupKey).push(collider);

    const startCX = Math.floor(minX / this.cellSize);
    const endCX = Math.floor(maxX / this.cellSize);
    const startCZ = Math.floor(minZ / this.cellSize);
    const endCZ = Math.floor(maxZ / this.cellSize);

    for (let cx = startCX; cx <= endCX; cx++) {
      for (let cz = startCZ; cz <= endCZ; cz++) {
        const key = this._cellKey(cx, cz);
        let bucket = this.grid.get(key);
        if (!bucket) {
          bucket = [];
          this.grid.set(key, bucket);
        }
        bucket.push(collider);
      }
    }
    return collider;
  }

  removeGroup(groupKey) {
    const list = this.groupColliders.get(groupKey);
    if (!list) return;

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const startCX = Math.floor(c.minX / this.cellSize);
      const endCX = Math.floor(c.maxX / this.cellSize);
      const startCZ = Math.floor(c.minZ / this.cellSize);
      const endCZ = Math.floor(c.maxZ / this.cellSize);

      for (let cx = startCX; cx <= endCX; cx++) {
        for (let cz = startCZ; cz <= endCZ; cz++) {
          const key = this._cellKey(cx, cz);
          const bucket = this.grid.get(key);
          if (!bucket) continue;
          const idx = bucket.indexOf(c);
          if (idx !== -1) {
            bucket.splice(idx, 1);
          }
          if (bucket.length === 0) {
            this.grid.delete(key);
          }
        }
      }
    }
    this.groupColliders.delete(groupKey);
  }

  addElevatedSurface(minX, maxX, minZ, maxZ, heightFn) {
    this.elevatedSurfaces.push({ minX, maxX, minZ, maxZ, heightFn });
  }

  addWaterZone(minX, maxX, minZ, maxZ) {
    this.waterZones.push({ minX, maxX, minZ, maxZ });
  }

  getGroundHeight(x, z, currentY = 0) {
    let bestY = 0;
    for (let i = 0; i < this.elevatedSurfaces.length; i++) {
      const s = this.elevatedSurfaces[i];
      if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
        const h = s.heightFn(x, z);
        // Allow driving under high flyovers while smoothly climbing ramps & bridges
        if (h <= currentY + 2.6 && h > bestY) {
          bestY = h;
        }
      }
    }
    return bestY;
  }

  isOnBridgeOrFlyover(x, z) {
    for (let i = 0; i < this.elevatedSurfaces.length; i++) {
      const s = this.elevatedSurfaces[i];
      if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
        return true;
      }
    }
    return false;
  }

  isWater(x, z) {
    if (this.isOnBridgeOrFlyover(x, z)) return false;
    for (let i = 0; i < this.waterZones.length; i++) {
      const w = this.waterZones[i];
      if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) {
        return true;
      }
    }
    return false;
  }

  resolveCircleCollision(x, z, radius, y = 0) {
    let outX = x;
    let outZ = z;
    let hit = false;
    let hitNX = 0;
    let hitNZ = 0;

    // World boundary clamp
    const limit = this.worldHalfSize - radius;
    if (outX < -limit) { outX = -limit; hit = true; hitNX = 1; }
    if (outX > limit) { outX = limit; hit = true; hitNX = -1; }
    if (outZ < -limit) { outZ = -limit; hit = true; hitNZ = 1; }
    if (outZ > limit) { outZ = limit; hit = true; hitNZ = -1; }

    // Prevent entering deep water outside bridges
    if (!this.isOnBridgeOrFlyover(outX, outZ)) {
      for (let i = 0; i < this.waterZones.length; i++) {
        const w = this.waterZones[i];
        if (outX > w.minX - radius && outX < w.maxX + radius && outZ > w.minZ - radius && outZ < w.maxZ + radius) {
          const dLeft = Math.abs(outX - (w.minX - radius));
          const dRight = Math.abs((w.maxX + radius) - outX);
          const dTop = Math.abs(outZ - (w.minZ - radius));
          const dBottom = Math.abs((w.maxZ + radius) - outZ);
          const minD = Math.min(dLeft, dRight, dTop, dBottom);
          if (minD === dTop) { outZ = w.minZ - radius; hitNZ = -1; }
          else if (minD === dBottom) { outZ = w.maxZ + radius; hitNZ = 1; }
          else if (minD === dLeft) { outX = w.minX - radius; hitNX = -1; }
          else { outX = w.maxX + radius; hitNX = 1; }
          hit = true;
        }
      }
    }

    const startCX = Math.floor((outX - radius) / this.cellSize);
    const endCX = Math.floor((outX + radius) / this.cellSize);
    const startCZ = Math.floor((outZ - radius) / this.cellSize);
    const endCZ = Math.floor((outZ + radius) / this.cellSize);

    const visited = new Set();

    for (let cx = startCX; cx <= endCX; cx++) {
      for (let cz = startCZ; cz <= endCZ; cz++) {
        const bucket = this.grid.get(this._cellKey(cx, cz));
        if (!bucket) continue;

        for (let i = 0; i < bucket.length; i++) {
          const box = bucket[i];
          if (visited.has(box)) continue;
          visited.add(box);

          if (y > box.maxY) continue;

          const closestX = Math.max(box.minX, Math.min(outX, box.maxX));
          const closestZ = Math.max(box.minZ, Math.min(outZ, box.maxZ));
          const dx = outX - closestX;
          const dz = outZ - closestZ;
          const distSq = dx * dx + dz * dz;

          if (distSq < radius * radius) {
            hit = true;
            if (distSq > 0.00001) {
              const dist = Math.sqrt(distSq);
              const overlap = radius - dist;
              const nx = dx / dist;
              const nz = dz / dist;
              outX += nx * overlap;
              outZ += nz * overlap;
              hitNX = nx;
              hitNZ = nz;
            } else {
              // Inside box fallback: push to nearest edge
              const dMinX = Math.abs(outX - box.minX);
              const dMaxX = Math.abs(box.maxX - outX);
              const dMinZ = Math.abs(outZ - box.minZ);
              const dMaxZ = Math.abs(box.maxZ - outZ);
              const m = Math.min(dMinX, dMaxX, dMinZ, dMaxZ);
              if (m === dMinX) { outX = box.minX - radius; hitNX = -1; }
              else if (m === dMaxX) { outX = box.maxX + radius; hitNX = 1; }
              else if (m === dMinZ) { outZ = box.minZ - radius; hitNZ = -1; }
              else { outZ = box.maxZ + radius; hitNZ = 1; }
            }
          }
        }
      }
    }

    return { x: outX, z: outZ, hit, hitNormalX: hitNX, hitNormalZ: hitNZ };
  }

  isPointBlocked(x, z, radius = 1.0) {
    if (this.isWater(x, z)) return true;
    const cx = Math.floor(x / this.cellSize);
    const cz = Math.floor(z / this.cellSize);
    const bucket = this.grid.get(this._cellKey(cx, cz));
    if (!bucket) return false;
    for (let i = 0; i < bucket.length; i++) {
      const b = bucket[i];
      if (x >= b.minX - radius && x <= b.maxX + radius && z >= b.minZ - radius && z <= b.maxZ + radius) {
        return true;
      }
    }
    return false;
  }
}