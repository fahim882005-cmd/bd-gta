import * as THREE from 'three';

/**
 * Dhaka Day & Night Cycle, Dynamic Lighting, Sun/Moon Orbit, Starfield & Night Glow Controller
 */
export class EnvironmentSystem {
  constructor(graphics) {
    this.graphics = graphics;
    this.scene = graphics.scene;

    // 24-hour clock (default 9:30 AM)
    this.timeOfDay = 9.5;
    this.timeScale = 0.045; // 1 full day in ~9 real-time minutes
    this.nightFactor = 0;

    // Hemisphere ambient lighting
    this.hemiLight = new THREE.HemisphereLight(0xd9f0ff, 0x56634f, 0.85);
    this.scene.add(this.hemiLight);

    // Main Sun/Moon directional light (moves with player for crisp shadows across 5.76 km²)
    this.sunLight = new THREE.DirectionalLight(0xfff4dc, 1.35);
    this.sunLight.position.set(120, 180, 90);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 420;
    const d = 135;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;

    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Visible Sun Disc & Moon Disc
    const sunGeo = new THREE.SphereGeometry(16, 12, 12);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffe49a, fog: false });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.scene.add(this.sunMesh);

    const moonGeo = new THREE.SphereGeometry(11, 10, 10);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xdbeeff, fog: false });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.scene.add(this.moonMesh);

    // Night Starfield
    this._createStars();

    // Pre-allocated color objects to avoid GC pauses
    this._cDaySky = new THREE.Color(0x82c4ea);
    this._cSunsetSky = new THREE.Color(0xe88652);
    this._cNightSky = new THREE.Color(0x091324);
    this._cWork = new THREE.Color();
  }

  _createStars() {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.15 + Math.random() * 0.85);
      const r = 460;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeaf4ff,
      size: 2.2,
      transparent: true,
      opacity: 0,
      fog: false
    });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  setTime(hours) {
    this.timeOfDay = ((hours % 24) + 24) % 24;
  }

  advanceTime(hours = 2) {
    this.setTime(this.timeOfDay + hours);
  }

  isNight() {
    return this.timeOfDay >= 19.0 || this.timeOfDay < 5.5;
  }

  getTimeLabel() {
    const h24 = Math.floor(this.timeOfDay);
    const mins = Math.floor((this.timeOfDay - h24) * 60);
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const minStr = mins < 10 ? `0${mins}` : `${mins}`;

    let phase = 'Daytime';
    if (this.timeOfDay >= 5.5 && this.timeOfDay < 11) phase = 'Morning';
    else if (this.timeOfDay >= 11 && this.timeOfDay < 16.5) phase = 'Afternoon';
    else if (this.timeOfDay >= 16.5 && this.timeOfDay < 19.5) phase = 'Evening';
    else phase = 'Night';

    return `${h12}:${minStr} ${period} • ${phase}`;
  }

  update(dt, focusX, focusZ) {
    this.timeOfDay = (this.timeOfDay + dt * this.timeScale) % 24;

    // Sun angle: 6:00 sunrise (0 rad), 12:00 zenith (PI/2), 18:00 sunset (PI)
    const sunAngle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    const sunElev = Math.sin(sunAngle);
    const sunHoriz = Math.cos(sunAngle);

    // Move shadow-casting directional light with player focus
    const dist = 175;
    if (sunElev > -0.05) {
      this.sunLight.position.set(
        focusX + sunHoriz * dist,
        Math.max(24, sunElev * dist),
        focusZ + 70
      );
    } else {
      // Moonlight angle at night
      this.sunLight.position.set(
        focusX - sunHoriz * dist,
        Math.max(35, -sunElev * dist),
        focusZ - 60
      );
    }
    this.sunLight.target.position.set(focusX, 0, focusZ);
    this.sunLight.target.updateMatrixWorld();

    // Update sun/moon sky discs centered on player
    this.sunMesh.position.set(focusX + sunHoriz * 420, sunElev * 420, focusZ + 120);
    this.sunMesh.visible = sunElev > -0.12;

    this.moonMesh.position.set(focusX - sunHoriz * 420, -sunElev * 420, focusZ - 120);
    this.moonMesh.visible = sunElev < 0.12;

    this.stars.position.set(focusX, 0, focusZ);

    // Compute smooth day/sunset/night blend
    const dayAmount = Math.max(0, Math.min(1, (sunElev + 0.1) / 0.55));
    const twilight = Math.max(0, 1 - Math.abs(sunElev - 0.06) / 0.25);
    this.nightFactor = 1 - dayAmount;

    this._cWork.copy(this._cNightSky).lerp(this._cDaySky, dayAmount);
    this._cWork.lerp(this._cSunsetSky, twilight * 0.65);

    this.scene.background.copy(this._cWork);
    if (this.scene.fog) {
      this.scene.fog.color.copy(this._cWork);
    }

    // Light intensities
    this.sunLight.intensity = 0.28 + dayAmount * 1.15;
    if (twilight > 0.3) {
      this.sunLight.color.setHex(0xffb878);
    } else if (dayAmount < 0.2) {
      this.sunLight.color.setHex(0x88a8dc);
    } else {
      this.sunLight.color.setHex(0xfff5e0);
    }

    this.hemiLight.intensity = 0.34 + dayAmount * 0.58;
    this.hemiLight.color.setHex(dayAmount < 0.25 ? 0x3b5075 : 0xdbf0ff);
    this.hemiLight.groundColor.setHex(dayAmount < 0.25 ? 0x162028 : 0x5c6855);

    this.stars.material.opacity = Math.max(0, (this.nightFactor - 0.45) * 1.6);

    // Update building window glow & streetlight bulb glow
    this.graphics.setNightBuildingGlow(this.nightFactor);
  }
}