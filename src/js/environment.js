// ========================================================
// ENVIRONMENT: AC, TEMPERATURE, ELECTRIC BILL & LIGHTING
// ========================================================

const windowState = {
  isRightHalfOpen: false,
  openProgress: 0.0
};
window.windowState = windowState;

const powerState = {
  acOn: true,
  acMode: 25, // 25, 20, 16 (Game starts with AC running at 25°C)
  pcOn: true,
  lightOn: true,
  elapsedElectricSeconds: 0.0, // hidden separate minute gauge for billing
  totalMoney: 2.00, // Starts with $2.00 prepaid electricity deposit!

  // Multiplier for AC power consumption based on mode & window state:
  // - At 16°C: AC eats 50% more power (1.50x)
  // - At 20°C: AC eats 30% more power (1.30x)
  // - At 25°C: usual (1.00x)
  // - Window open while AC is ON: AC struggles and consumes power almost as much as 16°C (1.48x)
  acBurnMult() {
    if (!this.acOn) return 0;
    let mult = 1.0;
    if (this.acMode === 16) mult = 1.50;
    else if (this.acMode === 20) mult = 1.30;
    else mult = 1.0; // 25°C

    const isWindowOpen = (typeof windowState !== 'undefined' && windowState.openProgress > 0.3);
    if (isWindowOpen) {
      mult = Math.max(mult, 1.48);
    }
    return mult;
  },

  // Billing rates per minute: default total base = $1.50/min ($0.025000/s)
  // AC base: 60% ($0.90/min = $0.015000/s) * acBurnMult()
  // PC base: 35% ($0.525/min = $0.008750/s)
  // Light base: 5% ($0.075/min = $0.001250/s)
  ratePerSec() {
    let rate = 0;
    if (this.acOn) rate += (0.90 / 60) * this.acBurnMult();
    if (this.pcOn) {
      const pcExtra = (typeof storeManager !== 'undefined' && storeManager && typeof storeManager.getPcPowerExtraPerSec === 'function')
        ? storeManager.getPcPowerExtraPerSec()
        : 0;
      rate += Math.max(0.35 / 60, (0.525 / 60) + pcExtra);
    }
    if (this.lightOn) rate += 0.075 / 60;
    return rate;
  }
};
window.powerState = powerState;

const temperatureState = {
  current: 25.0, // Starts at 25.0°C with AC running at 25°C
  target: 25.0,
  heatDamageTimer: 0.0,
  sweatParticles: []
};
window.temperatureState = temperatureState;

// Cycle AC remote between 25°C -> 20°C -> 16°C -> OFF -> 25°C
function cycleACMode() {
  if (gameState.isGameOver) return;

  if (!powerState.acOn) {
    // Turned back ON: starts at 25°C
    powerState.acOn = true;
    powerState.acMode = 25;
    sfx.acBeep(true);
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: "AC Remote",
        text: "AC turned ON at 25°C (100% normal speed, standard power)",
        color: "#38bdf8"
      });
    }
  } else if (powerState.acMode === 25) {
    // 25 -> 20 (+30% power, +11% speed)
    powerState.acMode = 20;
    sfx.acBeep(true);
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: "AC Remote",
        text: "AC set to 20°C (+30% power, cooling fast, speed +11%)",
        color: "#38bdf8"
      });
    }
  } else if (powerState.acMode === 20) {
    // 20 -> 16 (+50% power, +20% speed max boost!)
    powerState.acMode = 16;
    sfx.acBeep(true);
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: "AC Remote",
        text: "AC set to 16°C MAX COOL (+50% power, speed boost up to 120%!)",
        color: "#38bdf8"
      });
    }
  } else {
    // 16 -> OFF (cycling fully once turns it off)
    powerState.acOn = false;
    powerState.acMode = 25; // ready for next turn on
    sfx.acBeep(false);
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: "AC Remote",
        text: "AC turned OFF (saving 60% bill, room warming up)",
        color: "#94a3b8"
      });
    }
  }
}
window.cycleACMode = cycleACMode;
window.toggleAC = cycleACMode; // Backwards compatible alias

function toggleRoomLight() {
  if (gameState.isGameOver) return;
  powerState.lightOn = !powerState.lightOn;
  sfx.switchClick();
  if (typeof chatManager !== 'undefined' && chatManager) {
    chatManager.messages.push({
      user: "Light Switch",
      text: powerState.lightOn ? "Room light ON" : "Room light OFF (dark mode active, saving 5% bill)",
      color: powerState.lightOn ? "#fde047" : "#64748b"
    });
  }
}
window.toggleRoomLight = toggleRoomLight;

// Wiping only takes the water off the floor. The squall outside keeps pouring for its full
// 15s, so an open window starts flooding the room again right after the towel comes out.
function wipeStormWater() {
  weatherState.rainPuddleProgress = 0.0;
  weatherState.isPuddleSpreading = false;
  sfx.playBeep(380, 'sine', 0.1, 0.15);
  if (typeof donationManager !== 'undefined' && donationManager) {
    const stillPouring = weatherState.isRaining;
    donationManager.showToast(stillPouring
      ? '<span style="color:#38bdf8;font-weight:bold;">TOWEL: Floor wiped dry! The rain is still hammering down - CLOSE THE WINDOW!</span>'
      : '<span style="color:#38bdf8;font-weight:bold;">TOWEL: Storm water wiped dry! The multiplug is safe.</span>', 'neutral');
  }
}
window.wipeStormWater = wipeStormWater;

function updateEnvironment(dt) {
  if (gameState.isGameOver) return;

  // 1. Window open/close animation
  const targetOpen = windowState.isRightHalfOpen ? 1.0 : 0.0;
  windowState.openProgress += (targetOpen - windowState.openProgress) * Math.min(1.0, dt * 5.0);
  if (Math.abs(targetOpen - windowState.openProgress) < 0.015) {
    windowState.openProgress = targetOpen;
  }

  // 2. Hidden separate minute gauge & real-time electric bill deduction
  powerState.elapsedElectricSeconds += dt;
  const burnRate = powerState.ratePerSec();
  const billDeduction = burnRate * dt;

  // Deduct in real time from donated money (wallet balance) — infinite in DEV_MODE
  if (typeof donationManager !== 'undefined' && donationManager) {
    if (window.DEV_MODE) {
      donationManager.totalEarned = 99999;
      powerState.totalMoney = 99999;
      donationManager.updateDonationFooter();
    } else {
      donationManager.totalEarned = Math.max(0, donationManager.totalEarned - billDeduction);
      powerState.totalMoney = donationManager.totalEarned;
      donationManager.updateDonationFooter();

      // Blackout death condition: total money hits 0!
      if (powerState.totalMoney <= 0) {
        powerState.totalMoney = 0;
        donationManager.totalEarned = 0;
        powerState.acOn = false;
        powerState.pcOn = false;
        powerState.lightOn = false;
        sfx.blackout();
        gameState.triggerGameOver("POWER CUT OFF! Electricity bill unpaid ($0.00). Electric company pulled the plug on your poverty stream.");
        return;
      }
    }
  }

  // 3. Thermal Physics
  // If AC is ON:
  //   - If window is open (openProgress > 0.3): room temp slowly goes to 28°C
  //   - If window is closed: target is powerState.acMode (25°C, 20°C, or 16°C)
  // If AC is OFF:
  //   - If window is open (openProgress > 0.3): stays near 30°C
  //   - If window is closed: keeps rising up to 40°C
  if (powerState.acOn) {
    if (windowState.openProgress > 0.3) {
      temperatureState.target = 28.0;
    } else {
      temperatureState.target = powerState.acMode || 25.0;
    }
  } else {
    if (windowState.openProgress > 0.3) {
      temperatureState.target = 30.0;
    } else {
      temperatureState.target = 40.0;
    }
  }

  // Rate of temperature change: 5 degrees takes 30 seconds (5 / 30 = 0.16667°C/s)
  const tempRate = (5.0 / 30.0) * dt;
  const previousTemp = temperatureState.current;
  if (temperatureState.current < temperatureState.target) {
    temperatureState.current = Math.min(temperatureState.target, temperatureState.current + tempRate);
  } else if (temperatureState.current > temperatureState.target) {
    temperatureState.current = Math.max(temperatureState.target, temperatureState.current - tempRate);
  }

  // 4. Heat Sanity Bleed:
  // - Above 38°C: -2 sanity per 4 seconds (-0.5/s)
  // - Above 32°C (up to 38°C): -1 sanity per 3 seconds (-0.333/s)
  const currentTemp = temperatureState.current;
  if (previousTemp <= 38 && currentTemp > 38) {
    sfx.playBeep(210, 'sawtooth', 0.1, 0.15);
    donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">EXTREME HEAT: sanity drains faster. TURN ON AC!</span>', 'toxic');
  } else if (previousTemp <= 32 && currentTemp > 32) {
    sfx.playBeep(260, 'sawtooth', 0.08, 0.12);
    donationManager.showToast('<span style="color:#f97316;font-weight:bold;">STIFLING HEAT: sanity is draining. OPEN WINDOW OR TURN ON AC!</span>', 'neutral');
  }
  const hasSanityShield = (typeof storeManager !== 'undefined' && storeManager && storeManager.sanityShieldTimer > 0);
  if (!hasSanityShield && currentTemp > 38.0) {
    temperatureState.heatDamageTimer += dt;
    if (temperatureState.heatDamageTimer >= 4.0) {
      temperatureState.heatDamageTimer = 0.0;
      gameState.sanity = Math.max(0, gameState.sanity - 2);
      if (gameState.sanity <= 0) {
        gameState.triggerGameOver("SANITY DEPLETED! Extreme room heat caused a mental breakdown.");
      }
    }
  } else if (!hasSanityShield && currentTemp > 32.0) {
    temperatureState.heatDamageTimer += dt;
    if (temperatureState.heatDamageTimer >= 3.0) {
      temperatureState.heatDamageTimer = 0.0;
      gameState.sanity = Math.max(0, gameState.sanity - 1);
      if (gameState.sanity <= 0) {
        gameState.triggerGameOver("SANITY DEPLETED! Stifling room heat caused a mental breakdown.");
      }
    }
  } else {
    temperatureState.heatDamageTimer = 0.0;
  }

  // 4b. Headroom bleed: sanity stored above the 80 baseline slips away at 0.18 points per second.
  if (!hasSanityShield && gameState.sanity > SANITY_BASELINE) {
    gameState.sanity = Math.max(SANITY_BASELINE, gameState.sanity - dt * 0.18);
  }

  // 5. Weather & Window Storm System
  const isWindowOpen = (windowState.openProgress > 0.35);

  if (isWindowOpen) {
    weatherState.windowOpenTimer += dt;

    if (weatherState.windCooldownTimer > 0 && !weatherState.eventActive) {
      weatherState.windCooldownTimer = Math.max(0, weatherState.windCooldownTimer - dt);
    }

    // After window kept open for 1 minute (60s) and cooldown elapsed: 70% chance to trigger a weather event
    if (weatherState.windowOpenTimer >= 60.0 && weatherState.windCooldownTimer <= 0 && !weatherState.eventActive) {
      if (Math.random() >= 0.70) {
        weatherState.windCooldownTimer = STORM_COOLDOWN_SECONDS;
      } else {
      weatherState.eventCycleCount = (weatherState.eventCycleCount || 0) + 1;
      const roll = Math.random() * 100;

      // Event selection:
      // - Cycle 1: Strong wind (60%), rain (10%), thunder (30%)
      // - Cycle 2+: Other issues take priority ("if still kept open, one of the other 2 takes priority from below")
      let selectedEvent = 'STRONG_WIND';
      if (weatherState.eventCycleCount === 1) {
        if (roll < 60) selectedEvent = 'STRONG_WIND';
        else if (roll < 75) selectedEvent = 'HEAVY_RAIN';
        else selectedEvent = 'THUNDER_WIND';
      } else {
        // Subsequent occurrences: Heavy Rain and Thunder take priority!
        if (roll < 55) selectedEvent = 'HEAVY_RAIN';
        else if (roll < 85) selectedEvent = 'THUNDER_WIND';
        else selectedEvent = 'STRONG_WIND';
      }

      if (selectedEvent === 'STRONG_WIND') {
        // STRONG WIND:
        // "strong winds only makes the curtain cover the monitor... now the curtain will fly for 10 seconds."
        weatherState.eventActive = 'STRONG_WIND';
        weatherState.eventPhase = 'ACTIVE';
        weatherState.windSlowdownTimer = 5.0; // 5 seconds curtain covers monitor & slows run by 80%
        weatherState.curtainBlowAmount = 1.0;
        if (typeof sfx !== 'undefined') sfx.wind();
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Weather",
            text: "💨 Strong wind howling! Curtain blown over monitor, slowing run by 80% for 5s!",
            color: "#38bdf8"
          });
        }
      } else if (selectedEvent === 'HEAVY_RAIN') {
        // HEAVY RAIN / STORM:
        // "if rain comes, the sky first gets clouded then it starts raining and starts pouring inside slowly and within 10 sec the multiplug gets shorted."
        weatherState.eventActive = 'HEAVY_RAIN';
        weatherState.eventPhase = 'CLOUDS';
        weatherState.cloudTimer = STORM_CLOUD_LEADIN_SECONDS;
        weatherState.windSlowdownTimer = 0.0; // DOES NOT cover monitor!
        weatherState.curtainBlowAmount = 0.0; // DOES NOT cover monitor!
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Weather",
            text: "☁️ Dark rain clouds rolling in across the skyline...",
            color: "#94a3b8"
          });
        }
      } else {
        // THUNDER & WIND (No rain):
        // "if thunder comes, the sky first gets clouded, then thunder roars and if the cat is sitting on window it gets scared."
        weatherState.eventActive = 'THUNDER_WIND';
        weatherState.eventPhase = 'CLOUDS';
        weatherState.cloudTimer = STORM_CLOUD_LEADIN_SECONDS;
        weatherState.windSlowdownTimer = 0.0; // Does not cover monitor
        weatherState.curtainBlowAmount = 0.0;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Weather",
            text: "☁️ Dark thunderclouds gathering rapidly over the city...",
            color: "#94a3b8"
          });
        }
      }
      }
    }
  } else {
    // Window is closed:
    weatherState.windowOpenTimer = 0.0;
    weatherState.windCooldownTimer = 0.0;
    // Closing window stops rain pouring into room, though existing puddle remains until wiped!
    weatherState.isPuddleSpreading = false;
    weatherState.windSlowdownTimer = 0.0;
    if (weatherState.eventActive === 'STRONG_WIND') {
      weatherState.eventActive = null;
    }
  }

  // Staged Event Lifecycle: clouds gather -> the storm runs its full length -> next countdown.
  // An event owns weatherState until its ACTIVE phase expires, so a wipe can never end it early.
  if (weatherState.eventPhase === 'CLOUDS' &&
      (weatherState.eventActive === 'THUNDER_WIND' || weatherState.eventActive === 'HEAVY_RAIN')) {
    const isThunder = weatherState.eventActive === 'THUNDER_WIND';
    weatherState.cloudCover = Math.min(1.0, weatherState.cloudCover + dt / STORM_CLOUD_LEADIN_SECONDS);
    weatherState.cloudTimer -= dt;
    if (weatherState.cloudTimer <= 0) {
      weatherState.eventPhase = 'ACTIVE';
      weatherState.eventTimer = isThunder ? STORM_THUNDER_SECONDS : STORM_RAIN_SECONDS;

      if (isThunder) {
        // Step 2: 5 seconds of violent thunder, crack by crack.
        weatherState.thunderShake = 1.0;
        weatherState.thunderBoomTimer = 0.0;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Weather",
            text: "⚡⚡ ROAAAR! Thunder is hammering the room for 5 seconds!",
            color: "#fde047"
          });
        }
        // Only a cat actually sat on the sill bolts in terror; anywhere else it sleeps through it.
        if (typeof cat !== 'undefined' && cat && !cat.isPanic && cat.isOnWindowSill()) {
          cat.panicFromThunder();
        }
      } else {
        // Step 2: it starts raining and pours in through the open window for a full 15 seconds.
        weatherState.isRaining = true;
        if (typeof sfx !== 'undefined') sfx.wind();
        if (isWindowOpen) {
          weatherState.isPuddleSpreading = true;
          weatherState.rainPuddleProgress = Math.max(0.04, weatherState.rainPuddleProgress);
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🌧️ STORM RAIN POURING IN! Flooding floor towards multiplug (10s)! CLOSE WINDOW OR CLICK PUDDLE TO WIPE!</span>', 'toxic');
          }
          if (typeof chatManager !== 'undefined' && chatManager) {
            chatManager.messages.push({
              user: "Weather",
              text: "🌧️ Torrential storm rain pouring through open window! Flooding towards multiplug (10s)!",
              color: "#38bdf8"
            });
          }
          // Rain soaks a cat dozing on the sill: it bolts to the desk and shakes itself dry.
          if (typeof cat !== 'undefined' && cat && !cat.isPanic && cat.isOnWindowSill()) {
            cat.getWetFromRain();
          }
        }
      }
    }
  } else if (weatherState.eventPhase === 'ACTIVE' &&
             (weatherState.eventActive === 'THUNDER_WIND' || weatherState.eventActive === 'HEAVY_RAIN')) {
    const isThunder = weatherState.eventActive === 'THUNDER_WIND';
    weatherState.eventTimer = Math.max(0, weatherState.eventTimer - dt);

    if (isThunder) {
      // Cracks keep landing every ~1.7s until the last second, when the rumble tails off.
      weatherState.thunderBoomTimer -= dt;
      if (weatherState.thunderBoomTimer <= 0) {
        weatherState.thunderBoomTimer = 1.7;
        weatherState.lightningFlash = 1.0;
        if (typeof sfx !== 'undefined') sfx.thunder();
      }
      weatherState.thunderShake = Math.min(1.0, weatherState.eventTimer / 0.8);
    } else {
      // The squall keeps pouring while the window is open - the towel only buys seconds.
      weatherState.isPuddleSpreading = isWindowOpen;
    }

    // Step 3: the storm is over, and only now does the countdown to the next one start.
    if (weatherState.eventTimer <= 0) {
      if (isThunder) weatherState.thunderShake = 0.0;
      if (!isThunder) weatherState.isRaining = false;
      weatherState.isPuddleSpreading = false;
      weatherState.eventPhase = null;
      weatherState.eventActive = null;
      weatherState.windCooldownTimer = STORM_COOLDOWN_SECONDS;
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: "Weather",
          text: isThunder
            ? "⚡ Thunder moved off. Sky stays cloudy, 30s until the next roll!"
            : "🌧️ The squall blew over. Rain stopped, 30s until the next roll!",
          color: "#94a3b8"
        });
      }
    }
  }

  // Gradual dissipation of clouds and rain once the storm ended or the water got wiped
  if ((!isWindowOpen || !weatherState.isRaining) && !weatherState.isPuddleSpreading && !weatherState.eventActive) {
    if (weatherState.cloudCover > 0) {
      weatherState.cloudCover = Math.max(0, weatherState.cloudCover - dt * 0.05);
      if (weatherState.cloudCover <= 0.02) {
        weatherState.cloudCover = 0.0;
        weatherState.isRaining = false;
      }
    }
  }

  // Smooth decay for curtain blow and wind slowdown
  if (weatherState.windSlowdownTimer > 0) {
    weatherState.windSlowdownTimer = Math.max(0, weatherState.windSlowdownTimer - dt);
    weatherState.curtainBlowAmount = Math.min(1.0, weatherState.curtainBlowAmount + dt * 2.5);
    if (weatherState.windSlowdownTimer <= 0) {
      weatherState.eventActive = null;
      weatherState.eventPhase = null;
      weatherState.windCooldownTimer = STORM_COOLDOWN_SECONDS; // 30 seconds cooldown before next issue
      if (typeof chatManager !== 'undefined' && chatManager && isWindowOpen) {
        chatManager.messages.push({
          user: "Weather",
          text: "🍃 Wind surge calmed. 30s until next weather issue if window stays open!",
          color: "#94a3b8"
        });
      }
    }
  } else {
    weatherState.curtainBlowAmount = Math.max(0, weatherState.curtainBlowAmount - dt * 1.5);
  }

  // Lightning flash decay
  if (weatherState.lightningFlash > 0) {
    weatherState.lightningFlash = Math.max(0, weatherState.lightningFlash - dt * 2.8);
  }

  // Rain Puddle Growth Simulation (Reaches multiplug in 10 seconds if ignored)
  // "and starts pouring inside slowly and within 10 sec the multiplug gets shorted."
  if (weatherState.isPuddleSpreading && isWindowOpen) {
    weatherState.rainPuddleProgress = Math.min(1.0, weatherState.rainPuddleProgress + (dt / 10.0));

    // If puddle reaches multiplug: SHORT CIRCUIT!
    if (weatherState.rainPuddleProgress >= 1.0) {
      weatherState.isPuddleSpreading = false;
      if (typeof sfx !== 'undefined') {
        sfx.sparkPop();
        sfx.blackout();
      }
      powerState.pcOn = false;
      powerState.lightOn = false;
      powerState.acOn = false;
      gameState.triggerGameOver("SHORT CIRCUIT! Rainwater flooded the floor multiplug. Surge protector sparked out, PC died and room went dark.");
      return;
    }
  }
}
window.updateEnvironment = updateEnvironment;
