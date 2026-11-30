/**
 * Procedural Web Audio API Sound Engine for Dhaka
 * Synthesizes traffic hum, Buriganga water ambience, bazaar crowd noise,
 * vehicle engines, rickshaw bells, horns, sirens, footsteps, camera shutters, and mission cues.
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.initialized = false;
    this.volume = 0.6;
    this.muted = false;

    this.trafficGain = null;
    this.riverGain = null;
    this.marketGain = null;
    this.engineOsc = null;
    this.engineOsc2 = null;
    this.engineGain = null;

    this._footstepTimer = 0;
    this._ambientCueTimer = 6;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this._createAmbienceLayers();
      this._createEngineSynth();
      this.initialized = true;
    } catch (_) {
      this.initialized = false;
    }
  }

  _createNoiseBuffer(seconds = 3) {
    const sr = this.ctx.sampleRate;
    const len = sr * seconds;
    const buffer = this.ctx.createBuffer(1, len, sr);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.04 * white) / 1.04;
      last = data[i];
      data[i] *= 2.4;
    }
    return buffer;
  }

  _createAmbienceLayers() {
    const noiseBuf = this._createNoiseBuffer(3);

    // City Traffic Bed
    const tSrc = this.ctx.createBufferSource();
    tSrc.buffer = noiseBuf;
    tSrc.loop = true;
    const tFilter = this.ctx.createBiquadFilter();
    tFilter.type = 'lowpass';
    tFilter.frequency.value = 235;
    this.trafficGain = this.ctx.createGain();
    this.trafficGain.gain.value = 0.08;
    tSrc.connect(tFilter);
    tFilter.connect(this.trafficGain);
    this.trafficGain.connect(this.masterGain);
    tSrc.start();

    // Buriganga / Hatirjheel Water Layer
    const rSrc = this.ctx.createBufferSource();
    rSrc.buffer = noiseBuf;
    rSrc.loop = true;
    const rFilter = this.ctx.createBiquadFilter();
    rFilter.type = 'bandpass';
    rFilter.frequency.value = 430;
    rFilter.Q.value = 0.9;
    this.riverGain = this.ctx.createGain();
    this.riverGain.gain.value = 0;
    rSrc.connect(rFilter);
    rFilter.connect(this.riverGain);
    this.riverGain.connect(this.masterGain);
    rSrc.start();

    // Market Crowd Bustle Layer
    const mSrc = this.ctx.createBufferSource();
    mSrc.buffer = noiseBuf;
    mSrc.loop = true;
    const mFilter = this.ctx.createBiquadFilter();
    mFilter.type = 'bandpass';
    mFilter.frequency.value = 960;
    mFilter.Q.value = 1.5;
    this.marketGain = this.ctx.createGain();
    this.marketGain.gain.value = 0;
    mSrc.connect(mFilter);
    mFilter.connect(this.marketGain);
    this.marketGain.connect(this.masterGain);
    mSrc.start();
  }

  _createEngineSynth() {
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 58;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'triangle';
    this.engineOsc2.frequency.value = 116;

    this.engineOsc.connect(filter);
    this.engineOsc2.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc.start();
    this.engineOsc2.start();
  }

  setVolume(normVolume) {
    this.volume = Math.max(0, Math.min(1, Number(normVolume)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  update(dt, state) {
    if (!this.initialized || !this.ctx) return;

    const now = this.ctx.currentTime;
    if (state.paused || this.volume <= 0.001) {
      this.trafficGain.gain.setTargetAtTime(0, now, 0.1);
      this.riverGain.gain.setTargetAtTime(0, now, 0.1);
      this.marketGain.gain.setTargetAtTime(0, now, 0.1);
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    this.trafficGain.gain.setTargetAtTime(state.nearRiver ? 0.045 : 0.09, now, 0.25);
    this.riverGain.gain.setTargetAtTime(state.nearRiver ? 0.13 : 0.0, now, 0.25);
    this.marketGain.gain.setTargetAtTime(state.nearMarket ? 0.075 : 0.015, now, 0.25);

    this._ambientCueTimer -= dt;
    if (this._ambientCueTimer <= 0) {
      this._ambientCueTimer = 7 + Math.random() * 11;
      if (Math.random() < 0.45) {
        this._playDistantBell();
      } else {
        this._playDistantHorn();
      }
    }

    if (state.inVehicle) {
      const absSpeed = Math.abs(state.speed || 0);
      const vt = state.vehicleType || 'sedan';
      const cat = state.vehicleCategory || 'Modern';
      let baseF = 54;
      let maxF = 185;
      let gainT = 0.09;

      if (vt === 'cycle_rickshaw' || vt === 'bicycle') {
        baseF = 34;
        maxF = 62;
        gainT = absSpeed > 0.4 ? 0.02 : 0;
        this.engineOsc.type = 'triangle';
      } else if (vt === 'cng') {
        baseF = 76;
        maxF = 225;
        gainT = 0.088;
        this.engineOsc.type = 'sawtooth';
      } else if (vt === 'electric_car' || vt === 'tesla_ev' || vt === 'easy_bike') {
        baseF = 115;
        maxF = 370;
        gainT = 0.032 + Math.min(0.025, absSpeed * 0.0008);
        this.engineOsc.type = 'sine';
      } else if (cat === 'Bus' || cat === 'Heavy') {
        baseF = 38;
        maxF = 118;
        gainT = 0.105;
        this.engineOsc.type = 'sawtooth';
      } else if (cat === 'Sports' || cat === 'Motorcycle') {
        baseF = 68;
        maxF = 275;
        gainT = 0.098;
        this.engineOsc.type = 'sawtooth';
      } else {
        this.engineOsc.type = 'sawtooth';
      }

      const ratio = Math.min(1, absSpeed / 40);
      const freq = baseF + (maxF - baseF) * ratio;
      this.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
      this.engineOsc2.frequency.setTargetAtTime(freq * 1.98, now, 0.06);
      this.engineGain.gain.setTargetAtTime(gainT, now, 0.08);
    } else {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);

      if (state.playerMoving && state.playerGrounded) {
        const interval = state.playerRunning ? 0.3 : 0.47;
        this._footstepTimer -= dt;
        if (this._footstepTimer <= 0) {
          this._footstepTimer = interval;
          this.playFootstep(state.playerRunning);
        }
      } else {
        this._footstepTimer = 0.08;
      }
    }
  }

  playFootstep(running = false) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(running ? 132 : 104, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.06);
    gain.gain.setValueAtTime(running ? 0.085 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playJump() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playBell() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.13].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2150, now + offset);
      osc.frequency.exponentialRampToValueAtTime(1900, now + offset + 0.14);
      gain.gain.setValueAtTime(0.13, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    });
  }

  playHorn(vehicleType = 'sedan') {
    if (!this.initialized || !this.ctx) return;
    if (vehicleType === 'cycle_rickshaw' || vehicleType === 'motor_rickshaw' || vehicleType === 'bicycle') {
      this.playBell();
      return;
    }

    const now = this.ctx.currentTime;
    if (vehicleType === 'ambulance' || vehicleType === 'police_car' || vehicleType === 'police_moto' || vehicleType === 'fire_truck') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(610, now);
      osc.frequency.linearRampToValueAtTime(940, now + 0.22);
      osc.frequency.linearRampToValueAtTime(610, now + 0.44);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.47);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.49);
      return;
    }

    const isHeavy = vehicleType.includes('bus') || vehicleType.includes('truck') || vehicleType.includes('coach');
    const freqs = isHeavy ? [182, 228] : [370, 466];
    freqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1250;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.setValueAtTime(0.075, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.34);
    });
  }

  playCollision(intensity = 0.5) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.18);
    gain.gain.setValueAtTime(Math.min(0.24, 0.08 + intensity * 0.14), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playCheckpoint() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1110, now + 0.12);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playShutter() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playCash() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1175].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.11, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.2);
    });
  }

  playMissionComplete() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  playMissionFail() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [330, 277, 220];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  playClick() {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  _playDistantHorn() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280 + Math.random() * 150, now);
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  _playDistantBell() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2050, now);
    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }
}