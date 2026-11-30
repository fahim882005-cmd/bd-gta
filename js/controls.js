/**
 * Desktop Keyboard & Mouse Controller with Pointer Lock Support
 */
export class Controls {
  constructor(domElement) {
    this.domElement = domElement;
    this.keys = {};
    this.yaw = 0;
    this.pitch = 0.28;
    this.sensitivity = 1.0;
    this.pointerLocked = false;
    this.enabled = false;

    // Action callbacks wired by main.js
    this.onInteract = null;
    this.onPauseToggle = null;
    this.onHorn = null;
    this.onCameraToggle = null;
    this.onMissionsToggle = null;
    this.onMapToggle = null;
    this.onPhotoCapture = null;
    this.onTimeAdvance = null;
    this.onPointerLockChange = null;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;

      if (code === 'Escape') {
        if (this.onPauseToggle) this.onPauseToggle();
        return;
      }

      // Allow toggling Map [M] or Mission Board [J] even when their modal is open
      if (code === 'KeyM' && !e.repeat && this.onMapToggle) {
        this.onMapToggle();
        return;
      }
      if (code === 'KeyJ' && !e.repeat && this.onMissionsToggle) {
        this.onMissionsToggle();
        return;
      }

      if (!this.enabled) return;

      if (code === 'Space' || code.startsWith('Arrow')) {
        e.preventDefault();
      }

      const wasDown = !!this.keys[code];
      this.keys[code] = true;

      if (!wasDown) {
        if (code === 'KeyE' && this.onInteract) this.onInteract();
        if (code === 'KeyH' && this.onHorn) this.onHorn();
        if (code === 'KeyC' && this.onCameraToggle) this.onCameraToggle();
        if (code === 'KeyP' && this.onPhotoCapture) this.onPhotoCapture();
        if (code === 'KeyT' && this.onTimeAdvance) this.onTimeAdvance();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      this.resetKeys();
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.enabled || !this.pointerLocked) return;
      const scale = 0.0022 * this.sensitivity;
      this.yaw -= e.movementX * scale;
      this.pitch += e.movementY * scale;
      this.pitch = Math.max(-0.18, Math.min(1.18, this.pitch));
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.domElement;
      if (this.onPointerLockChange) {
        this.onPointerLockChange(this.pointerLocked);
      }
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (this.enabled && e.button === 0 && !this.pointerLocked) {
        this.lockPointer();
      }
    });
  }

  lockPointer() {
    if (this.domElement && this.domElement.requestPointerLock) {
      try {
        const res = this.domElement.requestPointerLock();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch (_) {
        // Browser rejected pointer lock outside user gesture
      }
    }
  }

  unlockPointer() {
    if (document.pointerLockElement && document.exitPointerLock) {
      try {
        document.exitPointerLock();
      } catch (_) {
        // Ignore unlock error
      }
    }
  }

  setEnabled(flag) {
    this.enabled = !!flag;
    if (!this.enabled) {
      this.resetKeys();
    }
  }

  setSensitivity(value) {
    this.sensitivity = Math.max(0.2, Math.min(3.0, Number(value) || 1.0));
  }

  resetKeys() {
    for (const k in this.keys) {
      this.keys[k] = false;
    }
  }

  isDown(code) {
    return !!this.keys[code];
  }

  getMoveInput() {
    let forward = 0;
    let right = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) forward += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) forward -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) right += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) right -= 1;

    return {
      forward,
      right,
      sprint: !!(this.keys['ShiftLeft'] || this.keys['ShiftRight']),
      jump: !!this.keys['Space'],
      handbrake: !!this.keys['Space']
    };
  }
}