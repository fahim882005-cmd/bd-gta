import * as THREE from 'three';

/**
 * WebGL Renderer, Camera, Medium-Default Graphics Presets, and Shared Procedural Texture/Material Cache
 * Designed so sector streaming reuses cached GPU resources with zero memory leaks.
 */
export class GraphicsManager {
  constructor(container) {
    this.container = container;
    this.textures = new Map();
    this.materials = new Map();
    this.geometries = new Map();

    // Default to Medium quality as required
    this.quality = 'medium';
    this.shadowQuality = 'medium';
    this.streamRadius = 3; // sectors around player (3 => 7x7 = 1050m span)

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x88c4e8);
    this.scene.fog = new THREE.Fog(0x98cce8, 140, 480);

    this.camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.35,
      580
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  applyGraphicsQuality(preset) {
    this.quality = preset || 'medium';
    if (this.quality === 'low') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
      this.camera.far = 420;
      this.scene.fog.near = 95;
      this.scene.fog.far = 360;
      this.streamRadius = 2;
    } else if (this.quality === 'high') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      this.camera.far = 760;
      this.scene.fog.near = 190;
      this.scene.fog.far = 680;
      this.streamRadius = 4;
    } else {
      // Medium default preset
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      this.camera.far = 580;
      this.scene.fog.near = 140;
      this.scene.fog.far = 490;
      this.streamRadius = 3;
    }
    this.camera.updateProjectionMatrix();
    this.resize();
  }

  applyShadowQuality(level, sunLight) {
    this.shadowQuality = level || 'medium';
    if (this.shadowQuality === 'off') {
      this.renderer.shadowMap.enabled = false;
      if (sunLight) sunLight.castShadow = false;
    } else {
      this.renderer.shadowMap.enabled = true;
      if (sunLight) {
        sunLight.castShadow = true;
        const size = this.shadowQuality === 'low' ? 512 : this.shadowQuality === 'high' ? 2048 : 1024;
        if (sunLight.shadow.mapSize.width !== size) {
          sunLight.shadow.mapSize.width = size;
          sunLight.shadow.mapSize.height = size;
          if (sunLight.shadow.map) {
            sunLight.shadow.map.dispose();
            sunLight.shadow.map = null;
          }
        }
      }
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  getTexture(key, generatorFn) {
    if (this.textures.has(key)) return this.textures.get(key);
    const tex = generatorFn();
    this.textures.set(key, tex);
    return tex;
  }

  getMaterial(key, generatorFn) {
    if (this.materials.has(key)) return this.materials.get(key);
    const mat = generatorFn();
    this.materials.set(key, mat);
    return mat;
  }

  getGeometry(key, generatorFn) {
    if (this.geometries.has(key)) return this.geometries.get(key);
    const geo = generatorFn();
    this.geometries.set(key, geo);
    return geo;
  }

  setNightBuildingGlow(nightFactor) {
    const emissiveStrength = nightFactor * 0.45;
    this.materials.forEach((mat, key) => {
      if (key.startsWith('bldg_mat_') && mat.emissive) {
        mat.emissiveIntensity = emissiveStrength;
      }
      if (key === 'lamp_bulb' && mat.emissive) {
        mat.emissiveIntensity = 0.25 + nightFactor * 1.4;
      }
    });
  }

  createRoadTexture() {
    return this.getTexture('road_asphalt', () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#31353a';
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 1500; i++) {
        const v = 40 + Math.floor(Math.random() * 24);
        ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }

      // Outer white borders
      ctx.fillStyle = '#d8dce0';
      ctx.fillRect(8, 0, 5, 256);
      ctx.fillRect(243, 0, 5, 256);

      // Center yellow double divider
      ctx.fillStyle = '#e8b93c';
      ctx.fillRect(122, 0, 4, 256);
      ctx.fillRect(130, 0, 4, 256);

      // Dashed lane markings
      ctx.fillStyle = '#e1e5ea';
      for (let y = 10; y < 256; y += 42) {
        ctx.fillRect(66, y, 4, 22);
        ctx.fillRect(186, y, 4, 22);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  createSidewalkTexture() {
    return this.getTexture('dhaka_sidewalk', () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#8b8e91';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = '#6f7377';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 128; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 128);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(128, i);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  createBuildingMaterial(styleKey, baseColor, windowColor, accentColor, isGlass = false) {
    return this.getMaterial(`bldg_mat_${styleKey}`, () => {
      const tex = this.getTexture(`bldg_tex_${styleKey}`, () => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');

        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 256);

        // Floor slabs / trim
        ctx.fillStyle = accentColor;
        for (let y = 0; y < 256; y += 32) {
          ctx.fillRect(0, y, 256, isGlass ? 6 : 4);
        }

        // Windows & Dhaka grills/balconies
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 4; col++) {
            const x = 12 + col * 60;
            const y = 8 + row * 32;
            const w = isGlass ? 46 : 38;
            const h = isGlass ? 20 : 17;
            ctx.fillStyle = windowColor;
            ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x, y, w, h);
          }
        }

        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      });

      const emissiveTex = this.getTexture(`bldg_em_${styleKey}`, () => {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 128, 128);
        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 4; col++) {
            if ((row * 7 + col * 13) % 3 !== 0) {
              ctx.fillStyle = (row + col) % 2 === 0 ? '#ffd88a' : '#bfe8ff';
              ctx.fillRect(7 + col * 30, 5 + row * 16, 18, 8);
            }
          }
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      });

      return new THREE.MeshLambertMaterial({
        map: tex,
        emissive: new THREE.Color(0xffe0a0),
        emissiveMap: emissiveTex,
        emissiveIntensity: 0.0
      });
    });
  }

  createSignTexture(titleBn, subtitleEn, bgColor = '#0b5d44', textColor = '#ffffff') {
    const key = `sign_${titleBn}_${subtitleEn}_${bgColor}`;
    return this.getTexture(key, () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 160;
      const ctx = c.getContext('2d');

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 512, 160);

      ctx.strokeStyle = '#f5b942';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 148);

      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 44px "Noto Sans Bengali", "Segoe UI", sans-serif';
      ctx.fillText(titleBn, 256, 60);

      if (subtitleEn) {
        ctx.fillStyle = '#fae7b6';
        ctx.font = 'bold 23px "Segoe UI", sans-serif';
        ctx.fillText(subtitleEn, 256, 118);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  createWaterTexture() {
    return this.getTexture('buriganga_water', () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1b5a64';
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(130,210,224,0.18)' : 'rgba(12,42,48,0.24)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 20 + Math.random() * 36, 3);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(32, 6);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }

  createGrassTexture() {
    return this.getTexture('dhaka_grass', () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#3b6f38';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#498245' : '#2f5c2d';
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(20, 20);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
  }
}