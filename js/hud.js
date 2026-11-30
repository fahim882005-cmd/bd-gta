/**
 * HUD, Menus, Modals, Mission Board, Dialogue Box, Notifications & Shop UI Controller
 */

const SHOP_MENUS = {
  tea: {
    subtitle: 'Fresh Dhaka street cha & light snacks — restores energy and health',
    items: [
      { id: 'malai_cha', name: 'Special Malai Cha (মালাই চা)', desc: 'Restores +20 Health', price: 30, effect: 'heal', value: 20 },
      { id: 'singara_combo', name: 'Hot Singara & Tea Combo', desc: 'Restores +40 Health', price: 60, effect: 'heal', value: 40 },
      { id: 'full_snack', name: 'Campus Adda Platter', desc: 'Restores full 100 Health', price: 110, effect: 'heal', value: 100 }
    ]
  },
  food: {
    subtitle: 'Authentic Dhaka street food & Old Dhaka Kacchi Biryani',
    items: [
      { id: 'fuchka', name: 'Spicy Dhaka Fuchka Plate', desc: 'Restores +35 Health', price: 70, effect: 'heal', value: 35 },
      { id: 'kacchi', name: 'Old Dhaka Kacchi Biryani', desc: 'Restores full 100 Health', price: 240, effect: 'heal', value: 100 },
      { id: 'borhani', name: 'Chilled Borhani & Shahi Firni', desc: 'Restores +50 Health', price: 120, effect: 'heal', value: 50 }
    ]
  },
  repair: {
    subtitle: 'Fuel top-up, body repair & quick vehicle delivery',
    items: [
      { id: 'repair_veh', name: 'Full Vehicle Repair & Tune-Up', desc: 'Restores nearest/current vehicle to 100% condition', price: 150, effect: 'repair', value: 100 },
      { id: 'first_aid', name: 'Roadside First Aid Kit', desc: 'Restores full 100 Health', price: 120, effect: 'heal', value: 100 },
      { id: 'rent_moto', name: 'Rent Dhaka Street Motorcycle', desc: 'Spawns a fresh Street Motorcycle outside', price: 350, effect: 'spawn_vehicle', value: 'motorcycle' },
      { id: 'rent_sports', name: 'Rent Bengal GT Sports Car', desc: 'Spawns a high-speed Bengal GT outside', price: 900, effect: 'spawn_vehicle', value: 'sports_car' }
    ]
  },
  market: {
    subtitle: 'Dhaka shopping bazaar — gear, health packs & local rides',
    items: [
      { id: 'water_snack', name: 'Travel Refreshment Pack', desc: 'Restores +45 Health', price: 80, effect: 'heal', value: 45 },
      { id: 'medkit', name: 'Dhaka City Medkit', desc: 'Restores full 100 Health', price: 150, effect: 'heal', value: 100 },
      { id: 'buy_cng', name: 'Hire Personal Green CNG', desc: 'Spawns a CNG Auto-Rickshaw outside', price: 300, effect: 'spawn_vehicle', value: 'cng' },
      { id: 'buy_ev', name: 'Hire Volt S Electric Fastback', desc: 'Spawns a fast EV outside the market', price: 850, effect: 'spawn_vehicle', value: 'tesla_ev' }
    ]
  }
};

export class HudManager {
  constructor() {
    // Screens & Modals
    this.desktopWarning = document.getElementById('desktop-warning');
    this.loadingScreen = document.getElementById('loading-screen');
    this.loadingBarFill = document.getElementById('loading-bar-fill');
    this.loadingStatus = document.getElementById('loading-status');

    this.mainMenu = document.getElementById('main-menu');
    this.btnContinueGame = document.getElementById('btn-continue-game');
    this.btnStartGame = document.getElementById('btn-start-game');
    this.btnMenuSettings = document.getElementById('btn-menu-settings');
    this.btnMenuControls = document.getElementById('btn-menu-controls');
    this.btnMenuCredits = document.getElementById('btn-menu-credits');

    this.hud = document.getElementById('hud');
    this.districtEl = document.getElementById('hud-location-district');
    this.landmarkEl = document.getElementById('hud-location-landmark');
    this.timeEl = document.getElementById('hud-time-display');
    this.fpsEl = document.getElementById('hud-fps');
    this.streamingEl = document.getElementById('hud-streaming-info');

    this.healthFill = document.getElementById('hud-health-fill');
    this.healthText = document.getElementById('hud-health-text');
    this.cashEl = document.getElementById('hud-cash-value');

    this.missionTagEl = document.getElementById('hud-mission-tag');
    this.missionTimerEl = document.getElementById('hud-mission-timer');
    this.missionTitleEl = document.getElementById('hud-mission-title');
    this.missionDescEl = document.getElementById('hud-mission-desc');
    this.missionProgressEl = document.getElementById('hud-mission-progress');
    this.missionMeterWrap = document.getElementById('hud-mission-meter-wrap');
    this.missionMeterLabel = document.getElementById('hud-mission-meter-label');
    this.missionMeterFill = document.getElementById('hud-mission-meter-fill');

    this.pointerHintEl = document.getElementById('hud-pointer-hint');
    this.interactPromptEl = document.getElementById('hud-interact-prompt');
    this.notificationsEl = document.getElementById('hud-notifications');

    this.dialogueBox = document.getElementById('hud-dialogue-box');
    this.dialogueSpeaker = document.getElementById('hud-dialogue-speaker');
    this.dialogueText = document.getElementById('hud-dialogue-text');
    this._dialogueTimeout = null;

    this.speedometerEl = document.getElementById('hud-speedometer');
    this.vehicleNameEl = document.getElementById('hud-vehicle-name');
    this.vehicleCategoryEl = document.getElementById('hud-vehicle-category');
    this.speedValueEl = document.getElementById('hud-speed-value');
    this.vehicleHpFill = document.getElementById('hud-vehicle-hp-fill');

    this.pauseMenu = document.getElementById('pause-menu');
    this.btnResume = document.getElementById('btn-resume');
    this.btnRestartMission = document.getElementById('btn-restart-mission');
    this.btnPauseMap = document.getElementById('btn-pause-map');
    this.btnPauseMissions = document.getElementById('btn-pause-missions');
    this.btnPauseSettings = document.getElementById('btn-pause-settings');
    this.btnPauseControls = document.getElementById('btn-pause-controls');
    this.btnSaveNow = document.getElementById('btn-save-now');
    this.btnReturnMenu = document.getElementById('btn-return-menu');

    this.settingsModal = document.getElementById('settings-modal');
    this.setGraphics = document.getElementById('set-graphics');
    this.setShadows = document.getElementById('set-shadows');
    this.setNpc = document.getElementById('set-npc');
    this.setTraffic = document.getElementById('set-traffic');
    this.setSensitivity = document.getElementById('set-sensitivity');
    this.setSensitivityVal = document.getElementById('set-sensitivity-val');
    this.setVolume = document.getElementById('set-volume');
    this.setVolumeVal = document.getElementById('set-volume-val');
    this.btnCloseSettings = document.getElementById('btn-close-settings');

    this.controlsModal = document.getElementById('controls-modal');
    this.btnCloseControls = document.getElementById('btn-close-controls');

    this.creditsModal = document.getElementById('credits-modal');
    this.btnCloseCredits = document.getElementById('btn-close-credits');

    this.missionsModal = document.getElementById('missions-modal');
    this.tabStory = document.getElementById('tab-story-missions');
    this.tabSide = document.getElementById('tab-side-missions');
    this.missionsListEl = document.getElementById('missions-list');
    this.btnCloseMissions = document.getElementById('btn-close-missions');
    this.activeMissionTab = 'story';

    this.fullmapModal = document.getElementById('fullmap-modal');
    this.btnClearWaypoint = document.getElementById('btn-clear-waypoint');
    this.btnCloseFullmap = document.getElementById('btn-close-fullmap');

    this.shopModal = document.getElementById('shop-modal');
    this.shopTitleEl = document.getElementById('shop-title');
    this.shopSubtitleEl = document.getElementById('shop-subtitle');
    this.shopItemsListEl = document.getElementById('shop-items-list');
    this.btnCloseShop = document.getElementById('btn-close-shop');

    this.btnContinueAnyway = document.getElementById('btn-continue-anyway');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.fullmapCanvas = document.getElementById('fullmap-canvas');
    this.fullmapInfoEl = document.getElementById('fullmap-info');

    // Live slider label listeners
    if (this.setSensitivity) {
      this.setSensitivity.addEventListener('input', () => {
        this.setSensitivityVal.textContent = Number(this.setSensitivity.value).toFixed(1);
      });
    }
    if (this.setVolume) {
      this.setVolume.addEventListener('input', () => {
        this.setVolumeVal.textContent = `${this.setVolume.value}%`;
      });
    }
  }

  showDesktopWarning(show) {
    this.desktopWarning.classList.toggle('hidden', !show);
  }

  setContinueVisible(visible) {
    this.btnContinueGame.classList.toggle('hidden', !visible);
  }

  showLoading(percent, statusText) {
    this.loadingScreen.classList.remove('hidden');
    this.loadingBarFill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    this.loadingStatus.textContent = statusText;
  }

  hideLoading() {
    this.loadingScreen.classList.add('hidden');
  }

  showMainMenu() {
    this.mainMenu.classList.remove('hidden');
    this.hud.classList.add('hidden');
    this.pauseMenu.classList.add('hidden');
    this.closeAllSubModals();
  }

  showGameHud() {
    this.mainMenu.classList.add('hidden');
    this.pauseMenu.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }

  showPauseMenu(hasActiveMission) {
    this.btnRestartMission.classList.toggle('hidden', !hasActiveMission);
    this.pauseMenu.classList.remove('hidden');
  }

  hidePauseMenu() {
    this.pauseMenu.classList.add('hidden');
  }

  closeAllSubModals() {
    this.settingsModal.classList.add('hidden');
    this.controlsModal.classList.add('hidden');
    this.creditsModal.classList.add('hidden');
    this.missionsModal.classList.add('hidden');
    this.fullmapModal.classList.add('hidden');
    this.shopModal.classList.add('hidden');
  }

  hasOpenSubModal() {
    return (
      !this.settingsModal.classList.contains('hidden') ||
      !this.controlsModal.classList.contains('hidden') ||
      !this.creditsModal.classList.contains('hidden') ||
      !this.missionsModal.classList.contains('hidden') ||
      !this.fullmapModal.classList.contains('hidden') ||
      !this.shopModal.classList.contains('hidden')
    );
  }

  syncSettingsUI(settings) {
    this.setGraphics.value = settings.graphics || 'medium';
    this.setShadows.value = settings.shadows || 'medium';
    this.setNpc.value = settings.npcDensity || 'medium';
    this.setTraffic.value = settings.trafficDensity || 'medium';
    this.setSensitivity.value = settings.sensitivity ?? 1.0;
    this.setSensitivityVal.textContent = Number(this.setSensitivity.value).toFixed(1);
    const volPct = Math.round((settings.volume ?? 0.6) * 100);
    this.setVolume.value = volPct;
    this.setVolumeVal.textContent = `${volPct}%`;
  }

  readSettingsUI() {
    return {
      graphics: this.setGraphics.value,
      shadows: this.setShadows.value,
      npcDensity: this.setNpc.value,
      trafficDensity: this.setTraffic.value,
      sensitivity: Number(this.setSensitivity.value),
      volume: Number(this.setVolume.value) / 100
    };
  }

  updatePointerHint(isLocked, isPlaying) {
    this.pointerHintEl.classList.toggle('hidden', !isPlaying || isLocked);
  }

  setInteractPrompt(text) {
    if (text) {
      this.interactPromptEl.textContent = text;
      this.interactPromptEl.classList.remove('hidden');
    } else {
      this.interactPromptEl.classList.add('hidden');
    }
  }

  notify(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast-msg${type === 'reward' ? ' toast-reward' : type === 'warn' ? ' toast-warn' : ''}`;
    el.textContent = message;
    this.notificationsEl.appendChild(el);

    setTimeout(() => {
      el.style.transition = 'opacity 0.3s ease';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 320);
    }, 3600);
  }

  showDialogue(speaker, text, durationSec = 6.5) {
    this.dialogueSpeaker.textContent = speaker;
    this.dialogueText.textContent = text;
    this.dialogueBox.classList.remove('hidden');

    if (this._dialogueTimeout) {
      clearTimeout(this._dialogueTimeout);
    }
    this._dialogueTimeout = setTimeout(() => {
      this.dialogueBox.classList.add('hidden');
      this._dialogueTimeout = null;
    }, durationSec * 1000);
  }

  updateStats(health, maxHealth, cash) {
    const pct = Math.max(0, Math.min(100, Math.round((health / maxHealth) * 100)));
    this.healthFill.style.width = `${pct}%`;
    this.healthFill.style.background =
      pct > 50 ? 'linear-gradient(90deg, #16b57c, #5be3a4)' :
      pct > 25 ? 'linear-gradient(90deg, #d97706, #fbbf24)' :
      'linear-gradient(90deg, #b91c1c, #f42a41)';
    this.healthText.textContent = `${Math.round(health)}`;
    this.cashEl.textContent = `৳ ${cash.toLocaleString('en-US')}`;
  }

  updateLocationAndMeta(district, nearestLandmark, timeLabel, fps, activeSectors) {
    this.districtEl.textContent = `${district.name} (${district.bn})`;
    if (nearestLandmark && nearestLandmark.distance < 190) {
      this.landmarkEl.textContent = `Near ${nearestLandmark.landmark.name} (${nearestLandmark.landmark.bn})`;
    } else {
      this.landmarkEl.textContent = 'Dhaka Metropolitan Area';
    }
    this.timeEl.textContent = timeLabel;
    this.fpsEl.textContent = `${fps} FPS`;
    this.streamingEl.textContent = `Active Sectors: ${activeSectors} • 5.76 km² Streamed World`;
  }

  updateMissionPanel(state) {
    this.missionTagEl.textContent = state.tag;
    this.missionTitleEl.textContent = state.title;
    this.missionDescEl.textContent = state.desc;
    this.missionProgressEl.textContent = state.progressText;

    if (typeof state.timerSec === 'number') {
      const total = Math.ceil(state.timerSec);
      const mins = Math.floor(total / 60);
      const secs = total % 60;
      this.missionTimerEl.textContent = `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
      this.missionTimerEl.classList.remove('hidden');
    } else {
      this.missionTimerEl.classList.add('hidden');
    }

    if (state.meterLabel && typeof state.meterRatio === 'number') {
      this.missionMeterWrap.classList.remove('hidden');
      this.missionMeterLabel.textContent = state.meterLabel;
      const pct = Math.round(state.meterRatio * 100);
      this.missionMeterFill.style.width = `${pct}%`;
      this.missionMeterFill.style.background =
        pct < 25 ? 'linear-gradient(90deg, #b91c1c, #f42a41)' : 'linear-gradient(90deg, #0284c7, #38bdf8)';
    } else {
      this.missionMeterWrap.classList.add('hidden');
    }
  }

  updateSpeedometer(vehicle) {
    if (!vehicle) {
      this.speedometerEl.classList.add('hidden');
      return;
    }
    this.speedometerEl.classList.remove('hidden');
    this.vehicleNameEl.textContent = vehicle.spec.name;
    this.vehicleCategoryEl.textContent = vehicle.spec.category;
    this.speedValueEl.textContent = `${vehicle.getSpeedKmh()}`;

    const hpPct = Math.max(0, Math.min(100, Math.round((vehicle.hp / vehicle.maxHp) * 100)));
    this.vehicleHpFill.style.width = `${hpPct}%`;
    this.vehicleHpFill.style.background =
      hpPct > 55 ? 'linear-gradient(90deg, #16b57c, #5be3a4)' :
      hpPct > 30 ? 'linear-gradient(90deg, #d97706, #fbbf24)' :
      'linear-gradient(90deg, #b91c1c, #f42a41)';
  }

  renderMissionBoard(lists, onStartMission, onAbandonMission) {
    this.tabStory.classList.toggle('active', this.activeMissionTab === 'story');
    this.tabSide.classList.toggle('active', this.activeMissionTab === 'side');

    const items = this.activeMissionTab === 'story' ? lists.main : lists.side;
    this.missionsListEl.innerHTML = '';

    items.forEach((m) => {
      const card = document.createElement('div');
      card.className = 'mission-card-item';
      if (m.active) card.classList.add('active-mission');
      else if (m.completed) card.classList.add('completed-mission');
      else if (!m.unlocked) card.classList.add('locked-mission');

      const info = document.createElement('div');
      info.className = 'mission-item-info';

      const tag = document.createElement('div');
      tag.className = 'mission-chapter-tag';
      tag.textContent = m.isMain ? m.chapter : `Side Activity • ${m.category}`;
      info.appendChild(tag);

      const h4 = document.createElement('h4');
      h4.textContent = `${m.title}${m.completed ? ' ✓' : ''}`;
      info.appendChild(h4);

      const p = document.createElement('p');
      p.textContent = m.description;
      info.appendChild(p);

      const reward = document.createElement('span');
      reward.className = 'reward-badge';
      reward.textContent = `Reward: ৳ ${m.reward.toLocaleString('en-US')}${m.timeLimit ? ` • Timed (${m.timeLimit}s)` : ''}`;
      info.appendChild(reward);

      const btn = document.createElement('button');
      if (m.active) {
        btn.className = 'btn btn-danger';
        btn.textContent = 'Abandon';
        btn.addEventListener('click', () => onAbandonMission());
      } else if (!m.unlocked) {
        btn.className = 'btn btn-secondary';
        btn.textContent = 'Locked';
        btn.disabled = true;
      } else {
        btn.className = m.completed ? 'btn btn-secondary' : 'btn btn-primary';
        btn.textContent = m.completed ? 'Replay' : 'Start';
        btn.addEventListener('click', () => onStartMission(m.id));
      }

      card.appendChild(info);
      card.appendChild(btn);
      this.missionsListEl.appendChild(card);
    });
  }

  openShop(shop, cash, onBuyItem) {
    const def = SHOP_MENUS[shop.type] || SHOP_MENUS.tea;
    this.shopTitleEl.textContent = shop.name;
    this.shopSubtitleEl.textContent = `${def.subtitle} • Your Balance: ৳ ${cash.toLocaleString('en-US')}`;
    this.shopItemsListEl.innerHTML = '';

    def.items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'shop-item-row';

      const info = document.createElement('div');
      info.className = 'shop-item-info';

      const h4 = document.createElement('h4');
      h4.textContent = item.name;
      const p = document.createElement('p');
      p.textContent = item.desc;
      info.append(h4, p);

      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      btn.textContent = `Buy ৳ ${item.price}`;
      btn.disabled = cash < item.price;
      btn.addEventListener('click', () => onBuyItem(item, shop));

      row.append(info, btn);
      this.shopItemsListEl.appendChild(row);
    });

    this.shopModal.classList.remove('hidden');
  }
}