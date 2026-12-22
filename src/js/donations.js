// ========================================================
// Donation answers bend the run's speed instead of the stopwatch: toxic replies overclock it
// hardest, neutral replies throttle it, clean replies only buy sanity. Percentages are points
// added to the live speed, so a +40% on a 115% run reads as 155%.
const TOXIC_SPEED_BOOST = { 1: 20, 2: 30, 3: 40 };
const TOXIC_SPEED_SECONDS = 5;
const NEUTRAL_SPEED_DROP = { 1: -10, 2: -20, 3: -30 };
const NEUTRAL_SPEED_SECONDS = 3;
const TOXIC_VIEWER_LOSS = { 1: 5, 2: 10, 3: 15 };
const VIEWER_GROWTH_SECONDS = 20;
const TIER_CHANCE_STEP = 3;
const TIER_CHANCE_FLOOR = -90;
const FREE_IGNORES_PER_QUESTIONS = 5;

class StreamChatManager {
  constructor() {
    this.messages = [];
    this.viewers = 100; // Stream begins with exactly 100 viewers!
    this.viewerGrowthTimer = VIEWER_GROWTH_SECONDS;
    this.spawnedCount = 0;
    this.domFeed = document.getElementById('virtualChatFeed');
    this.domViewer = document.getElementById('liveViewerCount');
    this.hasTriggeredGameOverSpam = false;
    this.gameOverTimers = [];

    if (this.domViewer) {
      this.domViewer.textContent = `👁 ${this.viewers.toLocaleString()}`;
    }

    this.spawnTimer = this.calculateSpawnInterval();

    for (let i = 0; i < 4; i++) {
      this.addMessage();
    }
  }

  // Calculate dynamic chat interval based on viewer count:
  // - 0 viewers: chat stops (Infinity)
  // - <20 viewers: chat frequency decreases to almost a few chats (~25-50s)
  // - 100 viewers: 50% of normal speed (~3.5-4.5s)
  // - >=200 viewers: normal speed (~1.5-2.5s)
  calculateSpawnInterval() {
    if (this.viewers <= 0) return Infinity;

    // Normal base interval (when speedFactor is 1.0)
    const base = 1.3 + Math.random() * 1.5; // ~2.0s average

    let speedFactor = 1.0;
    if (this.viewers >= 200) {
      speedFactor = 1.0;
    } else if (this.viewers >= 100) {
      // At 100 viewers: 50% of normal speed (speedFactor = 0.50)
      // Linearly scales up to 1.0 at 200 viewers
      const t = (this.viewers - 100) / 100.0;
      speedFactor = 0.50 + t * 0.50;
    } else if (this.viewers >= 20) {
      // From 20 to 100 viewers: scales smoothly from 0.10 to 0.50
      const t = (this.viewers - 20) / 80.0;
      speedFactor = 0.10 + t * 0.40;
    } else {
      // Less than 20 viewers: chat frequency decreases to almost a few chats
      const t = Math.max(0.05, this.viewers / 20.0);
      speedFactor = 0.07 * t; // interval ~ 25s - 50s
    }

    return base / speedFactor;
  }

  adjustViewers(delta) {
    if (gameState.isGameOver) return;
    if (delta < 0 && window.DEV_OPTIONS && (window.DEV_OPTIONS.stopViewerDecrease || window.DEV_OPTIONS.onlyRoam)) {
      delta = 0;
    }
    this.viewers = Math.max(0, this.viewers + delta);
    if (this.domViewer) {
      this.domViewer.textContent = `👁 ${this.viewers.toLocaleString()}`;
    }

    // 0 Viewers Death Condition: "NO ONE'S THERE TO WATCH YOUR SHITTY STRUGGLE"
    if (this.viewers <= 0) {
      this.viewers = 0;
      const roastTitles = [
        "NO ONE'S THERE TO WATCH YOUR SHITTY STRUGGLE",
        "0 VIEWERS. EVEN YOUR MOM CLICKED OFF",
        "STREAMING TO 0 VIEWERS - PACK IT UP",
        "LITERALLY TALKING TO THE VOID"
      ];
      const deathReason = roastTitles[Math.floor(Math.random() * roastTitles.length)];
      gameState.triggerGameOver(deathReason);
    }
  }

  addMessage(forceGameOver = false) {
    if (this.viewers <= 0 && !forceGameOver) {
      return;
    }

    this.spawnedCount = (this.spawnedCount || 0) + 1;

    let user = CHATTER_NAMES[Math.floor(Math.random() * CHATTER_NAMES.length)];
    let color = CHATTER_COLORS[Math.floor(Math.random() * CHATTER_COLORS.length)];
    let text = "";

    if (gameState.isGameOver || forceGameOver) {
      if (this.viewers <= 0) {
        text = GAME_OVER_ZERO_VIEWER_CHATS[Math.floor(Math.random() * GAME_OVER_ZERO_VIEWER_CHATS.length)];
      } else {
        text = GAME_OVER_ALL_CHATS[Math.floor(Math.random() * GAME_OVER_ALL_CHATS.length)];
      }
    } else {
      // 1. Check if there is an authentic conversational reply waiting from another chatter
      let replyFound = false;
      if (typeof chatDeckManager !== 'undefined' && chatDeckManager && chatDeckManager.pendingQueue && chatDeckManager.pendingQueue.length > 0) {
        for (let item of chatDeckManager.pendingQueue) {
          item.remainingTicks--;
        }
        if (chatDeckManager.pendingQueue[0].remainingTicks <= 0) {
          const replyItem = chatDeckManager.pendingQueue.shift();
          user = replyItem.user;
          text = replyItem.text;
          color = replyItem.color;
          replyFound = true;
        }
      }

      // 2. If no pending reply is ready, pick contextually or randomly:
      if (!replyFound) {
        if (typeof chatDeckManager !== 'undefined' && chatDeckManager) {
          // Detect current situational context safely using window references (immune to TDZ)
          const ig = window.innerGame;
          const gs = window.gameState;

          const isStreamStarting = (this.spawnedCount <= 7 || (gs && gs.timePlayed < 18));
          const isLastLife = (ig && ig.lives === 1);
          const isSlowdown = (ig && ig.speedRatio < 0.85);
          const isHighHype = (gs && gs.score >= 1200) || (ig && ig.speedRatio >= 1.10);

          // Check if situational reaction should take priority
          let situationType = null;
          if (isStreamStarting && Math.random() < 0.75) {
            situationType = 'starting';
          } else if (isLastLife && Math.random() < 0.65) {
            situationType = 'last_life';
          } else if (isSlowdown && Math.random() < 0.65) {
            situationType = 'slowdown';
          } else if (isHighHype && Math.random() < 0.55) {
            situationType = 'hype';
          }

          if (situationType === 'starting') {
            text = chatDeckManager.getNextStreamStarting();
          } else if (situationType === 'last_life') {
            text = chatDeckManager.getNextLastLife();
          } else if (situationType === 'slowdown') {
            text = chatDeckManager.getNextSlowdown();
          } else if (situationType === 'hype') {
            text = chatDeckManager.getNextHype();
          } else {
            // Organic varied chat stream:
            // 25% Conversational Q&A thread
            // 25% Speedrunning BallRunner gameplay technical talk
            // 25% Propaganda / Glaze patrol / Mod timeout jokes
            // 25% Movies, games, pop culture & memes
            const roll = Math.random();
            if (roll < 0.25) {
              text = chatDeckManager.getNextQA(user);
            } else if (roll < 0.50) {
              text = chatDeckManager.getNextGame();
            } else if (roll < 0.75) {
              text = chatDeckManager.getNextPropaganda();
            } else {
              text = chatDeckManager.getNextPopCulture();
            }
          }
        } else {
          text = (typeof GAMEPLAY_CHATS !== 'undefined' && GAMEPLAY_CHATS.length > 0)
            ? GAMEPLAY_CHATS[Math.floor(Math.random() * GAMEPLAY_CHATS.length)]
            : "Let's go, WR pace!";
        }
      }
    }

    const msgObj = { user, text, color };
    this.messages.push(msgObj);
    if (this.messages.length > 15) {
      this.messages.shift();
    }

    // Append to high-readability Virtual Monitor DOM
    if (this.domFeed) {
      const msgDiv = document.createElement('div');
      msgDiv.className = 'chat-msg';
      msgDiv.innerHTML = `<span class="chat-user" style="color:${color}">${user}:</span> <span class="chat-text">${text}</span>`;
      this.domFeed.appendChild(msgDiv);

      while (this.domFeed.children.length > 8) {
        this.domFeed.removeChild(this.domFeed.firstChild);
      }
    }
  }

  clearGameOverTimers() {
    if (!this.gameOverTimers) return;
    for (const tid of this.gameOverTimers) clearTimeout(tid);
    this.gameOverTimers = [];
  }

  onGameOver() {
    if (this.hasTriggeredGameOverSpam) return;
    this.hasTriggeredGameOverSpam = true;
    this.clearGameOverTimers();

    // Rapid burst of Game Over reactions right as the run dies
    for (let i = 0; i < 3; i++) {
      this.gameOverTimers.push(setTimeout(() => {
        if (gameState.isGameOver) this.addMessage(true);
      }, i * 200));
    }
    this.spawnTimer = 0.5;
  }

  update(dt) {
    if (gameState.isGameOver && !this.hasTriggeredGameOverSpam) {
      this.onGameOver();
    }

    // 0 viewers: chat stops
    if (this.viewers <= 0) {
      if (this.domViewer) {
        this.domViewer.textContent = `👁 0`;
      }
      return;
    }

    // Word of mouth: a live stream picks up 2-5 viewers every 20 seconds on its own.
    if (!gameState.isGameOver) {
      this.viewerGrowthTimer -= dt;
      if (this.viewerGrowthTimer <= 0) {
        this.viewerGrowthTimer += VIEWER_GROWTH_SECONDS;
        this.adjustViewers(2 + Math.floor(Math.random() * 4));
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.addMessage();
      if (gameState.isGameOver) {
        // High-frequency chat spam on death screen; viewers bleed away
        this.spawnTimer = 0.45 + Math.random() * 0.75;
        if (this.viewers > 0) {
          this.viewers = Math.max(0, this.viewers - Math.floor(Math.random() * 6));
        }
      } else {
        // Dynamic frequency scaling based on current viewer count
        this.spawnTimer = this.calculateSpawnInterval();

        // Gentle organic drift when stream is healthy, never dropping below 5 from ambient noise
        if (this.viewers > 15) {
          let drift = Math.random() < 0.35 ? (Math.random() < 0.5 ? 1 : -1) : 0;
          if (drift < 0 && window.DEV_OPTIONS && (window.DEV_OPTIONS.stopViewerDecrease || window.DEV_OPTIONS.onlyRoam)) {
            drift = 0;
          }
          this.viewers = Math.max(1, this.viewers + drift);
        }
      }
      if (this.domViewer) {
        this.domViewer.textContent = `👁 ${this.viewers.toLocaleString()}`;
      }
    }
  }

  // Word-wrap the feed exactly like the virtual chat dock: bold coloured name, pale text.
  // Donation traffic stays off the monitor, so those entries are skipped here.
  buildChatLines(ctx, maxW, fs) {
    const plain = `${fs}px 'VT323', monospace`;
    const bold = `bold ${fs}px 'VT323', monospace`;
    const lines = [];
    ctx.save();
    for (const msg of this.messages) {
      if (msg.donation) continue;

      let cur = [];
      let curW = 0;
      const flush = () => {
        if (cur.length) {
          lines.push(cur);
          cur = [];
          curW = 0;
        }
      };
      const addSeg = (text, color, isBold) => {
        ctx.font = isBold ? bold : plain;
        const w = ctx.measureText(text).width;
        if (curW + w > maxW && cur.length) flush();
        cur.push({ text, color, isBold });
        curW += w;
      };

      addSeg(`${msg.user}: `, msg.color, true);
      for (const word of String(msg.text).split(' ')) addSeg(word + ' ', '#e2e8f0', false);
      flush();
    }
    ctx.restore();
    return lines;
  }

  draw(ctx, sx, sy, sw, sh, duplicatedScreenCanvas) {
    // Authored against the 88x72 panel; every metric below tracks the real monitor size.
    const k = sw / 88;
    const pad = 2 * k;

    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    ctx.fillStyle = '#06090e';
    ctx.fillRect(sx, sy, sw, sh);

    // ========================================================
    // 1. TOP STREAM BAR (LIVE STATUS & VIEWER COUNT)
    // ========================================================
    const barH = 10 * k;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx, sy, sw, barH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.8 * k;
    ctx.beginPath();
    ctx.moveTo(sx, sy + barH);
    ctx.lineTo(sx + sw, sy + barH);
    ctx.stroke();

    // Red live indicator dot + label
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(sx + 5 * k, sy + barH / 2, 2 * k, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${5.5 * k}px 'VT323', monospace`;
    ctx.fillText('LIVE', sx + 9.5 * k, sy + barH - 2.8 * k);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `${5 * k}px 'VT323', monospace`;
    const viewerTxt = `👁 ${this.viewers}`;
    ctx.fillText(viewerTxt, sx + sw - ctx.measureText(viewerTxt).width - 3 * k, sy + barH - 3 * k);

    // ========================================================
    // 2. LEFT SIDE: CHAT FEED COLUMN (DUPLICATE OF THE VIRTUAL CHAT BOX)
    // ========================================================
    const chatX = sx + pad;
    const chatY = sy + barH + pad;
    const chatW = Math.round(sw * 0.40);
    const chatH = sh - barH - pad * 2;

    // Chat sidebar background
    ctx.fillStyle = 'rgba(10, 13, 20, 0.92)';
    ctx.fillRect(chatX, chatY, chatW, chatH);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = Math.max(0.6, 0.8 * k);
    ctx.strokeRect(chatX, chatY, chatW, chatH);

    // Chat sub-header
    const headH = 6.5 * k;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(chatX, chatY, chatW, headH);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `bold ${3.8 * k}px 'VT323', monospace`;
    ctx.fillText('STREAM CHAT', chatX + 2 * k, chatY + headH - 1.9 * k);
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(chatX, chatY + headH);
    ctx.lineTo(chatX + chatW, chatY + headH);
    ctx.stroke();

    // Wrapped chat lines, newest at the bottom
    const fs = 4.2 * k;
    const plainFont = `${fs}px 'VT323', monospace`;
    const boldFont = `bold ${fs}px 'VT323', monospace`;
    const lineH = fs * 1.4;
    const innerX = chatX + 2 * k;
    const lines = this.buildChatLines(ctx, chatW - 4 * k, fs);
    const capacity = Math.max(1, Math.floor((chatH - headH - 3 * k) / lineH));
    const visible = lines.slice(Math.max(0, lines.length - capacity));

    let lineY = chatY + chatH - 2.5 * k;
    for (let i = visible.length - 1; i >= 0; i--) {
      let x = innerX;
      for (const seg of visible[i]) {
        ctx.font = seg.isBold ? boldFont : plainFont;
        ctx.fillStyle = seg.color;
        ctx.fillText(seg.text, x, lineY);
        x += ctx.measureText(seg.text).width;
      }
      lineY -= lineH;
    }

    // ========================================================
    // 3. RIGHT MIDDLE: SMALLER STREAM PROJECTION (0 DELAY DUPE)
    // ========================================================
    const streamAreaX = chatX + chatW + pad;
    const streamAreaW = sx + sw - pad - streamAreaX;
    const streamW = Math.min(46 * k, streamAreaW);
    const streamH = Math.round(streamW * (80 / 135));

    // Centered in the right middle
    const streamX = streamAreaX + Math.max(k / 2, (streamAreaW - streamW) / 2);
    const streamY = chatY + (chatH - streamH) / 2;

    // Outer stream frame
    ctx.fillStyle = '#0b0f19';
    ctx.fillRect(streamX - 2 * k, streamY - 2 * k, streamW + 4 * k, streamH + 4 * k);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = k;
    ctx.strokeRect(streamX - k, streamY - k, streamW + 2 * k, streamH + 2 * k);

    // Literal 100% real-time duplicate projection from gameScreenCanvas!
    ctx.drawImage(duplicatedScreenCanvas, streamX, streamY, streamW, streamH);

    // Title label above smaller stream
    ctx.fillStyle = '#38bdf8';
    ctx.font = `bold ${4.5 * k}px 'VT323', monospace`;
    ctx.fillText('BALLRUNNER', streamX, streamY - 3.5 * k);

    // Bottom stream audio/bitrate info bar
    ctx.fillStyle = '#10b981';
    ctx.fillRect(streamX, streamY + streamH + 3 * k, streamW * 0.7, 1.8 * k);
    ctx.fillStyle = '#334155';
    ctx.fillRect(streamX + streamW * 0.7, streamY + streamH + 3 * k, streamW * 0.3, 1.8 * k);

    ctx.restore();
  }
}

const chatManager = new StreamChatManager();
window.chatManager = chatManager;

// ========================================================
// STREAM DONATION SYSTEM (Q&A / RISK-REWARD / TTS)
// ========================================================
class DonationManager {
  constructor() {
    this.active = null;
    this.currentChoices = [];
    this.isReadingTTS = false;
    this.ttsFallbackTimer = null;
    this.currentUtterance = null;
    this.pendingFirstTTS = null;
    this.ttsKeepAliveInterval = null;
    this.ttsStartTimer = null;
    this.ttsRetryOnGesture = null;
    this.speechGeneration = 0;
    this.pendingSpeechTask = null;
    this.speechPaused = false;
    this.ttsElapsedSec = 0;
    this.ttsMaxDurationSec = 4.5;
    this.timer = 0;
    this.maxDuration = 15; // 15s decision window AFTER TTS finishes (+5s more)
    this.cooldown = 7 + Math.random() * 8; // Initial donation in 7-15s
    this.totalEarned = window.DEV_MODE ? 99999 : 2.00; // Starts with $2.00 prepaid electricity deposit (infinite in DEV_MODE)
    // Lifetime donations received — only ever increases (totalEarned is the spendable wallet).
    this.totalRaised = 0.00;
    this.history = [];
    // Hidden: toxic replies shrink the odds of a big-tier donor, clean replies undo it.
    this.tierChanceBias = 0;
    // One ignore per five questions costs nothing; the next one has to be paid for.
    this.ignoreTokens = 1;
    this.questionsSinceToken = 0;
    
    // Master shuffled deck of every donation question
    this.deck = [];
    this.initDeck();

    // Alert DOM
    this.domAlert = document.getElementById('donation-alert');
    this.domBadgeTag = document.getElementById('donationBadgeTag');
    this.domDonor = document.getElementById('donationDonor');
    this.domAmount = document.getElementById('donationAmount');
    this.domMsg = document.getElementById('donationMessage');
    this.domTimerBar = document.getElementById('donationTimerBar');
    this.domStatusHint = document.getElementById('donationStatusHint');
    this.domBtnA = document.getElementById('donationBtnA');
    this.domBtnB = document.getElementById('donationBtnB');
    this.domBtnC = document.getElementById('donationBtnC');
    this.domIgnoreBtn = document.getElementById('donationIgnoreBtn');
    this.domToast = document.getElementById('action-toast');

    // Virtual Chat Dock Donation & Money Footer DOM
    this.domDockDonationsTotal = document.getElementById('dockDonationsTotal');
    this.domDockDonationsCount = document.getElementById('dockDonationsCount');
    this.domDockDonationRecent = document.getElementById('dockDonationRecent');

    if (this.domBtnA) this.domBtnA.addEventListener('click', () => this.answer(0));
    if (this.domBtnB) this.domBtnB.addEventListener('click', () => this.answer(1));
    if (this.domBtnC) this.domBtnC.addEventListener('click', () => this.answer(2));
    if (this.domIgnoreBtn) this.domIgnoreBtn.addEventListener('click', () => this.ignore());

  }

  reset() {
    if (this.active) this.close();
    this._invalidateSpeech();
    this.pendingFirstTTS = null;
    this.pendingSpeechTask = null;
    this.speechPaused = false;
    this.ttsElapsedSec = 0;
    this.ttsMaxDurationSec = 4.5;
    this.timer = 0;
    this.cooldown = 7 + Math.random() * 8;
    this.totalEarned = window.DEV_MODE ? 99999 : 2.00;
    this.totalRaised = 0.00;
    this.history = [];
    this.tierChanceBias = 0;
    this.ignoreTokens = 1;
    this.questionsSinceToken = 0;
    this.initDeck();
    if (this.domDockDonationsTotal) this.domDockDonationsTotal.textContent = '$0.00';
    if (this.domDockDonationsCount) this.domDockDonationsCount.textContent = '(0 supporters)';
    if (this.domDockDonationRecent) this.domDockDonationRecent.textContent = 'Waiting for stream supporters...';
  }

  _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  initDeck() {
    this.deck = this._shuffle(Array.from({ length: ALL_DONATION_QUESTIONS.length }, (_, i) => i));
  }

  // Tier only sizes the wallet — it never unlocks anything and never changes the question.
  // Bigger streams pull bigger donors: every full 200 viewers shifts odds from Tier 1 to
  // Tier 2 and Tier 3. At 100 viewers it is 85/15/0; by 600 it is 46/39/15; past 1000, 30/45/25.
  // Being toxic to donors quietly scales those high-tier odds down (3% per reply); a clean
  // reply scales them back. Nothing about it is ever shown to the player.
  getDonationTier() {
    const viewers = (typeof chatManager !== 'undefined' && chatManager) ? chatManager.viewers : 100;
    const steps = Math.floor(Math.max(0, viewers) / 200);
    const dampen = Math.max(1 + TIER_CHANCE_FLOOR / 100, 1 + this.tierChanceBias / 100);
    const p3 = Math.min(0.05 * steps, 0.25) * dampen;
    const p2 = Math.min(0.15 + 0.08 * steps, 0.45) * dampen;
    const roll = Math.random();
    if (roll < p3) return 3;
    if (roll < p3 + p2) return 2;
    return 1;
  }

  updateDonationFooter() {
    const raisedStr = `$${this.totalRaised.toFixed(2)}`;
    if (this.domDockDonationsTotal) {
      this.domDockDonationsTotal.textContent = raisedStr;
    }
    if (this.domDockDonationsCount) {
      this.domDockDonationsCount.textContent = `(${this.history.length} supporter${this.history.length === 1 ? '' : 's'})`;
    }
    if (this.domDockDonationRecent) {
      if (this.history.length > 0) {
        const latest = this.history[0];
        const tierColor = latest.tier === 3 ? '#ef4444' : (latest.tier === 2 ? '#c084fc' : '#38bdf8');
        this.domDockDonationRecent.innerHTML = `<span style="color:${tierColor};font-weight:bold;">${latest.donor}</span> (${latest.amount}): "${latest.message}"`;
      } else {
        this.domDockDonationRecent.textContent = 'Waiting for stream supporters...';
      }
    }
  }

  showToast(html, type = 'neutral') {
    if (!this.domToast) return;
    this.domToast.innerHTML = html;
    this.domToast.className = 'show toast-' + type;
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      if (this.domToast) this.domToast.className = '';
    }, 2800);
  }

  // Builds the "SANITY | SPEED | VIEWERS" result banner from whichever parts actually applied.
  showAnswerToast(parts, type) {
    this.showToast(parts.map(part => `<span style="color:${part.color};font-weight:bold;">${part.text}</span>`)
      .join('<span style="color:#94a3b8;margin:0 4px;">|</span>'), type);
  }

  _invalidateSpeech(cancel = true) {
    // Invalidate before cancel: some engines dispatch end/error synchronously.
    this.speechGeneration++;
    clearTimeout(this.ttsStartTimer);
    clearTimeout(this.ttsFallbackTimer);
    clearInterval(this.ttsKeepAliveInterval);
    this.ttsStartTimer = null;
    this.ttsFallbackTimer = null;
    this.ttsKeepAliveInterval = null;
    if (this.ttsRetryOnGesture) {
      ['click', 'keydown', 'mousedown', 'pointerdown', 'touchstart'].forEach(evt => {
        window.removeEventListener(evt, this.ttsRetryOnGesture);
      });
      this.ttsRetryOnGesture = null;
    }
    this.pendingFirstTTS = null;
    if (window._activeTTSUtterance === this.currentUtterance) {
      window._activeTTSUtterance = null;
    }
    this.currentUtterance = null;
    if (cancel && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  pauseSpeech() {
    this.speechPaused = true;
    const task = this.pendingSpeechTask;
    if (this.active && this.isReadingTTS && task && task.donation === this.active) {
      // Advance clock slightly on pause so pause/resume spam cannot stall the reply timer forever.
      this.ttsElapsedSec = Math.min(this.ttsMaxDurationSec, this.ttsElapsedSec + 0.45);
      const len = task.fullText.length;
      const estRatio = Math.max(0, Math.min(1, this.ttsElapsedSec / Math.max(0.5, this.ttsMaxDurationSec)));
      let estChar = Math.floor(estRatio * len);
      if (estChar > 0 && estChar < len) {
        const nextSpace = task.fullText.indexOf(' ', estChar);
        estChar = nextSpace >= 0 ? nextSpace + 1 : len;
      }
      const trackedChar = task.gotBoundary ? Math.max(task.lastBoundaryChar, estChar) : estChar;
      task.resumeCharIndex = Math.max(task.resumeCharIndex || 0, Math.min(len, trackedChar));
    }
    this._invalidateSpeech();
    // Keep the unfinished task and decision timer untouched.
  }

  resumeSpeech() {
    if (gameState.isPaused || gameState.isGameOver) return;
    this.speechPaused = false;
    const task = this.pendingSpeechTask;
    if (task && this.active === task.donation) {
      const resumeIdx = task.resumeCharIndex || 0;
      const remaining = (task.fullText || '').slice(resumeIdx).trim();
      if (this.ttsElapsedSec >= this.ttsMaxDurationSec || !remaining) {
        this.pendingSpeechTask = null;
        this._invalidateSpeech(false);
        task.onDone();
        return;
      }
      this.speakTTS(task.fullText, task.onDone, resumeIdx);
    }
  }

  speakTTS(text, onDone, startCharIndex = 0) {
    this._invalidateSpeech();
    const fullText = String(text || '');
    const clampedStart = Math.max(0, Math.min(fullText.length, startCharIndex || 0));
    const tail = fullText.slice(clampedStart);
    const leadWs = tail.search(/\S|$/);
    const cleanOffset = Math.min(fullText.length, clampedStart + (leadWs >= 0 ? leadWs : 0));
    const textToSpeak = fullText.slice(cleanOffset);

    const task = {
      fullText,
      onDone,
      donation: this.active,
      resumeCharIndex: cleanOffset,
      lastBoundaryChar: cleanOffset,
      gotBoundary: false
    };
    this.pendingSpeechTask = task;
    const generation = this.speechGeneration;
    const isCurrent = () => generation === this.speechGeneration &&
      this.pendingSpeechTask === task && this.active === task.donation &&
      !this.speechPaused && !gameState.isPaused && !gameState.isGameOver;
    const finish = () => {
      if (!isCurrent()) return;
      this.pendingSpeechTask = null;
      this._invalidateSpeech(false);
      onDone();
    };

    if (!isCurrent()) return;
    if (!textToSpeak || this.ttsElapsedSec >= this.ttsMaxDurationSec) {
      finish();
      return;
    }
    if (!('speechSynthesis' in window)) {
      const remMs = Math.max(400, Math.min(2400, (this.ttsMaxDurationSec - this.ttsElapsedSec) * 1000));
      this.ttsFallbackTimer = setTimeout(finish, remMs);
      return;
    }

    // Short buffer after cancel to allow the OS speech audio pipeline to reset
    this.ttsStartTimer = setTimeout(() => {
      if (!isCurrent()) return;
      this.ttsStartTimer = null;
      try {
        window.speechSynthesis.resume();
        if (!isCurrent()) return;

        const utter = new SpeechSynthesisUtterance(textToSpeak);
        // Retain on instance and global to guarantee immunity against Chrome V8 Garbage Collection bug
        this.currentUtterance = utter;
        window._activeTTSUtterance = utter;
        const isCurrentUtterance = () => isCurrent() && this.currentUtterance === utter;

        utter.rate = 1.15;
        utter.pitch = 1.05;
        utter.volume = sfx.volume;

        // Retrieve voices from cache or speech synthesis
        let voices = window._cachedTTSVoices;
        if (!voices || voices.length === 0) {
          voices = window.speechSynthesis.getVoices();
          if (voices && voices.length > 0) window._cachedTTSVoices = voices;
        }

        if (voices && voices.length > 0) {
          const voice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Online') || v.name.includes('David') || v.name.includes('Zira') || v.name.includes('Google'))) || voices.find(v => v.lang.startsWith('en'));
          if (voice) utter.voice = voice;
        }

        utter.onboundary = (e) => {
          if (!isCurrentUtterance()) return;
          if (e && typeof e.charIndex === 'number') {
            task.gotBoundary = true;
            task.lastBoundaryChar = Math.max(task.lastBoundaryChar, cleanOffset + e.charIndex);
          }
        };

        utter.onstart = () => {
          if (!isCurrentUtterance()) return;
          // Keep Chrome audio pipeline awake for longer sentences
          clearInterval(this.ttsKeepAliveInterval);
          this.ttsKeepAliveInterval = setInterval(() => {
            if (!isCurrentUtterance()) return;
            if (window.speechSynthesis.speaking) {
              window.speechSynthesis.pause();
              if (isCurrentUtterance()) window.speechSynthesis.resume();
            }
          }, 4500);
        };

        utter.onend = finish;
        utter.onerror = (e) => {
          if (!isCurrentUtterance()) return;
          // If blocked by browser autoplay policy on the first question:
          if (e && (e.error === 'not-allowed' || e.error === 'audio-busy')) {
            this.pendingFirstTTS = { text: fullText, onDone, startCharIndex: cleanOffset };
            if (this.ttsRetryOnGesture) return;
            const retryOnGesture = () => {
              if (!isCurrentUtterance()) return;
              if (this.active && this.isReadingTTS) {
                this.speakTTS(fullText, onDone, task.resumeCharIndex || cleanOffset);
              }
            };
            this.ttsRetryOnGesture = retryOnGesture;
            ['click', 'keydown', 'mousedown', 'pointerdown', 'touchstart'].forEach(evt => {
              window.addEventListener(evt, retryOnGesture, { once: true, passive: true });
            });
            return;
          }
          finish();
        };

        if (!isCurrentUtterance()) return;
        window.speechSynthesis.speak(utter);

        // Generous fallback timer using remaining TTS budget so countdown can never be stalled
        if (isCurrentUtterance()) {
          const remMs = Math.max(400, (this.ttsMaxDurationSec - this.ttsElapsedSec) * 1000);
          this.ttsFallbackTimer = setTimeout(finish, remMs);
        }
      } catch (err) {
        finish();
      }
    }, 60);
  }

  triggerRandomDonation() {
    if (this.active || gameState.isGameOver) return;

    // Ensure the browser has received user activation before triggering the donation!
    // This completely prevents Chrome from blocking the first TTS message under autoplay policy.
    if (typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      this.cooldown = 1.5;
      return;
    }

    // Tier is a wallet size only, rolled from the current viewer count. It never gates
    // anything and never picks the question.
    const tier = this.getDonationTier();

    // Every five questions banks one free ignore.
    this.questionsSinceToken++;
    if (this.questionsSinceToken >= FREE_IGNORES_PER_QUESTIONS) {
      this.questionsSinceToken = 0;
      this.ignoreTokens = Math.min(1, this.ignoreTokens + 1);
    }

    // One shuffled pool of all 303 questions, drawn at random regardless of tier
    if (!this.deck || this.deck.length === 0) {
      this.initDeck();
    }
    const q = ALL_DONATION_QUESTIONS[this.deck.pop()];

    let donorPool, amountVal, ignoreSanityPenalty, ignoreViewerPenalty;
    let goodSanity;

    if (tier === 1) {
      donorPool = DONOR_NAMES_TIER1;
      // Tier 1: $1.00 or below ($0.25 to $1.00)
      const cents = Math.floor(Math.random() * 76 + 25);
      const r = Math.random();
      if (r < 0.20) amountVal = 1.00;
      else if (r < 0.35) amountVal = 0.50;
      else if (r < 0.50) amountVal = 0.69;
      else amountVal = cents / 100;

      const ratio = Math.max(0, Math.min(1, (amountVal - 0.25) / 0.75));
      goodSanity = Math.round(5 + ratio * 3);  // +5 to +8 sanity
      ignoreSanityPenalty = 0;                 // 0 sanity loss
      ignoreViewerPenalty = 50;                // -50 viewers if ignored!
    } else if (tier === 2) {
      donorPool = DONOR_NAMES_TIER2;
      // Tier 2: $1.01 to $2.00 (2$ till 1)
      const cents = Math.floor(Math.random() * 100 + 101);
      const r = Math.random();
      if (r < 0.25) amountVal = 2.00;
      else if (r < 0.45) amountVal = 1.50;
      else if (r < 0.60) amountVal = 1.99;
      else amountVal = cents / 100;

      const ratio = Math.max(0, Math.min(1, (amountVal - 1.01) / 0.99));
      goodSanity = Math.round(10 + ratio * 2); // +10 to +12 sanity
      ignoreSanityPenalty = Math.round(10 + ratio * 5); // -10 to -15 sanity
      ignoreViewerPenalty = 65;                // -65 viewers if ignored!
    } else {
      donorPool = DONOR_NAMES_TIER3;
      // Tier 3: $2.01 to $4.00 (from 2 to 4 dollars)
      const cents = Math.floor(Math.random() * 200 + 201);
      const r = Math.random();
      if (r < 0.25) amountVal = 4.00;
      else if (r < 0.45) amountVal = 3.00;
      else if (r < 0.60) amountVal = 3.50;
      else amountVal = cents / 100;

      const ratio = Math.max(0, Math.min(1, (amountVal - 2.01) / 1.99));
      goodSanity = Math.round(15 + ratio * 2); // +15 to +17 sanity

      ignoreSanityPenalty = Math.round(20 + ratio * 15); // -20 to -35 sanity
      ignoreViewerPenalty = 85;                // -85 viewers if ignored!
    }

    const donor = donorPool[Math.floor(Math.random() * donorPool.length)];
    const amount = '$' + amountVal.toFixed(2);

    this.active = {
      ...q,
      tier,
      donor,
      amount,
      amountVal,
      ignoreSanityPenalty,
      ignoreViewerPenalty
    };
    this.totalEarned += amountVal;
    this.totalRaised += amountVal;

    // Record into history
    this.history.unshift({
      donor,
      amount,
      tier,
      message: q.message,
      time: Date.now()
    });
    this.updateDonationFooter();

    // Audio chime on donation arrival
    sfx.donation();

    // Announce in stream chat
    const chatBadge = tier === 3 ? "&#128293; VIP" : (tier === 2 ? "&#128142;" : "&#128176;");
    const chatColor = tier === 3 ? '#ef4444' : (tier === 2 ? '#c084fc' : '#f59e0b');
    chatManager.messages.push({
      user: `${chatBadge} ${donor}`,
      text: `donated ${amount}: "${q.message}"`,
      color: chatColor,
      donation: true
    });
    if (chatManager.domFeed) {
      const msgDiv = document.createElement('div');
      msgDiv.className = 'chat-msg';
      msgDiv.innerHTML = `<span class="chat-user" style="color:${chatColor}">${chatBadge} ${donor} (${amount}):</span> <span class="chat-text" style="color:#fef08a;font-weight:bold;">"${q.message}"</span>`;
      chatManager.domFeed.appendChild(msgDiv);
      while (chatManager.domFeed.children.length > 8) {
        chatManager.domFeed.removeChild(chatManager.domFeed.firstChild);
      }
    }

    // Map answers with proper calculated payload
    this.currentChoices = q.answers.map(ans => {
      if (ans.type === 'good') {
        return {
          text: ans.text,
          type: 'good',
          sanity: goodSanity
        };
      } else if (ans.type === 'toxic') {
        return {
          text: ans.text,
          type: 'toxic',
          speedPct: TOXIC_SPEED_BOOST[tier],
          speedSec: TOXIC_SPEED_SECONDS
        };
      } else {
        return {
          text: ans.text,
          type: 'neutral',
          speedPct: NEUTRAL_SPEED_DROP[tier],
          speedSec: NEUTRAL_SPEED_SECONDS
        };
      }
    });

    // Fisher-Yates shuffle answers so position [1],[2],[3] never gives away outcome!
    for (let i = this.currentChoices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.currentChoices[i], this.currentChoices[j]] = [this.currentChoices[j], this.currentChoices[i]];
    }

    // Populate Alert UI (NO INDICATION OF EFFECTS)
    if (this.domAlert) {
      // Tier-specific alert border & styling
      this.domAlert.className = `tier-${tier}`;
      if (this.domBadgeTag) {
        if (tier === 1) {
          this.domBadgeTag.innerHTML = "&#128176; TIER 1 DONATION";
          this.domBadgeTag.style.color = '#fef08a';
        } else if (tier === 2) {
          this.domBadgeTag.innerHTML = "&#128142; TIER 2 DONATION";
          this.domBadgeTag.style.color = '#e9d5ff';
        } else {
          this.domBadgeTag.innerHTML = "&#128293; VIP TIER 3 DONATION";
          this.domBadgeTag.style.color = '#fca5a5';
        }
      }

      this.domDonor.textContent = donor;
      this.domAmount.textContent = amount;
      this.domAmount.className = `donation-amount tier-badge-${tier}`;
      this.domMsg.textContent = `"${q.message}"`;

      // Ignore button hint
      if (this.domIgnoreBtn) {
        if (this.ignoreTokens > 0) {
          this.domIgnoreBtn.textContent = 'Ignore';
        } else if (tier === 1) {
          this.domIgnoreBtn.textContent = `Ignore (-${ignoreViewerPenalty} Viewers)`;
        } else if (tier === 2) {
          this.domIgnoreBtn.textContent = `Ignore (-${ignoreSanityPenalty} Sanity, -${ignoreViewerPenalty} Viewers)`;
        } else {
          this.domIgnoreBtn.textContent = `Ignore (-${ignoreSanityPenalty} Sanity, -${ignoreViewerPenalty} Viewers!)`;
        }
      }

      // Options show keys [1], [2], [3] and text with zero reward badges/hints!
      this.domBtnA.innerHTML = `<span class="choice-key">1</span><span class="choice-text">"${this.currentChoices[0].text}"</span>`;
      this.domBtnB.innerHTML = `<span class="choice-key">2</span><span class="choice-text">"${this.currentChoices[1].text}"</span>`;
      this.domBtnC.innerHTML = `<span class="choice-key">3</span><span class="choice-text">"${this.currentChoices[2].text}"</span>`;

      // Hold countdown until TTS finishes reading!
      this.isReadingTTS = true;
      this.timer = this.maxDuration;
      if (this.domTimerBar) {
        this.domTimerBar.classList.add('reading-tts');
        this.domTimerBar.style.width = '100%';
      }
      if (this.domStatusHint) {
        this.domStatusHint.innerHTML = '&#128266; <span style="color:#38bdf8">READING TTS MESSAGE...</span>';
      }

      // REPLACES VIRTUAL CHATBOX: sync right-dock UI so only one panel is visible!
      if (typeof syncRightDockUI === 'function') syncRightDockUI();
      else {
        const dock = document.getElementById('virtual-chat-dock');
        if (dock) dock.classList.add('hidden');
        this.domAlert.classList.remove('hidden');
      }
    }

    // Text to Speech playback
    clearTimeout(this.ttsFallbackTimer);
    const onTTSDone = () => {
      this.startCountdown();
    };

    const wordCount = Math.max(1, String(q.message || '').trim().split(/\s+/).length);
    this.ttsElapsedSec = 0;
    this.ttsMaxDurationSec = Math.max(4.5, wordCount * 0.42 + 0.5);
    this.speakTTS(q.message, onTTSDone, 0);
  }

  // The reply window is the only thing an unplugged keyboard hurts: you cannot type an answer
  // on a dead board, so chat stops waiting. Half time; a cat on that board leaves 30%.
  getReplyWindow() {
    if (typeof peripherals === 'undefined' || !peripherals || peripherals.keyboardPlugged) {
      return this.maxDuration;
    }
    if (typeof cat !== 'undefined' && cat && cat.state === 'ON_KEYBOARD') {
      return Math.max(3.5, this.maxDuration * 0.30);
    }
    return Math.max(3.5, this.maxDuration * 0.50);
  }

  getReplyHint() {
    const secs = Math.max(1, Math.ceil(this.timer));
    if (typeof peripherals !== 'undefined' && peripherals && !peripherals.keyboardPlugged) {
      if (typeof cat !== 'undefined' && cat && cat.state === 'ON_KEYBOARD') {
        return '&#128049; <span style="color:#f59e0b">CAT ON KEYBOARD: ' + secs + 's LEFT (70% REDUCED)</span>';
      }
      return '&#128268; <span style="color:#f59e0b">KEYBOARD UNPLUGGED: ' + secs + 's LEFT (HALF TIME)</span>';
    }
    return '&#9201; ' + this.maxDuration + 's TO DECIDE';
  }

  startCountdown() {
    if (gameState.isPaused || this.speechPaused || !this.active || !this.isReadingTTS) return;
    this.isReadingTTS = false;
    clearTimeout(this.ttsFallbackTimer);

    this.timer = this.getReplyWindow();

    if (this.domTimerBar) {
      this.domTimerBar.classList.remove('reading-tts');
    }
    if (this.domStatusHint) {
      this.domStatusHint.innerHTML = this.getReplyHint();
    }
  }

  answer(slotIndex) {
    if (gameState.isPaused) return;
    if (typeof slotIndex === 'string') {
      if (slotIndex === 'A' || slotIndex === '1') slotIndex = 0;
      else if (slotIndex === 'B' || slotIndex === '2') slotIndex = 1;
      else if (slotIndex === 'C' || slotIndex === '3') slotIndex = 2;
      else slotIndex = parseInt(slotIndex, 10) || 0;
    }
    if (!this.active || !this.currentChoices || slotIndex < 0 || slotIndex >= this.currentChoices.length) return;
    const chosen = this.currentChoices[slotIndex];
    const tier = this.active.tier;

    this.pendingSpeechTask = null;
    this._invalidateSpeech();

    if (chosen.type === 'good') {
      gameState.sanity = Math.min(100, gameState.sanity + chosen.sanity);
      this.tierChanceBias = Math.min(0, this.tierChanceBias + TIER_CHANCE_STEP);
      const vGain = Math.floor(5 + Math.random() * 6); // +5 to +10 viewers!
      chatManager.adjustViewers(vGain);
      sfx.bonus();
      this.showAnswerToast([
        { color: '#34d399', text: `+${chosen.sanity} SANITY` },
        { color: '#38bdf8', text: `+${vGain} VIEWERS` }
      ], 'bonus');
    } else if (chosen.type === 'toxic') {
      innerGame.applySpeedModifier('donation', chosen.speedPct, chosen.speedSec); // toxic answer overclocks the run
      this.tierChanceBias = Math.max(TIER_CHANCE_FLOOR, this.tierChanceBias - TIER_CHANCE_STEP);
      const vLoss = TOXIC_VIEWER_LOSS[tier];
      chatManager.adjustViewers(-vLoss);
      sfx.toxic();
      this.showAnswerToast([
        { color: '#34d399', text: `+${chosen.speedPct}% SPEED ${chosen.speedSec}s` },
        { color: '#f87171', text: `-${vLoss} VIEWERS` }
      ], 'toxic');
    } else {
      // A neutral reply buys pace and nothing else: the tier-scaled throttle, no sanity move.
      innerGame.applySpeedModifier('donation', chosen.speedPct, chosen.speedSec);
      const vGain = Math.floor(2 + Math.random() * 4);
      chatManager.adjustViewers(vGain);
      sfx.toxic();
      this.showAnswerToast([
        { color: '#f87171', text: `${chosen.speedPct}% SPEED ${chosen.speedSec}s` },
        { color: '#38bdf8', text: `+${vGain} VIEWERS` }
      ], 'neutral');
    }

    // Echo streamer response into chat
    const userCol = chosen.type === 'toxic' ? '#ef4444' : (chosen.type === 'good' ? '#38bdf8' : '#94a3b8');
    chatManager.messages.push({
      user: `Streamer`,
      text: `"${chosen.text}"`,
      color: userCol,
      donation: true
    });
    if (chatManager.domFeed) {
      const msgDiv = document.createElement('div');
      msgDiv.className = 'chat-msg';
      msgDiv.innerHTML = `<span class="chat-user" style="color:${userCol}">Streamer:</span> <span class="chat-text">"${chosen.text}"</span>`;
      chatManager.domFeed.appendChild(msgDiv);
      while (chatManager.domFeed.children.length > 8) {
        chatManager.domFeed.removeChild(chatManager.domFeed.firstChild);
      }
    }

    this.close();
  }

  ignore() {
    if (gameState.isPaused || !this.active) return;
    const ignoredDonation = this.active;

    this.pendingSpeechTask = null;
    this._invalidateSpeech();

    // Banked freebie: nothing leaves the stream, and nothing announces it either.
    if (this.ignoreTokens > 0) {
      this.ignoreTokens--;
      this.close();
      return;
    }

    const sanPen = ignoredDonation.ignoreSanityPenalty || 0;
    const vLoss = ignoredDonation.ignoreViewerPenalty || 50;

    // Viewers leave on ignored donation
    chatManager.adjustViewers(-vLoss);
    if (gameState.isGameOver) {
      this.close();
      return;
    }

    if (sanPen > 0) {
      gameState.sanity = Math.max(0, gameState.sanity - sanPen);
      sfx.toxic();
      this.showToast(`<span style="color:#f87171;font-weight:bold;">-${sanPen} SANITY</span> <span style="color:#94a3b8;margin:0 4px;">|</span> <span style="color:#f87171;font-weight:bold;">-${vLoss} VIEWERS</span> <span style="color:#94a3b8;margin:0 4px;">|</span> <span style="color:#cbd5e1;">IGNORED (${ignoredDonation.amount})</span>`, 'toxic');
      if (gameState.sanity <= 0) {
        this.close();
        gameState.triggerGameOver("SANITY DEPLETED! Ignored too many stream donations.");
        return;
      }
    } else {
      sfx.toxic();
      this.showToast(`<span style="color:#f87171;font-weight:bold;">-${vLoss} VIEWERS</span> <span style="color:#94a3b8;margin:0 4px;">|</span> <span style="color:#cbd5e1;">IGNORED (${ignoredDonation.amount})</span>`, 'neutral');
    }
    this.close();
  }

  close() {
    this.active = null;
    this.isReadingTTS = false;
    this.pendingSpeechTask = null;
    this._invalidateSpeech();
    this.timer = 0;
    this.cooldown = 18 + Math.random() * 12;
    if (typeof syncRightDockUI === 'function') syncRightDockUI();
    else {
      if (this.domAlert) this.domAlert.classList.add('hidden');
      const dock = document.getElementById('virtual-chat-dock');
      if (dock) dock.classList.remove('hidden');
    }
  }
  update(dt) {
    if (gameState.isGameOver) {
      if (this.active) this.close();
      return;
    }
    if (gameState.isPaused || this.speechPaused) return;

    if (this.active) {
      if (this.isReadingTTS) {
        this.ttsElapsedSec += dt;
        if (this.domTimerBar) {
          this.domTimerBar.style.width = '100%';
        }
        if (this.ttsElapsedSec >= this.ttsMaxDurationSec) {
          this.pendingSpeechTask = null;
          this._invalidateSpeech();
          this.startCountdown();
        }
      } else {
        this.timer -= dt;

        // Live clamp: unplugging the keyboard (or a cat climbing onto a dead one) shortens
        // whatever reply time is still left on the clock.
        const replyWindow = this.getReplyWindow();
        if (this.timer > replyWindow) this.timer = replyWindow;
        if (this.domStatusHint && replyWindow < this.maxDuration) {
          this.domStatusHint.innerHTML = this.getReplyHint();
        }

        if (this.domTimerBar) {
          const pct = Math.round(Math.max(0, (this.timer / this.maxDuration) * 100) * 2) / 2;
          if (pct !== this._lastTimerBarPct) {
            this._lastTimerBarPct = pct;
            this.domTimerBar.style.width = `${pct}%`;
          }
        }
        if (this.domStatusHint) {
          const nextHint = '&#9201; ' + Math.max(1, Math.ceil(this.timer)) + 's TO DECIDE';
          if (nextHint !== this._lastStatusHint) {
            this._lastStatusHint = nextHint;
            this.domStatusHint.innerHTML = nextHint;
          }
        }

        if (this.timer <= 0) {
          this.ignore();
        }
      }
    } else {
      // Two modal panels at once is unreadable: donors queue behind an open text thread.
      if (window.gf && window.gf.blocksDonations) return;
      this.cooldown -= dt;
      if (this.cooldown <= 0) {
        this.triggerRandomDonation();
      }
    }
  }
}

const donationManager = new DonationManager();
window.donationManager = donationManager;

// ========================================================
// INNER SPEEDRUN GAME: "BallRunner"
// ========================================================