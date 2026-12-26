// ========================================================
// GIRLFRIEND TEXTING SYSTEM (smartphone on the desk)
// ========================================================
const GF_FIRST_TEXT_AFTER = 120;
const GF_TEXT_GAP = [40, 60];
const GF_TYPING_SECONDS = 2.6;
// Answer her and she is typing again inside two or three seconds.
const GF_REPLY_TYPING = [2, 3];
const GF_UNREAD_WINDOW = 20;
const GF_REPLY_WINDOW = 20;
const GF_CALL_WINDOW = 12;
const GF_CALL_RETRY_GAP = 1.8;
const GF_NOTE_SECONDS = 5;
const GF_ANGER_LIMIT = 3;
const GF_NEUTRAL_LIMIT = 10;
const GF_GOOD_RESET_ANGER = 3;
const GF_GOOD_RESET_NEUTRAL = 10;
const GF_EFFECT_SECONDS = 5;
// A sweet reply costs pace, a cruel one buys pace and her rage.
const GF_GOOD_DROP = { 1: -5, 2: -10, 3: -15 };
const GF_TOXIC_BOOST = { 1: 10, 2: 20, 3: 30 };
const GF_CALL_DROP_PCT = -80;
const GF_CALL_DROP_SECONDS = 20;
const GF_CALL2_DROP_PCT = -90;
const GF_CALL2_DROP_SECONDS = 30;
// Reading the thread over the phone is its own tax while the panel stays up.
const GF_READ_DROP_PCT = -50;

class GirlfriendManager {
  constructor() {
    this.domPanel = document.getElementById('gf-panel');
    this.domSender = document.getElementById('gfSender');
    this.domStatus = document.getElementById('gfStatus');
    this.domChatBox = document.getElementById('gfChatBox');
    this.domMsg = document.getElementById('gfMessage');
    this.domReplyMsg = document.getElementById('gfReplyMsg');
    this.domReplyText = document.getElementById('gfReplyText');
    this.domTyping = document.getElementById('gfTypingIndicator');
    this.domReactionMsg = document.getElementById('gfReactionMsg');
    this.domChoices = document.getElementById('gfChoices');
    this.domTimerBar = document.getElementById('gfTimerBar');
    this.domButtons = [
      document.getElementById('gfBtnA'),
      document.getElementById('gfBtnB'),
      document.getElementById('gfBtnC')
    ];
    this.domCall = document.getElementById('gfCallRow');
    this.domPickUp = document.getElementById('gfPickUpBtn');
    this.domDecline = document.getElementById('gfDeclineBtn');

    this.domButtons.forEach((btn, i) => {
      if (btn) btn.addEventListener('click', () => this.answer(i));
    });
    if (this.domPickUp) this.domPickUp.addEventListener('click', () => this.pickUp());
    if (this.domDecline) this.domDecline.addEventListener('click', () => this.decline());

    this.reset();
  }

  _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  _rand(range) {
    return range[0] + Math.random() * (range[1] - range[0]);
  }

  _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  reset() {
    this.mode = 'waiting';
    this.isOpen = false;
    this.timer = GF_FIRST_TEXT_AFTER;
    this.current = null;
    this.anger = 0;
    this.neutralCount = 0;
    this.goodStreak = 0;
    this.threadStep = 0;
    this.pendingType = null;
    this.ringTimer = 0;
    this.ignoredTextCount = 0;
    this.ignoredClosingCount = 0;
    this.callStage = 1;
    this.callReason = 'ignored';
    this.onCallTimer = 0;
    this.isFollowUpText = false;
    this.smashReason = '';
    this.avatar = {
      active: false,
      phase: 'IDLE', // IDLE, WALK_IN, UNPLUGGING, DONE
      x: 0,
      y: 0,
      waypoints: [],
      wpIndex: 0,
      walkPhase: 0,
      unplugTimer: 0,
      didUnplug: false,
      bubble: ''
    };
    this.textDeck = this._shuffle(Array.from({ length: GF_TEXTS.length }, (_, i) => i));
    this.reactionDecks = {
      good: this._shuffle(GF_REACTIONS.good.map((_, i) => i)),
      neutral: this._shuffle(GF_REACTIONS.neutral.map((_, i) => i)),
      toxic: this._shuffle(GF_REACTIONS.toxic.map((_, i) => i))
    };
    this.closingDecks = {
      good: this._shuffle(GF_CLOSINGS.good.map((_, i) => i)),
      neutral: this._shuffle(GF_CLOSINGS.neutral.map((_, i) => i)),
      toxic: this._shuffle(GF_CLOSINGS.toxic.map((_, i) => i))
    };
    this.hidePanel();
  }

  // Only the deck can empty; the reaction and closing decks refill themselves.
  _drawFrom(deck, source) {
    if (deck.length === 0) {
      return source.map((_, i) => i);
    }
    return deck;
  }

  // A text, a ring or the smash walk must never share the screen with a donation alert.
  get isPlayerOnCall() {
    if (gameState.isGameOver) return false;
    const modTimer = (typeof innerGame !== 'undefined' && innerGame && innerGame.speedModifiers && innerGame.speedModifiers.gfCall)
      ? innerGame.speedModifiers.gfCall.timer : 0;
    return this.onCallTimer > 0 || modTimer > 0;
  }

  get blocksDonations() {
    return this.mode === 'text' || this.mode === 'note' || this.mode === 'call' || this.mode === 'call_retry' || this.mode === 'smash';
  }

  get phoneState() {
    if (this.mode === 'smash') return 'smash';
    if (this.mode === 'call' || this.mode === 'call_retry') return 'call';
    if (this.mode === 'typing') return 'typing';
    if (this.mode === 'unread' || this.mode === 'text' || this.mode === 'note' || this.isOpen) return 'new';
    return 'quiet';
  }

  // She has texted and the phone is waiting to be picked up.
  get hasUnread() {
    return this.mode === 'unread';
  }

  getReplyWindow() {
    if (typeof peripherals === 'undefined' || !peripherals || peripherals.keyboardPlugged) {
      return GF_REPLY_WINDOW;
    }
    return Math.max(5, GF_REPLY_WINDOW * 0.5);
  }

  _entry(source, tier, kind) {
    const options = this._shuffle([
      { type: 'good', text: source.good },
      { type: 'neutral', text: source.neutral },
      { type: 'toxic', text: source.toxic }
    ]);
    return { msg: source.msg, tier, options, kind };
  }

  pickEntry() {
    if (this.threadStep === 0 && this.neutralCount > GF_NEUTRAL_LIMIT) {
      return this._entry(GF_SPECIAL.breakup, 3, 'breakup');
    }

    if (this.threadStep === 1 && this.pendingType) {
      const type = this.pendingType;
      this.reactionDecks[type] = this._drawFrom(this.reactionDecks[type], GF_REACTIONS[type]);
      const entry = GF_REACTIONS[type][this.reactionDecks[type].pop()];
      return this._entry(entry, 1 + Math.floor(Math.random() * 3), 'reaction');
    }

    if (this.threadStep === 2 && this.pendingType) {
      const type = this.pendingType;
      this.closingDecks[type] = this._drawFrom(this.closingDecks[type], GF_CLOSINGS[type]);
      const line = GF_CLOSINGS[type][this.closingDecks[type].pop()];
      return { msg: line, tier: 1, options: [], kind: 'closing' };
    }

    if (this.textDeck.length === 0) {
      this.textDeck = this._shuffle(Array.from({ length: GF_TEXTS.length }, (_, i) => i));
    }
    const entry = GF_TEXTS[this.textDeck.pop()];
    return this._entry(entry, entry.tier, 'text');
  }

  update(dt) {
    if (gameState.isGameOver || gameState.isPaused) {
      // An open thread folds back into an unread message while preserving remaining reply time.
      if (this.mode === 'text' || this.mode === 'note') {
        if (this.current) {
          this.mode = 'unread';
          this.timer = Math.max(2, this.timer || 0);
        } else {
          this.threadStep = 0;
          this.mode = 'waiting';
          this.timer = this._rand(GF_TEXT_GAP);
        }
        this.closeThread();
      } else if (this.mode === 'call') {
        this.hidePanel();
      }
      return;
    }
    if (this.onCallTimer > 0) this.onCallTimer = Math.max(0, this.onCallTimer - dt);
    if (typeof donationManager !== 'undefined' && donationManager && donationManager.active) return;

    this.timer -= dt;

    if (this.mode === 'waiting') {
      if (this.timer <= 0) this.startTyping(GF_TYPING_SECONDS);
      return;
    }

    if (this.mode === 'typing') {
      if (this.timer <= 0) this.deliverText();
      return;
    }

    if (this.mode === 'unread') {
      if (this.timer <= 0) this.expireUnread();
      return;
    }

    if (this.mode === 'text') {
      this.drawTimerBar(this.getReplyWindow());
      if (this.timer <= 0) {
        this.onTextIgnored();
      }
      return;
    }

    if (this.mode === 'call') {
      if (this.domPanel.classList.contains('hidden')) this.showCall();
      this.drawTimerBar(GF_CALL_WINDOW);
      this.ringTimer -= dt;
      if (this.ringTimer <= 0) {
        this.ringTimer = 1.6;
        sfx.playBeep(660, 'square', 0.12, 0.18);
        setTimeout(() => sfx.playBeep(780, 'square', 0.12, 0.18), 220);
      }
      if (this.timer <= 0) {
        if (this.callReason === 'anger') {
          this.smash('call');
        } else if (this.callStage === 1) {
          this.hidePanel();
          this.mode = 'call_retry';
          this.timer = GF_CALL_RETRY_GAP;
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">📞💢 Missed GF call! She is calling AGAIN — pick up!</span>', 'toxic');
          }
        } else {
          this.breakUpFromIgnore();
        }
      }
      return;
    }

    if (this.mode === 'call_retry') {
      if (this.timer <= 0) {
        this.startCall(2, 'ignored');
      }
      return;
    }

    if (this.mode === 'note') {
      if (this.timer <= 0) this.endThread();
      return;
    }

    if (this.mode === 'smash') {
      this.updateSmashAvatar(dt);
      return;
    }
  }

  startTyping(seconds) {
    this.mode = 'typing';
    this.timer = seconds;
    sfx.playBeep(880, 'sine', 0.06, 0.14);
    if (this.isOpen) {
      if (this.domStatus) {
        this.domStatus.textContent = 'typing...';
        this.domStatus.classList.add('typing');
      }
      if (this.domTyping) this.domTyping.classList.remove('hidden');
      if (this.domChatBox) this.domChatBox.scrollTop = this.domChatBox.scrollHeight;
    }
  }

  // The message lands on the phone: if the chat window is already open, update it automatically!
  deliverText() {
    this.current = this.pickEntry();
    if (this.isFollowUpText && this.current && this.current.kind === 'text') {
      this.current = { ...this.current, msg: `HELLO?! U ignoring me?! 💢 ${this.current.msg}` };
    }
    this.isFollowUpText = false;
    if (typeof sfx !== 'undefined') sfx.gfNotification();

    if (this.isOpen) {
      if (this.domStatus) {
        this.domStatus.textContent = 'online';
        this.domStatus.classList.remove('typing');
      }
      if (this.domTyping) this.domTyping.classList.add('hidden');

      if (this.current.kind === 'closing') {
        this.showClosingInThread(this.current.msg);
      } else {
        this.setReadPenalty();
        this.mode = 'text';
        this.timer = this.getReplyWindow();
        this.showText();
      }
      return;
    }

    this.mode = 'unread';
    this.timer = GF_UNREAD_WINDOW;
  }

  // Clicking the phone opens an unread thread, or closes the GF chat box if already open.
  openPhone() {
    if (window.sister && typeof window.sister.hasPhone === 'function' && window.sister.hasPhone()) {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">📱 Lil Sister is playing games on your phone! Give her 🍫 or wait!</span>', 'neutral');
      }
      return true;
    }
    if (this.mode === 'call') {
      this.pickUp();
      return true;
    }

    // Toggle closed if the GF chat box is currently open
    if (this.isOpen) {
      if (this.mode === 'text' && this.current) {
        this.mode = 'unread';
        this.timer = GF_UNREAD_WINDOW;
      } else if (this.mode === 'note') {
        this.endThread();
        sfx.playBeep(880, 'sine', 0.05, 0.12);
        return true;
      }
      this.closeThread();
      sfx.playBeep(880, 'sine', 0.05, 0.12);
      return true;
    }

    if (this.mode !== 'unread' || !this.current) return false;

    this.isOpen = true;
    if (this.current.kind === 'closing') {
      this.showClosingInThread(this.current.msg);
    } else {
      this.setReadPenalty();
      this.mode = 'text';
      this.timer = this.getReplyWindow();
      this.showText();
    }
    sfx.playBeep(1318, 'sine', 0.07, 0.16);
    return true;
  }

  sabotageBySister() {
    if (this.mode === 'unread' && this.current) {
      if (this.current.kind === 'closing') {
        this.endThread();
        return false;
      }
      this.mode = 'text';
    }
    if (this.mode !== 'text' || !this.current || !this.current.options || this.current.options.length === 0) {
      return false;
    }
    const opts = this.current.options;
    let badIdx = opts.findIndex(o => o.type === 'toxic');
    if (badIdx === -1) badIdx = opts.findIndex(o => o.type === 'neutral');
    if (badIdx === -1) badIdx = 0;

    this.answer(badIdx);
    if (this.mode !== 'call' && this.mode !== 'smash') {
      this.closeThread();
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'LilSister',
        text: '📱 Oops!! Lil Sister tapped a WRONG reply in GF chat!! 💀',
        color: '#ef4444'
      });
    }
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">📱💀 Lil Sis sent a WRONG text to GF!</span>', 'toxic');
    }
    return true;
  }

  showClosingInThread(text) {
    this.ignoredClosingCount = 0;
    this.current = null;
    this.threadStep = 0;
    this.pendingType = null;
    this.mode = 'waiting';
    this.timer = this._rand(GF_TEXT_GAP);
    this.isOpen = true;
    this.setReadPenalty();

    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else if (this.domPanel) this.domPanel.classList.remove('hidden');
    if (this.domPanel) this.domPanel.classList.remove('gf-ringing');
    if (this.domStatus) {
      this.domStatus.textContent = 'online';
      this.domStatus.classList.remove('typing');
    }
    if (this.domTyping) this.domTyping.classList.add('hidden');
    if (this.domChoices) this.domChoices.classList.add('hidden');
    if (this.domCall) this.domCall.classList.add('hidden');
    if (this.domTimerBar) this.domTimerBar.style.width = '100%';

    // If player's reply bubble is visible, append closing text as GF's reaction bubble; otherwise show in main bubble
    if (this.domReplyMsg && !this.domReplyMsg.classList.contains('hidden') && this.domReactionMsg) {
      this.domReactionMsg.textContent = text;
      this.domReactionMsg.classList.remove('hidden');
    } else {
      if (this.domMsg) this.domMsg.textContent = text;
      if (this.domReplyMsg) this.domReplyMsg.classList.add('hidden');
      if (this.domReactionMsg) this.domReactionMsg.classList.add('hidden');
    }
    if (this.domChatBox) this.domChatBox.scrollTop = this.domChatBox.scrollHeight;
  }

  expireUnread() {
    const closing = this.current && this.current.kind === 'closing';
    if (closing) {
      this.ignoredClosingCount = (this.ignoredClosingCount || 0) + 1;
      if (this.ignoredClosingCount === 1) {
        this.current = { msg: 'why r u ignoring me?? 🙄', tier: 1, options: [], kind: 'closing' };
        this.mode = 'unread';
        this.timer = GF_UNREAD_WINDOW;
        if (typeof sfx !== 'undefined') sfx.gfNotification();
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">💬 GF: "why r u ignoring me??" — Open phone to see her text!</span>', 'neutral');
        }
        return;
      }
      if (this.ignoredClosingCount <= 4) {
        const angryTexts = [
          'HELLO?! R U SERIOUSLY IGNORING ME RIGHT NOW?! 😡',
          "U ALWAYS DO THIS!! FINE!! DON'T EVEN BOTHER OPENING IT!! 🤬",
          "I'M SO DONE WITH U IGNORING MY TEXTS!! 💢📱"
        ];
        const angryMsg = angryTexts[this.ignoredClosingCount - 2] || angryTexts[2];
        this.current = { msg: angryMsg, tier: 1, options: [], kind: 'closing' };
        this.mode = 'unread';
        this.timer = GF_UNREAD_WINDOW;
        if (typeof sfx !== 'undefined') sfx.gfNotification();
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast(`<span style="color:#ef4444;font-weight:bold;">😡 GF is angry! (${this.ignoredClosingCount - 1}/3)</span>`, 'toxic');
        }
        return;
      }
      this.ignoredClosingCount = 0;
      this.current = null;
      this.endThread();
      return;
    }
    this.onTextIgnored();
  }

  onTextIgnored() {
    this.current = null;
    this.closeThread();
    this.neutralCount++;
    this.ignoredTextCount += 1;

    if (this.ignoredTextCount === 1) {
      this.threadStep = 0;
      this.pendingType = null;
      this.isFollowUpText = true;
      this.startTyping(GF_TYPING_SECONDS);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">💬🙄 Ignored GF text (20s)! She texted again — reply or she calls!</span>', 'neutral');
      }
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: 'Girlfriend',
          text: 'hello?? did u seriously just ignore me?? 🙄📱',
          color: '#f59e0b'
        });
      }
      return;
    }

    this.ignoredTextCount = 0;
    this.ignoredClosingCount = 0;
    this.startCall(1, 'ignored');
    if (typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">📞💢 Ignored GF again! INCOMING CALL!</span>', 'toxic');
    }
  }

  setReadPenalty() {
    if (window.innerGame) {
      window.innerGame.applySpeedModifier('gfOpen', GF_READ_DROP_PCT, 0);
    }
  }

  clearReadPenalty() {
    if (window.innerGame) {
      window.innerGame.applySpeedModifier('gfOpen', 0, 0);
    }
  }

  // Thread closed: back to the 40-60s rhythm.
  endThread() {
    this.current = null;
    this.threadStep = 0;
    this.pendingType = null;
    this.closeThread();
    this.mode = 'waiting';
    this.timer = this._rand(GF_TEXT_GAP);
  }

  closeThread() {
    this.isOpen = false;
    this.clearReadPenalty();
    this.hidePanel();
  }

  answer(index) {
    if (this.mode !== 'text' || !this.current) return;
    const chosen = this.current.options[index];
    if (!chosen) return;

    const tier = this.current.tier;
    const kind = this.current.kind;
    this.ignoredTextCount = 0;
    this.ignoredClosingCount = 0;
    this.goodStreak = chosen.type === 'good' ? this.goodStreak + 1 : 0;

    let parts;
    if (chosen.type === 'good') {
      const pct = GF_GOOD_DROP[tier];
      innerGame.applySpeedModifier('gfText', pct, GF_EFFECT_SECONDS);
      if (this.goodStreak >= GF_GOOD_RESET_ANGER) this.anger = 0;
      if (this.goodStreak >= GF_GOOD_RESET_NEUTRAL) this.neutralCount = 0;
      if (kind === 'breakup') this.neutralCount = 0;
      parts = [{ color: '#f87171', text: `${pct}% SPEED ${GF_EFFECT_SECONDS}s` }];
    } else if (chosen.type === 'neutral') {
      this.neutralCount++;
      parts = [{ color: '#94a3b8', text: 'NO CHANGE' }];
    } else {
      const pct = GF_TOXIC_BOOST[tier];
      innerGame.applySpeedModifier('gfText', pct, GF_EFFECT_SECONDS);
      this.anger++;
      parts = [{ color: '#34d399', text: `+${pct}% SPEED ${GF_EFFECT_SECONDS}s` }];
    }
    donationManager.showAnswerToast(parts, chosen.type === 'good' ? 'bonus' : chosen.type);

    const breakupFailed = kind === 'breakup' && chosen.type !== 'good';
    const breakupSaved = kind === 'breakup' && chosen.type === 'good';
    this.pendingType = chosen.type;
    this.current = null;

    if (breakupFailed) {
      this.closeThread();
      this.smash('breakup');
      return;
    }

    if (breakupSaved) {
      this.showNote(this._pick(GF_SPECIAL.breakupSaved));
      return;
    }

    if (this.anger >= GF_ANGER_LIMIT) {
      this.closeThread();
      this.startCall(1, 'anger');
      return;
    }

    // Every reply of his gets one of hers: keep chat window open & keep read speed debuff active!
    this.isOpen = true;
    this.setReadPenalty();
    if (this.domReplyText) this.domReplyText.textContent = chosen.text;
    if (this.domReplyMsg) this.domReplyMsg.classList.remove('hidden');
    if (this.domReactionMsg) this.domReactionMsg.classList.add('hidden');
    if (this.domChoices) this.domChoices.classList.add('hidden');
    if (this.domTimerBar) this.domTimerBar.style.width = '100%';
    this.threadStep = kind === 'reaction' ? 2 : 1;
    this.startTyping(this._rand(GF_REPLY_TYPING));
  }

  startCall(stage = 1, reason = 'ignored') {
    this.anger = 0;
    this.current = null;
    this.threadStep = 0;
    this.pendingType = null;
    this.callStage = stage;
    this.callReason = reason;
    this.mode = 'call';
    this.timer = GF_CALL_WINDOW;
    this.ringTimer = 0;
    this.showCall();
  }

  pickUp() {
    if (this.mode !== 'call') return;
    const isSecond = this.callStage >= 2;
    const dropPct = isSecond ? GF_CALL2_DROP_PCT : GF_CALL_DROP_PCT;
    const dropSec = isSecond ? GF_CALL2_DROP_SECONDS : GF_CALL_DROP_SECONDS;
    this.callStage = 1;
    this.callReason = 'ignored';
    this.onCallTimer = dropSec;
    innerGame.applySpeedModifier('gfCall', dropPct, dropSec);
    donationManager.showAnswerToast(
      [{ color: '#f87171', text: `${dropPct}% SPEED ${dropSec}s` }], 'neutral'
    );
    this.showNote(this._pick(GF_SPECIAL.callAnswered), GF_NOTE_SECONDS);
  }

  decline() {
    if (this.mode !== 'call') return;
    if (this.callReason === 'ignored') {
      if (this.callStage === 1) {
        this.hidePanel();
        this.mode = 'call_retry';
        this.timer = GF_CALL_RETRY_GAP;
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">📞💢 Declined GF! She is calling right back!</span>', 'toxic');
        }
      } else {
        this.breakUpFromIgnore();
      }
      return;
    }
    this.smash('call');
  }

  breakUpFromIgnore() {
    this.current = null;
    this.clearReadPenalty();
    this.hidePanel();
    this.mode = 'breakup_done';
    const voiceMsg = 'We are DONE! You ignored my texts and both my calls for a stupid game. Have fun speedrunning single, we are broken up!';
    if (typeof sfx !== 'undefined' && typeof sfx.speakFemale === 'function') {
      sfx.speakFemale(voiceMsg, 1.18, 1.0);
    }
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: 'Girlfriend',
        text: '💔 "WE ARE DONE. Enjoy speedrunning alone, we\'re broken up."',
        color: '#fb7185'
      });
    }
    if (typeof gameState !== 'undefined' && typeof gameState.triggerGameOver === 'function') {
      gameState.triggerGameOver(
        'Broke up with you via voicemail after ignoring her texts and both phone calls!',
        false,
        '&#128148; NOT A BROKEN WORLD RECORD — JUST A BROKEN HEART!'
      );
    }
  }

  smash(source) {
    this.current = null;
    this.clearReadPenalty();
    this.mode = 'smash';
    this.timer = 10.0;
    this.smashReason = source === 'call'
      ? 'She Called. You Did Not Pick Up.'
      : 'You Took Her For Granted One Time Too Many.';
    this.banner(this._pick(GF_SPECIAL.smashLines), '&#128293; GF &#183; SHE IS HERE');
    sfx.playBeep(140, 'sawtooth', 0.4, 0.25);

    // Spawn GF physically at the door and walk her to the wall plug!
    const startPt = (typeof NAV !== 'undefined' && NAV.door && NAV.door.x)
      ? { x: NAV.door.x, y: NAV.door.y }
      : { x: POS.door.x - 15, y: POS.door.y + 40 };
    const plugTarget = (typeof NAV !== 'undefined' && NAV.multiplug && NAV.multiplug.x)
      ? { x: NAV.multiplug.x, y: NAV.multiplug.y }
      : { x: POS.surgeOutlet.x + 15, y: POS.surgeOutlet.y + 10 };

    this.avatar = {
      active: true,
      phase: 'WALK_IN',
      x: startPt.x,
      y: startPt.y,
      waypoints: [
        (typeof NAV !== 'undefined' && NAV.aisleDoor) ? { x: NAV.aisleDoor.x, y: NAV.aisleDoor.y } : startPt,
        (typeof NAV !== 'undefined' && NAV.aisleDesk) ? { x: NAV.aisleDesk.x, y: NAV.aisleDesk.y } : plugTarget,
        plugTarget
      ],
      wpIndex: 0,
      walkPhase: 0,
      unplugTimer: 0,
      didUnplug: false,
      bubble: 'Excuse me?! 😡'
    };
  }

  updateSmashAvatar(dt) {
    const av = this.avatar;
    if (!av || !av.active) {
      this.finishSmash();
      return;
    }

    if (av.phase === 'WALK_IN') {
      const wp = av.waypoints[av.wpIndex];
      if (!wp) {
        av.phase = 'UNPLUGGING';
        av.unplugTimer = 0;
        av.bubble = 'NO MORE STREAM! 🔌💢';
        return;
      }
      const dx = wp.x - av.x;
      const dy = wp.y - av.y;
      const dist = Math.hypot(dx, dy);
      const speed = 260 * (typeof LAYOUT !== 'undefined' ? LAYOUT.s : 1);
      if (dist <= 6) {
        av.x = wp.x;
        av.y = wp.y;
        av.wpIndex++;
        if (av.wpIndex >= av.waypoints.length) {
          av.phase = 'UNPLUGGING';
          av.unplugTimer = 0;
          av.bubble = 'NO MORE STREAM! 🔌💢';
        }
      } else {
        av.x += (dx / dist) * speed * dt;
        av.y += (dy / dist) * speed * dt;
        av.walkPhase += dt * 14;
      }
    } else if (av.phase === 'UNPLUGGING') {
      av.unplugTimer += dt;
      if (av.unplugTimer >= 0.35 && !av.didUnplug) {
        av.didUnplug = true;
        if (typeof multiplugState !== 'undefined') multiplugState.wallPlugged = false;
        if (typeof powerState !== 'undefined') powerState.pcOn = false; // Shuts down PC, NOT room lights!
        if (typeof sfx !== 'undefined') {
          sfx.disconnect();
          sfx.thud();
        }
        av.bubble = 'UNPLUGGED. 🔌💢';
      }
      if (av.unplugTimer >= 1.15) {
        av.phase = 'DONE';
        this.finishSmash();
      }
    }
  }

  draw(ctx) {
    const av = this.avatar;
    if (!av || !av.active) return;
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;

    ctx.save();
    ctx.translate(av.x, av.y);
    ctx.scale(s, s);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Walking legs
    const swing = (av.phase === 'WALK_IN') ? Math.sin(av.walkPhase) * 4 : 0;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-5, 6 + swing, 4, 7);
    ctx.fillRect(1, 6 - swing, 4, 7);

    // Torso (rose-pink hoodie)
    ctx.fillStyle = '#db2777';
    ctx.beginPath();
    ctx.roundRect(-8, -6, 16, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Reaching arm grabbing the wall plug during UNPLUGGING
    if (av.phase === 'UNPLUGGING') {
      const reach = Math.min(1, av.unplugTimer / 0.35);
      const pull = av.didUnplug ? Math.min(1, (av.unplugTimer - 0.35) / 0.25) * 6 : 0;
      ctx.strokeStyle = '#db2777';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(-10 - reach * 8 + pull, -14 - reach * 12 + pull);
      ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(-10 - reach * 8 + pull, -14 - reach * 12 + pull, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head & long dark hair
    ctx.fillStyle = '#3b1d14';
    ctx.beginPath();
    ctx.arc(0, -11, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -10, 6.2, 0, Math.PI * 2);
    ctx.fill();

    // Angry brows + eyes
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -12.5); ctx.lineTo(-1, -11);
    ctx.moveTo(4, -12.5); ctx.lineTo(1, -11);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3.5, -10.5, 1.5, 1.8);
    ctx.fillRect(2.0, -10.5, 1.5, 1.8);

    // Speech bubble
    if (av.bubble) {
      ctx.font = 'bold 10px "VT323", monospace';
      const tw = ctx.measureText(av.bubble).width + 10;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.fillRect(-tw / 2, -36, tw, 16);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-tw / 2, -36, tw, 16);
      ctx.fillStyle = '#fda4af';
      ctx.fillText(av.bubble, -tw / 2 + 5, -24);
    }

    ctx.restore();
  }

  finishSmash() {
    this.hidePanel();
    if (typeof multiplugState !== 'undefined') multiplugState.wallPlugged = false;
    powerState.pcOn = false;
    gameState.triggerGameOver(this.smashReason);
  }

  // The reading tax belongs to openPhone/closeThread, never to the note itself.
  showNote(text, seconds = GF_NOTE_SECONDS) {
    this.mode = 'note';
    this.timer = seconds;
    this.banner(text, '&#128141; GF &#183; CALL JUST ENDED');
  }

  banner(text, label) {
    if (!this.domPanel) return;
    this.isOpen = true;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else this.domPanel.classList.remove('hidden');
    this.domPanel.classList.remove('gf-ringing');
    if (this.domSender) this.domSender.innerHTML = label;
    if (this.domStatus) {
      this.domStatus.textContent = 'online';
      this.domStatus.classList.remove('typing');
    }
    if (this.domMsg) this.domMsg.textContent = text;
    if (this.domReplyMsg) this.domReplyMsg.classList.add('hidden');
    if (this.domTyping) this.domTyping.classList.add('hidden');
    if (this.domReactionMsg) this.domReactionMsg.classList.add('hidden');
    if (this.domChoices) this.domChoices.classList.add('hidden');
    if (this.domCall) this.domCall.classList.add('hidden');
    if (this.domTimerBar) this.domTimerBar.style.width = '100%';
  }

  showText() {
    if (!this.domPanel) return;
    this.isOpen = true;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else this.domPanel.classList.remove('hidden');
    this.domPanel.classList.remove('gf-ringing');
    if (this.domSender) this.domSender.innerHTML = 'Girlfriend ❤️';
    if (this.domStatus) {
      this.domStatus.textContent = 'online';
      this.domStatus.classList.remove('typing');
    }
    if (this.domMsg) this.domMsg.textContent = this.current.msg;
    if (this.domReplyMsg) this.domReplyMsg.classList.add('hidden');
    if (this.domTyping) this.domTyping.classList.add('hidden');
    if (this.domReactionMsg) this.domReactionMsg.classList.add('hidden');
    if (this.domChoices) this.domChoices.classList.remove('hidden');
    if (this.domCall) this.domCall.classList.add('hidden');
    this.domButtons.forEach((btn, i) => {
      if (!btn) return;
      const option = this.current.options[i];
      btn.textContent = option ? option.text : '';
    });
    if (this.domChatBox) this.domChatBox.scrollTop = 0;
  }

  showCall() {
    if (!this.domPanel) return;
    this.isOpen = true;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else this.domPanel.classList.remove('hidden');
    this.domPanel.classList.add('gf-ringing');
    if (this.domSender) {
      this.domSender.innerHTML = this.callStage >= 2
        ? '&#128222;&#128162; GF &#183; 2ND CALL (PICK UP!)'
        : '&#128222; GF &#183; INCOMING CALL';
    }
    if (this.domStatus) {
      this.domStatus.textContent = this.callStage >= 2 ? 'final call...' : 'calling...';
      this.domStatus.classList.add('typing');
    }
    if (this.domMsg) this.domMsg.textContent = this._pick(GF_SPECIAL.callLines);
    if (this.domReplyMsg) this.domReplyMsg.classList.add('hidden');
    if (this.domTyping) this.domTyping.classList.add('hidden');
    if (this.domReactionMsg) this.domReactionMsg.classList.add('hidden');
    if (this.domChoices) this.domChoices.classList.add('hidden');
    if (this.domCall) this.domCall.classList.remove('hidden');
  }

  drawTimerBar(windowSec) {
    if (!this.domTimerBar) return;
    this.domTimerBar.style.width = `${Math.max(0, (this.timer / windowSec) * 100)}%`;
  }

  hidePanel() {
    if (!this.domPanel) return;
    this.isOpen = false;
    this.clearReadPenalty();
    this.domPanel.classList.add('hidden');
    this.domPanel.classList.remove('gf-ringing');
    if (this.domTimerBar) this.domTimerBar.style.width = '100%';
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
  }
}

const gf = new GirlfriendManager();
window.gf = gf;
