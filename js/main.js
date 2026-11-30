import { SaveManager, DEFAULT_SAVE } from './save.js';
import { Controls } from './controls.js';
import { AudioSystem } from './audio.js';
import { GraphicsManager } from './graphics.js';
import { PhysicsSystem } from './physics.js';
import { EnvironmentSystem } from './environment.js';
import { DhakaWorld } from './world.js';
import { VehicleManager } from './vehicle.js';
import { TrafficSystem } from './traffic.js';
import { Player } from './player.js';
import { NPCManager } from './npc.js';
import { MissionSystem } from './missions.js';
import { MapSystem } from './map.js';
import { HudManager } from './hud.js';

/**
 * BANGLADESH OPEN WORLD — Main Application Bootstrap & Game Loop Orchestrator
 */
class BangladeshOpenWorldGame {
  constructor() {
    this.saveManager = new SaveManager();
    this.hud = new HudManager();
    this.audio = new AudioSystem();

    this.settings = this.saveManager.loadSettings();
    this.hud.syncSettingsUI(this.settings);
    this.hud.setContinueVisible(this.saveManager.hasSave());

    // Core runtime state
    this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'modal'
    this.worldInitialized = false;
    this.cash = DEFAULT_SAVE.cash;
    this.activeShop = null;
    this.lastDrivenVehicle = null;
    this.returnToMenuAfterModal = false;

    // Subsystems (initialized on first Start/Continue for crisp menu load)
    this.graphics = null;
    this.physics = null;
    this.environment = null;
    this.world = null;
    this.vehicleManager = null;
    this.traffic = null;
    this.player = null;
    this.npcManager = null;
    this.missions = null;
    this.mapSystem = null;
    this.controls = null;

    // Timing & FPS smoothing
    this._lastTime = 0;
    this._elapsedSec = 0;
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._currentFps = 60;
    this._hudTick = 0;
    this._autoSaveTick = 0;
    this._allVehiclesScratch = [];

    this._checkDesktopAdvisory();
    this._bindUIEvents();
  }

  _checkDesktopAdvisory() {
    const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer || window.innerWidth < 760) {
      this.hud.showDesktopWarning(true);
    }
    this.hud.btnContinueAnyway.addEventListener('click', () => {
      this.hud.showDesktopWarning(false);
    });
  }

  _bindUIEvents() {
    // Main Menu
    this.hud.btnStartGame.addEventListener('click', () => {
      this.audio.init();
      this.audio.playClick();
      this._launchGame(false);
    });

    this.hud.btnContinueGame.addEventListener('click', () => {
      this.audio.init();
      this.audio.playClick();
      this._launchGame(true);
    });

    this.hud.btnMenuSettings.addEventListener('click', () => {
      this.returnToMenuAfterModal = true;
      this.hud.syncSettingsUI(this.settings);
      this.hud.settingsModal.classList.remove('hidden');
    });

    this.hud.btnMenuControls.addEventListener('click', () => {
      this.returnToMenuAfterModal = true;
      this.hud.controlsModal.classList.remove('hidden');
    });

    this.hud.btnMenuCredits.addEventListener('click', () => {
      this.returnToMenuAfterModal = true;
      this.hud.creditsModal.classList.remove('hidden');
    });

    // Pause Menu
    this.hud.btnResume.addEventListener('click', () => {
      this.audio.playClick();
      this._resumeGame();
    });

    this.hud.btnRestartMission.addEventListener('click', () => {
      this.audio.playClick();
      if (this.missions && this.player) {
        this.missions.restartActiveMission(this.player);
        this._resumeGame();
      }
    });

    this.hud.btnPauseMap.addEventListener('click', () => {
      this.audio.playClick();
      this.hud.hidePauseMenu();
      this._openFullMap();
    });

    this.hud.btnPauseMissions.addEventListener('click', () => {
      this.audio.playClick();
      this.hud.hidePauseMenu();
      this._openMissionBoard();
    });

    this.hud.btnPauseSettings.addEventListener('click', () => {
      this.audio.playClick();
      this.returnToMenuAfterModal = false;
      this.hud.hidePauseMenu();
      this.hud.syncSettingsUI(this.settings);
      this.hud.settingsModal.classList.remove('hidden');
      this.mode = 'modal';
    });

    this.hud.btnPauseControls.addEventListener('click', () => {
      this.audio.playClick();
      this.returnToMenuAfterModal = false;
      this.hud.hidePauseMenu();
      this.hud.controlsModal.classList.remove('hidden');
      this.mode = 'modal';
    });

    this.hud.btnSaveNow.addEventListener('click', () => {
      this.audio.playClick();
      this._persistSave();
      this.hud.notify('Progress saved to browser storage!', 'reward');
    });

    this.hud.btnReturnMenu.addEventListener('click', () => {
      this.audio.playClick();
      this._persistSave();
      this.mode = 'menu';
      if (this.controls) {
        this.controls.setEnabled(false);
        this.controls.unlockPointer();
      }
      this.hud.setContinueVisible(this.saveManager.hasSave());
      this.hud.showMainMenu();
    });

    // Settings / Controls / Credits Close
    this.hud.btnCloseSettings.addEventListener('click', () => {
      this.settings = this.hud.readSettingsUI();
      this.saveManager.saveSettings(this.settings);
      this._applySettings();
      this.hud.settingsModal.classList.add('hidden');
      if (!this.returnToMenuAfterModal && this.worldInitialized) {
        this._openPauseMenu();
      }
    });

    this.hud.btnCloseControls.addEventListener('click', () => {
      this.hud.controlsModal.classList.add('hidden');
      if (!this.returnToMenuAfterModal && this.worldInitialized) {
        this._openPauseMenu();
      }
    });

    this.hud.btnCloseCredits.addEventListener('click', () => {
      this.hud.creditsModal.classList.add('hidden');
    });

    // Mission Board Tabs & Close
    this.hud.tabStory.addEventListener('click', () => {
      this.hud.activeMissionTab = 'story';
      this._refreshMissionBoard();
    });

    this.hud.tabSide.addEventListener('click', () => {
      this.hud.activeMissionTab = 'side';
      this._refreshMissionBoard();
    });

    this.hud.btnCloseMissions.addEventListener('click', () => {
      this.hud.missionsModal.classList.add('hidden');
      this._resumeGame();
    });

    // Full Map Buttons
    this.hud.btnClearWaypoint.addEventListener('click', () => {
      if (this.mapSystem) {
        this.mapSystem.clearCustomWaypoint();
        this.mapSystem.renderFullMap(this.player, this.missions);
      }
    });

    this.hud.btnCloseFullmap.addEventListener('click', () => {
      this.hud.fullmapModal.classList.add('hidden');
      this._resumeGame();
    });

    // Shop Close
    this.hud.btnCloseShop.addEventListener('click', () => {
      this.activeShop = null;
      this.hud.shopModal.classList.add('hidden');
      this._resumeGame();
    });
  }

  async _launchGame(loadExistingSave) {
    this.hud.mainMenu.classList.add('hidden');
    this.hud.showLoading(12, 'Preparing WebGL renderer & Medium graphics profile...');

    await this._nextFrame();

    if (!this.worldInitialized) {
      const container = document.getElementById('game-canvas-container');
      this.graphics = new GraphicsManager(container);
      this.physics = new PhysicsSystem(1190);
      this.environment = new EnvironmentSystem(this.graphics);

      this.hud.showLoading(35, 'Building 5.76 km² Dhaka road network, Buriganga River & 13 landmarks...');
      await this._nextFrame();

      this.world = new DhakaWorld(this.graphics, this.physics);

      this.hud.showLoading(62, 'Spawning 36 Bangladeshi & modern vehicles, traffic AI & Dhaka population...');
      await this._nextFrame();

      this.vehicleManager = new VehicleManager(this.graphics, this.physics);
      this.traffic = new TrafficSystem(this.graphics, this.physics, this.world, this.vehicleManager);
      this.player = new Player(this.graphics, this.physics);
      this.npcManager = new NPCManager(this.graphics, this.physics, this.world);

      this.hud.showLoading(82, 'Initializing 18 Story Missions, 20 Side Activities & City Map...');
      await this._nextFrame();

      this.missions = new MissionSystem(
        this.graphics,
        this.physics,
        this.world,
        this.vehicleManager,
        this.environment,
        this.audio
      );
      this.mapSystem = new MapSystem(
        this.hud.minimapCanvas,
        this.hud.fullmapCanvas,
        this.hud.fullmapInfoEl,
        this.world,
        this.graphics,
        this.physics
      );
      this.controls = new Controls(this.graphics.renderer.domElement);

      this._wireGameCallbacks();
      this.worldInitialized = true;
    }

    // Apply saved state or fresh new-game state
    const saveState = loadExistingSave
      ? this.saveManager.loadSave()
      : JSON.parse(JSON.stringify(DEFAULT_SAVE));

    if (!loadExistingSave) {
      this.saveManager.clearSave();
      this.missions.abandonMission();
    }

    if (this.player.inVehicle) {
      this.player.exitVehicle();
    }

    this.cash = saveState.cash;
    this.player.health = saveState.health;
    this.player.setPosition(
      saveState.playerPos.x,
      this.physics.getGroundHeight(saveState.playerPos.x, saveState.playerPos.z, 0),
      saveState.playerPos.z,
      saveState.playerYaw || 0
    );
    this.controls.yaw = saveState.playerYaw || 0;
    this.environment.setTime(saveState.timeOfDay ?? 9.5);
    this.missions.loadProgress(saveState);

    this._applySettings();

    this.hud.showLoading(96, 'Streaming nearby Dhaka district sectors...');
    await this._nextFrame();
    this.world.updateStreaming(this.player.x, this.player.z, true);

    this.hud.hideLoading();
    this.hud.showGameHud();
    this.hud.updateStats(this.player.health, this.player.maxHealth, this.cash);

    this._resumeGame();

    if (!loadExistingSave) {
      this.hud.showDialogue(
        'Rafiq Bhai',
        'Welcome to Dhaka! Walk into the glowing red beacon ahead or press [J] to start Mission 1, or press [E] near any rickshaw, CNG, or car to drive!',
        8.5
      );
      this._persistSave();
    } else {
      this.hud.notify('Welcome back to Dhaka! Saved progress loaded.', 'info');
    }

    // Start animation loop once
    if (!this._loopStarted) {
      this._loopStarted = true;
      this._lastTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }
  }

  _nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
  }

  _wireGameCallbacks() {
    this.missions.onReward = (amount, message) => {
      this.cash += amount;
      this.audio.playCash();
      this.hud.updateStats(this.player.health, this.player.maxHealth, this.cash);
      this.hud.notify(message, 'reward');
      this._persistSave();
    };

    this.missions.onNotify = (msg, type) => {
      this.hud.notify(msg, type);
    };

    this.missions.onDialogue = (speaker, text, dur) => {
      this.hud.showDialogue(speaker, text, dur);
    };

    this.missions.onStateChange = () => {
      this._persistSave();
      if (!this.hud.missionsModal.classList.contains('hidden')) {
        this._refreshMissionBoard();
      }
    };

    this.mapSystem.onWaypointChanged = (wp) => {
      this.mapSystem.renderFullMap(this.player, this.missions);
      if (wp) {
        const d = this.world.getDistrictAt(wp.x, wp.z);
        this.hud.notify(`GPS Waypoint set in ${d.name} (${d.bn})`, 'info');
      } else {
        this.hud.notify('Custom GPS Waypoint cleared.', 'info');
      }
    };

    // Controls callbacks
    this.controls.onPointerLockChange = (locked) => {
      this.hud.updatePointerHint(locked, this.mode === 'playing');
    };

    this.controls.onInteract = () => this._handleInteract();

    this.controls.onHorn = () => {
      if (this.player.inVehicle && this.player.currentVehicle) {
        this.audio.playHorn(this.player.currentVehicle.type);
      }
    };

    this.controls.onCameraToggle = () => {
      const m = this.player.cycleCameraMode();
      const names = ['Close', 'Standard', 'Wide'];
      this.hud.notify(`Camera View: ${names[m]}`, 'info');
    };

    this.controls.onPhotoCapture = () => {
      this.missions.handlePhotoCapture(this.player);
    };

    this.controls.onTimeAdvance = () => {
      this.environment.advanceTime(2);
      this.hud.notify(`Time advanced: ${this.environment.getTimeLabel()}`, 'info');
    };

    this.controls.onMissionsToggle = () => {
      if (this.mode === 'menu') return;
      if (!this.hud.missionsModal.classList.contains('hidden')) {
        this.hud.missionsModal.classList.add('hidden');
        this._resumeGame();
      } else {
        this.hud.closeAllSubModals();
        this.hud.hidePauseMenu();
        this._openMissionBoard();
      }
    };

    this.controls.onMapToggle = () => {
      if (this.mode === 'menu') return;
      if (!this.hud.fullmapModal.classList.contains('hidden')) {
        this.hud.fullmapModal.classList.add('hidden');
        this._resumeGame();
      } else {
        this.hud.closeAllSubModals();
        this.hud.hidePauseMenu();
        this._openFullMap();
      }
    };

    this.controls.onPauseToggle = () => {
      if (this.mode === 'menu') {
        this.hud.closeAllSubModals();
        return;
      }
      if (this.hud.hasOpenSubModal()) {
        this.hud.closeAllSubModals();
        this._resumeGame();
        return;
      }
      if (this.mode === 'playing') {
        this._openPauseMenu();
      } else if (this.mode === 'paused') {
        this._resumeGame();
      }
    };
  }

  _applySettings() {
    this.audio.setVolume(this.settings.volume);
    if (this.controls) {
      this.controls.setSensitivity(this.settings.sensitivity);
    }
    if (this.graphics && this.environment) {
      this.graphics.applyGraphicsQuality(this.settings.graphics);
      this.graphics.applyShadowQuality(this.settings.shadows, this.environment.sunLight);
    }
    if (this.npcManager) {
      this.npcManager.setDensity(this.settings.npcDensity);
    }
    if (this.traffic) {
      this.traffic.setDensity(this.settings.trafficDensity);
    }
    if (this.world && this.player) {
      this.world.updateStreaming(this.player.x, this.player.z, true);
    }
  }

  _openPauseMenu() {
    this.mode = 'paused';
    this.controls.setEnabled(false);
    this.controls.unlockPointer();
    this.hud.showPauseMenu(!!this.missions.activeMission);
    this.hud.updatePointerHint(false, false);
  }

  _openMissionBoard() {
    this.mode = 'modal';
    this.controls.setEnabled(false);
    this.controls.unlockPointer();
    this._refreshMissionBoard();
    this.hud.missionsModal.classList.remove('hidden');
  }

  _refreshMissionBoard() {
    const lists = this.missions.getMissionLists();
    this.hud.renderMissionBoard(
      lists,
      (missionId) => {
        const started = this.missions.startMission(missionId, this.player);
        if (started) {
          this.hud.missionsModal.classList.add('hidden');
          this._resumeGame();
        }
      },
      () => {
        this.missions.abandonMission();
        this.hud.notify('Active mission abandoned.', 'warn');
        this._refreshMissionBoard();
      }
    );
  }

  _openFullMap() {
    this.mode = 'modal';
    this.controls.setEnabled(false);
    this.controls.unlockPointer();
    this.mapSystem.renderFullMap(this.player, this.missions);
    this.hud.fullmapModal.classList.remove('hidden');
  }

  _resumeGame() {
    this.mode = 'playing';
    this.hud.hidePauseMenu();
    this.hud.closeAllSubModals();
    this.controls.setEnabled(true);
    this.hud.updatePointerHint(this.controls.pointerLocked, true);
  }

  _handleInteract() {
    if (this.mode !== 'playing') return;

    // 1. If inside a vehicle -> exit
    if (this.player.inVehicle) {
      const exited = this.player.exitVehicle();
      if (exited) {
        this.lastDrivenVehicle = exited;
        this.hud.notify(`Exited ${exited.spec.name}`, 'info');
      }
      return;
    }

    // 2. Check Story Mission Start Marker nearby
    const startMission = this.missions.getStartMarkerNear(this.player.x, this.player.z, 7.5);
    if (startMission) {
      this.missions.startMission(startMission.id, this.player);
      return;
    }

    // 3. Check Interactive Street Shop nearby
    const shop = this.world.getNearestShop(this.player.x, this.player.z, 7.5);
    if (shop) {
      this.activeShop = shop;
      this.mode = 'modal';
      this.controls.setEnabled(false);
      this.controls.unlockPointer();
      this.hud.openShop(shop, this.cash, (item, shopRef) => this._handleShopPurchase(item, shopRef));
      return;
    }

    // 4. Check Nearest Parked or Traffic Vehicle
    const vehicle = this.vehicleManager.findNearestVehicle(
      this.player.x,
      this.player.z,
      this.traffic.vehicles,
      5.6
    );
    if (vehicle) {
      if (vehicle.isTraffic) {
        this.traffic.detachVehicleForPlayer(vehicle);
      }
      this.player.enterVehicle(vehicle);
      this.lastDrivenVehicle = vehicle;
      this.missions.registerVehicleDriven(vehicle.type);
      this.controls.yaw = vehicle.yaw + Math.PI; // Smoothly orient chase camera behind vehicle
      this.hud.notify(`Driving: ${vehicle.spec.name}`, 'info');
    }
  }

  _handleShopPurchase(item, shop) {
    if (this.cash < item.price) {
      this.hud.notify('Not enough BDT (৳)! Complete missions to earn more cash.', 'warn');
      return;
    }

    this.cash -= item.price;
    this.audio.playCash();

    if (item.effect === 'heal') {
      this.player.heal(item.value);
      this.hud.notify(`Purchased ${item.name} — Health restored!`, 'reward');
    } else if (item.effect === 'repair') {
      const targetVeh =
        this.lastDrivenVehicle ||
        this.vehicleManager.findNearestVehicle(this.player.x, this.player.z, [], 25);
      if (targetVeh) {
        targetVeh.repair();
        this.hud.notify(`${targetVeh.spec.name} repaired to 100% condition!`, 'reward');
      } else {
        this.player.heal(35);
        this.hud.notify('No nearby vehicle found — received Roadside Energy Pack (+35 Health).', 'info');
      }
    } else if (item.effect === 'spawn_vehicle') {
      const sx = shop.interactX + 6;
      const sz = shop.interactZ + 5;
      const veh = this.vehicleManager.spawnVehicle(item.value, sx, sz, 0, false);
      this.lastDrivenVehicle = veh;
      this.hud.notify(`${veh.spec.name} delivered right outside the shop!`, 'reward');
    }

    this.hud.updateStats(this.player.health, this.player.maxHealth, this.cash);
    this._persistSave();
    // Refresh shop button states with updated balance
    this.hud.openShop(shop, this.cash, (it, sh) => this._handleShopPurchase(it, sh));
  }

  _persistSave() {
    if (!this.worldInitialized || !this.player || !this.missions) return;
    const progress = this.missions.getProgressForSave();
    this.saveManager.writeSave({
      cash: this.cash,
      health: this.player.health,
      playerPos: { x: Math.round(this.player.x), y: 0, z: Math.round(this.player.z) },
      playerYaw: Number(this.player.yaw.toFixed(2)),
      timeOfDay: Number(this.environment.timeOfDay.toFixed(2)),
      ...progress
    });
  }

  _updateInteractionPrompt() {
    if (this.player.inVehicle) {
      this.hud.setInteractPrompt(null);
      return;
    }

    const startMission = this.missions.getStartMarkerNear(this.player.x, this.player.z, 7.5);
    if (startMission) {
      this.hud.setInteractPrompt(`Press [E] to Start Story: ${startMission.title}`);
      return;
    }

    const shop = this.world.getNearestShop(this.player.x, this.player.z, 7.5);
    if (shop) {
      this.hud.setInteractPrompt(`Press [E] to Visit ${shop.name}`);
      return;
    }

    const veh = this.vehicleManager.findNearestVehicle(
      this.player.x,
      this.player.z,
      this.traffic.vehicles,
      5.6
    );
    if (veh) {
      this.hud.setInteractPrompt(`Press [E] to Enter ${veh.spec.name}`);
      return;
    }

    this.hud.setInteractPrompt(null);
  }

  _loop(now) {
    requestAnimationFrame((t) => this._loop(t));

    const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
    this._lastTime = now;

    // FPS counter
    this._fpsFrames += 1;
    this._fpsAccum += dt;
    if (this._fpsAccum >= 0.5) {
      this._currentFps = Math.round(this._fpsFrames / this._fpsAccum);
      this._fpsFrames = 0;
      this._fpsAccum = 0;
    }

    if (!this.worldInitialized) return;

    const isPlaying = this.mode === 'playing';

    if (isPlaying) {
      this._elapsedSec += dt;

      // Combine active vehicles cleanly into a reusable scratch array (zero per-frame allocations)
      this._allVehiclesScratch.length = 0;
      for (let i = 0; i < this.vehicleManager.vehicles.length; i++) {
        this._allVehiclesScratch.push(this.vehicleManager.vehicles[i]);
      }
      for (let i = 0; i < this.traffic.vehicles.length; i++) {
        this._allVehiclesScratch.push(this.traffic.vehicles[i]);
      }

      // 1. Update Player / Driven Vehicle & Camera
      this.player.update(dt, this.controls, this.audio, this._allVehiclesScratch);

      // 2. Update Day/Night Cycle & Lighting
      this.environment.update(dt, this.player.x, this.player.z);

      // 3. Update 5.76 km² Sector Streaming, Buriganga Vessels & Traffic Signals
      this.world.update(dt, this.player.x, this.player.z);

      // 4. Update Parked/Mission Vehicles & Intelligent Left-Hand Dhaka Traffic
      this.vehicleManager.update(dt, this.environment.nightFactor, this.player.x, this.player.z, this._elapsedSec);
      this.traffic.update(dt, this.environment.nightFactor, this.player.x, this.player.z, this.player.currentVehicle, this._elapsedSec);

      // 5. Update Populated Street NPCs
      this.npcManager.update(dt, this.player.x, this.player.z, this._allVehiclesScratch);

      // 6. Update Story/Side Missions & Custom Waypoints
      this.missions.update(dt, this.player, this._elapsedSec);
      this.mapSystem.update(this.player, this._elapsedSec);

      // 7. Update Procedural Dhaka Audio Ambience & Engine
      const district = this.world.getDistrictAt(this.player.x, this.player.z);
      const nearRiver = this.player.z > 740 || (this.player.x > 160 && this.player.x < 580 && this.player.z > -260 && this.player.z < 40);
      const nearMarket = district.style === 'market' || district.style === 'heritage' || district.id === 'karwan_bazar';
      this.audio.update(dt, {
        paused: false,
        nearRiver,
        nearMarket,
        inVehicle: this.player.inVehicle,
        speed: this.player.currentVehicle ? this.player.currentVehicle.speed : 0,
        vehicleType: this.player.currentVehicle ? this.player.currentVehicle.type : '',
        vehicleCategory: this.player.currentVehicle ? this.player.currentVehicle.spec.category : '',
        playerMoving: this.player.isMoving,
        playerRunning: this.player.isSprinting,
        playerGrounded: this.player.grounded
      });

      // 8. Throttled HUD & Mini-Map Refresh (~15 Hz keeps DOM & Canvas2D light)
      this._hudTick += dt;
      if (this._hudTick >= 0.065) {
        this._hudTick = 0;
        const nearLm = this.world.getNearestLandmark(this.player.x, this.player.z);
        this.hud.updateLocationAndMeta(
          district,
          nearLm,
          this.environment.getTimeLabel(),
          this._currentFps,
          this.world.activeSectorCount
        );
        this.hud.updateStats(this.player.health, this.player.maxHealth, this.cash);
        this.hud.updateMissionPanel(this.missions.getHudState());
        this.hud.updateSpeedometer(this.player.currentVehicle);
        this._updateInteractionPrompt();
        this.mapSystem.renderMinimap(this.player, this.missions, this._allVehiclesScratch);
      }

      // 9. Periodic Auto-Save every 45 seconds
      this._autoSaveTick += dt;
      if (this._autoSaveTick >= 45) {
        this._autoSaveTick = 0;
        this._persistSave();
      }
    } else {
      this.audio.update(dt, { paused: true });
    }

    // Always render 3D backdrop cleanly behind pause/modals
    this.graphics.render();
  }
}

// Boot application once DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.__BANGLADESH_OPEN_WORLD__ = new BangladeshOpenWorldGame();
});