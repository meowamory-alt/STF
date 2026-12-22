// ========================================================
// LIL SISTER NPC (DELIVERY HELPER & CHOCOLATE MECHANIC)
// ========================================================
const SISTER_DRAWINGS = [
  {
    caption: 'Look!! I drew u winning the speedrun!! 🎨',
    svg: `<svg viewBox="0 0 180 54" width="180" height="54"><rect width="180" height="54" fill="#fefce8"/><circle cx="38" cy="27" r="14" fill="none" stroke="#38bdf8" stroke-width="2.5"/><circle cx="34" cy="23" r="2" fill="#0f172a"/><circle cx="42" cy="23" r="2" fill="#0f172a"/><path d="M32 31 Q38 37 44 31" fill="none" stroke="#ef4444" stroke-width="2"/><polygon points="88,12 94,25 108,26 97,35 100,48 88,40 76,48 79,35 68,26 82,25" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/><text x="122" y="34" font-size="18" font-family="'VT323', monospace" fill="#10b981" font-weight="bold">1ST!</text></svg>`,
    good: 'Whoa, fridge-worthy! 10/10!! 🌟',
    bad: 'Bro that looks like a potato 💀'
  },
  {
    caption: 'Rate my drawing of Ginger the cat!! 🐱',
    svg: `<svg viewBox="0 0 180 54" width="180" height="54"><rect width="180" height="54" fill="#fefce8"/><polygon points="62,22 68,8 78,20" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/><polygon points="108,22 102,8 92,20" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/><ellipse cx="85" cy="31" rx="22" ry="15" fill="#fdba74" stroke="#9a3412" stroke-width="2"/><circle cx="77" cy="28" r="2.2" fill="#0f172a"/><circle cx="93" cy="28" r="2.2" fill="#0f172a"/><path d="M81 35 Q85 39 89 35" fill="none" stroke="#9a3412" stroke-width="1.8"/><path d="M107 32 Q132 18 128 36" fill="none" stroke="#fb923c" stroke-width="3" stroke-linecap="round"/></svg>`,
    good: 'SO CUTE!! Better than real Ginger 💖',
    bad: 'Why does Ginger look like an onion?'
  },
  {
    caption: 'I drew us eating giant chocolate bars!! 🍫',
    svg: `<svg viewBox="0 0 180 54" width="180" height="54"><rect width="180" height="54" fill="#fefce8"/><rect x="26" y="16" width="54" height="24" rx="3" fill="#78350f" stroke="#451a03" stroke-width="2"/><rect x="26" y="16" width="20" height="24" rx="2" fill="#ec4899"/><circle cx="114" cy="24" r="9" fill="#fed7aa" stroke="#0f172a" stroke-width="1.5"/><circle cx="144" cy="28" r="7" fill="#fed7aa" stroke="#ec4899" stroke-width="1.8"/><path d="M110 27 Q114 31 118 27" fill="none" stroke="#0f172a" stroke-width="1.5"/><path d="M141 30 Q144 33 147 30" fill="none" stroke="#0f172a" stroke-width="1.5"/></svg>`,
    good: 'Masterpiece!! Best sibling portrait ❤️',
    bad: 'Stop drawing and leave me alone!'
  },
  {
    caption: 'Look at this rainbow spaceship castle!! 🚀',
    svg: `<svg viewBox="0 0 180 54" width="180" height="54"><rect width="180" height="54" fill="#fefce8"/><path d="M20 44 A50 32 0 0 1 120 44" fill="none" stroke="#ef4444" stroke-width="3"/><path d="M26 44 A44 26 0 0 1 114 44" fill="none" stroke="#facc15" stroke-width="3"/><path d="M32 44 A38 20 0 0 1 108 44" fill="none" stroke="#38bdf8" stroke-width="3"/><polygon points="145,10 156,36 134,36" fill="#a855f7" stroke="#4c1d95" stroke-width="1.5"/><polygon points="140,36 145,48 150,36" fill="#f97316"/></svg>`,
    good: 'WHOA Picasso?! Amazing art!! 🎨✨',
    bad: 'Looks like scribbled spaghetti lol'
  }
];

class LilSister {
  constructor() {
    this.radius = 13;
    this.speed = 95;
    this.state = 'OUTSIDE'; // OUTSIDE, ENTERING, CHILLING, GOING_TO_PLAY, PLAYING_TOYS, SINGING, GOING_TO_SHOW_DRAWING, SHOWING_DRAWING, CRYING, SHAKING_DESK, GOING_TO_AC, GOING_TO_PHONE, PLAYING_PHONE, GOING_TO_STARE, STARING_SCREEN, CLEANING_TOYS, ASKING_CANDY, GOING_TO_WINDOW_SIDE, WAITING_FOR_DROP, PICKING_DROPPED_BOX, CHECKING_DROPPED_BOX, DELIVERING_TO_PLAYER, HOLDING_STOLEN_BOX, EVADING, TIRED_HOLDING, LEAVING
    this.waypoints = [];
    this.heldItems = [];
    this._targetBox = null;
    this.promptMode = null; // 'closed_window' | 'open_window'
    this.expectingCandyYes = false;
    this.satisfiedDeliveriesLeft = 0;
    this.missedChocoCount = 0;
    this.declinedCurrentDrone = false;

    this.outsideTimer = 90.0;
    this._lastUiKey = '';
    this.visitTimer = 0;
    this.wanderTimer = 0;
    this.mischiefCooldown = this._nextMischiefCooldown();
    this.acMeddleCooldown = 0;
    this.acMeddleType = null;
    this.wantsPhone = false;
    this.phoneRetryTimer = 0;
    this.phoneShooCount = 0;
    this.phoneHoldTimer = 0;
    this.phoneSabotageDelay = 0;
    this.cleanTimeoutTimer = 0;
    this.stareTimer = 0;
    this.playTimer = 0;
    this.playKind = 'lego';
    this.playIsMischief = false;
    this.happyMoodTimer = 0;
    this.singNotes = [];
    this.singTimer = 0;
    this.singNoteTimer = 0;
    this.singChirpTimer = 0;
    this.singChatTimer = 0;
    this.currentDrawing = null;
    this.drawChoices = [];
    this.drawTimer = 0;
    this.drawMaxDuration = 10.0;
    this.cryTimer = 0;
    this.crySfxTimer = 0;
    this.cryChatTimer = 0;
    this.deskShakeTimer = 0;
    this.deskShakeJolt = 0;
    this.evadeTimer = 0;
    this.holdBoxTimer = 0;
    this.talkBubble = '';
    this.talkTimer = 0;
    this.menuOpen = false;
    this._uiBound = false;

    const doorPt = (typeof NAV !== 'undefined' && NAV.door) ? NAV.door : { x: 920, y: 220 };
    this.x = doorPt.x;
    this.y = doorPt.y;

    this._bindUI();
    this.syncUI();
  }

  _bindUI() {
    if (this._uiBound) return;
    this._uiBound = true;

    this.domWidget = document.getElementById('sister-widget');
    this.domIconBtn = document.getElementById('sisterIconBtn');
    this.domStatusDot = document.getElementById('sisterStatusDot');
    this.domAlertBadge = document.getElementById('sisterAlertBadge');
    this.domMenuPanel = document.getElementById('sisterMenuPanel');
    this.domStatePill = document.getElementById('sisterStatePill');
    this.domCmdOpenWin = document.getElementById('sisterCmdOpenWin');
    this.domCmdOpenWinSub = document.getElementById('sisterCmdOpenWinSub');
    this.domCmdCleanToys = document.getElementById('sisterCmdCleanToys');
    this.domCmdCleanToysSub = document.getElementById('sisterCmdCleanToysSub');
    this.domCmdGiveChoco = document.getElementById('sisterCmdGiveChoco');
    this.domCmdGiveChocoSub = document.getElementById('sisterCmdGiveChocoSub');
    this.domCmdGivePhone = document.getElementById('sisterCmdGivePhone');
    this.domCmdGivePhoneSub = document.getElementById('sisterCmdGivePhoneSub');
    this.domPromptCard = document.getElementById('sisterPromptCard');
    this.domPromptText = document.getElementById('sisterPromptText');
    this.domYesBtn = document.getElementById('sisterYesBtn');
    this.domNoBtn = document.getElementById('sisterNoBtn');
    this.domDrawingCard = document.getElementById('sisterDrawingCard');
    this.domDrawTimerTxt = document.getElementById('sisterDrawTimerTxt');
    this.domDrawArt = document.getElementById('sisterDrawArt');
    this.domDrawCaption = document.getElementById('sisterDrawCaption');
    this.domDrawTimerBar = document.getElementById('sisterDrawTimerBar');
    this.domDrawBtnA = document.getElementById('sisterDrawBtnA');
    this.domDrawBtnB = document.getElementById('sisterDrawBtnB');
    this.domDrawIgnoreBtn = document.getElementById('sisterDrawIgnoreBtn');

    if (this.domIconBtn) {
      this.domIconBtn.addEventListener('click', () => {
        if (gameState.isPaused || gameState.isGameOver) return;
        this.menuOpen = !this.menuOpen;
        this.syncUI();
        this.domIconBtn.blur();
      });
    }
    if (this.domCmdOpenWin) {
      this.domCmdOpenWin.addEventListener('click', () => {
        this.commandOpenWindow();
        this.domCmdOpenWin.blur();
      });
    }
    if (this.domCmdCleanToys) {
      this.domCmdCleanToys.addEventListener('click', () => {
        this.commandCleanToys();
        this.domCmdCleanToys.blur();
      });
    }
    if (this.domCmdGiveChoco) {
      this.domCmdGiveChoco.addEventListener('click', () => {
        this.commandGiveChocolate();
        this.domCmdGiveChoco.blur();
      });
    }
    if (this.domCmdGivePhone) {
      this.domCmdGivePhone.addEventListener('click', () => {
        this.commandGivePhone();
        this.domCmdGivePhone.blur();
      });
    }
    if (this.domYesBtn) {
      this.domYesBtn.addEventListener('click', () => {
        this.answerCandyPrompt(true);
        this.domYesBtn.blur();
      });
    }
    if (this.domNoBtn) {
      this.domNoBtn.addEventListener('click', () => {
        this.answerCandyPrompt(false);
        this.domNoBtn.blur();
      });
    }
    if (this.domDrawBtnA) {
      this.domDrawBtnA.addEventListener('click', () => {
        this.answerDrawing(0);
        this.domDrawBtnA.blur();
      });
    }
    if (this.domDrawBtnB) {
      this.domDrawBtnB.addEventListener('click', () => {
        this.answerDrawing(1);
        this.domDrawBtnB.blur();
      });
    }
    if (this.domDrawIgnoreBtn) {
      this.domDrawIgnoreBtn.addEventListener('click', () => {
        this.answerDrawing('ignore');
        this.domDrawIgnoreBtn.blur();
      });
    }
  }

  reset() {
    this.state = 'OUTSIDE';
    this.waypoints = [];
    this.heldItems = [];
    this._targetBox = null;
    this.promptMode = null;
    this.expectingCandyYes = false;
    this.satisfiedDeliveriesLeft = 0;
    this.missedChocoCount = 0;
    this.declinedCurrentDrone = false;
    this.outsideTimer = 90.0;
    this._lastUiKey = '';
    this.visitTimer = 0;
    this.wanderTimer = 0;
    this.mischiefCooldown = this._nextMischiefCooldown();
    this.acMeddleCooldown = 0;
    this.acMeddleType = null;
    this.wantsPhone = false;
    this.phoneRetryTimer = 0;
    this.phoneShooCount = 0;
    this.phoneHoldTimer = 0;
    this.phoneSabotageDelay = 0;
    this.cleanTimeoutTimer = 0;
    this.stareTimer = 0;
    this.playTimer = 0;
    this.playKind = 'lego';
    this.playIsMischief = false;
    this.happyMoodTimer = 0;
    this.singNotes = [];
    this.singTimer = 0;
    this.singNoteTimer = 0;
    this.singChirpTimer = 0;
    this.singChatTimer = 0;
    this.currentDrawing = null;
    this.drawChoices = [];
    this.drawTimer = 0;
    this.cryTimer = 0;
    this.crySfxTimer = 0;
    this.cryChatTimer = 0;
    this.deskShakeTimer = 0;
    this.deskShakeJolt = 0;
    this.evadeTimer = 0;
    this.holdBoxTimer = 0;
    this.talkBubble = '';
    this.talkTimer = 0;
    this.menuOpen = false;
    this.speed = 95;
    this._stopSinging();
    this._stopDrawingModifiers();

    const doorPt = (typeof NAV !== 'undefined' && NAV.door) ? NAV.door : { x: 920, y: 220 };
    this.x = doorPt.x;
    this.y = doorPt.y;
    this.syncUI();
  }

  refreshLayout() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    this.radius = Math.max(9, Math.round(13 * s));
    if (this.state === 'OUTSIDE' && typeof NAV !== 'undefined' && NAV.door) {
      this.x = NAV.door.x;
      this.y = NAV.door.y;
    }
  }

  isInRoom() {
    return this.state !== 'OUTSIDE' && this.state !== 'LEAVING';
  }

  isWaitingCandyAnswer() {
    return this.state === 'ASKING_CANDY';
  }

  isGoingToWindowForBox() {
    return this.state === 'GOING_TO_WINDOW_SIDE';
  }

  isWaitingForDrop() {
    return this.state === 'GOING_TO_WINDOW_SIDE' || this.state === 'WAITING_FOR_DROP' || this.state === 'PICKING_DROPPED_BOX' || this.state === 'CHECKING_DROPPED_BOX';
  }

  hasPhone() {
    return this.state === 'PLAYING_PHONE';
  }

  _isPhoneBusyWithGfCall() {
    return typeof gf !== 'undefined' && gf &&
      (gf.mode === 'call' || gf.mode === 'call_retry' || gf.isPlayerOnCall);
  }

  _isCommandableState() {
    return this.state === 'CHILLING' || this.state === 'ENTERING' || this.state === 'GOING_TO_PLAY' || this.state === 'PLAYING_TOYS' || this.state === 'SINGING' || this.state === 'GOING_TO_AC' || this.state === 'GOING_TO_PHONE' || this.state === 'PLAYING_PHONE' || this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN';
  }

  _nextMischiefCooldown() {
    return 30.0 + Math.random() * 20.0;
  }

  _enterChilling(cooldown = null) {
    this.waypoints = [];
    this.stareTimer = 0;
    const cd = (typeof cooldown === 'number') ? cooldown : this._nextMischiefCooldown();
    this.mischiefCooldown = Math.max(this.mischiefCooldown, cd);
    this.acMeddleCooldown = Math.max(this.acMeddleCooldown, 8.0);
    this.state = 'CHILLING';
  }

  _isCatOnDesk() {
    if (typeof cat === 'undefined' || !cat) return false;
    if (['STARING', 'ON_KEYBOARD', 'ON_CASING', 'SHAKING'].includes(cat.state)) return true;
    if (cat.state === 'PATHING' && typeof POS !== 'undefined' && POS.desk) {
      const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
      const dcX = POS.desk.x + POS.desk.w / 2;
      const dcY = POS.desk.y + POS.desk.h / 2;
      if (Math.hypot(cat.x - dcX, cat.y - dcY) <= 130 * s) return true;
    }
    return false;
  }

  _getScreenStareSpot() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const desk = (typeof POS !== 'undefined' && POS.desk) ? POS.desk : { x: 483, y: 151, w: 409, h: 133 };
    const chair = (typeof POS !== 'undefined' && POS.chair) ? POS.chair : { x: 680, y: 385, r: 26 };
    const minRightOfChair = chair.x + (chair.r || 24) + 18 * s;
    const x = Math.min(desk.x + desk.w - 16 * s, Math.max(minRightOfChair, desk.x + desk.w - 28 * s));
    const y = desk.y + desk.h + 18 * s;
    return { x, y };
  }

  _startScreenStare() {
    if (this._isCatOnDesk()) return false;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const spot = this._getScreenStareSpot();
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
    this.menuOpen = false;
    this.speed = 96 * s;
    this.waypoints = [{ x: this.x, y: aisleY }, { x: spot.x, y: aisleY }, spot];
    this.state = 'GOING_TO_STARE';
    this._say('Whatcha playing? 👀', 5.0);
    this.syncUI();
    return true;
  }

  _onReachedScreenStare() {
    if (this._isCatOnDesk()) {
      this._enterChilling(10.0);
      this._say('Whoa cat on desk! 🐱', 2.5);
      this.syncUI();
      return;
    }
    this.state = 'STARING_SCREEN';
    this.stareTimer = 6.5;
    this._say('Are ya winning? 🎮 Let me play!!', 7.0);
    if (typeof sfx !== 'undefined') sfx.playBeep(680, 'sine', 0.1);
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#f472b6;font-weight:bold;">👀 Lil Sister is staring at your monitor! Shoo [E / Click] before she sabotages you!</span>', 'neutral');
    }
    this.syncUI();
  }

  _shooFromStare() {
    if (this.state !== 'GOING_TO_STARE' && this.state !== 'STARING_SCREEN') return;
    this._enterChilling();
    this._say('Okayy geez!! 😒', 2.8);
    if (typeof sfx !== 'undefined') sfx.shoo();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">👋 Shooed Lil Sister away from your monitor!</span>', 'neutral');
    }
    this.syncUI();
  }

  _onStareIgnored() {
    this.stareTimer = 0;
    const canUnplug = typeof peripherals !== 'undefined' && peripherals && peripherals.gamepadPlugged;
    if (canUnplug && Math.random() < 0.5) {
      peripherals.unplugDevice('gamepad');
      if (typeof sfx !== 'undefined') {
        sfx.disconnect();
        sfx.thud();
      }
      this._enterChilling();
      this._say('My turn!! *YANK* 🔌😜', 3.5);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🔌💢 Ignored Lil Sis! She pulled out your gamepad USB cord!</span>', 'toxic');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'LilSister',
          text: '👧🔌 "LET ME PLAY!!" Lil Sis yanked the gamepad cord out of the PC!!',
          color: '#ef4444'
        });
      }
      this.syncUI();
      return;
    }

    // Violent table shake punishment
    this.state = 'SHAKING_DESK';
    this.deskShakeTimer = 4.5;
    this.deskShakeJolt = 0.85;
    this._say('LET ME PLAY!! 💢', 4.5);
    if (typeof innerGame !== 'undefined' && innerGame) {
      innerGame.applySpeedModifier('sisterDraw', -28, 4.5);
      innerGame.screenShake = Math.max(innerGame.screenShake, 0.95);
    }
    if (typeof sfx !== 'undefined') sfx.thud();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">💢 Ignored Lil Sis! She is violently shaking your desk (-28% Speed)!</span>', 'toxic');
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'LilSister',
        text: '💢 "ARE YA WINNING?!" Lil Sis is shaking the whole desk!',
        color: '#ef4444'
      });
    }
    this.syncUI();
  }

  _stopSinging() {
    this.singTimer = 0;
    if (typeof innerGame !== 'undefined' && innerGame && typeof innerGame.applySpeedModifier === 'function') {
      innerGame.applySpeedModifier('sisterSing', 0, 0);
    }
    if (typeof sfx !== 'undefined' && sfx && typeof sfx.setMusicDuck === 'function') {
      sfx.setMusicDuck(1.0);
    }
  }

  _stopDrawingModifiers() {
    this.deskShakeJolt = 0;
    if (typeof innerGame !== 'undefined' && innerGame && typeof innerGame.applySpeedModifier === 'function') {
      innerGame.applySpeedModifier('sisterDraw', 0, 0);
    }
  }

  canInterceptOpenWindowDelivery() {
    if (this.satisfiedDeliveriesLeft > 0 || this.declinedCurrentDrone) return false;
    return this._isCommandableState();
  }

  _consumeSatisfiedDelivery() {
    if (this.satisfiedDeliveriesLeft <= 0) return;
    this.satisfiedDeliveriesLeft = Math.max(0, this.satisfiedDeliveriesLeft - 1);
    if (this.satisfiedDeliveriesLeft === 0) {
      this._say('Craving chocolate again! 🍫', 3.5);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f472b6;font-weight:bold;">🍫 Lil Sister\'s chocolate cravings are back!</span>', 'neutral');
      }
    }
    this.syncUI();
  }

  onExternalDeliveryDropped(droppedBox) {
    // If she's already waiting/picking this drop at the window, _handlePickedItems handles the counter
    if (this.state === 'GOING_TO_WINDOW_SIDE' || this.state === 'WAITING_FOR_DROP' || this.state === 'PICKING_DROPPED_BOX') {
      return;
    }
    if (this.satisfiedDeliveriesLeft > 0) {
      if (droppedBox) droppedBox.checkedBySister = true;
      this._consumeSatisfiedDelivery();
    } else if (!this.isInRoom() && droppedBox) {
      // Only check boxes if she is currently in the room
      droppedBox.checkedBySister = true;
    }
  }

  interceptManualBoxCollect(box, index) {
    if (!box) return false;
    box.checkedBySister = true;
    if (this._targetBox === box) {
      this._targetBox = null;
      if (this.state === 'CHECKING_DROPPED_BOX' || this.state === 'PICKING_DROPPED_BOX') {
        this.state = 'CHILLING';
      }
    }
    if (!this.isInRoom() || this.satisfiedDeliveriesLeft > 0) {
      return false;
    }

    const hasChoco = box.items.some(id => {
      const def = storeManager.getItem(id);
      return !!(def && def.isChocolate);
    });
    if (hasChoco) {
      return false;
    }

    this.missedChocoCount += 1;
    if (this.missedChocoCount < 2) {
      this._say('😒 No chocolate? Next time!!', 3.5);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">😒 Lil Sis: No chocolate?! Next delivery better have one! (1/2)</span>', 'neutral');
      }
      this.syncUI();
      return false;
    }

    // Missed chocolate 2 deliveries in a row -> she snatches the box and runs!
    this.missedChocoCount = 0;
    const stolenItems = [...box.items];
    storeManager.droppedBoxes.splice(index, 1);
    this._startStolenBoxKeep(stolenItems, 'missed2');
    return true;
  }

  onOpenWindowDeliveryArrived() {
    if (!this.canInterceptOpenWindowDelivery()) return;
    this._stopSinging();
    this.acMeddleType = null;
    this.promptMode = 'open_window';
    this.state = 'ASKING_CANDY';
    this.waypoints = [];
    this.menuOpen = false;
    this._say('Ooh delivery! Chocolate for me? 🍫', 12.0);
    if (typeof sfx !== 'undefined') sfx.playBeep(640, 'sine', 0.12);
    this.syncUI();
  }

  onDroneNotAtWindow() {
    this.declinedCurrentDrone = false;
    if (this.state === 'ASKING_CANDY' || this.state === 'GOING_TO_WINDOW_SIDE' || this.state === 'WAITING_FOR_DROP') {
      const hasUncheckedBox = typeof storeManager !== 'undefined' && storeManager &&
        storeManager.droppedBoxes.some(b => !b.checkedBySister);
      if (this.state === 'WAITING_FOR_DROP' && hasUncheckedBox) return;
      this.promptMode = null;
      this.waypoints = [];
      this._targetBox = null;
      this.state = 'CHILLING';
      this._say('Drone left...', 2.5);
      this.syncUI();
    }
  }

  commandOpenWindow() {
    if (gameState.isPaused || gameState.isGameOver) return;
    const winClosed = typeof windowState === 'undefined' || !windowState.isRightHalfOpen;
    const droneWaiting = typeof storeManager !== 'undefined' && storeManager &&
      storeManager.drone && storeManager.drone.state === 'AT_WINDOW' && storeManager.drone.kickingWait <= 0;

    if (!this.isInRoom()) {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;">Lil Sister is not in the room right now!</span>', 'neutral');
      }
      return;
    }
    if (!winClosed || !droneWaiting) return;
    if (!this._isCommandableState()) return;

    if (this.satisfiedDeliveriesLeft > 0) {
      // Still satisfied from previous chocolate: opens window without asking for candy
      this.menuOpen = false;
      this._startOpenWindowRun(false);
      return;
    }

    storeManager.drone.waitTimer = Math.max(storeManager.drone.waitTimer, 12);
    this.promptMode = 'closed_window';
    this.state = 'ASKING_CANDY';
    this.waypoints = [];
    this.menuOpen = false;
    this._stopSinging();
    this.acMeddleType = null;
    this._say('Did u buy candy for me?? 🍫', 12.0);
    if (typeof sfx !== 'undefined') sfx.playBeep(660, 'sine', 0.10);
    this.syncUI();
  }

  commandCleanToys() {
    if (gameState.isPaused || gameState.isGameOver) return;
    if (!this.isInRoom() || !this._isCommandableState()) return;
    if (typeof hazards === 'undefined' || !hazards || hazards.items.length === 0) return;
    if (typeof storeManager === 'undefined' || !storeManager || (storeManager.inventory['chocolate_bar'] || 0) < 1) return;

    // Consume 1 chocolate bar from player's inventory
    storeManager.inventory['chocolate_bar'] -= 1;
    storeManager.renderSnackBar();
    this.satisfiedDeliveriesLeft = 2;
    this.missedChocoCount = 0;
    this.wantsPhone = false;
    this.phoneShooCount = 0;
    this.phoneRetryTimer = 0;
    this.happyMoodTimer = Math.max(this.happyMoodTimer, 30.0);
    this._stopSinging();

    this.menuOpen = false;
    this.waypoints = [];
    this.playTimer = 0;
    this.acMeddleType = null;
    this.state = 'CLEANING_TOYS';
    this.cleanTimeoutTimer = 18.0;
    this.speed = 185 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
    this._say('YAY 🍫! Cleaning toys! 🧹', 5.0);
    if (typeof sfx !== 'undefined') {
      sfx.eatSnack();
      sfx.bonus();
    }
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#f472b6;font-weight:bold;">🍫🧹 Gave Lil Sis a Chocolate Bar — cleaning up all her toys!</span>', 'bonus');
    }
    this.syncUI();
  }

  commandGiveChocolate() {
    if (gameState.isPaused || gameState.isGameOver) return;
    const canSoothePhoneCry = this.state === 'CRYING' && this.wantsPhone;
    if (!this.isInRoom() || (!this._isCommandableState() && !canSoothePhoneCry)) return;
    if (typeof storeManager === 'undefined' || !storeManager || (storeManager.inventory['chocolate_bar'] || 0) < 1) return;

    storeManager.inventory['chocolate_bar'] -= 1;
    storeManager.renderSnackBar();
    this.satisfiedDeliveriesLeft = 2;
    this.missedChocoCount = 0;
    this.happyMoodTimer = 50.0;
    this.mischiefCooldown = Math.max(this.mischiefCooldown, 50.0);
    this.acMeddleCooldown = Math.max(this.acMeddleCooldown, 50.0);
    this.acMeddleType = null;
    this.wantsPhone = false;
    this.phoneShooCount = 0;
    this.phoneRetryTimer = 0;
    this.phoneHoldTimer = 0;
    this.cryTimer = 0;
    this._stopSinging();
    this._stopDrawingModifiers();

    this.menuOpen = false;
    this.waypoints = [];
    this.playTimer = 0;
    this.state = 'CHILLING';
    this._say('YAY!! Chocolate!! 🍫😍', 4.0);
    if (typeof sfx !== 'undefined') {
      sfx.eatSnack();
      sfx.bonus();
    }
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#f472b6;font-weight:bold;">🍫😍 Gave Lil Sis Chocolate! Happy & quiet for 50s!</span>', 'bonus');
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'LilSister',
        text: '🍫 Lil Sis got chocolate and is happily vibing quietly!',
        color: '#f472b6'
      });
    }
    this.syncUI();
  }

  _shushSinging() {
    if (this.state !== 'SINGING') return;
    this._stopSinging();
    this.mischiefCooldown = this._nextMischiefCooldown();
    this.state = 'CHILLING';
    this._say('Shhh? Fine... 😒', 3.0);
    if (typeof sfx !== 'undefined') sfx.shoo();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🤫 Shushed Lil Sister!</span>', 'neutral');
    }
    this.syncUI();
  }

  _startACMeddle(kind) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const rem = (typeof POS !== 'undefined' && POS.acRemote) ? POS.acRemote : { x: 780, y: 240 };
    const desk = (typeof POS !== 'undefined' && POS.desk) ? POS.desk : { x: 495, y: 155, w: 375, h: 134 };
    const target = {
      x: Math.min(desk.x + desk.w + 18 * s, rem.x + 8 * s),
      y: desk.y + desk.h + 18 * s
    };
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;

    this.acMeddleType = kind;
    this.speed = 88 * s;
    this.waypoints = [{ x: this.x, y: aisleY }, { x: target.x, y: aisleY }, target];
    this.state = 'GOING_TO_AC';
    // No warning banner — she only yells too cold / so hot!
    this._say(kind === 'cold' ? 'Too cold!! 🥶' : 'So hot!! 🥵', 8.0);
    this.syncUI();
  }

  _shooFromAC() {
    if (this.state !== 'GOING_TO_AC') return;
    this.acMeddleCooldown = 60.0;
    this.acMeddleType = null;
    this.waypoints = [];
    this.state = 'CHILLING';
    this._say('Fine! 😒', 2.8);
    if (typeof sfx !== 'undefined') sfx.shoo();
    this.syncUI();
  }

  _onReachedACRemote() {
    const kind = this.acMeddleType;
    this.acMeddleType = null;
    this.acMeddleCooldown = 60.0;

    if (typeof powerState !== 'undefined' && powerState) {
      if (kind === 'hot' && !powerState.acOn) {
        powerState.acOn = true;
        powerState.acMode = 25;
        if (typeof sfx !== 'undefined') sfx.acBeep(true);
        this._say('Ahh cooler!! ❄️', 3.0);
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'LilSister',
            text: '🥵 Lil Sister turned ON the AC without closing the window!',
            color: '#f59e0b'
          });
        }
      } else if (kind === 'cold' && powerState.acOn) {
        if (powerState.acMode === 16) powerState.acMode = 20;
        else if (powerState.acMode === 20) powerState.acMode = 25;
        else powerState.acOn = false;
        if (typeof sfx !== 'undefined') sfx.acBeep(powerState.acOn);
        this._say('Much better!! 🧣', 3.0);
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'LilSister',
            text: '🥶 Lil Sister warmed up the AC because she was freezing!',
            color: '#38bdf8'
          });
        }
      }
    }

    this.state = 'CHILLING';
    this.syncUI();
  }

  commandGivePhone() {
    if (gameState.isPaused || gameState.isGameOver) return;
    const canTakePhone = this._isCommandableState() || (this.state === 'CRYING' && this.wantsPhone);
    if (!this.isInRoom() || !canTakePhone || this.hasPhone()) return;
    if (!this.wantsPhone && this.state !== 'GOING_TO_PHONE') return;
    if (this._isPhoneBusyWithGfCall()) {
      if (typeof donationManager !== 'undefined' && donationManager) {
        const msg = (gf && gf.isPlayerOnCall)
          ? '<span style="color:#f59e0b;">You\'re on a call with GF right now!</span>'
          : '<span style="color:#f59e0b;">Answer GF call before giving away your phone!</span>';
        donationManager.showToast(msg, 'neutral');
      }
      return;
    }
    this._givePhoneToSister(true);
  }

  _getPhoneStandTarget() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const phone = (typeof POS !== 'undefined' && POS.phone) ? POS.phone : { x: 640, y: 240 };
    const desk = (typeof POS !== 'undefined' && POS.desk) ? POS.desk : { x: 495, y: 155, w: 375, h: 134 };
    const chair = (typeof POS !== 'undefined' && POS.chair) ? POS.chair : { x: 680, y: 385, r: 26 };
    const standY = desk.y + desk.h + 20 * s;
    const clearX = (chair.r || 26) + this.radius + 16 * s;
    const rightX = Math.min(desk.x + desk.w - 18 * s, Math.max(phone.x + 48 * s, chair.x + clearX));
    const leftX = Math.max(desk.x + 18 * s, chair.x - clearX);
    let chosenX = rightX;
    if (typeof player !== 'undefined' && player) {
      const dRight = Math.hypot(rightX - player.x, standY - player.y);
      const dLeft = Math.hypot(leftX - player.x, standY - player.y);
      const minPlayerClear = (player.radius || 15) + this.radius + 10 * s;
      if (dRight < minPlayerClear && dLeft > dRight) chosenX = leftX;
    }
    return { x: chosenX, y: standY };
  }

  _separateFromPlayer() {
    if (typeof player === 'undefined' || !player) return;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const minDist = (player.radius || 15) + this.radius + 8 * s;
    let dx = this.x - player.x;
    let dy = this.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < minDist) {
      if (dist < 0.01) {
        dx = 1;
        dy = 0.2;
      } else {
        dx /= dist;
        dy /= dist;
      }
      this.x = player.x + dx * minDist;
      this.y = player.y + dy * minDist;
      this._clampAndCollide();
    }
  }

  _startPhoneHarass() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const target = this._getPhoneStandTarget();
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;

    this.wantsPhone = true;
    this.menuOpen = false;
    this.speed = 92 * s;
    this.waypoints = [{ x: this.x, y: aisleY }, { x: target.x, y: aisleY }, target];
    this.state = 'GOING_TO_PHONE';
    this._say(this.phoneShooCount > 0 ? 'Gimme phone NOW!! 📱' : 'Give me phoneeee!! 📱', 10.0);
    if (typeof sfx !== 'undefined') sfx.playBeep(620, 'sine', 0.1);
    this.syncUI();
  }

  _shooFromPhone() {
    if (this.state !== 'GOING_TO_PHONE') return;
    this.waypoints = [];
    this.phoneShooCount += 1;
    this.phoneRetryTimer = 20.0;
    this.mischiefCooldown = Math.max(this.mischiefCooldown, 20.0);
    if (typeof sfx !== 'undefined') sfx.shoo();

    if (this.phoneShooCount === 1) {
      this.state = 'CHILLING';
      this._say('Ughh I will be back!! 😠', 3.0);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">👋 Shooed Lil Sis away! She\'ll nag for your phone again in 20s unless given 🍫!</span>', 'neutral');
      }
    } else {
      this.state = 'CRYING';
      this.cryTimer = 9.0;
      this.crySfxTimer = 0.15;
      this.cryChatTimer = 0.25;
      this._say('WAAAAH!! WANNA PLAY PHONE!! 😭', 9.0);
      if (typeof innerGame !== 'undefined' && innerGame) {
        innerGame.applySpeedModifier('sisterDraw', -35, 9.0);
      }
      if (typeof sfx !== 'undefined') sfx.playBeep(260, 'sawtooth', 0.22, 0.12);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">😭 Shooed Lil Sis again! She\'s crying (-35% Speed) & wants your phone!</span>', 'toxic');
      }
    }
    this.syncUI();
  }

  _givePhoneToSister(fromCommand) {
    this.menuOpen = false;
    this.waypoints = [];
    this.wantsPhone = false;
    this.phoneShooCount = 0;
    this.phoneRetryTimer = 0;
    this.cryTimer = 0;
    this.playTimer = 0;
    this.acMeddleType = null;
    this._stopSinging();
    this._stopDrawingModifiers();

    this.state = 'PLAYING_PHONE';
    this.phoneHoldTimer = 14.0;
    this.phoneSabotageDelay = 0.9;
    this._separateFromPlayer();
    this._say('Yay phone games!! 🎮📱', 4.5);
    if (typeof gf !== 'undefined' && gf && gf.isOpen) {
      if (gf.mode === 'text' && gf.current) {
        gf.mode = 'unread';
        gf.timer = Math.max(2, gf.timer || 0);
        if (typeof gf.closeThread === 'function') gf.closeThread();
      } else if (gf.mode === 'note' && typeof gf.endThread === 'function') {
        gf.endThread();
      } else if (typeof gf.closeThread === 'function') {
        gf.closeThread();
      }
    }
    if (typeof sfx !== 'undefined') sfx.playBeep(760, 'sine', 0.11);
    if (typeof donationManager !== 'undefined' && donationManager) {
      const msg = fromCommand
        ? '<span style="color:#f472b6;font-weight:bold;">📱 Handed phone to Lil Sis! Careful if GF texts...</span>'
        : '<span style="color:#ef4444;font-weight:bold;">📱 Lil Sister grabbed your phone from the desk to play games!</span>';
      donationManager.showToast(msg, fromCommand ? 'neutral' : 'toxic');
    }
    if (typeof chatManager !== 'undefined' && chatManager && !fromCommand) {
      chatManager.messages.push({
        user: 'LilSister',
        text: 'yoinked his phone for roblox lol 📱🏃‍♀️',
        color: '#f472b6'
      });
    }
    this.syncUI();
  }

  _onReachedPhone() {
    if (this._isPhoneBusyWithGfCall()) {
      this.phoneRetryTimer = 20.0;
      this.mischiefCooldown = Math.max(this.mischiefCooldown, 20.0);
      this.state = 'CHILLING';
      this._say(gf && gf.isPlayerOnCall ? 'Oh ur on call.. 🙄' : 'Eek GF calling!! 📱💨', 2.8);
      this.syncUI();
      return;
    }
    this._givePhoneToSister(false);
  }

  _startDrawingMischief() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const chair = (typeof POS !== 'undefined' && POS.chair) ? POS.chair : { x: 680, y: 385 };
    const showSpot = {
      x: Math.max((typeof ROOM !== 'undefined' ? ROOM.x + 40 : 60), chair.x - 42 * s),
      y: chair.y + 10 * s
    };
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
    this.waypoints = [{ x: this.x, y: aisleY }, { x: showSpot.x, y: aisleY }, showSpot];
    this.speed = 125 * s;
    this.state = 'GOING_TO_SHOW_DRAWING';
    this._say('Look what I drew!! 🎨', 3.5);
    this.syncUI();
  }

  _openDrawingPrompt() {
    const def = SISTER_DRAWINGS[Math.floor(Math.random() * SISTER_DRAWINGS.length)];
    this.currentDrawing = def;
    const opts = [
      { kind: 'good', text: def.good },
      { kind: 'bad', text: def.bad }
    ];
    if (Math.random() < 0.5) opts.reverse();
    this.drawChoices = opts;
    this.drawTimer = this.drawMaxDuration;
    if (this.domDrawArt) this.domDrawArt.dataset.caption = '';
    this.menuOpen = false;
    this.state = 'SHOWING_DRAWING';
    this._say('Rate my drawing!! 🎨', 10.5);
    if (typeof sfx !== 'undefined') sfx.playBeep(700, 'sine', 0.11);
    this.syncUI();
  }

  answerDrawing(choice) {
    if (this.state !== 'SHOWING_DRAWING') return;
    let kind = 'ignore';
    if (choice === 0 || choice === 1) {
      kind = this.drawChoices[choice] ? this.drawChoices[choice].kind : 'ignore';
    }

    this.currentDrawing = null;
    this.drawChoices = [];
    this.drawTimer = 0;

    if (kind === 'good') {
      this.mischiefCooldown = this._nextMischiefCooldown();
      this.happyMoodTimer = Math.max(this.happyMoodTimer, 20.0);
      this.state = 'CHILLING';
      this._say('YAY!! TYSM!! 💖🎨', 3.5);
      if (typeof gameState !== 'undefined' && !gameState.isGameOver) {
        gameState.sanity = Math.min(100, gameState.sanity + 2);
      }
      if (typeof sfx !== 'undefined') sfx.bonus();
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎨 Lil Sister loved your praise! (+2 Sanity)</span>', 'bonus');
      }
      this.syncUI();
      return;
    }

    if (kind === 'bad') {
      this.state = 'CRYING';
      this.cryTimer = 9.0;
      this.crySfxTimer = 0.15;
      this.cryChatTimer = 0.25;
      this._say('WAAAAH!! 😭😭😭', 9.0);
      if (typeof innerGame !== 'undefined' && innerGame) {
        innerGame.applySpeedModifier('sisterDraw', -35, 9.0);
      }
      if (typeof sfx !== 'undefined') sfx.playBeep(260, 'sawtooth', 0.22, 0.12);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">😭 YOU MADE LIL SIS CRY! (-35% Speed for 9s!)</span>', 'toxic');
      }
      this.syncUI();
      return;
    }

    // Ignored / waited too long -> shakes the table!
    this.state = 'SHAKING_DESK';
    this.deskShakeTimer = 4.0;
    this.deskShakeJolt = 0.65;
    this._say('PAY ATTENTION!! 💢', 4.0);
    if (typeof innerGame !== 'undefined' && innerGame) {
      innerGame.applySpeedModifier('sisterDraw', -22, 4.0);
      innerGame.screenShake = Math.max(innerGame.screenShake, 0.85);
    }
    if (typeof sfx !== 'undefined') sfx.thud();
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">💢 Ignored drawing! Lil Sis is shaking the desk (-22% Speed)!</span>', 'toxic');
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'LilSister',
        text: '💢 "LOOK AT MY DRAWING!!" Lil Sis is shaking your whole desk!',
        color: '#f59e0b'
      });
    }
    this.syncUI();
  }

  _startOpenWindowRun(expectingCandyYes) {
    this._stopSinging();
    this.expectingCandyYes = !!expectingCandyYes;
    this.state = 'GOING_TO_WINDOW_SIDE';
    this.speed = 160 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
    const sideSpot = this._getWindowSideSpot();
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : sideSpot.y + 40;
    this.waypoints = [
      { x: this.x, y: aisleY },
      { x: sideSpot.x, y: aisleY },
      sideSpot
    ];
    this._say(this.satisfiedDeliveriesLeft > 0 ? 'Sure! Opening window! 😊' : 'Walking to window...', 5.0);
    this.syncUI();
  }

  answerCandyPrompt(boughtCandy) {
    if (this.state !== 'ASKING_CANDY') return;
    const mode = this.promptMode;
    this.promptMode = null;

    if (!boughtCandy) {
      if (mode === 'open_window') {
        this.declinedCurrentDrone = true;
      }
      this.state = 'CHILLING';
      this._say('Hmph... get it yourself! 😒', 3.0);
      if (typeof sfx !== 'undefined') sfx.playBeep(300, 'triangle', 0.10);
      this.syncUI();
      return;
    }

    this._startOpenWindowRun(true);
  }

  _getWindowSideSpot() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const win = (typeof POS !== 'undefined' && POS.window) ? POS.window : { x: 260, y: 54, w: 169, h: 104 };
    const wallY = (typeof ROOM !== 'undefined') ? (ROOM.y + ROOM.wallHeight) : (win.y + win.h);
    return {
      x: win.x + win.w * 0.36,
      y: wallY + 28 * s
    };
  }

  _getWindowSpot() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const win = (typeof POS !== 'undefined' && POS.window) ? POS.window : { x: 260, y: 54, w: 169, h: 104 };
    if (typeof window !== 'undefined' && window.TOXIC_SPEEDRUNNER_3D) {
      return {
        x: win.x + win.w * 0.58,
        y: win.y + win.h + 15
      };
    }
    const wallY = (typeof ROOM !== 'undefined') ? (ROOM.y + ROOM.wallHeight) : (win.y + win.h);
    return {
      x: win.x + win.w * 0.72,
      y: wallY + 24 * s
    };
  }

  _getWalkingPathToySpot() {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const winSpot = this._getWindowSpot();
    const chair = (typeof POS !== 'undefined' && POS.chair) ? POS.chair : { x: 680, y: 385 };
    const desk = (typeof POS !== 'undefined' && POS.desk) ? POS.desk : { x: 495, y: 155, w: 375, h: 134 };
    const surge = (typeof POS !== 'undefined' && POS.surgeOutlet) ? POS.surgeOutlet : { x: 470, y: 270 };
    const doorPt = (typeof NAV !== 'undefined' && NAV.door) ? NAV.door : { x: 225, y: 690 };
    const laneY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : 420;
    const aisleDoorX = (typeof NAV !== 'undefined' && NAV.aisleDoor) ? NAV.aisleDoor.x : doorPt.x;

    // Intended walking-path play zones:
    // 1. Chair <-> Window path
    // 2. Chair <-> Multiplug path
    // 3. Door mat entrance path
    const candidates = [
      {
        x: (desk.x + winSpot.x) * 0.50 + (Math.random() - 0.5) * 20 * s,
        y: (desk.y + desk.h + winSpot.y) * 0.56 + (Math.random() - 0.5) * 16 * s
      },
      {
        x: (chair.x + surge.x) * 0.48 + (Math.random() - 0.5) * 24 * s,
        y: desk.y + desk.h + (24 + Math.random() * 14) * s
      },
      {
        x: aisleDoorX + (Math.random() - 0.5) * 20 * s,
        y: (doorPt.y + laneY) * 0.52 + (Math.random() - 0.5) * 24 * s
      },
      {
        x: (aisleDoorX + desk.x) * 0.55 + (Math.random() - 0.5) * 22 * s,
        y: laneY + (Math.random() - 0.5) * 16 * s
      }
    ];

    const items = (typeof hazards !== 'undefined' && hazards) ? hazards.items : [];
    const freeSpots = candidates.filter(pt =>
      items.every(it => Math.hypot(pt.x - it.x, pt.y - it.y) >= 36 * s)
    );
    const pool = freeSpots.length > 0 ? freeSpots : candidates;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    // Clamp cleanly outside desk/bed and inside floor
    const tmp = { x: chosen.x, y: chosen.y, radius: this.radius };
    if (typeof ROOM !== 'undefined') {
      tmp.x = Math.max(ROOM.x + 26, Math.min(ROOM.x + ROOM.w - 26, tmp.x));
      tmp.y = Math.max(ROOM.y + ROOM.wallHeight + 18, Math.min(ROOM.y + ROOM.h - 24, tmp.y));
    }
    if (typeof POS !== 'undefined' && typeof resolveSolidBoxCollision === 'function') {
      if (POS.desk) resolveSolidBoxCollision(tmp, POS.desk);
      if (POS.bed) resolveSolidBoxCollision(tmp, POS.bed);
    }
    return { x: tmp.x, y: tmp.y };
  }

  _say(text, duration = 3.5) {
    this.talkBubble = text;
    this.talkTimer = duration;
  }

  _spawnIntoRoom() {
    const doorPt = (typeof NAV !== 'undefined' && NAV.door) ? NAV.door : { x: 920, y: 220 };
    const aisleDoorPt = (typeof NAV !== 'undefined' && NAV.aisleDoor) ? NAV.aisleDoor : { x: 920, y: 340 };
    const restSpot = (typeof NAV !== 'undefined' && NAV.bedSide) ? NAV.bedSide : { x: 200, y: 340 };

    this.x = doorPt.x;
    this.y = doorPt.y;
    this.speed = 105 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
    this.visitTimer = 32 + Math.random() * 14;
    this.wanderTimer = 3.5 + Math.random() * 3.0;
    this.waypoints = [
      { x: aisleDoorPt.x, y: aisleDoorPt.y },
      { x: restSpot.x, y: aisleDoorPt.y },
      { x: restSpot.x, y: restSpot.y }
    ];
    this.state = 'ENTERING';
    this._say('Heya! 👀', 2.4);
    this.syncUI();
  }

  _routeToExit() {
    const doorPt = (typeof NAV !== 'undefined' && NAV.door) ? NAV.door : { x: 920, y: 220 };
    const aisleDoorPt = (typeof NAV !== 'undefined' && NAV.aisleDoor) ? NAV.aisleDoor : { x: 920, y: 340 };
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : aisleDoorPt.y;

    this.speed = 110 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
    this.menuOpen = false;
    this.waypoints = [
      { x: this.x, y: aisleY },
      { x: aisleDoorPt.x, y: aisleY },
      { x: doorPt.x, y: doorPt.y }
    ];
    this.state = 'LEAVING';
    this._say('Bye! 🚪', 2.0);
    this.syncUI();
  }

  _onReachedWindowSide() {
    if (typeof windowState !== 'undefined' && windowState && !windowState.isRightHalfOpen) {
      windowState.isRightHalfOpen = true;
      if (typeof sfx !== 'undefined') sfx.playBeep(520, 'sine', 0.12);
    }
    this.state = 'WAITING_FOR_DROP';
    this._say('Waiting for box... 📦', 8.0);
    this.syncUI();
  }

  _startStolenBoxKeep(items, reason) {
    this._stopSinging();
    this.heldItems = items;
    this.holdBoxTimer = 15.0;
    this.state = 'HOLDING_STOLEN_BOX';
    this.speed = 155 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
    const keepSpot = (typeof NAV !== 'undefined' && NAV.bedSide) ? NAV.bedSide : { x: 200, y: 340 };
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : keepSpot.y;
    this.waypoints = [
      { x: this.x, y: aisleY },
      { x: keepSpot.x, y: aisleY },
      { x: keepSpot.x, y: keepSpot.y }
    ];
    if (reason === 'missed2') {
      this._say('NO CHOCO 2x!! My box!! 😠', 6.0);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">😠 LIL SIS: No chocolate for 2 deliveries! She took the box!</span>', 'toxic');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'LilSister',
          text: '😠 "No chocolate for 2 deliveries!! My box now!"',
          color: '#ef4444'
        });
      }
    } else {
      this._say('YOU LIED!! 😠 My box now!', 6.0);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">😠 LIL SIS: YOU LIED! No chocolate — go get the box from her!</span>', 'toxic');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'LilSister',
          text: '😠 "YOU LIED!! There is NO chocolate!" She kept the delivery box!',
          color: '#ef4444'
        });
      }
    }
    if (typeof sfx !== 'undefined') sfx.playBeep(240, 'sawtooth', 0.22);
    this.syncUI();
  }

  _handlePickedItems(items, dropSpot) {
    if (!items || items.length === 0) {
      this.state = 'CHILLING';
      this._say('Huh? Box is empty!', 2.5);
      this.syncUI();
      return;
    }

    const expectYes = this.expectingCandyYes;
    this.expectingCandyYes = false;

    // If still satisfied from a recent chocolate, deliver everything without taking chocolate
    if (this.satisfiedDeliveriesLeft > 0 && !expectYes) {
      this.heldItems = items;
      this.state = 'DELIVERING_TO_PLAYER';
      this.speed = 165 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
      this._say('Here is your box! 😊', 4.0);
      this._consumeSatisfiedDelivery();
      return;
    }

    const hasChoco = items.some(id => {
      const def = storeManager.getItem(id);
      return !!(def && def.isChocolate);
    });

    if (hasChoco) {
      const otherItems = items.filter(id => {
        const def = storeManager.getItem(id);
        return !(def && def.isChocolate);
      });
      this.satisfiedDeliveriesLeft = 2;
      this.missedChocoCount = 0;
      this.wantsPhone = false;
      this.phoneShooCount = 0;
      this.phoneRetryTimer = 0;
      if (typeof sfx !== 'undefined') sfx.bonus();

      if (otherItems.length > 0) {
        this.heldItems = otherItems;
        this.state = 'DELIVERING_TO_PLAYER';
        this.speed = 165 * ((typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1);
        this._say('YUM Chocolate!! Bringing urs! 🍫', 5.0);
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'LilSister',
            text: '🍫 Lil Sis ate her chocolate (happy for 2 deliveries!) and is bringing your items!',
            color: '#f472b6'
          });
        }
      } else {
        this.heldItems = [];
        this.state = 'CHILLING';
        this._say('YAY! Thanks for chocolate!! 🍫💕', 4.0);
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f472b6;font-weight:bold;">🍫 Lil Sister ate the Chocolate Bar! (Happy for 2 deliveries)</span>', 'bonus');
        }
      }
      this.syncUI();
      return;
    }

    // No chocolate inside:
    if (expectYes) {
      // Player clicked Yes and lied!
      this.missedChocoCount = 0;
      this._startStolenBoxKeep(items, 'lied');
      return;
    }

    // Automatic delivery check when craving is active:
    this.missedChocoCount += 1;
    if (this.missedChocoCount < 2) {
      // 1st delivery without chocolate: leave box on floor for player and warn
      const spot = dropSpot || this._getWindowSpot();
      if (typeof storeManager !== 'undefined' && storeManager) {
        storeManager.dropCheckedBoxBackForPlayer(items, spot.x, spot.y);
      }
      this.state = 'CHILLING';
      this._say('😒 No choco? Next time!!', 3.5);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">😒 Lil Sis: No chocolate?! Better buy one next delivery! (1/2)</span>', 'neutral');
      }
      this.syncUI();
      return;
    }

    // 2nd delivery in a row without chocolate -> takes box & runs!
    this.missedChocoCount = 0;
    this._startStolenBoxKeep(items, 'missed2');
  }

  _consumeHeldStolenBox(reason) {
    const eatenItems = [...this.heldItems];
    this.heldItems = [];
    this.holdBoxTimer = 0;

    if (typeof sfx !== 'undefined') sfx.eatSnack();

    const hadChoco = (typeof storeManager !== 'undefined' && storeManager) && eatenItems.some(id => {
      const def = storeManager.getItem(id);
      return !!(def && def.isChocolate);
    });
    if (hadChoco) {
      this.satisfiedDeliveriesLeft = 2;
      this.missedChocoCount = 0;
      this.wantsPhone = false;
      this.phoneShooCount = 0;
      this.phoneRetryTimer = 0;
    }

    if (reason === 'new_delivery') {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">👧😋 New delivery! Lil Sis ate the old box she held and went for the new one!</span>', 'toxic');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'LilSister',
          text: 'Ooh new delivery! *gulp* Ate the old box, grabbing the new one! 😋',
          color: '#f59e0b'
        });
      }
    } else {
      this._enterChilling(12.0);
      this._say('*munch* Too slow! Ate it! 😋', 3.5);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">👧😋 15s up! Lil Sister ate everything in the box she was holding!</span>', 'toxic');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'LilSister',
          text: 'You took 15s! I ate everything inside your delivery box 😋',
          color: '#ef4444'
        });
      }
    }
    this.syncUI();
  }

  _giveStolenBoxToPlayer() {
    if (this.heldItems.length === 0) {
      this.holdBoxTimer = 0;
      this.state = 'CHILLING';
      return;
    }
    const items = [...this.heldItems];
    this.heldItems = [];
    this.holdBoxTimer = 0;
    if (typeof storeManager !== 'undefined' && storeManager) {
      storeManager.deliverItemsToPlayer(
        items,
        this.x,
        this.y,
        '<span style="color:#fbbf24;font-weight:bold;">📦 Caught Lil Sis and got your delivery back!</span>'
      );
    }
    this._enterChilling(12.0);
    this._say('Fine... take it!! 😤', 3.0);
    this.syncUI();
  }

  interact(p) {
    if (!p) return false;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    if (this.state === 'GOING_TO_AC' && Math.hypot(p.x - this.x, p.y - this.y) <= 75 * s) {
      this._shooFromAC();
      return true;
    }
    if (this.state === 'GOING_TO_PHONE' && Math.hypot(p.x - this.x, p.y - this.y) <= 75 * s) {
      this._shooFromPhone();
      return true;
    }
    if ((this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN') && Math.hypot(p.x - this.x, p.y - this.y) <= 75 * s) {
      this._shooFromStare();
      return true;
    }
    if (this.state === 'SINGING' && Math.hypot(p.x - this.x, p.y - this.y) <= 75 * s) {
      this._shushSinging();
      return true;
    }
    if (this.state === 'TIRED_HOLDING' && Math.hypot(p.x - this.x, p.y - this.y) <= 75 * s) {
      this._giveStolenBoxToPlayer();
      return true;
    }
    return false;
  }

  tryClick(mouseX, mouseY) {
    if (typeof player === 'undefined' || !player) return false;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    if (Math.hypot(mouseX - this.x, mouseY - this.y) <= 32 * s) {
      if (this.state === 'GOING_TO_AC') {
        if (Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
          this._shooFromAC();
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to shoo Lil Sister!</span>', 'neutral');
        }
        return true;
      }
      if (this.state === 'GOING_TO_PHONE') {
        if (Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
          this._shooFromPhone();
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to shoo Lil Sister!</span>', 'neutral');
        }
        return true;
      }
      if (this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN') {
        if (Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
          this._shooFromStare();
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to shoo Lil Sister!</span>', 'neutral');
        }
        return true;
      }
      if (this.state === 'SINGING') {
        if (Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
          this._shushSinging();
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to shush Lil Sister!</span>', 'neutral');
        }
        return true;
      }
      if (this.state === 'TIRED_HOLDING') {
        if (Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
          this._giveStolenBoxToPlayer();
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to take the box from Lil Sister!</span>', 'neutral');
        }
        return true;
      }
    }
    return false;
  }

  _stepWaypoints(dt, onDone) {
    if (this.waypoints.length === 0) {
      if (onDone) onDone();
      return;
    }
    const wp = this.waypoints[0];
    const dx = wp.x - this.x;
    const dy = wp.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = this.speed * dt;
    if (dist <= Math.max(6, step)) {
      this.x = wp.x;
      this.y = wp.y;
      this.waypoints.shift();
      if (this.waypoints.length === 0 && onDone) onDone();
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  _segmentHitsFurniture(x1, y1, x2, y2) {
    if (typeof POS === 'undefined') return false;
    const pad = this.radius + 3;
    const boxes = [POS.desk, POS.bed].filter(Boolean);
    for (const frac of [0.2, 0.4, 0.6, 0.8]) {
      const sx = x1 + (x2 - x1) * frac;
      const sy = y1 + (y2 - y1) * frac;
      for (const b of boxes) {
        if (sx >= b.x - pad && sx <= b.x + b.w + pad && sy >= b.y - pad && sy <= b.y + b.h + pad) {
          return true;
        }
      }
    }
    return false;
  }

  _stepTowardViaLane(tx, ty, dt) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
    let aimX = tx;
    let aimY = ty;
    if (this._segmentHitsFurniture(this.x, this.y, tx, ty)) {
      if (Math.abs(this.y - aisleY) > 10 * s && Math.abs(tx - this.x) > 18 * s) {
        aimX = this.x;
        aimY = aisleY;
      } else if (Math.abs(tx - this.x) > 16 * s) {
        aimX = tx;
        aimY = aisleY;
      }
    }
    const dx = aimX - this.x;
    const dy = aimY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0.5) return;
    const step = Math.min(this.speed * dt, dist);
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
  }

  _clampAndCollide() {
    if (typeof ROOM !== 'undefined') {
      this.x = Math.max(ROOM.x + 22, Math.min(ROOM.x + ROOM.w - 22, this.x));
      this.y = Math.max(ROOM.y + ROOM.wallHeight + 10, Math.min(ROOM.y + ROOM.h - 12, this.y));
    }
    if (typeof POS !== 'undefined' && typeof resolveSolidBoxCollision === 'function') {
      if (POS.desk) resolveSolidBoxCollision(this, POS.desk);
      if (POS.bed) resolveSolidBoxCollision(this, POS.bed);
    }
  }

  _stepEvade(dt) {
    if (typeof player === 'undefined' || !player || typeof NAV === 'undefined') return;
    const candidates = [
      NAV.bedSide,
      NAV.bedClear,
      NAV.aisleDesk,
      NAV.aisleDoor,
      NAV.casingSide,
      NAV.leftWall
    ].filter(Boolean);

    // Pick open floor node farthest from player (weighted slightly away from current spot to avoid getting cornered)
    let best = candidates[0];
    let bestScore = -1;
    for (const pt of candidates) {
      const distPlayer = Math.hypot(pt.x - player.x, pt.y - player.y);
      const distSelf = Math.hypot(pt.x - this.x, pt.y - this.y);
      const score = distPlayer + (distSelf > 40 ? 25 : -40);
      if (score > bestScore) {
        bestScore = score;
        best = pt;
      }
    }

    if (best) {
      const dx = best.x - this.x;
      const dy = best.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        const step = this.speed * dt;
        this.x += (dx / d) * Math.min(step, d);
        this.y += (dy / d) * Math.min(step, d);
      }
    }
    this._clampAndCollide();
  }

  update(dt, gState) {
    this._bindUI();
    if (window.DEV_OPTIONS && (window.DEV_OPTIONS.stopSister || window.DEV_OPTIONS.onlyRoam)) return;
    if (!gState || gState.isPaused || gState.isGameOver) return;

    const isStolenChase = ['HOLDING_STOLEN_BOX', 'EVADING', 'TIRED_HOLDING'].includes(this.state);
    if (this.happyMoodTimer > 0) {
      this.happyMoodTimer = Math.max(0, this.happyMoodTimer - dt);
    }
    if (this.acMeddleCooldown > 0 && !isStolenChase && this.state === 'CHILLING') {
      this.acMeddleCooldown = Math.max(0, this.acMeddleCooldown - dt);
    }
    if (this.phoneRetryTimer > 0 && !isStolenChase) {
      this.phoneRetryTimer = Math.max(0, this.phoneRetryTimer - dt);
    }

    for (let i = this.singNotes.length - 1; i >= 0; i--) {
      const n = this.singNotes[i];
      n.life += dt;
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.life >= n.maxLife) this.singNotes.splice(i, 1);
    }

    if (this.talkTimer > 0) {
      this.talkTimer = Math.max(0, this.talkTimer - dt);
      if (this.talkTimer === 0 && !['ASKING_CANDY', 'SHOWING_DRAWING', 'SINGING', 'CRYING', 'SHAKING_DESK', 'GOING_TO_AC', 'GOING_TO_PHONE', 'PLAYING_PHONE', 'GOING_TO_STARE', 'STARING_SCREEN', 'HOLDING_STOLEN_BOX', 'EVADING'].includes(this.state)) {
        this.talkBubble = '';
      }
    }

    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const droneActive = typeof storeManager !== 'undefined' && storeManager && storeManager.drone &&
      (storeManager.drone.state === 'INBOUND' || storeManager.drone.state === 'AT_WINDOW');

    switch (this.state) {
      case 'OUTSIDE':
        this.outsideTimer -= dt;
        if (this.outsideTimer <= 0) {
          this._spawnIntoRoom();
        }
        break;

      case 'ENTERING':
        this._stepWaypoints(dt, () => {
          this.state = 'CHILLING';
          this.syncUI();
        });
        break;

      case 'CHILLING': {
        // When her chocolate craving is active, check any freshly landed unchecked box!
        if (this.satisfiedDeliveriesLeft === 0 && typeof storeManager !== 'undefined' && storeManager) {
          const boxes = storeManager.droppedBoxes;
          for (let i = boxes.length - 1; i >= 0; i--) {
            if (!boxes[i].checkedBySister && boxes[i].dropAnim >= 1) {
              this._targetBox = boxes[i];
              this.expectingCandyYes = false;
              this.state = 'CHECKING_DROPPED_BOX';
              this.speed = 145 * s;
              this.waypoints = [];
              this._say('Checking box... 🍫?', 4.0);
              this.syncUI();
              break;
            }
          }
          if (this.state === 'CHECKING_DROPPED_BOX') break;
        }

        if (!droneActive && this.heldItems.length === 0) {
          if (!this.wantsPhone) {
            this.visitTimer -= dt;
            if (this.visitTimer <= 0) {
              this._routeToExit();
              break;
            }
          }
          if (this.happyMoodTimer <= 0) {
            // Persistent phone harassment returns every 20s until given phone or chocolate (never during GF call)
            if (this.wantsPhone && this.phoneRetryTimer <= 0 && !this._isPhoneBusyWithGfCall()) {
              this._startPhoneHarass();
              break;
            }
            // AC / thermostat meddling on extreme hot (>=30°C with AC off) or cold (<=20°C / 16°C mode)
            if (this.acMeddleCooldown <= 0 && typeof temperatureState !== 'undefined' && typeof powerState !== 'undefined') {
              const isHot = temperatureState.current >= 30.0 && !powerState.acOn;
              const isCold = powerState.acOn && (temperatureState.current <= 20.0 || powerState.acMode <= 16);
              if (isHot || isCold) {
                this._startACMeddle(isCold ? 'cold' : 'hot');
                break;
              }
            }

            this.mischiefCooldown = Math.max(0, this.mischiefCooldown - dt);
            if (this.mischiefCooldown <= 0) {
              const maxPiles = (typeof hazards !== 'undefined' && hazards) ? (hazards.maxPiles || 8) : 8;
              const curPiles = (typeof hazards !== 'undefined' && hazards) ? hazards.items.length : 8;
              const gfTexting = (typeof gf !== 'undefined' && gf &&
                (gf.mode === 'typing' || gf.mode === 'unread' || gf.mode === 'text' || gf.mode === 'note'));
              const pool = ['sing', 'drawing'];
              if (!this._isPhoneBusyWithGfCall()) {
                pool.push('phone');
                if (gfTexting) pool.push('phone', 'phone', 'phone'); // Higher chance to grab phone when GF texted or is typing
              }
              if (curPiles < maxPiles) pool.push('play');
              if (!this._isCatOnDesk()) pool.push('stare');
              const pick = pool[Math.floor(Math.random() * pool.length)];

              if (pick === 'stare' && this._startScreenStare()) {
                break;
              } else if (pick === 'phone') {
                this._startPhoneHarass();
                break;
              } else if (pick === 'sing') {
                this.state = 'SINGING';
                this.waypoints = [];
                this.singTimer = 15 + Math.random() * 10;
                this.singNoteTimer = 0;
                this.singChirpTimer = 0.05;
                this.singChatTimer = 0.25;
                this._say('🎵 ♪ LA LA LAAA!! ♪', 30.0);
                if (typeof innerGame !== 'undefined' && innerGame) {
                  innerGame.applySpeedModifier('sisterSing', -20, 0);
                }
                if (typeof sfx !== 'undefined' && sfx && typeof sfx.setMusicDuck === 'function') {
                  sfx.setMusicDuck(0.35);
                }
                this.syncUI();
                break;
              } else if (pick === 'drawing') {
                this._startDrawingMischief();
                break;
              } else {
                const spot = this._getWalkingPathToySpot();
                const kinds = ['lego', 'car', 'doll'];
                this.playKind = kinds[Math.floor(Math.random() * kinds.length)];
                this.playIsMischief = true;
                this.speed = 110 * s;
                const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
                this.waypoints = [{ x: this.x, y: aisleY }, { x: spot.x, y: aisleY }, spot];
                this.state = 'GOING_TO_PLAY';
                this._say('Wanna play! 🧸', 2.5);
                this.syncUI();
                break;
              }
            }
          }
        }
        if (this.waypoints.length > 0) {
          this._stepWaypoints(dt);
        } else {
          this.wanderTimer -= dt;
          if (this.wanderTimer <= 0) {
            this.wanderTimer = 3.0 + Math.random() * 2.5;
            if (!droneActive && this.heldItems.length === 0 && Math.random() < 0.75) {
              // While waiting between mischiefs, mostly sits down to play Legos (50/50 littering)
              const spots = [
                this._getWalkingPathToySpot(),
                NAV.bedSide,
                NAV.bedClear
              ].filter(Boolean);
              const spot = spots[Math.floor(Math.random() * spots.length)] || { x: this.x, y: this.y };
              this.playKind = 'lego';
              this.playIsMischief = false;
              this.speed = 88 * s;
              const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
              this.waypoints = [{ x: this.x, y: aisleY }, { x: spot.x, y: aisleY }, spot];
              this.state = 'GOING_TO_PLAY';
              this._say('Playing Legos! 🧱', 2.4);
              this.syncUI();
              break;
            }
            this.speed = 70 * s;
            const spots = [
              NAV.bedSide,
              NAV.aisleDesk,
              this._getWindowSpot(),
              NAV.bedClear
            ].filter(Boolean);
            if (spots.length > 0) {
              const nextSpot = spots[Math.floor(Math.random() * spots.length)];
              const aisleY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : this.y;
              this.waypoints = [{ x: this.x, y: aisleY }, { x: nextSpot.x, y: aisleY }, nextSpot];
            }
          }
        }
        break;
      }

      case 'GOING_TO_PLAY':
        if (!this.playIsMischief) {
          if (!droneActive && this.heldItems.length === 0 && !this.wantsPhone) {
            this.visitTimer = Math.max(0, this.visitTimer - dt);
          }
          if (this.happyMoodTimer <= 0) {
            this.mischiefCooldown = Math.max(0, this.mischiefCooldown - dt);
          }
        }
        if (this.satisfiedDeliveriesLeft === 0 && typeof storeManager !== 'undefined' && storeManager) {
          const hasUnchecked = storeManager.droppedBoxes.some(b => !b.checkedBySister && b.dropAnim >= 1);
          if (hasUnchecked) {
            this.state = 'CHILLING';
            this.waypoints = [];
            break;
          }
        }
        this._stepWaypoints(dt, () => {
          this.state = 'PLAYING_TOYS';
          this.playTimer = this.playIsMischief ? 3.5 : (4.0 + Math.random() * 2.5);
          const lines = {
            car: 'Vroom vroom! 🚗',
            doll: 'Tea party!! 🎀',
            lego: 'Building Legos! 🧱'
          };
          this._say(lines[this.playKind] || 'Playing! 🧱', this.playTimer);
          this.syncUI();
        });
        break;

      case 'PLAYING_TOYS':
        if (!this.playIsMischief) {
          if (!droneActive && this.heldItems.length === 0 && !this.wantsPhone) {
            this.visitTimer = Math.max(0, this.visitTimer - dt);
          }
          if (this.happyMoodTimer <= 0) {
            this.mischiefCooldown = Math.max(0, this.mischiefCooldown - dt);
          }
        }
        if (this.satisfiedDeliveriesLeft === 0 && typeof storeManager !== 'undefined' && storeManager) {
          const hasUnchecked = storeManager.droppedBoxes.some(b => !b.checkedBySister && b.dropAnim >= 1);
          if (hasUnchecked) {
            this.state = 'CHILLING';
            break;
          }
        }
        this.playTimer -= dt;
        if (this.playTimer <= 0) {
          if (this.playIsMischief) {
            // Scheduled littering mischief: always scatters toys + extra wide pile
            if (typeof hazards !== 'undefined' && hazards) {
              hazards.add(this.x, this.y, this.playKind);
              const kinds = ['lego', 'car', 'doll'];
              const extraKind = kinds[Math.floor(Math.random() * kinds.length)];
              const ang = Math.random() * Math.PI * 2;
              const tmp = {
                x: this.x + Math.cos(ang) * 32 * s,
                y: this.y + Math.sin(ang) * 26 * s,
                radius: this.radius
              };
              if (typeof ROOM !== 'undefined') {
                tmp.x = Math.max(ROOM.x + 26, Math.min(ROOM.x + ROOM.w - 26, tmp.x));
                tmp.y = Math.max(ROOM.y + ROOM.wallHeight + 18, Math.min(ROOM.y + ROOM.h - 24, tmp.y));
              }
              if (typeof POS !== 'undefined' && typeof resolveSolidBoxCollision === 'function') {
                if (POS.desk) resolveSolidBoxCollision(tmp, POS.desk);
                if (POS.bed) resolveSolidBoxCollision(tmp, POS.bed);
              }
              hazards.add(tmp.x, tmp.y, extraKind);
            }
            if (typeof sfx !== 'undefined') {
              sfx.playBeep(360, 'triangle', 0.08);
              setTimeout(() => sfx.playBeep(520, 'sine', 0.07), 50);
            }
            this.mischiefCooldown = this._nextMischiefCooldown();
            this.playIsMischief = false;
            this.state = 'CHILLING';
            this._say('Hehe oops! 🧱😜', 2.8);
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: 'LilSister',
                text: '🧱 Lil Sister scattered a bunch of Legos & toys on the path!',
                color: '#f472b6'
              });
            }
          } else {
            // Waiting-period idle Lego play: 50/50 chance of littering 1 Lego pile, keeps mischief timer running
            const didLitter = this.happyMoodTimer <= 0 && Math.random() < 0.5;
            if (didLitter && typeof hazards !== 'undefined' && hazards && hazards.add(this.x, this.y, 'lego')) {
              if (typeof sfx !== 'undefined') sfx.playBeep(380, 'triangle', 0.07);
              this._say('Oops dropped a Lego! 🧱', 2.4);
            } else {
              this._say('Built a Lego tower! 🧱✨', 2.4);
            }
            this.state = 'CHILLING';
          }
          this.syncUI();
        }
        break;

      case 'SINGING': {
        this.singTimer = Math.max(0, this.singTimer - dt);
        if (this.singTimer <= 0) {
          this._stopSinging();
          this.mischiefCooldown = this._nextMischiefCooldown();
          this.state = 'CHILLING';
          this._say('That was a good song! 🎵', 2.5);
          this.syncUI();
          break;
        }
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.applySpeedModifier('sisterSing', -20, 0);
        }
        if (this.satisfiedDeliveriesLeft === 0 && typeof storeManager !== 'undefined' && storeManager) {
          const hasUnchecked = storeManager.droppedBoxes.some(b => !b.checkedBySister && b.dropAnim >= 1);
          if (hasUnchecked) {
            this._stopSinging();
            this.mischiefCooldown = this._nextMischiefCooldown();
            this.state = 'CHILLING';
            break;
          }
        }

        this.singNoteTimer -= dt;
        if (this.singNoteTimer <= 0) {
          this.singNoteTimer = 0.26;
          const glyphs = ['♪', '♫', '🎵', '🎶'];
          const colors = ['#f472b6', '#fde047', '#38bdf8', '#c084fc'];
          this.singNotes.push({
            x: this.x + (Math.random() - 0.5) * 18 * s,
            y: this.y - 16 * s,
            vx: (Math.random() - 0.5) * 26 * s,
            vy: -(28 + Math.random() * 20) * s,
            life: 0,
            maxLife: 1.1,
            glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }

        if (typeof sfx !== 'undefined' && sfx && typeof sfx.setMusicDuck === 'function') {
          sfx.setMusicDuck(0.35);
        }

        this.singChirpTimer -= dt;
        if (this.singChirpTimer <= 0) {
          this.singChirpTimer = 2.4 + Math.random() * 0.8;
          if (typeof sfx !== 'undefined' && sfx) {
            sfx.playBeep(390 + Math.random() * 360, 'triangle', 0.16, 0.055);
            const donReading = typeof donationManager !== 'undefined' && donationManager && donationManager.isReadingTTS;
            if (!donReading && typeof sfx.speakKidGirl === 'function') {
              const phrases = [
                'La la laaa! La la la!',
                'La la la la laaa!',
                'Tra la la, la la laaa!',
                'La laaa! La la la la!'
              ];
              sfx.speakKidGirl(phrases[Math.floor(Math.random() * phrases.length)]);
            }
          }
        }

        this.singChatTimer -= dt;
        if (this.singChatTimer <= 0) {
          this.singChatTimer = 6.5;
          if (typeof chatManager !== 'undefined' && chatManager) {
            const jokes = [
              'mic peaking from lil sis lol',
              'bro mute lil sis she off-key af 💀',
              'lil sis singing louder than the speedrun 🎵😂'
            ];
            chatManager.messages.push({
              user: 'Chat',
              text: jokes[Math.floor(Math.random() * jokes.length)],
              color: '#f472b6'
            });
          }
        }
        break;
      }

      case 'GOING_TO_SHOW_DRAWING':
        this._stepWaypoints(dt, () => this._openDrawingPrompt());
        break;

      case 'SHOWING_DRAWING':
        this.drawTimer = Math.max(0, this.drawTimer - dt);
        if (this.drawTimer <= 0) {
          this.answerDrawing('ignore');
        }
        break;

      case 'CRYING':
        this.cryTimer = Math.max(0, this.cryTimer - dt);
        this.crySfxTimer -= dt;
        if (this.crySfxTimer <= 0) {
          this.crySfxTimer = 1.4;
          if (typeof sfx !== 'undefined') sfx.playBeep(320 + Math.random() * 140, 'sawtooth', 0.18, 0.06);
        }
        this.cryChatTimer -= dt;
        if (this.cryChatTimer <= 0) {
          this.cryChatTimer = 3.2;
          if (typeof chatManager !== 'undefined' && chatManager) {
            const flames = [
              'BRO MADE HIS LIL SIS CRY OVER A DRAWING 💀😭',
              'L BROTHER!! SAY SORRY RN 💢',
              'she crying on mic 😭😭😭 worst streamer ever'
            ];
            chatManager.messages.push({
              user: 'Chat',
              text: flames[Math.floor(Math.random() * flames.length)],
              color: '#ef4444'
            });
          }
        }
        if (this.cryTimer <= 0) {
          this.mischiefCooldown = this.wantsPhone ? Math.max(this.mischiefCooldown, this.phoneRetryTimer) : this._nextMischiefCooldown();
          this.state = 'CHILLING';
          this._say('Hmph!! 😢', 2.5);
          this.syncUI();
        }
        break;

      case 'SHAKING_DESK':
        this.deskShakeTimer = Math.max(0, this.deskShakeTimer - dt);
        this.deskShakeJolt = this.deskShakeTimer > 0 ? 0.65 : 0;
        if (typeof innerGame !== 'undefined' && innerGame) {
          innerGame.screenShake = Math.max(innerGame.screenShake, 0.55);
        }
        if (this.deskShakeTimer <= 0) {
          this.deskShakeJolt = 0;
          this._enterChilling();
          this._say('Pay attention next time!! 😤', 2.8);
          this.syncUI();
        }
        break;

      case 'GOING_TO_STARE':
        if (this._isCatOnDesk()) {
          this._enterChilling(10.0);
          this._say('Cat took the spot! 🐱', 2.4);
          this.syncUI();
          break;
        }
        this._stepWaypoints(dt, () => this._onReachedScreenStare());
        break;

      case 'STARING_SCREEN':
        if (this.satisfiedDeliveriesLeft === 0 && typeof storeManager !== 'undefined' && storeManager) {
          const hasUnchecked = storeManager.droppedBoxes.some(b => !b.checkedBySister && b.dropAnim >= 1);
          if (hasUnchecked) {
            this._enterChilling(10.0);
            break;
          }
        }
        this.stareTimer = Math.max(0, this.stareTimer - dt);
        if (this.stareTimer <= 0) {
          this._onStareIgnored();
        }
        break;

      case 'GOING_TO_AC':
        this._stepWaypoints(dt, () => this._onReachedACRemote());
        break;

      case 'GOING_TO_PHONE': {
        if (this._isPhoneBusyWithGfCall()) {
          this.waypoints = [];
          this.phoneRetryTimer = 20.0;
          this.mischiefCooldown = Math.max(this.mischiefCooldown, 20.0);
          this.state = 'CHILLING';
          this._say(gf && gf.isPlayerOnCall ? 'Oh ur on call.. 🙄' : 'Eek GF calling!! 📱💨', 2.5);
          this.syncUI();
          break;
        }
        this._stepWaypoints(dt, () => this._onReachedPhone());
        const prevX = this.x;
        const prevY = this.y;
        this._separateFromPlayer();
        if (this.state === 'GOING_TO_PHONE' && (this.x !== prevX || this.y !== prevY) && this.waypoints.length === 1) {
          this.waypoints[0] = this._getPhoneStandTarget();
        }
        break;
      }

      case 'PLAYING_PHONE': {
        this._separateFromPlayer();
        this.phoneHoldTimer = Math.max(0, this.phoneHoldTimer - dt);
        if (typeof gf !== 'undefined' && gf) {
          if (this._isPhoneBusyWithGfCall()) {
            this.phoneHoldTimer = 0;
            this.mischiefCooldown = this._nextMischiefCooldown();
            this.state = 'CHILLING';
            this._say(gf.isPlayerOnCall ? 'Oh ur on call.. 📱💨' : 'Eek GF calling!! 📱💨', 2.8);
            if (typeof donationManager !== 'undefined' && donationManager) {
              donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">📱 Lil Sis tossed your phone back because GF called!</span>', 'neutral');
            }
            this.syncUI();
            break;
          }
          if ((gf.mode === 'unread' || gf.mode === 'text') && gf.current && gf.current.kind !== 'closing') {
            this.phoneSabotageDelay -= dt;
            if (this.phoneSabotageDelay <= 0) {
              this.phoneSabotageDelay = 2.0;
              const didSabotage = typeof gf.sabotageBySister === 'function' && gf.sabotageBySister();
              if (didSabotage) this._say('Oops texted ur gf lol 🤭', 2.8);
            }
          } else {
            this.phoneSabotageDelay = 0.9;
          }
        }
        if (this.phoneHoldTimer <= 0) {
          this.mischiefCooldown = this._nextMischiefCooldown();
          this.state = 'CHILLING';
          this._say('Here u go thx! 📱😊', 2.8);
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#22c55e;font-weight:bold;">📱 Lil Sister finished playing and put your phone back on the desk!</span>', 'neutral');
          }
          this.syncUI();
        }
        break;
      }

      case 'CLEANING_TOYS': {
        this.cleanTimeoutTimer = Math.max(0, this.cleanTimeoutTimer - dt);
        const list = (typeof hazards !== 'undefined' && hazards) ? hazards.items : [];
        if (list.length === 0 || this.cleanTimeoutTimer <= 0) {
          this.cleanTimeoutTimer = 0;
          this.mischiefCooldown = Math.max(this.mischiefCooldown, this._nextMischiefCooldown());
          this.state = 'CHILLING';
          this._say(list.length === 0 ? 'All clean!! 🧹✨' : 'Done cleaning! 🧹', 3.0);
          this.syncUI();
          break;
        }
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < list.length; i++) {
          const d = Math.hypot(list[i].x - this.x, list[i].y - this.y);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        const targetToy = list[bestIdx];
        if (bestDist <= 24 * s) {
          list.splice(bestIdx, 1);
          if (typeof sfx !== 'undefined') sfx.playBeep(560, 'sine', 0.07);
        } else {
          this._stepTowardViaLane(targetToy.x, targetToy.y, dt);
        }
        break;
      }

      case 'ASKING_CANDY':
        // Waits for player's Yes/No click in prompt card
        break;

      case 'GOING_TO_WINDOW_SIDE':
        this._stepWaypoints(dt, () => this._onReachedWindowSide());
        break;

      case 'WAITING_FOR_DROP': {
        const boxes = (typeof storeManager !== 'undefined' && storeManager) ? storeManager.droppedBoxes : [];
        let landed = null;
        for (let i = boxes.length - 1; i >= 0; i--) {
          if (!boxes[i].checkedBySister && boxes[i].dropAnim >= 1) {
            landed = boxes[i];
            break;
          }
        }
        if (landed) {
          this._targetBox = landed;
          this.state = 'PICKING_DROPPED_BOX';
          this.speed = 155 * s;
          this._say('Gotcha box!! 📦', 4.0);
          this.syncUI();
        } else if (!boxes.some(b => !b.checkedBySister) && !droneActive) {
          this.state = 'CHILLING';
          this._say('No box dropped...', 2.5);
          this.syncUI();
        }
        break;
      }

      case 'PICKING_DROPPED_BOX':
      case 'CHECKING_DROPPED_BOX': {
        if (!this._targetBox || typeof storeManager === 'undefined' || !storeManager || !storeManager.droppedBoxes.includes(this._targetBox)) {
          this._targetBox = null;
          this.state = 'CHILLING';
          this._say('Hey u grabbed it!', 2.5);
          this.syncUI();
          break;
        }
        const dist = Math.hypot(this._targetBox.x - this.x, this._targetBox.y - this.y);
        if (dist <= 26 * s) {
          const dropSpot = { x: this._targetBox.x, y: this._targetBox.y };
          const pickedItems = storeManager.takeDroppedBoxForSister(this._targetBox);
          this._targetBox = null;
          this._handlePickedItems(pickedItems, dropSpot);
        } else {
          this._stepTowardViaLane(this._targetBox.x, this._targetBox.y, dt);
        }
        break;
      }

      case 'DELIVERING_TO_PLAYER':
        if (typeof player !== 'undefined' && player) {
          const dist = Math.hypot(player.x - this.x, player.y - this.y);
          if (dist <= 58 * s) {
            const items = [...this.heldItems];
            this.heldItems = [];
            if (typeof storeManager !== 'undefined' && storeManager) {
              storeManager.deliverItemsToPlayer(
                items,
                player.x,
                player.y,
                '<span style="color:#f472b6;font-weight:bold;">👧🍫 Lil Sis took her chocolate and brought your delivery!</span>'
              );
            }
            this.state = 'CHILLING';
            this._say('Here u go! 🍫', 3.0);
            this.syncUI();
          } else {
            this._stepTowardViaLane(player.x, player.y, dt);
            this._clampAndCollide();
          }
        }
        break;

      case 'HOLDING_STOLEN_BOX':
      case 'EVADING':
      case 'TIRED_HOLDING': {
        // If another delivery box lands on the floor while she's holding a box,
        // she eats whatever was in the held box and immediately picks up the new one!
        if (typeof storeManager !== 'undefined' && storeManager && storeManager.droppedBoxes.length > 0) {
          let newFloorBox = null;
          for (let i = storeManager.droppedBoxes.length - 1; i >= 0; i--) {
            if (storeManager.droppedBoxes[i].dropAnim >= 1) {
              newFloorBox = storeManager.droppedBoxes[i];
              break;
            }
          }
          if (newFloorBox) {
            this._consumeHeldStolenBox('new_delivery');
            this._targetBox = newFloorBox;
            this.expectingCandyYes = false;
            this.state = 'CHECKING_DROPPED_BOX';
            this.speed = 165 * s;
            this.waypoints = [];
            this._say('*gulp* New box!! 📦😋', 4.0);
            this.syncUI();
            break;
          }
        }

        // Holds onto the stolen box for 15 seconds before eating everything inside
        this.holdBoxTimer = Math.max(0, this.holdBoxTimer - dt);
        if (this.holdBoxTimer <= 0) {
          this._consumeHeldStolenBox('timeout');
          break;
        }

        if (this.state === 'HOLDING_STOLEN_BOX') {
          this._stepWaypoints(dt);
          if (typeof player !== 'undefined' && player && Math.hypot(player.x - this.x, player.y - this.y) <= 78 * s) {
            this.state = 'EVADING';
            this.evadeTimer = 3.2;
            this.speed = 195 * s;
            this.waypoints = [];
            this._say('NOPE! U LIED!! 🏃‍♀️', 3.2);
            if (typeof sfx !== 'undefined') sfx.playBeep(520, 'triangle', 0.12);
            this.syncUI();
          }
        } else if (this.state === 'EVADING') {
          this.evadeTimer = Math.max(0, this.evadeTimer - dt);
          this._stepEvade(dt);
          if (this.evadeTimer <= 0) {
            this.state = 'TIRED_HOLDING';
            this.speed = 65 * s;
            this._say('*pant* Fine... take it! 😤', 6.0);
            this.syncUI();
          }
        } else if (this.state === 'TIRED_HOLDING') {
          if (typeof player !== 'undefined' && player && Math.hypot(player.x - this.x, player.y - this.y) <= 56 * s) {
            this._giveStolenBoxToPlayer();
          }
        }
        break;
      }

      case 'LEAVING':
        this._stepWaypoints(dt, () => {
          this.state = 'OUTSIDE';
          this.outsideTimer = 14 + Math.random() * 8;
          this.talkBubble = '';
          this.syncUI();
        });
        break;
    }

    if (this.state !== 'OUTSIDE' && this.state !== 'LEAVING') {
      this._clampAndCollide();
    }
    this.syncUI();
  }

  syncUI() {
    if (!this.domWidget) return;

    const inRoom = this.isInRoom();
    const winClosed = typeof windowState === 'undefined' || !windowState.isRightHalfOpen;
    const droneWaiting = typeof storeManager !== 'undefined' && storeManager &&
      storeManager.drone && storeManager.drone.state === 'AT_WINDOW' && storeManager.drone.kickingWait <= 0;
    const toyCount = (typeof hazards !== 'undefined' && hazards) ? hazards.items.length : 0;
    const chocoCount = (typeof storeManager !== 'undefined' && storeManager) ? (storeManager.inventory['chocolate_bar'] || 0) : 0;
    const drawSec = Math.max(0, Math.ceil(this.drawTimer || 0));
    const uiKey = [
      inRoom ? 1 : 0,
      winClosed ? 1 : 0,
      droneWaiting ? 1 : 0,
      this.state,
      this.menuOpen ? 1 : 0,
      toyCount,
      chocoCount,
      this.acMeddleType || '',
      this.wantsPhone ? 1 : 0,
      this.satisfiedDeliveriesLeft,
      this.missedChocoCount,
      Math.ceil(this.holdBoxTimer || 0),
      Math.ceil(this.cryTimer || 0),
      Math.ceil(this.phoneHoldTimer || 0),
      Math.ceil(this.stareTimer || 0),
      Math.ceil(this.happyMoodTimer || 0),
      drawSec,
      this._isPhoneBusyWithGfCall() ? 1 : 0
    ].join('|');
    if (uiKey === this._lastUiKey) return;
    this._lastUiKey = uiKey;

    const canOpenWin = inRoom && winClosed && droneWaiting && this._isCommandableState();
    const isAsking = this.state === 'ASKING_CANDY';
    const isDrawing = this.state === 'SHOWING_DRAWING';
    const isSinging = this.state === 'SINGING';
    const isPlayingPhone = this.state === 'PLAYING_PHONE';
    const canCleanToys = inRoom && this._isCommandableState() && toyCount > 0 && chocoCount >= 1;
    const canGiveChoco = inRoom && (this._isCommandableState() || (this.state === 'CRYING' && this.wantsPhone)) && chocoCount >= 1;
    const canGivePhone = inRoom && !isPlayingPhone && !this._isPhoneBusyWithGfCall() && (this.state === 'GOING_TO_PHONE' || (this.wantsPhone && (this._isCommandableState() || this.state === 'CRYING')));

    if (this.domIconBtn) {
      this.domIconBtn.classList.toggle('in-room', inRoom);
      this.domIconBtn.classList.toggle('has-alert', canOpenWin || isAsking || isDrawing || isSinging || this.state === 'GOING_TO_PHONE' || isPlayingPhone || this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN');
    }
    if (this.domStatusDot) {
      this.domStatusDot.classList.toggle('online', inRoom);
    }
    if (this.domAlertBadge) {
      this.domAlertBadge.classList.toggle('hidden', !(canOpenWin || isAsking || isDrawing || isSinging || this.state === 'GOING_TO_PHONE' || isPlayingPhone || this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN'));
    }

    if (this.domStatePill) {
      let label = 'OUTSIDE';
      if (this.state === 'HOLDING_STOLEN_BOX' || this.state === 'EVADING' || this.state === 'TIRED_HOLDING') label = `MAD (${Math.ceil(this.holdBoxTimer)}s)`;
      else if (this.state === 'CRYING') label = `CRYING (${Math.ceil(this.cryTimer)}s)`;
      else if (this.state === 'SHAKING_DESK') label = 'SHAKING DESK!';
      else if (this.state === 'GOING_TO_AC') label = this.acMeddleType === 'cold' ? 'TOO COLD 🥶' : 'TOO HOT 🥵';
      else if (this.state === 'GOING_TO_PHONE') label = 'WANTS PHONE 📱';
      else if (isPlayingPhone) label = `ON PHONE (${Math.ceil(this.phoneHoldTimer)}s)`;
      else if (this.state === 'GOING_TO_STARE') label = 'EYING SCREEN 👀';
      else if (this.state === 'STARING_SCREEN') label = `STARING (${Math.ceil(this.stareTimer)}s) 👀`;
      else if (isDrawing || this.state === 'GOING_TO_SHOW_DRAWING') label = 'DRAWING 🎨';
      else if (isSinging) label = 'SINGING 🎵';
      else if (this.state === 'CLEANING_TOYS') label = 'CLEANING 🧹';
      else if (this.state === 'GOING_TO_PLAY' || this.state === 'PLAYING_TOYS') label = 'PLAYING 🧸';
      else if (this.state === 'DELIVERING_TO_PLAYER' || this.state === 'GOING_TO_WINDOW_SIDE' || this.state === 'WAITING_FOR_DROP' || this.state === 'PICKING_DROPPED_BOX' || this.state === 'CHECKING_DROPPED_BOX') label = 'GETTING BOX';
      else if (isAsking) label = 'ASKING...';
      else if (inRoom && this.happyMoodTimer > 0) label = `HAPPY 🍫(${Math.ceil(this.happyMoodTimer)}s)`;
      else if (inRoom && this.satisfiedDeliveriesLeft > 0) label = `FULL 🍫(${this.satisfiedDeliveriesLeft})`;
      else if (inRoom && this.missedChocoCount === 1) label = 'CRAVING! (1x)';
      else if (inRoom) label = 'IN ROOM';
      this.domStatePill.textContent = label;
      this.domStatePill.classList.toggle('in-room', inRoom);
    }

    if (this.domMenuPanel) {
      this.domMenuPanel.classList.toggle('hidden', !this.menuOpen || isAsking || isDrawing);
    }

    if (this.domCmdOpenWin) {
      if (winClosed) {
        this.domCmdOpenWin.classList.remove('hidden');
        this.domCmdOpenWin.disabled = !canOpenWin;
        if (this.domCmdOpenWinSub) {
          if (!inRoom) this.domCmdOpenWinSub.textContent = 'Sis is outside right now';
          else if (!droneWaiting) this.domCmdOpenWinSub.textContent = 'Only works when a drone is waiting';
          else if (this.satisfiedDeliveriesLeft > 0) this.domCmdOpenWinSub.textContent = `No chocolate needed (${this.satisfiedDeliveriesLeft} left)`;
          else this.domCmdOpenWinSub.textContent = 'Ask Sis to open window & grab box';
        }
      } else {
        // Never show a close-window command; hide Open Window once window is open
        this.domCmdOpenWin.classList.add('hidden');
      }
    }

    if (this.domCmdCleanToys) {
      this.domCmdCleanToys.classList.remove('hidden');
      this.domCmdCleanToys.disabled = !canCleanToys;
      if (this.domCmdCleanToysSub) {
        if (toyCount === 0) this.domCmdCleanToysSub.textContent = 'Floor has no toys right now';
        else if (!inRoom) this.domCmdCleanToysSub.textContent = 'Sis is outside right now';
        else if (!this._isCommandableState()) this.domCmdCleanToysSub.textContent = 'Sis is busy right now';
        else if (chocoCount < 1) this.domCmdCleanToysSub.textContent = 'Needs 1 🍫 Chocolate Bar in inventory';
        else this.domCmdCleanToysSub.textContent = `Give 1 🍫 Chocolate Bar (${toyCount} pile${toyCount > 1 ? 's' : ''})`;
      }
    }

    if (this.domCmdGiveChoco) {
      this.domCmdGiveChoco.classList.remove('hidden');
      this.domCmdGiveChoco.disabled = !canGiveChoco;
      if (this.domCmdGiveChocoSub) {
        if (!inRoom) this.domCmdGiveChocoSub.textContent = 'Sis is outside right now';
        else if (!this._isCommandableState() && !(this.state === 'CRYING' && this.wantsPhone)) this.domCmdGiveChocoSub.textContent = 'Sis is busy right now';
        else if (chocoCount < 1) this.domCmdGiveChocoSub.textContent = 'Needs 1 🍫 Chocolate Bar in inventory';
        else if (isPlayingPhone) this.domCmdGiveChocoSub.textContent = 'Take phone back & calm Sis (1 🍫)';
        else if (this.wantsPhone || this.state === 'GOING_TO_PHONE') this.domCmdGiveChocoSub.textContent = 'Stop phone nagging & calm Sis (1 🍫)';
        else if (isSinging) this.domCmdGiveChocoSub.textContent = 'Silence singing & calm Lil Sis (1 🍫)';
        else this.domCmdGiveChocoSub.textContent = 'Happy & quiet for 50s (Costs 1 🍫)';
      }
    }

    if (this.domCmdGivePhone) {
      this.domCmdGivePhone.classList.remove('hidden');
      this.domCmdGivePhone.disabled = !canGivePhone;
      if (this.domCmdGivePhoneSub) {
        if (!inRoom) this.domCmdGivePhoneSub.textContent = 'Sis is outside right now';
        else if (isPlayingPhone) this.domCmdGivePhoneSub.textContent = `Playing games on your phone (${Math.ceil(this.phoneHoldTimer)}s)`;
        else if (canGivePhone) this.domCmdGivePhoneSub.textContent = 'Let Sis play 14s (GF texts will get sabotaged!)';
        else this.domCmdGivePhoneSub.textContent = "Sis isn't asking for the phone right now";
      }
    }

    if (this.domPromptCard) {
      this.domPromptCard.classList.toggle('hidden', !isAsking);
    }
    if (this.domPromptText && isAsking) {
      this.domPromptText.textContent = this.promptMode === 'open_window'
        ? 'Ooh delivery! Did you buy chocolate for me? 🍫'
        : 'Did you buy chocolate candy for me? 🍫';
    }

    if (this.domDrawingCard) {
      this.domDrawingCard.classList.toggle('hidden', !isDrawing);
    }
    if (isDrawing && this.currentDrawing) {
      if (this.domDrawTimerTxt) this.domDrawTimerTxt.textContent = `${this.drawTimer.toFixed(1)}s`;
      if (this.domDrawTimerBar) {
        const pct = Math.max(0, Math.min(100, (this.drawTimer / this.drawMaxDuration) * 100));
        this.domDrawTimerBar.style.width = `${pct}%`;
      }
      if (this.domDrawArt && this.domDrawArt.dataset.caption !== this.currentDrawing.caption) {
        this.domDrawArt.dataset.caption = this.currentDrawing.caption;
        this.domDrawArt.innerHTML = this.currentDrawing.svg;
        if (this.domDrawCaption) this.domDrawCaption.textContent = this.currentDrawing.caption;
        if (this.domDrawBtnA && this.drawChoices[0]) this.domDrawBtnA.textContent = this.drawChoices[0].text;
        if (this.domDrawBtnB && this.drawChoices[1]) this.domDrawBtnB.textContent = this.drawChoices[1].text;
      }
    }
  }

  draw(ctx) {
    if (this.state === 'OUTSIDE') return;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    const isMad = this.state === 'HOLDING_STOLEN_BOX' || this.state === 'EVADING' || this.state === 'TIRED_HOLDING' || this.state === 'SHAKING_DESK';
    const isShivering = this.state === 'GOING_TO_AC' && this.acMeddleType === 'cold';
    const shivX = isShivering ? Math.sin(performance.now() * 0.05) * 1.4 * s : 0;

    ctx.save();
    if (shivX !== 0) ctx.translate(shivX, 0);

    // Soft floor shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.radius - 2, this.radius * 0.92, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hoodie / dress body
    ctx.fillStyle = isMad ? '#e11d48' : '#ec4899';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Twin pigtails
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(this.x - 10 * s, this.y - 6 * s, 4.4 * s, 0, Math.PI * 2);
    ctx.arc(this.x + 10 * s, this.y - 6 * s, 4.4 * s, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(this.x, this.y - 4 * s, this.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (gaze upward when staring at main monitor)
    const eyeY = (this.state === 'STARING_SCREEN') ? (this.y - 5.2 * s) : (this.y - 4 * s);
    ctx.fillStyle = isMad ? '#991b1b' : '#0f172a';
    ctx.beginPath();
    ctx.arc(this.x - 3.3 * s, eyeY, 1.4 * s, 0, Math.PI * 2);
    ctx.arc(this.x + 3.3 * s, eyeY, 1.4 * s, 0, Math.PI * 2);
    ctx.fill();

    // Delivery box held in hands
    if (this.heldItems.length > 0) {
      const bw = 15 * s;
      const bh = 11 * s;
      const bx = this.x - bw / 2;
      const by = this.y + 4 * s;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(this.x - 2 * s, by, 4 * s, bh);
      if (isMad && this.holdBoxTimer > 0) {
        ctx.font = `bold ${Math.max(8, Math.round(8.5 * s))}px "VT323", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.holdBoxTimer <= 5 ? '#ef4444' : '#fde047';
        ctx.fillText(`😋 ${Math.ceil(this.holdBoxTimer)}s`, this.x, by + bh + 9 * s);
      }
    }

    // Active drawing sheet in hand while walking over or showing drawing
    if (this.state === 'GOING_TO_SHOW_DRAWING' || this.state === 'SHOWING_DRAWING') {
      ctx.save();
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(this.x - 6 * s, this.y + 4 * s, 12 * s, 9 * s);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x - 6 * s, this.y + 4 * s, 12 * s, 9 * s);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(this.x - 3 * s, this.y + 6 * s, 4 * s, 3 * s);
      ctx.restore();
    }

    // Animated tear drops when crying after a bad drawing reply
    if (this.state === 'CRYING') {
      const t = performance.now() * 0.01;
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      for (let side of [-1, 1]) {
        const dropY = (t * 8) % (10 * s);
        ctx.beginPath();
        ctx.arc(this.x + side * 4.5 * s, this.y - 1 * s + dropY, 1.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Active toy beside her while playing before throwing it on the floor
    if (this.state === 'PLAYING_TOYS') {
      const wig = Math.sin(performance.now() * 0.014) * 5 * s;
      ctx.save();
      ctx.translate(this.x + wig, this.y + (this.radius + 5) * s);
      ctx.scale(s, s);
      if (this.playKind === 'car') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-5, -3, 10, 5);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-3, -2, 4, 3);
      } else if (this.playKind === 'doll') {
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(0, -4, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(-5, -2, 6, 4);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(1, -3, 5, 4);
      }
      ctx.restore();
    }

    // Floating animated music notes while / right after singing
    for (const n of this.singNotes) {
      const alpha = Math.max(0, 1 - n.life / n.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `bold ${Math.max(10, Math.round(12 * s))}px "VT323", monospace`;
      ctx.fillStyle = n.color;
      ctx.textAlign = 'center';
      ctx.fillText(n.glyph, n.x, n.y);
      ctx.restore();
    }

    // Smartphone held while playing games
    if (this.state === 'PLAYING_PHONE') {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.x - 4 * s, this.y + 4 * s, 8 * s, 11 * s);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x - 4 * s, this.y + 4 * s, 8 * s, 11 * s);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(this.x - 2.6 * s, this.y + 5.5 * s, 5.2 * s, 8 * s);
      ctx.restore();
    }

    // Contextual shush/shoo prompt when standing near Lil Sister
    if ((this.state === 'SINGING' || this.state === 'GOING_TO_AC' || this.state === 'GOING_TO_PHONE' || this.state === 'GOING_TO_STARE' || this.state === 'STARING_SCREEN') && typeof player !== 'undefined' && player && !gameState.isGameOver &&
        Math.hypot(player.x - this.x, player.y - this.y) <= 85 * s) {
      const shushTxt = this.state === 'SINGING' ? '[E / CLICK] SHUSH' : '[E / CLICK] SHOO';
      ctx.save();
      ctx.font = 'bold 8.5px "VT323", monospace';
      const sw = ctx.measureText(shushTxt).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(this.x - sw / 2 - 5, this.y + (this.radius + 8) * s, sw + 10, 14);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x - sw / 2 - 5, this.y + (this.radius + 8) * s, sw + 10, 14);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(shushTxt, this.x - sw / 2, this.y + (this.radius + 8) * s + 10);
      ctx.restore();
    }

    // Floating speech bubble
    if (this.talkBubble) {
      ctx.font = `bold ${Math.max(9, Math.round(9.5 * s))}px "VT323", monospace`;
      const textW = ctx.measureText(this.talkBubble).width;
      const padX = 7;
      const boxW = textW + padX * 2;
      const boxH = 18;
      let bx = this.x - boxW / 2;
      if (typeof ROOM !== 'undefined') {
        bx = Math.max(ROOM.x + 4, Math.min(ROOM.x + ROOM.w - boxW - 4, bx));
      }
      const by = this.y - 42 * s;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = isMad ? '#ef4444' : '#f472b6';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, boxW, boxH);
      ctx.fillStyle = isMad ? '#fca5a5' : '#fdf2f8';
      ctx.fillText(this.talkBubble, bx + padX, by + 12.5);
    }

    ctx.restore();
  }
}
window.LilSister = LilSister;
