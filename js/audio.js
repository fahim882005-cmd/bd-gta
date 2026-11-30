/* =========================================================
   BANGLADESHI GTA — Procedural Web Audio API Sound Engine
   Zero external MP3/WAV files; 100% synthesized in real time
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Utils = BDGTA.Utils;

  const AudioEngine = {
    ctx: null,
    enabled: true,
    unlocked: false,
    paused: false,

    // Master & channel gain nodes
    masterGain: null,
    engineGain: null,
    ambienceGain: null,
    sfxGain: null,

    // Continuous engine synthesizer nodes
    engineOsc1: null,
    engineOsc2: null,
    engineFilter: null,
    currentEngineType: null,
    pedalTickTimer: 0,

    // Ambience nodes
    ambienceSource: null,
    ambienceFilter: null,
    distantCueTimer: 3.5,

    // Rate-limit trackers
    lastCollisionTime: 0,
    lastHornTime: 0,

    // Pre-baked white noise buffer (reused for ambience, collisions, scrapes)
    noiseBuffer: null,

    init() {
      // Lazy AudioContext creation happens on first user interaction (unlock)
      // to comply cleanly with browser autoplay policies.
      this.enabled = true;
      this.paused = false;
    },

    unlock() {
      if (this.unlocked && this.ctx) {
        if (this.ctx.state === "suspended" && this.enabled && !this.paused) {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return;
      }

      try {
        this.ctx = new AudioCtx();
        this.unlocked = true;

        // Master output bus
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? 0.55 : 0;
        this.masterGain.connect(this.ctx.destination);

        // Sub-buses
        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0;
        this.engineGain.connect(this.masterGain);

        this.ambienceGain = this.ctx.createGain();
        this.ambienceGain.gain.value = 0.08;
        this.ambienceGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.masterGain);

        this._createNoiseBuffer();
        this._setupEngineNodes();
        this._setupAmbienceNodes();

        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      } catch (_err) {
        this.unlocked = false;
      }
    },

    _createNoiseBuffer() {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown-ish filtered noise for natural traffic rumble
        data[i] = (lastOut + 0.05 * white) / 1.05;
        lastOut = data[i];
        data[i] *= 2.6;
      }
      this.noiseBuffer = buffer;
    },

    _setupEngineNodes() {
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = "lowpass";
      this.engineFilter.frequency.value = 260;
      this.engineFilter.Q.value = 1.8;
      this.engineFilter.connect(this.engineGain);

      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc1.type = "sawtooth";
      this.engineOsc1.frequency.value = 55;

      this.engineOsc2 = this.ctx.createOscillator();
      this.engineOsc2.type = "triangle";
      this.engineOsc2.frequency.value = 110;

      const osc2Gain = this.ctx.createGain();
      osc2Gain.gain.value = 0.45;

      this.engineOsc1.connect(this.engineFilter);
      this.engineOsc2.connect(osc2Gain);
      osc2Gain.connect(this.engineFilter);

      this.engineOsc1.start();
      this.engineOsc2.start();
    },

    _setupAmbienceNodes() {
      if (!this.noiseBuffer) return;

      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      src.connect(filter);
      filter.connect(this.ambienceGain);
      src.start();

      this.ambienceSource = src;
      this.ambienceFilter = filter;
    },

    setEnabled(flag) {
      this.enabled = !!flag;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          this.enabled && !this.paused ? 0.55 : 0,
          now,
          0.06
        );
        if (this.enabled && !this.paused && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      }
      return this.enabled;
    },

    toggle() {
      if (!this.unlocked) {
        this.unlock();
      }
      return this.setEnabled(!this.enabled);
    },

    isEnabled() {
      return this.enabled;
    },

    setPaused(isPaused) {
      this.paused = !!isPaused;
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        this.enabled && !this.paused ? 0.55 : 0,
        now,
        0.08
      );
    },

    // Called every frame during active gameplay
    update(dt, playerVehicle, districtId) {
      if (!this.unlocked || !this.ctx || !this.enabled || this.paused) {
        return;
      }

      const now = this.ctx.currentTime;

      // 1. Dynamic Engine Synthesis
      if (!playerVehicle) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
        this.currentEngineType = null;
      } else {
        const spec = playerVehicle.spec;
        const speedAbs = Math.abs(playerVehicle.speed);
        const speedRatio = Utils.clamp(speedAbs / Math.max(1, spec.maxSpeed), 0, 1.2);
        const type = spec.audioType;

        if (type === "pedal") {
          // Rickshaws & bicycles: silent motor, gentle mechanical chain clicks while pedaling
          this.engineGain.gain.setTargetAtTime(0, now, 0.06);
          if (speedAbs > 18) {
            this.pedalTickTimer -= dt * (1 + speedRatio * 2.4);
            if (this.pedalTickTimer <= 0) {
              this.pedalTickTimer = 0.24;
              this._playPedalClick(speedRatio);
            }
          }
        } else {
          this._configureEngineTimbre(type);

          let baseFreq = 50;
          let maxFreq = 165;
          let filterBase = 220;
          let filterMax = 880;
          let targetVol = 0.14;

          if (type === "cng") {
            // Iconic buzzing 3-wheeler CNG sound
            baseFreq = 68;
            maxFreq = 210;
            filterBase = 360;
            filterMax = 1400;
            targetVol = 0.13 + speedRatio * 0.08;
          } else if (type === "heavy_diesel") {
            // Deep rumbling Dhaka bus / truck engine
            baseFreq = 34;
            maxFreq = 108;
            filterBase = 160;
            filterMax = 560;
            targetVol = 0.18 + speedRatio * 0.1;
          } else if (type === "moto") {
            // Agile motorcycle rev
            baseFreq = 78;
            maxFreq = 260;
            filterBase = 420;
            filterMax = 1750;
            targetVol = 0.12 + speedRatio * 0.09;
          } else if (type === "small_engine") {
            // Laguna / Tempo chug
            baseFreq = 54;
            maxFreq = 172;
            filterBase = 260;
            filterMax = 960;
            targetVol = 0.15 + speedRatio * 0.08;
          } else {
            // Smooth private sedan
            baseFreq = 46;
            maxFreq = 158;
            filterBase = 210;
            filterMax = 780;
            targetVol = 0.12 + speedRatio * 0.07;
          }

          const freq = Utils.lerp(baseFreq, maxFreq, speedRatio);
          const harmonicRatio = type === "cng" ? 1.5 : type === "heavy_diesel" ? 2.0 : 1.98;
          const filterFreq = Utils.lerp(filterBase, filterMax, speedRatio);

          this.engineOsc1.frequency.setTargetAtTime(freq, now, 0.05);
          this.engineOsc2.frequency.setTargetAtTime(freq * harmonicRatio, now, 0.05);
          this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.06);
          this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
        }
      }

      // 2. Dhaka District-Aware Street Ambience
      let targetAmbience = 0.085;
      if (districtId === "ramna_park" || districtId === "dhanmondi") {
        targetAmbience = 0.045;
      } else if (districtId === "gulistan" || districtId === "karwan_bazar" || districtId === "old_dhaka") {
        targetAmbience = 0.115;
      } else if (districtId === "sadarghat" || districtId === "hatirjheel") {
        targetAmbience = 0.075;
      }
      this.ambienceGain.gain.setTargetAtTime(targetAmbience, now, 0.5);

      // Subtle distant Dhaka street cues (far-off rickshaw bell or traffic honk)
      this.distantCueTimer -= dt;
      if (this.distantCueTimer <= 0) {
        const busyDistrict =
          districtId === "gulistan" ||
          districtId === "old_dhaka" ||
          districtId === "new_market" ||
          districtId === "karwan_bazar";
        this.distantCueTimer = busyDistrict
          ? Utils.randRange(4.5, 8.5)
          : Utils.randRange(8.5, 15.0);
        if (districtId !== "ramna_park") {
          this._playDistantUrbanCue(districtId);
        }
      }
    },

    _configureEngineTimbre(type) {
      if (this.currentEngineType === type) return;
      this.currentEngineType = type;

      if (type === "cng") {
        this.engineOsc1.type = "sawtooth";
        this.engineOsc2.type = "square";
      } else if (type === "heavy_diesel") {
        this.engineOsc1.type = "sawtooth";
        this.engineOsc2.type = "sawtooth";
      } else if (type === "moto") {
        this.engineOsc1.type = "sawtooth";
        this.engineOsc2.type = "triangle";
      } else {
        this.engineOsc1.type = "triangle";
        this.engineOsc2.type = "sawtooth";
      }
    },

    _playPedalClick(speedRatio) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620 + speedRatio * 240, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.025);

      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.035);
    },

    _playDistantUrbanCue(districtId) {
      if (!this.ctx || !this.enabled || this.paused) return;
      const now = this.ctx.currentTime;
      const roll = Math.random();

      if (districtId === "sadarghat" && roll < 0.45) {
        // Distant Buriganga launch foghorn
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(125, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 1.2);
      } else if (roll < 0.5) {
        // Faint distant rickshaw bell
        this._playBellTone(now, 0.022);
      } else {
        // Faint distant traffic honk
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(roll > 0.78 ? 220 : 410, now);
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 650;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.025, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.26);
      }
    },

    _playBellTone(startTime, volume) {
      const freqs = [1680, 2520];
      for (let i = 0; i < freqs.length; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freqs[i], startTime);
        gain.gain.setValueAtTime(volume / (i + 1), startTime);
        gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(startTime);
        osc.stop(startTime + 0.24);
      }
    },

    // Vehicle-specific Horn & Bell Trigger
    playHorn(hornType) {
      if (!this.unlocked || !this.ctx || !this.enabled || this.paused) return;
      const now = this.ctx.currentTime;
      if (now - this.lastHornTime < 0.22) return;
      this.lastHornTime = now;

      if (hornType === "bell") {
        // Iconic Dhaka rickshaw "tring-tring!" double metallic ring
        this._playBellTone(now, 0.24);
        this._playBellTone(now + 0.11, 0.22);
        return;
      }

      if (hornType === "hydraulic") {
        // Deep dual-tone Bangladeshi bus/truck hydraulic air horn
        const freqs = [196, 246.94, 392];
        for (let i = 0; i < freqs.length; i++) {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freqs[i], now);
          filter.type = "lowpass";
          filter.frequency.value = 1050;

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(i === 2 ? 0.08 : 0.14, now + 0.03);
          gain.gain.setValueAtTime(i === 2 ? 0.08 : 0.14, now + 0.34);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.5);
        }
        return;
      }

      if (hornType === "cng") {
        // Sharp single/paired mid-high CNG beep
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "square";
        osc.frequency.setValueAtTime(520, now);
        filter.type = "bandpass";
        filter.frequency.value = 1100;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
        gain.gain.setValueAtTime(0.16, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.27);
        return;
      }

      // Standard Car / Laguna / Motorcycle dual-tone horn
      const carFreqs = [392, 493.88];
      for (let i = 0; i < carFreqs.length; i++) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(carFreqs[i], now);
        filter.type = "lowpass";
        filter.frequency.value = 1450;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
        gain.gain.setValueAtTime(0.12, now + 0.22);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.32);
      }
    },

    // Collision thud + scrape scaled by impact intensity (0..1)
    playCollision(intensity) {
      if (!this.unlocked || !this.ctx || !this.enabled || this.paused) return;
      const now = this.ctx.currentTime;
      if (now - this.lastCollisionTime < 0.14) return;
      this.lastCollisionTime = now;

      const power = Utils.clamp(intensity || 0.4, 0.12, 1.0);

      // Low-end impact thud
      const osc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(125 + power * 55, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);

      thudGain.gain.setValueAtTime(0.28 * power, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(thudGain);
      thudGain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.2);

      // Metallic crunch burst using noise buffer
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 950 + power * 600;
        filter.Q.value = 1.2;

        const crunchGain = this.ctx.createGain();
        crunchGain.gain.setValueAtTime(0.22 * power, now);
        crunchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        src.connect(filter);
        filter.connect(crunchGain);
        crunchGain.connect(this.sfxGain);
        src.start(now, Math.random() * 1.2, 0.16);
      }
    },

    playDoorClick() {
      if (!this.unlocked || !this.ctx || !this.enabled || this.paused) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.06);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  };

  BDGTA.Audio = AudioEngine;
})(window.BDGTA);