/* =========================================================
   BANGLADESHI GTA — Real-Progress Loader, State Machine,
   Input Manager, HUD Controller & 60 FPS Game Loop
   ========================================================= */

window.BDGTA = window.BDGTA || {};

(function (BDGTA) {
  "use strict";

  const Config = BDGTA.Config;
  const Utils = BDGTA.Utils;

  const Game = {
    state: "loading", // "loading" | "menu" | "playing" | "paused"
    controlsOpen: false,
    fullMapOpen: false,
    hasStartedOnce: false,

    lastTimestamp: 0,
    lastDistrictId: null,
    toastTimer: 0,

    // Live keyboard state
    input: {
      up: false,
      down: false,
      left: false,
      right: false,
      brake: false,
      sprint: false
    },

    // Cached DOM references
    dom: {},

    async boot() {
      this._cacheDOM();
      this._bindEvents();

      // Prepare Web Audio subsystem (unlocks automatically on first click)
      BDGTA.Audio.init();

      const reportProgress = (percent, statusText) => {
        const clamped = Utils.clamp(Math.round(percent), 0, 100);
        if (this.dom.loadingPercent) {
          this.dom.loadingPercent.textContent = clamped + "%";
        }
        if (this.dom.loadingBarFill) {
          this.dom.loadingBarFill.style.width = clamped + "%";
        }
        if (this.dom.loadingBarTrack) {
          this.dom.loadingBarTrack.setAttribute("aria-valuenow", String(clamped));
        }
        if (this.dom.loadingStatus && statusText) {
          this.dom.loadingStatus.textContent = statusText;
        }
      };

      // Authentic chunked initialization — progress tracks real generation milestones
      reportProgress(0, Config.LOADING_STAGES.ENV);
      await Utils.nextFrame();

      // 1. Generate Dhaka city environment, landmarks, roads, water & buildings (0% -> 70%)
      await BDGTA.World.generate(reportProgress);

      // 2. Bake procedural Bangladeshi vehicle sprites & spawn Dhaka traffic (70% -> 86%)
      await BDGTA.Vehicles.init(reportProgress);

      // 3. Initialize player & Dhaka pedestrians (86% -> 94%)
      await BDGTA.Entities.init(reportProgress);
      BDGTA.Entities.setToastCallback((msg) => this.showToast(msg));

      // 4. Initialize Renderer & draw initial Dhaka backdrop frame (94% -> 100%)
      reportProgress(96, Config.LOADING_STAGES.ASSETS);
      await Utils.nextFrame();

      BDGTA.Renderer.init();
      BDGTA.Renderer.updateCamera(0.016, BDGTA.Entities.player, true);
      BDGTA.Renderer.render(0);

      reportProgress(100, Config.LOADING_STAGES.ASSETS);
      await Utils.nextFrame();

      // Transition cleanly to Main Menu
      this._enterMainMenu();

      // Start unified 60 FPS loop
      this.lastTimestamp = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    },

    _cacheDOM() {
      this.dom = {
        loadingScreen: document.getElementById("loadingScreen"),
        loadingPercent: document.getElementById("loadingPercent"),
        loadingBarFill: document.getElementById("loadingBarFill"),
        loadingBarTrack: document.querySelector(".loading-bar-track"),
        loadingStatus: document.getElementById("loadingStatus"),

        mainMenu: document.getElementById("mainMenu"),
        btnPlay: document.getElementById("btnPlay"),
        btnMenuControls: document.getElementById("btnMenuControls"),
        btnMenuAudio: document.getElementById("btnMenuAudio"),

        hud: document.getElementById("hud"),
        hudDistrictName: document.getElementById("hudDistrictName"),
        hudDistrictSub: document.getElementById("hudDistrictSub"),
        hudVehicleName: document.getElementById("hudVehicleName"),
        hudSpeedValue: document.getElementById("hudSpeedValue"),
        hudQuickHint: document.getElementById("hudQuickHint"),
        hudPrompt: document.getElementById("hudPrompt"),
        hudToast: document.getElementById("hudToast"),
        btnHudAudio: document.getElementById("btnHudAudio"),
        btnHudMap: document.getElementById("btnHudMap"),
        btnHudPause: document.getElementById("btnHudPause"),

        pauseMenu: document.getElementById("pauseMenu"),
        btnResume: document.getElementById("btnResume"),
        btnPauseControls: document.getElementById("btnPauseControls"),
        btnPauseAudio: document.getElementById("btnPauseAudio"),
        btnMainMenu: document.getElementById("btnMainMenu"),

        controlsModal: document.getElementById("controlsModal"),
        btnCloseControls: document.getElementById("btnCloseControls"),
        btnCloseControlsBottom: document.getElementById("btnCloseControlsBottom"),

        fullMapOverlay: document.getElementById("fullMapOverlay"),
        btnCloseFullMap: document.getElementById("btnCloseFullMap")
      };
    },

    _bindEvents() {
      // Main Menu Buttons
      this.dom.btnPlay.addEventListener("click", () => {
        BDGTA.Audio.unlock();
        this._startPlaying();
      });

      this.dom.btnMenuControls.addEventListener("click", () => {
        BDGTA.Audio.unlock();
        this._setControlsModal(true);
      });

      this.dom.btnMenuAudio.addEventListener("click", () => {
        this._toggleAudio();
      });

      // HUD Buttons
      this.dom.btnHudAudio.addEventListener("click", () => {
        this._toggleAudio();
      });

      this.dom.btnHudMap.addEventListener("click", () => {
        if (this.state === "playing") {
          this._toggleFullMap();
        }
      });

      this.dom.btnHudPause.addEventListener("click", () => {
        if (this.state === "playing") {
          this._setPaused(true);
        }
      });

      // Pause Menu Buttons
      this.dom.btnResume.addEventListener("click", () => {
        this._setPaused(false);
      });

      this.dom.btnPauseControls.addEventListener("click", () => {
        this._setControlsModal(true);
      });

      this.dom.btnPauseAudio.addEventListener("click", () => {
        this._toggleAudio();
      });

      this.dom.btnMainMenu.addEventListener("click", () => {
        this._returnToMainMenu();
      });

      // Controls Modal Buttons
      this.dom.btnCloseControls.addEventListener("click", () => this._setControlsModal(false));
      this.dom.btnCloseControlsBottom.addEventListener("click", () => this._setControlsModal(false));

      // Full Map Close Button
      this.dom.btnCloseFullMap.addEventListener("click", () => this._setFullMap(false));

      // Keyboard Events
      window.addEventListener("keydown", (e) => this._onKeyDown(e));
      window.addEventListener("keyup", (e) => this._onKeyUp(e));
      window.addEventListener("blur", () => this._clearInputs());
    },

    _enterMainMenu() {
      this.state = "menu";
      this.dom.loadingScreen.classList.add("hidden");
      this.dom.mainMenu.classList.remove("hidden");
      this.dom.hud.classList.add("hidden");
      this.dom.pauseMenu.classList.add("hidden");
      this._syncAudioButtons();
    },

    _startPlaying() {
      this.state = "playing";
      this.controlsOpen = false;
      this.fullMapOpen = false;

      this.dom.mainMenu.classList.add("hidden");
      this.dom.pauseMenu.classList.add("hidden");
      this.dom.controlsModal.classList.add("hidden");
      this.dom.fullMapOverlay.classList.add("hidden");
      this.dom.hud.classList.remove("hidden");

      BDGTA.Audio.setPaused(false);
      this._syncAudioButtons();

      if (!this.hasStartedOnce) {
        this.hasStartedOnce = true;
        this.showToast("Welcome to Dhaka! Walk up to any vehicle and press E or F.");
      }
    },

    _setPaused(paused) {
      if (this.state !== "playing" && this.state !== "paused") return;

      if (paused) {
        this.state = "paused";
        this._clearInputs();
        this._setFullMap(false);
        this.dom.pauseMenu.classList.remove("hidden");
        BDGTA.Audio.setPaused(true);
      } else {
        this.state = "playing";
        this.controlsOpen = false;
        this.dom.controlsModal.classList.add("hidden");
        this.dom.pauseMenu.classList.add("hidden");
        BDGTA.Audio.setPaused(false);
      }
    },

    _returnToMainMenu() {
      this.state = "menu";
      this._clearInputs();
      this.controlsOpen = false;
      this.fullMapOpen = false;

      this.dom.pauseMenu.classList.add("hidden");
      this.dom.controlsModal.classList.add("hidden");
      this.dom.fullMapOverlay.classList.add("hidden");
      this.dom.hud.classList.add("hidden");
      this.dom.mainMenu.classList.remove("hidden");
      this.dom.btnPlay.textContent = "Resume Dhaka";

      BDGTA.Audio.setPaused(true);
    },

    _setControlsModal(open) {
      this.controlsOpen = !!open;
      if (this.controlsOpen) {
        this.dom.controlsModal.classList.remove("hidden");
      } else {
        this.dom.controlsModal.classList.add("hidden");
      }
    },

    _setFullMap(open) {
      this.fullMapOpen = !!open;
      if (this.fullMapOpen) {
        this._clearInputs();
        this.dom.fullMapOverlay.classList.remove("hidden");
        BDGTA.Renderer.renderFullMap(BDGTA.Entities.player);
      } else {
        this.dom.fullMapOverlay.classList.add("hidden");
      }
    },

    _toggleFullMap() {
      if (this.controlsOpen) return;
      this._setFullMap(!this.fullMapOpen);
    },

    _toggleAudio() {
      const enabled = BDGTA.Audio.toggle();
      this._syncAudioButtons();
      if (this.state === "playing") {
        this.showToast(enabled ? "Audio: ON" : "Audio: OFF");
      }
    },

    _syncAudioButtons() {
      const label = BDGTA.Audio.isEnabled() ? "Audio: ON" : "Audio: OFF";
      if (this.dom.btnMenuAudio) this.dom.btnMenuAudio.textContent = label;
      if (this.dom.btnPauseAudio) this.dom.btnPauseAudio.textContent = label;
      if (this.dom.btnHudAudio) this.dom.btnHudAudio.textContent = label;
    },

    showToast(message) {
      if (!this.dom.hudToast) return;
      this.dom.hudToast.textContent = message;
      this.dom.hudToast.classList.remove("hidden");
      this.toastTimer = 2.8;
    },

    _clearInputs() {
      this.input.up = false;
      this.input.down = false;
      this.input.left = false;
      this.input.right = false;
      this.input.brake = false;
      this.input.sprint = false;
    },

    _onKeyDown(e) {
      const code = e.code;

      // Prevent browser scrolling when pressing game navigation keys
      if (
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "Space"
      ) {
        e.preventDefault();
      }

      if (this.state === "loading") return;

      // Pause / Escape handling (always active to close modals or toggle pause)
      if (Config.KEYS.PAUSE.indexOf(code) !== -1 && !e.repeat) {
        if (this.controlsOpen) {
          this._setControlsModal(false);
          return;
        }
        if (this.fullMapOpen) {
          this._setFullMap(false);
          return;
        }
        if (this.state === "playing") {
          this._setPaused(true);
        } else if (this.state === "paused") {
          this._setPaused(false);
        }
        return;
      }

      // Full Map toggle (M)
      if (Config.KEYS.MAP.indexOf(code) !== -1 && !e.repeat) {
        if (this.state === "playing") {
          this._toggleFullMap();
        }
        return;
      }

      if (this.state !== "playing" || this.fullMapOpen || this.controlsOpen) {
        return;
      }

      // Movement & driving keys
      if (Config.KEYS.UP.indexOf(code) !== -1) this.input.up = true;
      if (Config.KEYS.DOWN.indexOf(code) !== -1) this.input.down = true;
      if (Config.KEYS.LEFT.indexOf(code) !== -1) this.input.left = true;
      if (Config.KEYS.RIGHT.indexOf(code) !== -1) this.input.right = true;
      if (Config.KEYS.BRAKE.indexOf(code) !== -1) this.input.brake = true;
      if (code === "ShiftLeft" || code === "ShiftRight") this.input.sprint = true;

      // One-shot gameplay actions
      if (!e.repeat) {
        if (Config.KEYS.INTERACT.indexOf(code) !== -1) {
          BDGTA.Entities.tryInteract();
        } else if (Config.KEYS.HORN.indexOf(code) !== -1) {
          const player = BDGTA.Entities.player;
          if (player && player.vehicle) {
            BDGTA.Vehicles.triggerHorn(player.vehicle);
          }
        }
      }
    },

    _onKeyUp(e) {
      const code = e.code;
      if (Config.KEYS.UP.indexOf(code) !== -1) this.input.up = false;
      if (Config.KEYS.DOWN.indexOf(code) !== -1) this.input.down = false;
      if (Config.KEYS.LEFT.indexOf(code) !== -1) this.input.left = false;
      if (Config.KEYS.RIGHT.indexOf(code) !== -1) this.input.right = false;
      if (Config.KEYS.BRAKE.indexOf(code) !== -1) this.input.brake = false;
      if (code === "ShiftLeft" || code === "ShiftRight") this.input.sprint = false;
    },

    _updateHUD(dt) {
      const player = BDGTA.Entities.player;
      if (!player) return;

      // 1. Current Dhaka District display
      const district = Utils.getDistrictAt(player.x, player.y);
      if (district.id !== this.lastDistrictId) {
        const previousId = this.lastDistrictId;
        this.lastDistrictId = district.id;
        this.dom.hudDistrictName.textContent = district.name;
        this.dom.hudDistrictSub.textContent = district.subtitle;
        if (previousId !== null) {
          this.showToast("Entering " + district.name);
        }
      }

      // 2. Vehicle & Speedometer
      if (player.vehicle) {
        const spec = player.vehicle.spec;
        const kmh = Math.round(Math.hypot(player.vehicle.vx, player.vehicle.vy) * 0.24);
        this.dom.hudVehicleName.textContent = spec.name;
        this.dom.hudSpeedValue.textContent = String(kmh);
        this.dom.hudQuickHint.textContent =
          spec.hornType === "bell"
            ? "Space Brake • H Ring Bell • E/F Exit"
            : "Space Drift/Brake • H Horn • E/F Exit";
        this.dom.hudPrompt.classList.add("hidden");
      } else {
        const walkKmh = Math.round(player.speed * 0.08);
        this.dom.hudVehicleName.textContent = "On Foot";
        this.dom.hudSpeedValue.textContent = String(walkKmh);
        this.dom.hudQuickHint.textContent = "WASD Walk • Shift Sprint • E/F Enter Vehicle";

        if (player.nearestVehicle) {
          this.dom.hudPrompt.textContent =
            "Press E or F to enter " + player.nearestVehicle.spec.name;
          this.dom.hudPrompt.classList.remove("hidden");
        } else {
          this.dom.hudPrompt.classList.add("hidden");
        }
      }

      // 3. Toast auto-hide timer
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.dom.hudToast.classList.add("hidden");
        }
      }
    },

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), Config.MAX_DT);

      if (this.state === "playing" && !this.fullMapOpen) {
        const player = BDGTA.Entities.player;

        BDGTA.World.update(dt);
        BDGTA.Vehicles.update(dt, this.input, player);
        BDGTA.Entities.update(dt, this.input);

        const district = Utils.getDistrictAt(player.x, player.y);
        BDGTA.Audio.update(dt, player.vehicle, district.id);

        BDGTA.Renderer.updateCamera(dt, player, false);
        BDGTA.Renderer.render(dt);
        this._updateHUD(dt);
      } else if (this.state === "menu") {
        // Keep Dhaka living gently behind the Main Menu backdrop
        BDGTA.World.update(dt);
        BDGTA.Vehicles.update(dt, { up: false, down: false, left: false, right: false, brake: false }, null);
        BDGTA.Renderer.updateCamera(dt, BDGTA.Entities.player, false);
        BDGTA.Renderer.render(dt);
      } else if (this.fullMapOpen) {
        BDGTA.Renderer.renderFullMap(BDGTA.Entities.player);
      }

      requestAnimationFrame((ts) => this._loop(ts));
    }
  };

  BDGTA.Game = Game;

  // Boot safely as soon as DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => Game.boot());
  } else {
    Game.boot();
  }
})(window.BDGTA);