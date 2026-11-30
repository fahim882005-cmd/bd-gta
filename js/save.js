/**
 * Browser-Based Local Save & Settings Persistence (localStorage)
 * Stores story progression, side missions, cash, player position, discovered areas, and settings.
 */

const SAVE_KEY = 'bangladesh_open_world_save_v2';
const SETTINGS_KEY = 'bangladesh_open_world_settings_v2';

export const DEFAULT_SETTINGS = {
  graphics: 'medium',
  shadows: 'medium',
  npcDensity: 'medium',
  trafficDensity: 'medium',
  sensitivity: 1.0,
  volume: 0.6
};

export const DEFAULT_SAVE = {
  version: 2,
  timestamp: 0,
  cash: 500,
  health: 100,
  playerPos: { x: -35, y: 0, z: 315 },
  playerYaw: 0,
  timeOfDay: 9.5,
  unlockedMainIndex: 0,
  completedMainIds: [],
  completedSideIds: [],
  visitedDistricts: ['university'],
  visitedLandmarks: [],
  drivenVehicleTypes: [],
  photosTaken: []
};

export class SaveManager {
  hasSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return !!(parsed && typeof parsed.cash === 'number');
    } catch (_) {
      return false;
    }
  }

  loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return this._clone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...this._clone(DEFAULT_SAVE),
        ...parsed,
        playerPos: {
          ...DEFAULT_SAVE.playerPos,
          ...(parsed.playerPos || {})
        },
        completedMainIds: Array.isArray(parsed.completedMainIds) ? parsed.completedMainIds : [],
        completedSideIds: Array.isArray(parsed.completedSideIds) ? parsed.completedSideIds : [],
        visitedDistricts: Array.isArray(parsed.visitedDistricts) ? parsed.visitedDistricts : ['university'],
        visitedLandmarks: Array.isArray(parsed.visitedLandmarks) ? parsed.visitedLandmarks : [],
        drivenVehicleTypes: Array.isArray(parsed.drivenVehicleTypes) ? parsed.drivenVehicleTypes : [],
        photosTaken: Array.isArray(parsed.photosTaken) ? parsed.photosTaken : []
      };
    } catch (_) {
      return this._clone(DEFAULT_SAVE);
    }
  }

  writeSave(saveState) {
    try {
      const payload = {
        ...this._clone(DEFAULT_SAVE),
        ...saveState,
        version: 2,
        timestamp: Date.now()
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  clearSave() {
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch (_) {
      // Ignore storage quota / privacy restrictions
    }
  }

  loadSettings() {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed
      };
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(settings) {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        ...DEFAULT_SETTINGS,
        ...settings
      }));
      return true;
    } catch (_) {
      return false;
    }
  }

  _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }
}