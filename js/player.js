import * as THREE from 'three';

/**
 * Third-Person Controllable Player Character & Smooth Follow Camera System
 * Supports walking, sprinting, jumping, idle/movement limb animation,
 * collision detection, elevated bridges/flyovers, and seamless vehicle entry/exit.
 */
export class Player {
  constructor(graphics, physics) {
    this.graphics = graphics;
    this.physics = physics;
    this.scene = graphics.scene;

    this.x = -35;
    this.y = 0;
    this.z = 315;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.yaw = 0;

    this.radius = 0.52;
    this.grounded = true;
    this.isMoving = false;
    this.isSprinting = false;

    this.health = 100;
    this.maxHealth = 100;

    this.inVehicle = false;
    this.currentVehicle = null;

    // Camera settings (3 distance presets cycled via [C])
    this.cameraMode = 1; // 0: Close, 1: Standard, 2: Wide
    this.camPos = new THREE.Vector3(this.x, 4, this.z + 7);
    this.camLook = new THREE.Vector3(this.x, 1.5, this.z);
    this._targetCamPos = new THREE.Vector3();
    this._targetLook = new THREE.Vector3();

    this._animTime = 0;
    this._buildCharacterMesh();
  }

  _buildCharacterMesh() {
    this.mesh = new THREE.Group();

    const skinMat = new THREE.MeshLambertMaterial({ color: 0xc68e68 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
    const shirtMat = new THREE.MeshLambertMaterial({ color: 0x0f766e }); // Teal Bangladeshi Panjabi/Shirt
    const pantsMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const backpackMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });

    // Torso
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.3), shirtMat);
    this.torso.position.y = 1.18;
    this.torso.castShadow = true;
    this.mesh.add(this.torso);

    // Backpack accent
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.48, 0.18), backpackMat);
    pack.position.set(0, 1.2, -0.22);
    this.mesh.add(pack);

    // Head & Hair
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.68, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
    head.castShadow = true;
    this.headGroup.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.35), hairMat);
    hair.position.set(0, 0.15, -0.02);
    this.headGroup.add(hair);
    this.mesh.add(this.headGroup);

    // Articulated Arms
    const armGeo = new THREE.BoxGeometry(0.16, 0.62, 0.16);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.37, 1.48, 0);
    const laMesh = new THREE.Mesh(armGeo, shirtMat);
    laMesh.position.y = -0.26;
    this.leftArm.add(laMesh);
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.37, 1.48, 0);
    const raMesh = new THREE.Mesh(armGeo, shirtMat);
    raMesh.position.y = -0.26;
    this.rightArm.add(raMesh);
    this.mesh.add(this.rightArm);

    // Articulated Legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.76, 0.22);
    const shoeGeo = new THREE.BoxGeometry(0.21, 0.12, 0.3);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.15, 0.82, 0);
    const llMesh = new THREE.Mesh(legGeo, pantsMat);
    llMesh.position.y = -0.36;
    const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
    lShoe.position.set(0, -0.76, 0.04);
    this.leftLeg.add(llMesh, lShoe);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.15, 0.82, 0);
    const rlMesh = new THREE.Mesh(legGeo, pantsMat);
    rlMesh.position.y = -0.36;
    const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rShoe.position.set(0, -0.76, 0.04);
    this.rightLeg.add(rlMesh, rShoe);
    this.mesh.add(this.rightLeg);

    this.mesh.position.set(this.x, this.y, this.z);
    this.scene.add(this.mesh);
  }

  setPosition(x, y, z, yaw = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.yaw = yaw;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.mesh.position.set(x, y, z);
    this.mesh.rotation.y = yaw;
  }

  cycleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    return this.cameraMode;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, Math.round(this.health + amount));
  }

  damage(amount) {
    this.health = Math.max(0, Math.round(this.health - amount));
  }

  enterVehicle(vehicle) {
    if (!vehicle) return;
    this.inVehicle = true;
    this.currentVehicle = vehicle;
    vehicle.isPlayerControlled = true;
    this.mesh.visible = false;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
  }

  exitVehicle() {
    if (!this.inVehicle || !this.currentVehicle) return null;
    const v = this.currentVehicle;
    v.isPlayerControlled = false;
    v.speed *= 0.25;

    // Place player safely to the left side of the vehicle
    const sideAngle = v.yaw + Math.PI / 2;
    const exitDist = v.spec.width * 0.5 + 1.25;
    let ex = v.x + Math.sin(sideAngle) * exitDist;
    let ez = v.z + Math.cos(sideAngle) * exitDist;

    if (this.physics.isPointBlocked(ex, ez, 0.7)) {
      ex = v.x - Math.sin(sideAngle) * exitDist;
      ez = v.z - Math.cos(sideAngle) * exitDist;
    }

    const res = this.physics.resolveCircleCollision(ex, ez, this.radius, v.y);
    this.x = res.x;
    this.z = res.z;
    this.y = this.physics.getGroundHeight(this.x, this.z, v.y);
    this.yaw = v.yaw;

    this.inVehicle = false;
    this.currentVehicle = null;
    this.mesh.visible = true;
    this.mesh.position.set(this.x, this.y, this.z);
    return v;
  }

  update(dt, controls, audio, allVehicles) {
    const input = controls.getMoveInput();

    if (this.inVehicle && this.currentVehicle) {
      this.currentVehicle.updatePlayerControl(dt, input, this.physics, audio, allVehicles);
      this.x = this.currentVehicle.x;
      this.y = this.currentVehicle.y;
      this.z = this.currentVehicle.z;
      this.yaw = this.currentVehicle.yaw;
      this.isMoving = Math.abs(this.currentVehicle.speed) > 0.4;
      this.grounded = true;
      this._updateCamera(dt, controls);
      return;
    }

    // On-foot movement aligned with camera yaw
    const camForwardX = -Math.sin(controls.yaw);
    const camForwardZ = -Math.cos(controls.yaw);
    const camRightX = Math.cos(controls.yaw);
    const camRightZ = -Math.sin(controls.yaw);

    let moveX = camForwardX * input.forward + camRightX * input.right;
    let moveZ = camForwardZ * input.forward + camRightZ * input.right;
    const moveMag = Math.hypot(moveX, moveZ);

    this.isMoving = moveMag > 0.05;
    this.isSprinting = this.isMoving && input.sprint;

    const maxSpeed = this.isSprinting ? 10.6 : 5.6;
    const accel = this.grounded ? 34.0 : 12.0;

    if (this.isMoving) {
      moveX /= moveMag;
      moveZ /= moveMag;
      this.vx += (moveX * maxSpeed - this.vx) * Math.min(1, accel * dt);
      this.vz += (moveZ * maxSpeed - this.vz) * Math.min(1, accel * dt);

      // Smoothly rotate character toward direction of travel
      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 12);
    } else {
      const decel = this.grounded ? 16.0 : 3.0;
      this.vx -= this.vx * Math.min(1, decel * dt);
      this.vz -= this.vz * Math.min(1, decel * dt);
    }

    // Jump & Gravity
    if (input.jump && this.grounded) {
      this.vy = 8.4;
      this.grounded = false;
      if (audio) audio.playJump();
    }
    this.vy -= 22.0 * dt;

    let nextX = this.x + this.vx * dt;
    let nextZ = this.z + this.vz * dt;
    let nextY = this.y + this.vy * dt;

    // Resolve static world & water collisions
    const res = this.physics.resolveCircleCollision(nextX, nextZ, this.radius, this.y);
    nextX = res.x;
    nextZ = res.z;

    // Resolve collisions against nearby vehicles
    if (allVehicles) {
      for (let i = 0; i < allVehicles.length; i++) {
        const v = allVehicles[i];
        if (!v || !v.mesh.visible) continue;
        const dx = nextX - v.x;
        const dz = nextZ - v.z;
        const minDist = this.radius + v.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq > 0.0001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const overlap = minDist - dist;
          nextX += (dx / dist) * overlap;
          nextZ += (dz / dist) * overlap;
        }
      }
    }

    // Ground detection (including elevated bridges & flyovers)
    const groundY = this.physics.getGroundHeight(nextX, nextZ, this.y);
    if (nextY <= groundY) {
      nextY = groundY;
      this.vy = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    this.x = nextX;
    this.y = nextY;
    this.z = nextZ;

    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.y = this.yaw;

    this._animateCharacter(dt);
    this._updateCamera(dt, controls);
  }

  _animateCharacter(dt) {
    const horizSpeed = Math.hypot(this.vx, this.vz);
    if (!this.grounded) {
      // Jump posture
      this.leftLeg.rotation.x = -0.45;
      this.rightLeg.rotation.x = 0.35;
      this.leftArm.rotation.x = -0.8;
      this.rightArm.rotation.x = -0.8;
      return;
    }

    if (horizSpeed > 0.35) {
      const rate = this.isSprinting ? 13.5 : 8.5;
      const amp = this.isSprinting ? 0.85 : 0.52;
      this._animTime += dt * rate;
      const swing = Math.sin(this._animTime) * amp;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.85;
      this.rightArm.rotation.x = swing * 0.85;
      this.torso.position.y = 1.18 + Math.abs(Math.cos(this._animTime)) * 0.05;
    } else {
      // Relaxed idle breathing
      this._animTime += dt * 2.2;
      const breath = Math.sin(this._animTime) * 0.03;
      this.leftLeg.rotation.x *= 0.82;
      this.rightLeg.rotation.x *= 0.82;
      this.leftArm.rotation.x = breath;
      this.rightArm.rotation.x = -breath;
      this.torso.position.y = 1.18 + breath * 0.4;
    }
  }

  _updateCamera(dt, controls) {
    const camera = this.graphics.camera;
    const distTableFoot = [4.6, 6.8, 9.8];
    const distTableCar = [7.5, 10.5, 14.8];

    let camDist = this.inVehicle ? distTableCar[this.cameraMode] : distTableFoot[this.cameraMode];
    let targetHeight = this.inVehicle ? 2.1 : 1.65;

    if (this.inVehicle && this.currentVehicle) {
      // Add extra clearance for tall buses and container trucks
      const vehH = this.currentVehicle.spec.height;
      const vehL = this.currentVehicle.spec.length;
      camDist += Math.max(0, (vehL - 4.5) * 0.65);
      targetHeight = Math.max(2.0, vehH * 0.72);
    }

    const horizDist = camDist * Math.cos(controls.pitch);
    const vertOffset = camDist * Math.sin(controls.pitch);

    const desiredX = this.x + Math.sin(controls.yaw) * horizDist;
    const desiredZ = this.z + Math.cos(controls.yaw) * horizDist;
    const groundAtCam = this.physics.getGroundHeight(desiredX, desiredZ, this.y);
    const desiredY = Math.max(groundAtCam + 1.1, this.y + targetHeight + vertOffset);

    this._targetCamPos.set(desiredX, desiredY, desiredZ);
    this._targetLook.set(this.x, this.y + targetHeight * 0.88, this.z);

    const smooth = Math.min(1, dt * 11);
    this.camPos.lerp(this._targetCamPos, smooth);
    this.camLook.lerp(this._targetLook, smooth);

    camera.position.copy(this.camPos);
    camera.lookAt(this.camLook);
  }
}