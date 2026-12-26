// ========================================================
// PERIPHERALS, USB PORTS & PRECISE CORD SYSTEM
// ========================================================

const gameScreenCanvas = document.createElement('canvas');
gameScreenCanvas.width = 960;
gameScreenCanvas.height = 558;
const gameScreenCtx = gameScreenCanvas.getContext('2d');

// Multi-port USB configuration: ports 2 and 3 are reserved for spare and active controllers.
const USB_PORT_COUNT = 4;
// Vertical position of each port expressed as a fraction of the case height,
// so the ports track POS.pcCase at every resolution.
const USB_PORT_FRACS = [0.459, 0.622, 58 / 74, 68 / 74];

const peripherals = {
  holdingGamepad: true,
  wiredControllerSnapped: false,
  wiredControllerOnTable: false,
  wiredPullCount: 0,
  wiredPullLatched: false,
  spareControllerActive: false,

  isWirelessControllerEquipped() {
    return !!(window.storeManager && window.storeManager.wirelessControllerEquipped);
  },

  isGamepadActive() {
    if (this.isWirelessControllerEquipped()) {
      return window.storeManager.isWirelessControllerAvailable() || this.spareControllerActive;
    }
    return this.spareControllerActive ? this.spareGamepadPlugged : this.gamepadPlugged;
  },

  isWirelessDeskZoneActive() {
    return this.isWirelessControllerEquipped() && !this.gamepadPlugged && !this.spareControllerActive;
  },

  getActiveControllerPort() {
    return this.spareControllerActive ? this.cords.spareGamepad.port : this.cords.gamepad.port;
  },

  getActiveControllerPlugged() {
    return this.getActiveControllerPort() !== null;
  },

  getWirelessDockPos() {
    const dS = LAYOUT.dS || 1;
    return {
      x: POS.gamepad.x,
      y: POS.gamepad.y,
      scale: dS
    };
  },

  getWirelessDeskZone() {
    return {
      x: POS.desk.x - 22,
      y: ROOM.y + ROOM.wallHeight + 18,
      w: POS.desk.w + 44,
      h: 155
    };
  },

  getSpareControllerPos() {
    const dS = LAYOUT.dS || 1;
    const ctrlY = (POS.monitorMain.y + POS.monitorMain.h + POS.mousepad.y) / 2;
    return {
      x: POS.mouse.x + POS.mouse.w + 12 * dS,
      y: ctrlY,
      scale: Math.max(0.55, dS * 0.82)
    };
  },

  getWiredControllerPos() {
    return { x: POS.gamepad.x, y: POS.gamepad.y };
  },

  checkSpareControllerHit(mouseX, mouseY) {
    const pos = this.getSpareControllerPos();
    return Math.abs(mouseX - pos.x) <= 16 * pos.scale &&
      Math.abs(mouseY - pos.y) <= 12 * pos.scale;
  },

  recordWiredPull() {
    if (this.wiredPullLatched) return;
    this.wiredPullLatched = true;
    this.wiredPullCount += 1;
    if (this.wiredPullCount >= 3) {
      this.wiredControllerSnapped = true;
      this.wiredControllerOnTable = true;
      this.holdingGamepad = false;
      this.unplugDevice('gamepad');
      if (window.storeManager) window.storeManager.wiredControllerEquipped = false;
      if (typeof innerGame !== 'undefined' && innerGame) {
        innerGame.applySpeedModifier('keyboardFallback', -50, 0);
      }
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🔌💥 Controller cable snapped! Use the keyboard at half speed, or click the spare beside the PC case.</span>', 'toxic');
      }
      if (typeof sfx !== 'undefined') sfx.disconnect();
      return;
    }

    this.unplugDevice('gamepad');
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast(`<span style="color:#f59e0b;font-weight:bold;">🔌 Controller cable pulled loose (${this.wiredPullCount}/3)! Reconnect it or set the controller on the desk before walking away.</span>`, 'toxic');
    }
    if (typeof sfx !== 'undefined') sfx.disconnect();
  },

  // Device Cords (port: 0..USB_PORT_COUNT-1 or null for unplugged)
  cords: {
    keyboard: { id: 'keyboard', port: 0, col: '#38bdf8' },
    mouse:    { id: 'mouse',    port: 1, col: '#a855f7' },
    spareGamepad: { id: 'spareGamepad', port: null, col: '#f59e0b' },
    gamepad:  { id: 'gamepad',  port: 3, col: '#10b981' }
  },

  // Getters & Setters for backward compatibility with state & tests
  get keyboardPlugged() {
    return this.cords.keyboard.port !== null;
  },
  set keyboardPlugged(val) {
    if (val && this.cords.keyboard.port === null) {
      this.plugDevice('keyboard');
    } else if (!val && this.cords.keyboard.port !== null) {
      this.cords.keyboard.port = null;
    }
  },

  get mousePlugged() {
    return this.cords.mouse.port !== null;
  },
  set mousePlugged(val) {
    if (val && this.cords.mouse.port === null) {
      this.plugDevice('mouse');
    } else if (!val && this.cords.mouse.port !== null) {
      this.cords.mouse.port = null;
    }
  },

  get gamepadPlugged() {
    return this.cords.gamepad.port !== null;
  },
  set gamepadPlugged(val) {
    if (val && this.cords.gamepad.port === null) {
      this.plugDevice('gamepad', 3);
    } else if (!val && this.cords.gamepad.port !== null) {
      this.cords.gamepad.port = null;
    }
  },
  get spareGamepadPlugged() {
    return this.cords.spareGamepad.port !== null;
  },

  getGamepadCord() {
    const s = LAYOUT.s;
    const dS = LAYOUT.dS;
    const gp = POS.gamepad;
    const controllerPos = this.getWiredControllerPos();
    const start = this.holdingGamepad
      ? { x: player.x, y: player.y - 19 * s }
      : { x: controllerPos.x, y: controllerPos.y - 4 * dS };
    const activePort = this.getActiveControllerPort();
    const end = activePort !== null
      ? this.getPortPos(activePort)
      : this.holdingGamepad
        ? { x: player.x + 26 * s, y: player.y + 24 * s }
        : { x: gp.x + 26 * dS, y: gp.y + 6 * dS };
    // Wide desks grow independently of the room scale; the seated cable must grow with them.
    const maxLength = player.maxCordDist * Math.max(s, dS);
    const stretch = Math.hypot(start.x - end.x, start.y - end.y) / maxLength;
    let control;
    if (activePort === null && !this.isWirelessControllerEquipped()) {
      control = this.holdingGamepad
        ? { x: player.x - 20 * s, y: player.y + 26 * s }
        : { x: controllerPos.x + 10 * dS, y: controllerPos.y + 4 * dS };
    } else if (this.holdingGamepad) {
      const sag = Math.max(3, (1 - stretch) * 26) * s;
      control = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 + sag };
    } else {
      control = { x: gp.x + 50 * dS, y: gp.y - 15 * dS };
    }
    return { start, end, control, stretch };
  },

  // Returns physical USB port coordinates on the PC case
  getPortPos(portIndex) {
    const pc = POS.pcCase || { x: 908, y: 82, h: 74 };
    const frac = USB_PORT_FRACS[portIndex] !== undefined ? USB_PORT_FRACS[portIndex] : USB_PORT_FRACS[0];
    return {
      x: pc.x,
      y: pc.y + pc.h * frac
    };
  },

  // Finds which device is plugged into a specific port (or null if free)
  getDeviceInPort(portIndex) {
    for (const key of ['keyboard', 'mouse', 'spareGamepad', 'gamepad']) {
      if (this.cords[key].port === portIndex) return key;
    }
    return null;
  },

  // Connects a device cord to a designated port, or to the first free port
  plugDevice(deviceId, preferredPort = null) {
    const cord = this.cords[deviceId];
    if (!cord) return false;
    if (preferredPort === null && deviceId === 'gamepad') preferredPort = 3;
    if ((deviceId === 'gamepad' || deviceId === 'spareGamepad') &&
        this.wiredControllerSnapped && !this.isWirelessControllerEquipped()) return false;
    if (deviceId === 'gamepad' && !this.wiredControllerSnapped) {
      this.wiredPullLatched = false;
    }

    // Check preferred port first if provided
    if (preferredPort !== null && preferredPort >= 0 && preferredPort < USB_PORT_COUNT) {
      const occupant = this.getDeviceInPort(preferredPort);
      if (occupant && occupant !== deviceId) {
        // Displace the existing occupant
        this.cords[occupant].port = null;
      }
      cord.port = preferredPort;
      return true;
    }

    // Find first available free port
    for (let p = 0; p < USB_PORT_COUNT; p++) {
      if (!this.getDeviceInPort(p)) {
        cord.port = p;
        return true;
      }
    }
    // If all occupied, take port 0
    cord.port = 0;
    return true;
  },

  // Unplugs a device
  unplugDevice(deviceId) {
    if (this.cords[deviceId]) {
      this.cords[deviceId].port = null;
      return true;
    }
    return false;
  },

  // Only a USB plug head itself can create a connection. The cord body is decoration:
  // clicking a cable must never unplug a device mid-run.
  checkConnectorHit(mouseX, mouseY) {
    const headR = 10.0 * LAYOUT.s;
    const kX = POS.keyboard ? POS.keyboard.x : (POS.desk ? POS.desk.x + 113 : 785);
    const kY = POS.keyboard ? POS.keyboard.y : (POS.desk ? POS.desk.y + 68 : 140);
    const kW = POS.keyboard ? POS.keyboard.w : 60;
    const mX = POS.mouse ? POS.mouse.x : (POS.desk ? POS.desk.x + 189 : 875);
    const mY = POS.mouse ? POS.mouse.y : (POS.desk ? POS.desk.y + 72 : 144);

    const heads = [];
    if (!this.keyboardPlugged) heads.push({ device: 'keyboard', x: kX + kW + 24, y: kY + 14 });
    if (!this.mousePlugged) heads.push({ device: 'mouse', x: mX + 32, y: mY + 16 });
    if (!this.gamepadPlugged && !this.wiredControllerSnapped &&
        !this.isWirelessControllerEquipped() && !this.spareControllerActive) {
      const gpCord = this.getGamepadCord();
      heads.push({ device: 'gamepad', x: gpCord.end.x, y: gpCord.end.y });
      for (let t = 0; t <= 1.001; t += 0.1) {
        const mt = 1 - t;
        const bx = mt * mt * gpCord.start.x + 2 * mt * t * gpCord.control.x + t * t * gpCord.end.x;
        const by = mt * mt * gpCord.start.y + 2 * mt * t * gpCord.control.y + t * t * gpCord.end.y;
        if (Math.hypot(mouseX - bx, mouseY - by) <= headR) return 'gamepad';
      }
    }
    for (let h of heads) {
      if (Math.hypot(mouseX - h.x, mouseY - h.y) <= headR) return h.device;
    }
    return null;
  },

  // Check if cursor clicked directly on one of the USB physical ports
  checkPortHit(mouseX, mouseY) {
    const hitR = 10.0 * LAYOUT.s;
    for (let p = 0; p < USB_PORT_COUNT; p++) {
      const portPos = this.getPortPos(p);
      if (Math.hypot(mouseX - portPos.x, mouseY - portPos.y) <= hitR) {
        return p;
      }
    }
    return null;
  }
};
window.peripherals = peripherals;

// SOLID DESK & BED COLLISION
function resolveSolidBoxCollision(entity, box) {
  const closestX = Math.max(box.x, Math.min(entity.x, box.x + box.w));
  const closestY = Math.max(box.y, Math.min(entity.y, box.y + box.h));
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq < entity.radius * entity.radius) {
    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      entity.y = box.y + box.h + entity.radius;
    } else {
      const overlap = entity.radius - dist;
      entity.x += (dx / dist) * overlap;
      entity.y += (dy / dist) * overlap;
    }
  }
}
