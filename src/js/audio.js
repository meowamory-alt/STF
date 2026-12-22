class SoundFX {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 1;
    try {
      const saved = localStorage.getItem('toxic_speedrunner_volume');
      const value = Number(saved);
      if (saved !== null && Number.isFinite(value)) this.volume = Math.max(0, Math.min(1, value));
    } catch (e) {}
    this.tracks = [
      'src/audio/A_Slow_Measured_Breath.mp3',
      'src/audio/Midnight_Window_View.mp3',
      'src/audio/Glass_After_Three.mp3'
    ];
    this.trackIndex = Math.floor(Math.random() * this.tracks.length);
    this.deck = [];
    this.musicPlaying = false;
    this.musicDuck = 1.0;
    this.musicBaseVolume = 0.25;
    this.musicMuted = false;
    try {
      this.musicMuted = localStorage.getItem('toxic_speedrunner_music_muted') === '1';
    } catch (e) {}
    this.music = new Audio();
    this.music.preload = 'none';
    this.gfNotifyAudio = new Audio('src/audio/gf_text_notification.mp3');
    this.gfNotifyAudio.preload = 'auto';
    this._syncMusicVolume();
    this.music.addEventListener('ended', () => {
      this.playNextTrack();
      if (this.musicPlaying) this.resumeMusic();
    });
  }
  _syncMusicVolume() {
    if (this.music) {
      this.music.muted = !!this.musicMuted;
      this.music.volume = this.musicMuted
        ? 0
        : Math.max(0, Math.min(1, this.volume * this.musicBaseVolume * this.musicDuck));
    }
    if (this.gfNotifyAudio) {
      this.gfNotifyAudio.volume = Math.max(0, Math.min(1, this.volume));
    }
  }
  setMusicMuted(muted) {
    this.musicMuted = !!muted;
    this._syncMusicVolume();
    try { localStorage.setItem('toxic_speedrunner_music_muted', this.musicMuted ? '1' : '0'); } catch (e) {}
    return this.musicMuted;
  }
  toggleMusicMute() {
    return this.setMusicMuted(!this.musicMuted);
  }
  setMusicDuck(mult = 1.0) {
    this.musicDuck = Math.max(0, Math.min(1, Number(mult) || 0));
    this._syncMusicVolume();
  }
  // The queue is a shuffled deck: every track plays once before the order is drawn again,
  // so a run never opens on the same song and nothing repeats back to back.
  refillDeck() {
    const deck = this.tracks.map((_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = deck[i];
      deck[i] = deck[j];
      deck[j] = t;
    }
    if (deck.length > 1 && deck[0] === this.trackIndex) {
      deck[0] = deck[1];
      deck[1] = this.trackIndex;
    }
    this.deck = deck;
  }
  playNextTrack() {
    if (this.deck.length === 0) this.refillDeck();
    this.trackIndex = this.deck.shift();
    this.music.src = this.tracks[this.trackIndex];
  }
  // Kick off a fresh run on a randomly ordered track.
  startMusic() {
    this.deck = [];
    this.playNextTrack();
    this.resumeMusic();
  }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
  }
  setVolume(value) {
    if (!Number.isFinite(value)) return;
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain) this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this._syncMusicVolume();
    try { localStorage.setItem('toxic_speedrunner_volume', String(this.volume)); } catch (e) {}
  }
  pauseMusic() {
    this.musicPlaying = false;
    this.music.pause();
  }
  resumeMusic() {
    if (gameState.isPaused || gameState.isGameOver) return;
    this.musicPlaying = true;
    if (!this.music.getAttribute('src')) this.music.src = this.tracks[this.trackIndex];
    this.music.play().catch(error => {
      if (error.name !== 'AbortError') console.warn('Music playback unavailable:', error.message);
    });
  }
  playBeep(freq, type = 'sine', duration = 0.1, gainVal = 0.08) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch(e) {}
  }
  alert() {
    this.playBeep(880, 'sawtooth', 0.15, 0.12);
    setTimeout(() => this.playBeep(1100, 'sawtooth', 0.2, 0.15), 100);
  }
  phoneVibrate() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const playBuzz = (startTime, dur) => {
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(128, startTime);
        osc.frequency.linearRampToValueAtTime(102, startTime + dur);

        // 28Hz desk-rattle modulation for realistic phone vibration buzz
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(28, startTime);
        lfoGain.gain.setValueAtTime(0.08, startTime);

        gain.gain.setValueAtTime(0.24, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startTime);
        lfo.start(startTime);
        osc.stop(startTime + dur);
        lfo.stop(startTime + dur);
      };
      playBuzz(now, 0.14);
      playBuzz(now + 0.21, 0.22);
    } catch(e) {}
  }
  gfNotification() {
    if (this.gfNotifyAudio) {
      try {
        this.gfNotifyAudio.volume = Math.max(0, Math.min(1, this.volume));
        this.gfNotifyAudio.currentTime = 0;
        const p = this.gfNotifyAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            this.playBeep(1046, 'sine', 0.09, 0.2);
            setTimeout(() => this.playBeep(1318, 'sine', 0.11, 0.2), 110);
          });
        }
      } catch (e) {
        this.playBeep(1046, 'sine', 0.09, 0.2);
        setTimeout(() => this.playBeep(1318, 'sine', 0.11, 0.2), 110);
      }
    } else {
      this.playBeep(1046, 'sine', 0.09, 0.2);
      setTimeout(() => this.playBeep(1318, 'sine', 0.11, 0.2), 110);
    }
    this.phoneVibrate();
  }
  shoo() { this.playBeep(440, 'sine', 0.12, 0.08); }
  damage() { this.playBeep(130, 'sawtooth', 0.25, 0.22); }
  legoStep() {
    this.playBeep(920, 'square', 0.05, 0.14);
    setTimeout(() => this.playBeep(310, 'sawtooth', 0.09, 0.12), 35);
  }
  disconnect() {
    this.playBeep(240, 'sawtooth', 0.15, 0.2);
    setTimeout(() => this.playBeep(140, 'sawtooth', 0.2, 0.25), 90);
  }
  plug() {
    this.playBeep(400, 'sine', 0.08, 0.1);
    setTimeout(() => this.playBeep(650, 'sine', 0.12, 0.12), 70);
  }
  donation() {
    this.playBeep(987.77, 'sine', 0.09, 0.14);
    setTimeout(() => this.playBeep(1318.51, 'sine', 0.15, 0.16), 80);
    setTimeout(() => this.playBeep(1975.53, 'sine', 0.25, 0.18), 160);
  }
  bonus() {
    this.playBeep(523.25, 'triangle', 0.08, 0.12);
    setTimeout(() => this.playBeep(659.25, 'triangle', 0.12, 0.14), 70);
    setTimeout(() => this.playBeep(783.99, 'triangle', 0.2, 0.15), 140);
  }
  toxic() {
    this.playBeep(260, 'sawtooth', 0.12, 0.18);
    setTimeout(() => this.playBeep(160, 'sawtooth', 0.25, 0.22), 90);
  }
  acBeep(on = true) {
    this.playBeep(on ? 950 : 520, 'sine', 0.09, 0.12);
    setTimeout(() => this.playBeep(on ? 1250 : 420, 'sine', 0.12, 0.12), 70);
  }
  switchClick() {
    this.playBeep(180, 'square', 0.04, 0.15);
  }
  catMeow() {
    this.playBeep(580, 'sine', 0.12, 0.14);
    setTimeout(() => this.playBeep(780, 'sine', 0.22, 0.16), 110);
  }
  catPurr() {
    this.playBeep(62, 'triangle', 0.14, 0.08);
    setTimeout(() => this.playBeep(56, 'sine', 0.16, 0.06), 130);
  }
  thud() {
    this.playBeep(95, 'triangle', 0.18, 0.28);
    setTimeout(() => this.playBeep(60, 'sawtooth', 0.25, 0.22), 60);
  }
  thunder() {
    if (!this.ctx) return;
    try {
      // Deep resonant thunder boom & crackle
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 1.6);
      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.6);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 1.6);

      // Low secondary rumble
      setTimeout(() => {
        if (!this.ctx) return;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(55, this.ctx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(25, this.ctx.currentTime + 1.8);
        gain2.gain.setValueAtTime(0.28, this.ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8);
        osc2.connect(gain2);
        gain2.connect(this.masterGain);
        osc2.start();
        osc2.stop(this.ctx.currentTime + 1.8);
      }, 180);
    } catch(e) {}
  }
  wind() {
    this.playBeep(120, 'sine', 0.6, 0.14);
    setTimeout(() => this.playBeep(90, 'sine', 0.7, 0.18), 150);
  }
  sparkPop() {
    this.playBeep(1400, 'sawtooth', 0.06, 0.25);
    setTimeout(() => this.playBeep(2100, 'square', 0.05, 0.2), 40);
  }
  blackout() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 1.2);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 1.2);
    } catch(e) {}
  }
  droneArrive() {
    this.playBeep(660, 'sine', 0.08, 0.14);
    setTimeout(() => this.playBeep(880, 'triangle', 0.09, 0.14), 85);
    setTimeout(() => this.playBeep(1174, 'sine', 0.14, 0.16), 175);
  }
  _getFemaleVoice() {
    const voices = window._cachedTTSVoices || window.speechSynthesis.getVoices() || [];
    return voices.find(v => v.lang.startsWith('en') && /Zira|Aria|Jenny|Samantha|Victoria|Female|Woman|Hazel|Susan/i.test(v.name))
      || voices.find(v => v.lang.startsWith('en')) || null;
  }
  speakFemale(text, pitch = 1.18, rate = 1.0, { cancel = true } = {}) {
    try {
      if (!('speechSynthesis' in window)) return false;
      if (cancel) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      } else if (window.speechSynthesis.speaking) {
        return false;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = pitch;
      utter.rate = rate;
      utter.volume = Math.min(1, this.volume);
      const femaleVoice = this._getFemaleVoice();
      if (femaleVoice) utter.voice = femaleVoice;
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }
  speakKidGirl(text) {
    return this.speakFemale(text, 1.72 + Math.random() * 0.16, 1.08, { cancel: false });
  }
  speakRoboticFemale(text) {
    this.speakFemale(text, 1.38, 1.02);
  }
  eatSnack() {
    this.playBeep(260, 'triangle', 0.05, 0.14);
    setTimeout(() => this.playBeep(340, 'triangle', 0.05, 0.14), 65);
    setTimeout(() => this.playBeep(220, 'triangle', 0.06, 0.12), 130);
  }
  drinkSip() {
    this.playBeep(380, 'sine', 0.07, 0.13);
    setTimeout(() => this.playBeep(520, 'sine', 0.09, 0.14), 75);
  }
  bellyGrowl() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(62, this.ctx.currentTime + 0.35);
      osc.frequency.linearRampToValueAtTime(84, this.ctx.currentTime + 0.55);
      gain.gain.setValueAtTime(0.16, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.65);
    } catch(e) {}
  }
}
const sfx = new SoundFX();
window.sfx = sfx;
window.addEventListener('keydown', () => sfx.init(), { once: true });
window.addEventListener('pointerdown', () => sfx.init(), { once: true });
window.addEventListener('touchstart', () => sfx.init(), { once: true, passive: true });
